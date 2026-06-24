"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import {
  commissionFromPrice,
  effectiveCommissionRatePercent,
  premiumTaskCommission,
  shouldUseHighBalanceProductFilter,
  normalTierRandomProductPriceWhere,
  highBalanceRandomGeneralPriceWhere,
  splitEvaluationReferralCommission,
} from "@/lib/commissionRates";
import { loadBalanceTierConfig } from "@/lib/loadBalanceTierConfig";
import { creditReferrerEvaluationCommission } from "@/lib/referralMirror";
import {
  getEvaluationBatchContext,
  assertCanStartEvaluation,
} from "@/lib/evaluationBatch";

export async function getAvailableOrders(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user || user.status !== "Active") {
    throw new Error("Account must be active to view orders.");
  }

  const tier = await loadBalanceTierConfig();
  const isHighBalance = shouldUseHighBalanceProductFilter(user, tier);
  /** Align with evaluation: products priced at or below current balance (inclusive). */
  const where: Prisma.ProductWhereInput = {
    status: "Active",
    stock: { gt: 0 },
    ...(isHighBalance
      ? {
          OR: [
            {
              productType: "Premium",
              price: { lte: user.balance, gt: tier.minProductPrice },
            },
            {
              productType: "General",
              price: {
                ...highBalanceRandomGeneralPriceWhere(tier, user.balance),
              },
            },
          ],
        }
      : {
          price: normalTierRandomProductPriceWhere(tier, user.balance),
        }),
  };

  const products = await prisma.product.findMany({
    where,
    take: 10,
  });

  return products;
}

/**
 * Accept an order from /dashboard/orders page.
 * - General product → completed immediately, user earns commission
 * - Premium product → if balance sufficient: deduct + earn commission (Completed)
 *                     if balance insufficient: order goes Pending (user must deposit)
 */
export async function acceptOrder(userId: string, productId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { membershipLevelRef: true },
  });

  if (!user || user.status !== "Active") {
    throw new Error("Unauthorized or inactive account");
  }

  const batchCtx = await getEvaluationBatchContext(user);
  const canStart = assertCanStartEvaluation(batchCtx);
  if (!canStart.ok) {
    throw new Error(canStart.error);
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || product.stock <= 0)
    throw new Error("Product not found or unavailable");

  if (product.price.gt(user.balance)) {
    throw new Error(
      "Product price must be at or below your current balance.",
    );
  }

  const tier = await loadBalanceTierConfig();
  if (shouldUseHighBalanceProductFilter(user, tier)) {
    if (product.productType === "General") {
      const g = highBalanceRandomGeneralPriceWhere(tier, user.balance);
      if (!product.price.gt(g.gt) || product.price.gt(g.lte)) {
        throw new Error(
          "This product is not available for your current balance tier.",
        );
      }
    } else if (!product.price.gt(tier.minProductPrice)) {
      throw new Error(
        "This product is not available for your current balance tier.",
      );
    }
  } else if (
    product.price.lt(tier.normalMinProductPrice) ||
    product.price.gt(tier.normalMaxProductPrice)
  ) {
    throw new Error(
      `This product is outside the allowed price range ($${tier.normalMinProductPrice.toString()}–$${tier.normalMaxProductPrice.toString()}) for your current balance tier.`,
    );
  }

  const deduction =
    product.productType === "Premium"
      ? product.evaluationValue.lessThan(0)
        ? product.evaluationValue.abs()
        : product.price.mul(product.premiumDeductPercent.div(100))
      : new Prisma.Decimal(0);

  const commissionRate = effectiveCommissionRatePercent(
    user,
    user.membershipLevelRef,
    product.productType,
  );
  const commission =
    product.productType === "Premium"
      ? premiumTaskCommission({
          productPrice: product.price,
          deduction,
          balanceBefore: user.balance,
          willDefer: user.balance.lessThan(deduction),
          ratePercent: commissionRate,
        })
      : commissionFromPrice(product.price, commissionRate);

  const { childShare, referrerShare } = splitEvaluationReferralCommission(
    commission,
    !!user.referredById,
  );

  return await prisma.$transaction(async (tx) => {
    if (product.productType === "Premium") {
      if (user.balance.lessThan(deduction)) {
        // Not enough balance — create Pending order
        const order = await tx.order.create({
          data: { userId, productId, commission, status: "Pending" },
        });
        await tx.product.update({
          where: { id: productId },
          data: { stock: { decrement: 1 } },
        });
        revalidatePath("/dashboard/orders");
        return {
          order,
          status: "Pending",
          requiredAmount: deduction.toString(),
        };
      }

      // Balance sufficient — deduct and complete (child gets 100% gross; referrer gets +28% of gross if referred)
      const balanceChange = deduction.negated().add(childShare);
      await tx.user.update({
        where: { id: userId },
        data: { balance: { increment: balanceChange } },
      });
      await tx.transaction.create({
        data: {
          userId,
          type: "Premium Task Completed",
          amount: balanceChange,
          remark: `Premium evaluation for ${product.name}`,
        },
      });
      const order = await tx.order.create({
        data: {
          userId,
          productId,
          commission,
          status: "Completed",
          completedAt: new Date(),
        },
      });
      await tx.product.update({
        where: { id: productId },
        data: { stock: { decrement: 1 } },
      });
      await creditReferrerEvaluationCommission(tx, {
        referredById: user.referredById,
        childUsername: user.username,
        referrerShare,
        productName: product.name,
      });
      revalidatePath("/dashboard/orders");
      return { order, status: "Completed" };
    }

    // General product — earn full gross commission; referrer gets separate bonus if referred
    await tx.user.update({
      where: { id: userId },
      data: { balance: { increment: childShare } },
    });
    await tx.transaction.create({
      data: {
        userId,
        type: "Evaluation Completed",
        amount: childShare,
        remark: `General evaluation for ${product.name}`,
      },
    });
    const order = await tx.order.create({
      data: {
        userId,
        productId,
        commission,
        status: "Completed",
        completedAt: new Date(),
      },
    });
    await tx.product.update({
      where: { id: productId },
      data: { stock: { decrement: 1 } },
    });
    await creditReferrerEvaluationCommission(tx, {
      referredById: user.referredById,
      childUsername: user.username,
      referrerShare,
      productName: product.name,
    });
    revalidatePath("/dashboard/orders");
    return { order, status: "Completed" };
  });
}

/**
 * Complete a Pending Premium order once the user has deposited enough balance.
 */
export async function completeOrder(userId: string, orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { product: true, user: { include: { membershipLevelRef: true } } },
  });

  if (!order || order.userId !== userId || order.status !== "Pending") {
    throw new Error("Invalid order state");
  }

  const deduction = order.product.evaluationValue.lessThan(0)
    ? order.product.evaluationValue.abs()
    : order.product.price.mul(order.product.premiumDeductPercent.div(100));

  if (order.user.balance.lessThan(deduction)) {
    throw new Error(
      `Insufficient balance. You need $${deduction.toString()} to complete this task.`,
    );
  }

  const { childShare, referrerShare } = splitEvaluationReferralCommission(
    order.commission,
    !!order.user.referredById,
  );
  const balanceChange = deduction.negated().add(childShare);

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: orderId },
      data: { status: "Completed", completedAt: new Date() },
    });

    await tx.user.update({
      where: { id: userId },
      data: { balance: { increment: balanceChange } },
    });

    await tx.transaction.create({
      data: {
        userId,
        type: "Premium Task Cleared",
        amount: balanceChange,
        remark: `Cleared pending Premium task for ${order.product.name}`,
      },
    });

    await creditReferrerEvaluationCommission(tx, {
      referredById: order.user.referredById,
      childUsername: order.user.username,
      referrerShare,
      productName: order.product.name,
    });
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/orders");
  return { success: true };
}
