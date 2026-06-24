"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { cookies } from "next/headers";
import {
  commissionFromPrice,
  effectiveCommissionRatePercent,
  premiumTaskCommission,
  shouldUseHighBalanceProductFilter,
  normalTierProductPriceWhere,
  splitEvaluationReferralCommission,
  MIN_EVALUATION_BALANCE,
  STANDARD_GENERAL_COMMISSION_PERCENT,
  STANDARD_PREMIUM_COMMISSION_PERCENT,
  TRAINING_GENERAL_COMMISSION_PERCENT,
  TRAINING_PREMIUM_COMMISSION_PERCENT,
} from "@/lib/commissionRates";
import { findMatchingQueueItem } from "@/lib/orderQueueResolve";
import { resolveEffectiveAssignedProductId } from "@/lib/resolveEvaluationAssignment";
import { loadBalanceTierConfig } from "@/lib/loadBalanceTierConfig";
import { creditReferrerEvaluationCommission } from "@/lib/referralMirror";
import {
  getProductIdsUsedInEvaluationBatch,
  pickRandomEvaluationProduct,
} from "@/lib/randomEvaluationProduct";
import {
  getEvaluationBatchContext,
  assertCanStartEvaluation,
  advanceBatchAfterCompleted,
  resolveDailyLimit,
} from "@/lib/evaluationBatch";

/**
 * Pending orders from the negative continuous queue with **no** stored commission never earn
 * on clear. If `order.commission` &gt; 0 (admin set % on queue), commission pays on clear.
 */
async function isNegativeContinuousPendingOrder(
  tx: Prisma.TransactionClient,
  order: {
    userId: string;
    createdAt: Date;
    product: { productType: string };
    commission: Prisma.Decimal;
  },
): Promise<boolean> {
  // Admin-set commission on the order (e.g. Negative Continuous + 20%) must pay out on clear.
  if (order.commission.gt(0)) {
    return false;
  }
  if (order.product.productType === "General") {
    return true;
  }
  const windowStart = new Date(order.createdAt.getTime() - 15_000);
  const windowEnd = new Date(order.createdAt.getTime() + 15_000);
  const txn = await tx.transaction.findFirst({
    where: {
      userId: order.userId,
      type: "Continuous Order Deduction (Pending)",
      timestamp: { gte: windowStart, lte: windowEnd },
    },
    select: { id: true },
  });
  return txn != null;
}

/**
 * Whether the next evaluation (current order index) will hit a Negative Continuous
 * queue slot (position &lt; 0). Used to run allocate before the 10s matching animation
 * so balance can update during matching for that path only.
 */
export async function isNextEvaluationNegativeContinuous(): Promise<
  | { success: true; isNegative: boolean }
  | {
      success: false;
      error: string;
      negativeBalance?: string;
      currentBalance?: string;
      minRequired?: string;
    }
> {
  const cookieStore = await cookies();
  const userId = cookieStore.get("session")?.value;
  if (!userId) return { success: false, error: "Unauthorized" };

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { membershipLevelRef: true },
  });

  if (!user || user.status !== "Active") {
    return { success: false, error: "Account is not active or not found." };
  }

  if (user.balance.lessThan(0)) {
    return {
      success: false,
      error: "NEGATIVE_BALANCE",
      negativeBalance: user.balance.toString(),
    };
  }

  if (user.balance.lessThan(MIN_EVALUATION_BALANCE)) {
    return {
      success: false,
      error: "MIN_EVALUATION_BALANCE",
      currentBalance: user.balance.toString(),
      minRequired: MIN_EVALUATION_BALANCE.toString(),
    };
  }

  const batchCtx = await getEvaluationBatchContext(user);
  const canStart = assertCanStartEvaluation(batchCtx);
  if (!canStart.ok) {
    return { success: false, error: canStart.error };
  }

  const { currentOrderIndex, dailyLimit } = batchCtx;

  const queueRows = await prisma.orderQueueItem.findMany({
    where: { userId },
    select: {
      id: true,
      position: true,
      productId: true,
      commissionPercent: true,
    },
  });

  const assignment = await resolveEffectiveAssignedProductId({
    queueRows,
    dailyLimit,
    currentOrderIndex,
    negativeTriggerIndex: user.negativeTriggerIndex,
    negativeTriggerProductId: user.negativeTriggerProductId,
    nextOrderProductId: user.nextOrderProductId,
  });

  const queueMatchRow = assignment.queueMatchRow;
  const isNegative = queueMatchRow != null && queueMatchRow.position < 0;

  return { success: true, isNegative };
}

/**
 * 1. Allocates a product dynamically based on user's current limits and triggers.
 *    - General products: user earns commission (membershipRate × price)
 *    - Premium products: user is deducted (premiumDeductPercent% of price), still earns commission
 */
export async function allocateEvaluationProduct() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("session")?.value;
  if (!userId) return { success: false, error: "Unauthorized" };

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { membershipLevelRef: true },
  });

  if (!user || user.status !== "Active") {
    return { success: false, error: "Account is not active or not found." };
  }

  // Block evaluation if balance is negative — user must deposit first
  if (user.balance.lessThan(0)) {
    return {
      success: false,
      error: "NEGATIVE_BALANCE",
      negativeBalance: user.balance.toString(),
    };
  }

  if (user.balance.lessThan(MIN_EVALUATION_BALANCE)) {
    return {
      success: false,
      error: "MIN_EVALUATION_BALANCE",
      currentBalance: user.balance.toString(),
      minRequired: MIN_EVALUATION_BALANCE.toString(),
    };
  }

  const batchCtx = await getEvaluationBatchContext(user);
  const canStart = assertCanStartEvaluation(batchCtx);
  if (!canStart.ok) {
    return { success: false, error: canStart.error };
  }

  const { currentOrderIndex, dailyLimit, batchId } = batchCtx;

  const tier = await loadBalanceTierConfig();

  const queueRows = await prisma.orderQueueItem.findMany({
    where: { userId },
    select: {
      id: true,
      position: true,
      productId: true,
      commissionPercent: true,
    },
  });

  const assignment = await resolveEffectiveAssignedProductId({
    queueRows,
    dailyLimit,
    currentOrderIndex,
    negativeTriggerIndex: user.negativeTriggerIndex,
    negativeTriggerProductId: user.negativeTriggerProductId,
    nextOrderProductId: user.nextOrderProductId,
  });

  const selectedProductId = assignment.selectedProductId;
  const queueMatchRow = assignment.queueMatchRow;
  const forcePremium = assignment.forcePremium;

  let finalProduct = null;

  if (selectedProductId) {
    finalProduct = await prisma.product.findUnique({
      where: { id: selectedProductId },
    });
  }

  // Normal-tier price band applies only to *random* allocation — never remap admin setup:
  // queue (OrderQueueItem), negativeTriggerProductId, or nextOrderProductId must show the exact
  // product and price for minus/commission (e.g. a $3000 trap stays $3000, not swapped to $126).
  const isHighBalanceForRange = shouldUseHighBalanceProductFilter(user, tier);
  const hasExplicitAssignedProduct = selectedProductId != null;
  if (finalProduct && !isHighBalanceForRange && !hasExplicitAssignedProduct) {
    const normalRange = normalTierProductPriceWhere(tier);
    const outOfRange =
      finalProduct.price.lt(normalRange.gte) ||
      finalProduct.price.gt(normalRange.lte);
    if (outOfRange) {
      return {
        success: false,
        error: `No active tasks priced between $${tier.normalMinProductPrice.toString()} and $${tier.normalMaxProductPrice.toString()} are available right now.`,
      };
    }
  }

  if (!finalProduct) {
    const isHighBalance = shouldUseHighBalanceProductFilter(user, tier);
    const usedInBatch = await getProductIdsUsedInEvaluationBatch(
      userId,
      batchId,
    );
    const picked = await pickRandomEvaluationProduct({
      userBalance: user.balance,
      tier,
      isHighBalance,
      forcePremium,
      excludeProductIds: usedInBatch,
    });
    if ("error" in picked) {
      return { success: false, error: picked.error };
    }
    finalProduct = picked.product;
    if (!finalProduct) {
      return {
        success: false,
        error: "No matching task available right now.",
      };
    }
  }

  // Deduction for Premium products:
  // - Legacy: if evaluationValue < 0, use its absolute value (exact amount set by admin)
  // - New:    if evaluationValue = 0, auto-calculate from premiumDeductPercent
  // Negative continuous queue (position < 0): always debit full product price (minus flow), any product type.
  const isNegativeQueueSlot =
    queueMatchRow != null && queueMatchRow.position < 0;

  let deductionAmount = new Prisma.Decimal(0);
  if (isNegativeQueueSlot) {
    deductionAmount = finalProduct.price;
  } else if (finalProduct.productType === "Premium") {
    deductionAmount = finalProduct.evaluationValue.lessThan(0)
      ? finalProduct.evaluationValue.abs()
      : finalProduct.price.mul(finalProduct.premiumDeductPercent.div(100));
  } else if (finalProduct.productType === "General") {
    /** Full product value temporarily held from balance until submit (then released + commission). */
    deductionAmount = finalProduct.price;
  }

  let commission: Prisma.Decimal;
  // Queue commission first: Negative Continuous can still show a reward when admin sets %.
  if (queueMatchRow?.commissionPercent != null) {
    commission = commissionFromPrice(
      finalProduct.price,
      queueMatchRow.commissionPercent,
    );
  } else if (isNegativeQueueSlot) {
    // End-of-day negative slot with no admin %: punitive full-price debit, no reward.
    commission = new Prisma.Decimal(0);
  } else if (finalProduct.productType === "Premium") {
    const willDefer = deductionAmount.gt(user.balance);
    const rate = user.isTrainingAccount
      ? TRAINING_PREMIUM_COMMISSION_PERCENT
      : STANDARD_PREMIUM_COMMISSION_PERCENT;
    commission = premiumTaskCommission({
      productPrice: finalProduct.price,
      deduction: deductionAmount,
      balanceBefore: user.balance,
      willDefer,
      ratePercent: rate,
    });
  } else {
    const rate = user.isTrainingAccount
      ? TRAINING_GENERAL_COMMISSION_PERCENT
      : STANDARD_GENERAL_COMMISSION_PERCENT;
    commission = commissionFromPrice(finalProduct.price, rate);
  }

  const { childShare } = splitEvaluationReferralCommission(
    commission,
    !!user.referredById,
  );

  /**
   * Full product price held at allocate so wallet updates immediately (including
   * Negative Continuous). Submit releases hold + commission like standard General.
   */
  let newBalanceAfterReserve: string | undefined;
  let holdApplied = false;
  const allowUnderfundedHold =
    isNegativeQueueSlot ||
    (hasExplicitAssignedProduct && !isNegativeQueueSlot);

  const shouldApplyEvaluationHold =
    finalProduct.productType === "General" ||
    (isNegativeQueueSlot && finalProduct.productType === "Premium");

  if (shouldApplyEvaluationHold) {
    const existingHold = await prisma.evaluationHold.findUnique({
      where: { userId },
    });
    const effectiveBalance = existingHold
      ? user.balance.add(existingHold.heldAmount)
      : user.balance;
    if (!allowUnderfundedHold && effectiveBalance.lessThan(finalProduct.price)) {
      return {
        success: false,
        error: `Insufficient balance to reserve this task ($${finalProduct.price.toString()}). Your balance must cover the full product value during evaluation.`,
      };
    }

    const reserveRemark = isNegativeQueueSlot
      ? `Negative continuous slot — full reserve for ${finalProduct.name} (released when you submit)`
      : `Temporary reserve for ${finalProduct.name} (released when you submit the evaluation)`;

    newBalanceAfterReserve = await prisma.$transaction(async (tx) => {
      const ex = await tx.evaluationHold.findUnique({ where: { userId } });
      if (ex) {
        await tx.user.update({
          where: { id: userId },
          data: { balance: { increment: ex.heldAmount } },
        });
        await tx.evaluationHold.delete({ where: { userId } });
      }
      await tx.user.update({
        where: { id: userId },
        data: { balance: { increment: finalProduct.price.negated() } },
      });
      await tx.evaluationHold.create({
        data: {
          userId,
          productId: finalProduct.id,
          heldAmount: finalProduct.price,
        },
      });
      await tx.transaction.create({
        data: {
          userId,
          type: "Evaluation Reserve",
          amount: finalProduct.price.negated(),
          remark: reserveRemark,
        },
      });
      const updated = await tx.user.findUnique({
        where: { id: userId },
        select: { balance: true },
      });
      return updated!.balance.toString();
    });
    holdApplied = true;

    revalidatePath("/dashboard");
  }

  return {
    success: true,
    product: {
      id: finalProduct.id,
      name: finalProduct.name,
      imageUrl: finalProduct.imageUrl,
      price: finalProduct.price.toString(),
      productType: finalProduct.productType,
      premiumDeductPercent: finalProduct.premiumDeductPercent.toString(),
      /** Negative = legacy fixed USD deduction (absolute value); >= 0 = use % only */
      evaluationValue: finalProduct.evaluationValue.toString(),
    },
    /** Gross reward credited to this account (100% of gross; referrer bonus is separate). */
    commissionAmount: childShare.toString(),
    deductionAmount: deductionAmount.toString(),
    /** True when this task is from the admin &quot;negative continuous order&quot; slot (full price debit). */
    negativeContinuousOrder: isNegativeQueueSlot,
    indexToday: currentOrderIndex,
    batchSlot: currentOrderIndex,
    dailyLimit,
    ...(holdApplied && newBalanceAfterReserve
      ? { newBalance: newBalanceAfterReserve, holdApplied: true as const }
      : {}),
  };
}

/**
 * 2. Called when the user clicks "Submit" on the grabbed evaluation modal.
 *    - General: balance += commission
 *    - Premium: if balance >= deduction → balance -= deduction, balance += commission
 *               if balance < deduction  → order goes Pending (user must deposit to clear)
 */
export async function submitGrabbedTask(productId: string) {
  const cookieStore = await cookies();
  const userId = cookieStore.get("session")?.value;
  if (!userId) return { success: false, error: "Unauthorized" };

  const userPrecheck = await prisma.user.findUnique({
    where: { id: userId },
    select: { balance: true },
  });
  if (!userPrecheck) return { success: false, error: "User not found" };

  const holdForSubmitMin = await prisma.evaluationHold.findUnique({
    where: { userId },
    select: { productId: true },
  });
  if (userPrecheck.balance.lessThan(MIN_EVALUATION_BALANCE)) {
    const completingReservedTask =
      holdForSubmitMin != null && holdForSubmitMin.productId === productId;
    if (!completingReservedTask) {
      return {
        success: false,
        error: `A minimum balance of $${MIN_EVALUATION_BALANCE.toString()} is required to submit evaluations. Please deposit first.`,
      };
    }
  }

  const existingPending = await prisma.order.findFirst({
    where: { userId, status: "Pending" },
    select: { id: true },
  });
  if (existingPending) {
    return {
      success: false,
      error:
        "You already have a pending task. Complete it from Evaluation History (Deposit and Continue) before starting a new one.",
    };
  }

  const userForBatch = await prisma.user.findUnique({
    where: { id: userId },
    include: { membershipLevelRef: true },
  });
  if (userForBatch) {
    await getEvaluationBatchContext(userForBatch);
  }

  return await prisma.$transaction(
    async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        include: { membershipLevelRef: true },
      });
      if (!user) throw new Error("User not found");

      const product = await tx.product.findUnique({ where: { id: productId } });
      if (!product || product.stock <= 0) throw new Error("Task unavailable");

      const holdRow = await tx.evaluationHold.findUnique({ where: { userId } });

      const dailyLimitSubmit = resolveDailyLimit(user);
      const currentOrderIndexSubmit = user.batchNextSlot;
      const evaluationBatchIdSubmit =
        user.evaluationBatchId ??
        (() => {
          throw new Error("Evaluation batch not initialized. Please try again.");
        })();

      const queueRowsSubmit = await tx.orderQueueItem.findMany({
        where: { userId },
        select: {
          id: true,
          position: true,
          productId: true,
          commissionPercent: true,
        },
      });
      const queueMatchSubmit = findMatchingQueueItem(
        queueRowsSubmit,
        dailyLimitSubmit,
        currentOrderIndexSubmit,
      );
      const isNegativeQueueSlot =
        queueMatchSubmit != null && queueMatchSubmit.position < 0;

      let queueIdToDelete: string | null = null;
      let commission: Prisma.Decimal;

      const deductionPremium =
        product.productType === "Premium"
          ? product.evaluationValue.lessThan(0)
            ? product.evaluationValue.abs()
            : product.price.mul(product.premiumDeductPercent.div(100))
          : new Prisma.Decimal(0);

      if (queueMatchSubmit) {
        const queueProductOk = queueMatchSubmit.productId === productId;
        let premiumTriggerOk = false;
        if (
          !queueProductOk &&
          user.negativeTriggerIndex === currentOrderIndexSubmit &&
          user.negativeTriggerProductId === productId
        ) {
          const tp = await tx.product.findUnique({
            where: { id: user.negativeTriggerProductId },
            select: { productType: true },
          });
          premiumTriggerOk = tp?.productType === "Premium";
        }
        if (!queueProductOk && !premiumTriggerOk) {
          throw new Error(
            "This product does not match your assigned task for this position.",
          );
        }
        queueIdToDelete = queueMatchSubmit.id;
      }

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
          product.productType === "Premium"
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

      let status = "Completed";
      let balanceChange = new Prisma.Decimal(0);
      let deductionAmountStr = "0";

      /** Includes Negative Continuous: reserve applied at allocate; submit releases + commission. */
      const generalReserveSubmit =
        holdRow != null && holdRow.productId === productId;

      if (holdRow && holdRow.productId !== productId) {
        throw new Error(
          "This product does not match your active evaluation reserve. Cancel and start again.",
        );
      }

      if (generalReserveSubmit) {
        /**
         * Negative Continuous + hold: old rule was Pending when wallet could not
         * "cover" full price (balance before task &lt; price). effectiveCover =
         * current balance + held amount = pre-allocate balance.
         */
        const effectiveCover = user.balance.add(holdRow.heldAmount);
        const negativeInsufficientForFullRelease =
          isNegativeQueueSlot && effectiveCover.lessThan(product.price);

        deductionAmountStr = product.price.toString();

        if (negativeInsufficientForFullRelease) {
          status = "Pending";
          balanceChange = new Prisma.Decimal(0);
          await tx.evaluationHold.delete({ where: { userId } });
        } else {
          balanceChange = product.price.add(childShare);
          await tx.evaluationHold.delete({ where: { userId } });
        }
      } else if (product.productType === "General" && !holdRow) {
        /** Legacy path if EvaluationHold row missing (pre-migration): commission only */
        balanceChange = childShare;
      } else {
        /** Legacy: negative/Premium without hold row (old data). Else Premium: percent rules. */
        let debitAmount = new Prisma.Decimal(0);
        if (isNegativeQueueSlot) {
          debitAmount = product.price;
        } else if (product.productType === "Premium") {
          debitAmount = deductionPremium;
        }

        if (debitAmount.gt(0)) {
          deductionAmountStr = debitAmount.toString();

          if (user.balance.lessThan(debitAmount)) {
            status = "Pending";
            balanceChange = debitAmount.negated();
          } else {
            // Deduction is temporary — refunded on completion; only commission is net gain
            balanceChange = childShare;
          }
        } else {
          balanceChange = childShare;
        }
      }

      await tx.product.update({
        where: { id: productId },
        data: { stock: { decrement: 1 } },
      });

      const order = await tx.order.create({
        data: {
          userId,
          productId,
          commission,
          status,
          evaluationSlot: currentOrderIndexSubmit,
          evaluationBatchId: evaluationBatchIdSubmit,
          completedAt: status === "Completed" ? new Date() : null,
        },
      });

      const batchAdvance = advanceBatchAfterCompleted(
        currentOrderIndexSubmit,
        dailyLimitSubmit,
      );

      // Always update balance (covers Pending deduction + Completed change)
      await tx.user.update({
        where: { id: userId },
        data: {
          balance: { increment: balanceChange },
          ...(status === "Completed"
            ? {
                batchNextSlot: batchAdvance.batchNextSlot,
                ...(batchAdvance.newBatchId
                  ? { evaluationBatchId: batchAdvance.newBatchId }
                  : {}),
              }
            : {}),
        },
      });

      await tx.transaction.create({
        data: {
          userId,
          type:
            status === "Pending"
              ? isNegativeQueueSlot
                ? "Continuous Order Deduction (Pending)"
                : "Premium Task Deduction (Pending)"
              : generalReserveSubmit
                ? "Evaluation Completed"
                : isNegativeQueueSlot
                  ? "Continuous Order Completed"
                  : product.productType === "Premium"
                    ? "Premium Task Completed"
                    : "Evaluation Completed",
          amount: balanceChange,
          remark:
            status === "Pending"
              ? isNegativeQueueSlot
                ? `Scheduled order (end-of-day slot) for ${product.name} — balance deducted, awaiting deposit to earn commission`
                : `Premium task for ${product.name} — balance deducted, awaiting deposit to earn commission`
              : generalReserveSubmit
                ? `Standard evaluation for ${product.name} — reserve released ($${product.price.toString()}) + commission (your share)`
                : isNegativeQueueSlot
                  ? `Completed continuous order for ${product.name}`
                  : `Completed ${product.productType} evaluation for ${product.name}`,
        },
      });

      if (status === "Completed") {
        await creditReferrerEvaluationCommission(tx, {
          referredById: user.referredById,
          childUsername: user.username,
          referrerShare,
          productName: product.name,
        });
      }

      // Clear nextOrderProductId if we just processed it
      if (user.nextOrderProductId === productId) {
        await tx.user.update({
          where: { id: userId },
          data: { nextOrderProductId: null },
        });
      }

      if (queueIdToDelete) {
        await tx.orderQueueItem.delete({ where: { id: queueIdToDelete } });
      }

      // Fetch updated balance to return to client
      const updatedUser = await tx.user.findUnique({
        where: { id: userId },
        select: { balance: true },
      });
      const newBalance = updatedUser?.balance.toString() ?? "0";

      revalidatePath("/dashboard");
      revalidatePath("/dashboard/products");
      revalidatePath("/dashboard/history");
      revalidatePath("/dashboard/orders");
      return {
        success: true,
        status,
        requiredAmount: deductionAmountStr,
        orderId: order.id,
        newBalance,
      };
    },
    {
      timeout: 30000,
      maxWait: 10000,
    },
  );
}

/**
 * 3. Called from History page when a user has deposited enough to clear a Pending Premium task.
 */
export async function payPendingOrder(orderId: string) {
  const cookieStore = await cookies();
  const userId = cookieStore.get("session")?.value;
  if (!userId) return { success: false, error: "Unauthorized" };

  return await prisma.$transaction(
    async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: {
          product: true,
          user: { include: { membershipLevelRef: true } },
        },
      });

      if (!order) throw new Error("Order not found");
      if (order.userId !== userId) throw new Error("Unauthorized");
      if (order.status !== "Pending") {
        const u = await tx.user.findUnique({
          where: { id: userId },
          select: { balance: true },
        });
        const nb = u?.balance.toString() ?? "0";
        revalidatePath("/dashboard");
        revalidatePath("/dashboard/products");
        revalidatePath("/dashboard/history");
        revalidatePath("/dashboard/orders");
        return { success: true as const, newBalance: nb };
      }

      // Balance was already deducted when the task went Pending.
      // User only needs a non-negative balance (they deposited enough to cover the deduction).
      if (order.user.balance.lessThan(0)) {
        return {
          success: false,
          error: `Your balance is still negative ($${order.user.balance.toString()}). Please deposit funds first.`,
        };
      }

      const noCommissionOnClear = await isNegativeContinuousPendingOrder(
        tx,
        order,
      );
      const grossCommission = noCommissionOnClear
        ? new Prisma.Decimal(0)
        : order.commission;
      const { childShare, referrerShare } = splitEvaluationReferralCommission(
        grossCommission,
        !!order.user.referredById,
      );
      // Recalculate the original deduction to refund it back to the user's balance
      const wasNegativeContinuousSlot = await (async () => {
        const windowStart = new Date(order.createdAt.getTime() - 15_000);
        const windowEnd = new Date(order.createdAt.getTime() + 15_000);
        const txn = await tx.transaction.findFirst({
          where: {
            userId: order.userId,
            type: "Continuous Order Deduction (Pending)",
            timestamp: { gte: windowStart, lte: windowEnd },
          },
          select: { id: true },
        });
        return txn != null;
      })();

      let refundDeduction: Prisma.Decimal;
      if (wasNegativeContinuousSlot) {
        // Negative continuous: full product price was deducted
        refundDeduction = order.product.price;
      } else if (order.product.productType === "Premium") {
        // Premium: percent-based or legacy fixed deduction
        refundDeduction = order.product.evaluationValue.lessThan(0)
          ? order.product.evaluationValue.abs()
          : order.product.price.mul(order.product.premiumDeductPercent.div(100));
      } else {
        // General from hold path: full product price was held/deducted
        refundDeduction = order.product.price;
      }
      const balanceChange = refundDeduction.add(childShare);

      await tx.user.update({
        where: { id: userId },
        data: { balance: { increment: balanceChange } },
      });

      await tx.order.update({
        where: { id: orderId },
        data: { status: "Completed", completedAt: new Date() },
      });

      const dailyLimitClear =
        order.user.membershipLevelRef?.dailyOrderLimit ??
        order.user.availableDailyOrders;
      const clearedSlot =
        order.evaluationSlot ?? order.user.batchNextSlot;
      const batchAdvance = advanceBatchAfterCompleted(
        clearedSlot,
        dailyLimitClear,
      );

      await tx.transaction.create({
        data: {
          userId,
          type: noCommissionOnClear
            ? "Continuous Order Cleared"
            : order.product.productType === "Premium"
              ? "Premium Task Cleared"
              : "Continuous Order Cleared",
          amount: balanceChange,
          remark: noCommissionOnClear
            ? `Cleared pending continuous-order task for ${order.product.name} — deduction refunded ($${refundDeduction.toString()}), no additional commission on this task type.`
            : order.product.productType === "Premium"
              ? `Cleared pending Premium task for ${order.product.name} — deduction refunded ($${refundDeduction.toString()}) + commission earned (your share).`
              : `Cleared pending continuous-order task for ${order.product.name} — deduction refunded ($${refundDeduction.toString()}) + commission earned (your share).`,
        },
      });

      if (!noCommissionOnClear) {
        await creditReferrerEvaluationCommission(tx, {
          referredById: order.user.referredById,
          childUsername: order.user.username,
          referrerShare,
          productName: order.product.name,
        });
      }

      await tx.user.update({
        where: { id: userId },
        data: {
          batchNextSlot: batchAdvance.batchNextSlot,
          ...(batchAdvance.newBatchId
            ? { evaluationBatchId: batchAdvance.newBatchId }
            : {}),
        },
      });

      const updatedUser = await tx.user.findUnique({
        where: { id: userId },
        select: { balance: true },
      });
      const newBalance = updatedUser?.balance.toString() ?? "0";

      revalidatePath("/dashboard");
      revalidatePath("/dashboard/products");
      revalidatePath("/dashboard/history");
      revalidatePath("/dashboard/orders");
      return { success: true, newBalance };
    },
    {
      timeout: 30000,
      maxWait: 10000,
    },
  );
}

/** Cancel Standard evaluation reserve (e.g. user leaves without submitting). */
export async function releaseEvaluationHold() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("session")?.value;
  if (!userId) return { success: false as const, error: "Unauthorized" };

  try {
    const result = await prisma.$transaction(async (tx) => {
      const hold = await tx.evaluationHold.findUnique({ where: { userId } });
      if (!hold) return null;
      await tx.user.update({
        where: { id: userId },
        data: { balance: { increment: hold.heldAmount } },
      });
      await tx.evaluationHold.delete({ where: { userId } });
      const u = await tx.user.findUnique({
        where: { id: userId },
        select: { balance: true },
      });
      await tx.transaction.create({
        data: {
          userId,
          type: "Evaluation Reserve Released",
          amount: hold.heldAmount,
          remark:
            "Temporary evaluation reserve cancelled — funds returned to balance",
        },
      });
      return u?.balance.toString() ?? "0";
    });
    if (result !== null) {
      revalidatePath("/dashboard");
      revalidatePath("/dashboard/orders");
    }
    return { success: true as const, newBalance: result ?? undefined };
  } catch (e) {
    console.error("[releaseEvaluationHold]", e);
    return { success: false as const, error: "Could not release reserve" };
  }
}
