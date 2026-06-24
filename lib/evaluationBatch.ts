import prisma from "@/lib/prisma";
import { randomUUID } from "crypto";

export type EvaluationBatchContext = {
  batchId: string;
  batchNextSlot: number;
  currentOrderIndex: number;
  dailyLimit: number;
  completedInBatch: number;
  /** True when 30/30 done — member blocked until admin resets the round. */
  roundComplete: boolean;
  hasPending: boolean;
  pendingSlot: number | null;
};

/** Sentinel slot after the last evaluation; blocks new grabs until admin reset. */
export function lockedBatchNextSlot(dailyLimit: number): number {
  return dailyLimit + 1;
}

export function isRoundLocked(
  batchNextSlot: number,
  dailyLimit: number,
): boolean {
  return batchNextSlot > dailyLimit;
}

type UserBatchFields = {
  id: string;
  evaluationBatchId: string | null;
  batchNextSlot: number;
  dailyResetAt: Date | null;
  createdAt: Date;
  availableDailyOrders: number;
  membershipLevelRef: { dailyOrderLimit: number } | null;
};

export function resolveDailyLimit(user: UserBatchFields): number {
  return user.membershipLevelRef?.dailyOrderLimit ?? user.availableDailyOrders;
}

/** Compute batchNextSlot from completed orders since admin reset / account start. */
export function computeBatchNextSlotFromHistory(opts: {
  completedInOpenBatch: number;
  dailyLimit: number;
  hasPending: boolean;
  pendingSlot: number | null;
}): number {
  const { completedInOpenBatch, dailyLimit, hasPending, pendingSlot } = opts;
  if (completedInOpenBatch >= dailyLimit) {
    return lockedBatchNextSlot(dailyLimit);
  }
  const next = completedInOpenBatch + 1;
  if (hasPending && pendingSlot != null) {
    return pendingSlot;
  }
  return next;
}

export function advanceBatchAfterCompleted(
  slot: number,
  dailyLimit: number,
): { batchNextSlot: number; newBatchId: string | null } {
  if (slot >= dailyLimit) {
    return { batchNextSlot: lockedBatchNextSlot(dailyLimit), newBatchId: null };
  }
  return { batchNextSlot: slot + 1, newBatchId: null };
}

export function assertCanStartEvaluation(
  ctx: EvaluationBatchContext,
): { ok: true } | { ok: false; error: string } {
  if (ctx.hasPending) {
    const slot = ctx.pendingSlot ?? ctx.batchNextSlot;
    return {
      ok: false,
      error: `You have an unfinished task at evaluation #${slot}. Please complete it from your History first.`,
    };
  }
  if (ctx.roundComplete) {
    return {
      ok: false,
      error: `You have completed all ${ctx.dailyLimit} evaluations in this round. New evaluations are not available right now.`,
    };
  }
  return { ok: true };
}

/**
 * Ensures user has batch fields; backfills from order history when batch id missing.
 */
export async function getEvaluationBatchContext(
  user: UserBatchFields,
): Promise<EvaluationBatchContext> {
  const dailyLimit = resolveDailyLimit(user);
  const batchAnchor = user.dailyResetAt ?? user.createdAt;

  const [pendingOrder, completedInOpenBatch] = await Promise.all([
    prisma.order.findFirst({
      where: { userId: user.id, status: "Pending" },
      select: { id: true, evaluationSlot: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.count({
      where: {
        userId: user.id,
        status: "Completed",
        createdAt: { gte: batchAnchor },
      },
    }),
  ]);

  const hasPending = pendingOrder != null;
  let pendingSlot = pendingOrder?.evaluationSlot ?? null;

  let batchId = user.evaluationBatchId;
  let batchNextSlot = user.batchNextSlot;

  if (!batchId) {
    batchId = randomUUID();
    batchNextSlot = computeBatchNextSlotFromHistory({
      completedInOpenBatch,
      dailyLimit,
      hasPending,
      pendingSlot,
    });

    if (hasPending && pendingSlot == null) {
      pendingSlot = batchNextSlot;
      await prisma.order.update({
        where: { id: pendingOrder!.id },
        data: { evaluationSlot: pendingSlot, evaluationBatchId: batchId },
      });
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { evaluationBatchId: batchId, batchNextSlot },
    });

    await prisma.order.updateMany({
      where: {
        userId: user.id,
        createdAt: { gte: batchAnchor },
        evaluationBatchId: null,
      },
      data: { evaluationBatchId: batchId },
    });
  } else if (hasPending && pendingSlot == null) {
    pendingSlot = batchNextSlot;
    await prisma.order.update({
      where: { id: pendingOrder!.id },
      data: { evaluationSlot: pendingSlot, evaluationBatchId: batchId },
    });
  }

  const roundComplete = isRoundLocked(batchNextSlot, dailyLimit);
  const completedInBatch = roundComplete
    ? dailyLimit
    : Math.max(0, batchNextSlot - 1);

  return {
    batchId,
    batchNextSlot,
    currentOrderIndex: roundComplete ? dailyLimit : batchNextSlot,
    dailyLimit,
    completedInBatch,
    roundComplete,
    hasPending,
    pendingSlot,
  };
}

export async function applyBatchAdvanceOnUser(
  userId: string,
  slot: number,
  dailyLimit: number,
): Promise<void> {
  const { batchNextSlot, newBatchId } = advanceBatchAfterCompleted(
    slot,
    dailyLimit,
  );
  await prisma.user.update({
    where: { id: userId },
    data: {
      batchNextSlot,
      ...(newBatchId ? { evaluationBatchId: newBatchId } : {}),
    },
  });
}

export async function loadUserForBatchContext(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: { membershipLevelRef: true },
  });
}

/** Admin: start a new evaluation round (replaces calendar daily reset). */
export async function adminResetEvaluationBatch(userId: string): Promise<void> {
  const pending = await prisma.order.findFirst({
    where: { userId, status: "Pending" },
    select: { id: true },
  });
  if (pending) {
    throw new Error(
      "User has a pending evaluation. Clear it from History before resetting the round.",
    );
  }
  await prisma.user.update({
    where: { id: userId },
    data: {
      dailyResetAt: new Date(),
      batchNextSlot: 1,
      evaluationBatchId: randomUUID(),
    },
  });
}
