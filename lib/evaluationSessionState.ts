import prisma from '@/lib/prisma';
import { Prisma } from '@prisma/client';
import { findMatchingQueueItem, type QueueRow } from '@/lib/orderQueueResolve';
import { getEvaluationBatchContext } from '@/lib/evaluationBatch';
import {
  commissionFromPrice,
  effectiveCommissionRatePercent,
  premiumTaskCommission,
  splitEvaluationReferralCommission,
} from '@/lib/commissionRates';

export type EvaluationSessionProductPayload = {
  id: string;
  name: string;
  imageUrl: string | null;
  price: string;
  productType: string;
  premiumDeductPercent: string;
  evaluationValue: string;
};

/**
 * Single source of truth for evaluation UI + GET /api/dashboard/evaluation-state.
 * Wallet balance and hold are separate; computedDisplayBalance is display-only (never persisted).
 */
export type EvaluationSessionStateDTO = {
  balance: string;
  hold: null | { productId: string; heldAmount: string };
  product: null | EvaluationSessionProductPayload;
  expectedGrossCommission: string;
  expectedChildShare: string;
  expectedReferrerShare: string;
  deductionAmount: string;
  negativeContinuousOrder: boolean;
  holdApplied: boolean;
  /** wallet + held when wallet >= 0 — UI only */
  computedDisplayBalance: string | null;
};

export async function getEvaluationSessionState(
  userId: string,
): Promise<EvaluationSessionStateDTO> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { membershipLevelRef: true },
  });
  if (!user) {
    throw new Error('User not found');
  }

  const batchCtx = await getEvaluationBatchContext(user);

  const hold = await prisma.evaluationHold.findUnique({
    where: { userId },
  });

  const balance = user.balance.toString();

  const empty: EvaluationSessionStateDTO = {
    balance,
    hold: null,
    product: null,
    expectedGrossCommission: '0',
    expectedChildShare: '0',
    expectedReferrerShare: '0',
    deductionAmount: '0',
    negativeContinuousOrder: false,
    holdApplied: false,
    computedDisplayBalance: null,
  };

  if (!hold) {
    return empty;
  }

  const product = await prisma.product.findUnique({
    where: { id: hold.productId },
  });

  const { currentOrderIndex, dailyLimit } = batchCtx;

  const queueRows: QueueRow[] = await prisma.orderQueueItem.findMany({
    where: { userId },
    select: {
      id: true,
      position: true,
      productId: true,
      commissionPercent: true,
    },
  });

  const queueMatchSubmit = findMatchingQueueItem(
    queueRows,
    dailyLimit,
    currentOrderIndex,
  );
  const isNegativeQueueSlot =
    queueMatchSubmit != null && queueMatchSubmit.position < 0;

  if (!product) {
    return {
      ...empty,
      hold: {
        productId: hold.productId,
        heldAmount: hold.heldAmount.toString(),
      },
      holdApplied: true,
    };
  }

  const deductionPremium =
    product.productType === 'Premium'
      ? product.evaluationValue.lessThan(0)
        ? product.evaluationValue.abs()
        : product.price.mul(product.premiumDeductPercent.div(100))
      : new Prisma.Decimal(0);

  let commission: Prisma.Decimal;

  if (queueMatchSubmit?.commissionPercent != null) {
    commission = commissionFromPrice(
      product.price,
      queueMatchSubmit.commissionPercent,
    );
  } else if (isNegativeQueueSlot) {
    commission = new Prisma.Decimal(0);
  } else {
    const rate = effectiveCommissionRatePercent(
      user,
      user.membershipLevelRef,
      product.productType,
    );
    commission =
      product.productType === 'Premium'
        ? premiumTaskCommission({
            productPrice: product.price,
            deduction: deductionPremium,
            balanceBefore: user.balance,
            willDefer: user.balance.lessThan(deductionPremium),
            ratePercent: rate,
          })
        : commissionFromPrice(product.price, rate);
  }

  const { childShare, referrerShare } = splitEvaluationReferralCommission(
    commission,
    !!user.referredById,
  );

  let deductionAmount: Prisma.Decimal;
  if (isNegativeQueueSlot) {
    deductionAmount = product.price;
  } else if (product.productType === 'Premium') {
    deductionAmount = product.evaluationValue.lessThan(0)
      ? product.evaluationValue.abs()
      : product.price.mul(product.premiumDeductPercent.div(100));
  } else {
    deductionAmount = product.price;
  }

  const computedDisplayBalance = user.balance.gte(0)
    ? user.balance.add(hold.heldAmount).toString()
    : null;

  return {
    balance,
    hold: {
      productId: hold.productId,
      heldAmount: hold.heldAmount.toString(),
    },
    product: {
      id: product.id,
      name: product.name,
      imageUrl: product.imageUrl,
      price: product.price.toString(),
      productType: product.productType,
      premiumDeductPercent: product.premiumDeductPercent.toString(),
      evaluationValue: product.evaluationValue.toString(),
    },
    expectedGrossCommission: commission.toString(),
    expectedChildShare: childShare.toString(),
    expectedReferrerShare: referrerShare.toString(),
    deductionAmount: deductionAmount.toString(),
    negativeContinuousOrder: isNegativeQueueSlot,
    holdApplied: true,
    computedDisplayBalance,
  };
}
