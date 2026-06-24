import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import type { BalanceTierConfig } from "@/lib/commissionRates";
import {
  normalTierRandomProductPriceWhere,
  highBalanceRandomGeneralPriceWhere,
} from "@/lib/commissionRates";

/**
 * Product IDs already used in the current evaluation round (batch id), plus
 * the product currently held for an incomplete Standard evaluation.
 */
export async function getProductIdsUsedInEvaluationBatch(
  userId: string,
  evaluationBatchId: string,
): Promise<string[]> {
  const [orders, hold] = await Promise.all([
    prisma.order.findMany({
      where: { userId, evaluationBatchId },
      select: { productId: true },
    }),
    prisma.evaluationHold.findUnique({
      where: { userId },
      select: { productId: true },
    }),
  ]);
  const ids = new Set<string>();
  for (const o of orders) ids.add(o.productId);
  if (hold) ids.add(hold.productId);
  return Array.from(ids);
}

function pickRandom<T>(items: T[]): T | null {
  if (items.length === 0) return null;
  return items[Math.floor(Math.random() * items.length)]!;
}

/**
 * Random evaluation product: price at most balance (inclusive), tier rules, excludes batch-used IDs.
 */
export async function pickRandomEvaluationProduct(opts: {
  userBalance: Prisma.Decimal;
  tier: BalanceTierConfig;
  isHighBalance: boolean;
  forcePremium: boolean;
  excludeProductIds: string[];
}): Promise<
  | { product: NonNullable<Awaited<ReturnType<typeof prisma.product.findFirst>>> }
  | { error: string }
> {
  const { userBalance, tier, isHighBalance, forcePremium, excludeProductIds } =
    opts;

  const priceWhere = (() => {
    if (isHighBalance) {
      if (forcePremium) {
        return { lte: userBalance, gt: tier.minProductPrice };
      }
      const g = highBalanceRandomGeneralPriceWhere(tier, userBalance);
      return { lte: g.lte, gt: g.gt };
    }
    return normalTierRandomProductPriceWhere(tier, userBalance);
  })();

  const base: Prisma.ProductWhereInput = {
    status: "Active",
    stock: { gt: 0 },
    productType: forcePremium ? "Premium" : "General",
    price: priceWhere,
    ...(excludeProductIds.length > 0
      ? { id: { notIn: excludeProductIds } }
      : {}),
  };

  const candidates = await prisma.product.findMany({ where: base });
  const chosen = pickRandom(candidates);
  if (!chosen) {
    return {
      error:
        "No unique tasks left for you in this period under your current balance (product price must be at or below your balance, and no product repeats until the next batch/reset). Try a higher balance or wait for reset.",
    };
  }
  return { product: chosen };
}
