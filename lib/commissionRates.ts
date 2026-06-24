import { Prisma } from '@prisma/client';

/** Training / practice accounts: same product-type rates as standard (0.5% General, 20% Premium). */
export const TRAINING_GENERAL_COMMISSION_PERCENT = new Prisma.Decimal(0.5);
export const TRAINING_PREMIUM_COMMISSION_PERCENT = new Prisma.Decimal(20);

/**
 * When the evaluator has a referrer: referrer receives this % of gross evaluation commission as an
 * **additional** credit; the worker still receives 100% of gross (not reduced).
 */
export const REFERRAL_EVALUATION_REFERRER_PERCENT = new Prisma.Decimal(28);

/** Standard (non-training) accounts: General vs Premium reward on evaluation. */
export const STANDARD_GENERAL_COMMISSION_PERCENT = new Prisma.Decimal(0.5);
export const STANDARD_PREMIUM_COMMISSION_PERCENT = new Prisma.Decimal(20);

/** Minimum wallet balance (USD) required to allocate/start an evaluation (FAQ alignment). */
export const MIN_EVALUATION_BALANCE = new Prisma.Decimal(50);

export type BalanceTierConfig = {
  highBalanceThreshold: Prisma.Decimal;
  minProductPrice: Prisma.Decimal;
  /** Legacy field from SystemConfig; standard commission now uses STANDARD_* rates by product type. */
  commissionPercent: Prisma.Decimal;
  /** Normal-tier (below high-balance threshold) catalogue clamp — inclusive bounds. */
  normalMinProductPrice: Prisma.Decimal;
  normalMaxProductPrice: Prisma.Decimal;
  /** Upper cap for high-balance random General (see `highBalanceRandomGeneralPriceWhere`). */
  highBalanceGeneralMaxProductPrice: Prisma.Decimal;
};

export const DEFAULT_BALANCE_TIER: BalanceTierConfig = {
  highBalanceThreshold: new Prisma.Decimal(500),
  minProductPrice: new Prisma.Decimal(200),
  commissionPercent: new Prisma.Decimal(5),
  /** Align with MIN_EVALUATION_BALANCE — $50 wallet can receive a $50 General task. */
  normalMinProductPrice: MIN_EVALUATION_BALANCE,
  normalMaxProductPrice: new Prisma.Decimal(400),
  highBalanceGeneralMaxProductPrice: new Prisma.Decimal(25000),
};

export function balanceTierFromDbRow(
  row: {
    highBalanceThreshold: Prisma.Decimal | null;
    highBalanceMinProductPrice: Prisma.Decimal | null;
    highBalanceCommissionPercent: Prisma.Decimal | null;
    normalMinProductPrice?: Prisma.Decimal | null;
    normalMaxProductPrice?: Prisma.Decimal | null;
    highBalanceGeneralMaxProductPrice?: Prisma.Decimal | null;
  } | null
): BalanceTierConfig {
  if (!row) return DEFAULT_BALANCE_TIER;
  return {
    highBalanceThreshold: row.highBalanceThreshold ?? DEFAULT_BALANCE_TIER.highBalanceThreshold,
    minProductPrice: row.highBalanceMinProductPrice ?? DEFAULT_BALANCE_TIER.minProductPrice,
    commissionPercent: row.highBalanceCommissionPercent ?? DEFAULT_BALANCE_TIER.commissionPercent,
    normalMinProductPrice: row.normalMinProductPrice ?? DEFAULT_BALANCE_TIER.normalMinProductPrice,
    normalMaxProductPrice: row.normalMaxProductPrice ?? DEFAULT_BALANCE_TIER.normalMaxProductPrice,
    highBalanceGeneralMaxProductPrice:
      row.highBalanceGeneralMaxProductPrice ?? DEFAULT_BALANCE_TIER.highBalanceGeneralMaxProductPrice,
  };
}

export function shouldUseHighBalanceProductFilter(
  user: { isTrainingAccount?: boolean | null; balance: Prisma.Decimal },
  tier: BalanceTierConfig
): boolean {
  return !user.isTrainingAccount && user.balance.gte(tier.highBalanceThreshold);
}

/**
 * Inclusive [min, max] bounds for products a normal-tier evaluator should see.
 * Applied when `shouldUseHighBalanceProductFilter` is false — keeps the random
 * allocator on approachable small-ticket items instead of surfacing $1k+ products.
 */
export function normalTierProductPriceWhere(tier: BalanceTierConfig): {
  gte: Prisma.Decimal;
  lte: Prisma.Decimal;
} {
  return {
    gte: tier.normalMinProductPrice,
    lte: tier.normalMaxProductPrice,
  };
}

/** Hard ceiling (USD) for high-balance **General** random/catalogue. */
export const HIGH_BALANCE_GENERAL_CATALOG_MAX_USD = new Prisma.Decimal(1000);

function decimalMin(a: Prisma.Decimal, b: Prisma.Decimal): Prisma.Decimal {
  return a.lt(b) ? a : b;
}

/**
 * Normal-tier random pool: [normalMin, min(normalMax, balance)] inclusive.
 * A user with $50 balance may receive a $50 product; $70 balance up to $70, etc.
 */
export function normalTierRandomProductPriceWhere(
  tier: BalanceTierConfig,
  userBalance: Prisma.Decimal,
): { gte: Prisma.Decimal; lte: Prisma.Decimal } {
  const band = normalTierProductPriceWhere(tier);
  return {
    gte: band.gte,
    lte: decimalMin(band.lte, userBalance),
  };
}

/**
 * High-balance random **General** pool: above `minProductPrice`, upper bound is
 * `min(balance, highBalanceGeneralMaxProductPrice, HIGH_BALANCE_GENERAL_CATALOG_MAX_USD)` (inclusive).
 */
export function highBalanceRandomGeneralPriceWhere(
  tier: BalanceTierConfig,
  userBalance: Prisma.Decimal,
): { gt: Prisma.Decimal; lte: Prisma.Decimal } {
  const lte = decimalMin(
    decimalMin(userBalance, tier.highBalanceGeneralMaxProductPrice),
    HIGH_BALANCE_GENERAL_CATALOG_MAX_USD,
  );
  return {
    gt: tier.minProductPrice,
    lte,
  };
}

export function effectiveCommissionRatePercent(
  user: { isTrainingAccount?: boolean | null },
  _membershipLevelRef: unknown,
  productType: string,
): Prisma.Decimal {
  if (user.isTrainingAccount) {
    return productType === 'Premium'
      ? TRAINING_PREMIUM_COMMISSION_PERCENT
      : TRAINING_GENERAL_COMMISSION_PERCENT;
  }
  return productType === 'Premium'
    ? STANDARD_PREMIUM_COMMISSION_PERCENT
    : STANDARD_GENERAL_COMMISSION_PERCENT;
}

export function commissionFromPrice(price: Prisma.Decimal, ratePercent: Prisma.Decimal): Prisma.Decimal {
  return price.mul(ratePercent.div(100));
}

/**
 * Premium evaluation reward:
 * - If the user can cover the deduction immediately: `ratePercent` of **product price**.
 * - If the task goes pending / negative balance first: `ratePercent` of **shortfall**
 *   (deduction minus balance before the task), i.e. the portion they must fund later.
 */
export function premiumTaskCommission(opts: {
  productPrice: Prisma.Decimal;
  deduction: Prisma.Decimal;
  balanceBefore: Prisma.Decimal;
  willDefer: boolean;
  ratePercent: Prisma.Decimal;
}): Prisma.Decimal {
  const { productPrice, deduction, balanceBefore, willDefer, ratePercent } = opts;
  if (willDefer) {
    const shortfall = deduction.sub(balanceBefore);
    const base = shortfall.gt(0) ? shortfall : new Prisma.Decimal(0);
    return commissionFromPrice(base, ratePercent);
  }
  return commissionFromPrice(productPrice, ratePercent);
}

/**
 * Worker (B) always receives 100% of gross evaluation commission in their balance update.
 * If there is a direct referrer (A), they receive an additional 28% of gross (not taken from B).
 */
export function splitEvaluationReferralCommission(
  grossCommission: Prisma.Decimal,
  hasReferrer: boolean
): { childShare: Prisma.Decimal; referrerShare: Prisma.Decimal } {
  if (!hasReferrer || grossCommission.lte(0)) {
    return { childShare: grossCommission, referrerShare: new Prisma.Decimal(0) };
  }
  const referrerShare = grossCommission.mul(REFERRAL_EVALUATION_REFERRER_PERCENT.div(100));
  const childShare = grossCommission;
  return { childShare, referrerShare };
}
