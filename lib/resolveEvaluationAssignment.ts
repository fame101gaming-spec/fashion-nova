import prisma from '@/lib/prisma';
import { findMatchingQueueItem, type QueueRow } from '@/lib/orderQueueResolve';

export type EffectiveAssignment = {
  selectedProductId: string | null;
  /** Queue row for this slot, if any (used for negative slot, commissionPercent, submit validation). */
  queueMatchRow: QueueRow | null;
  /** Random pool: prefer Premium when negativeTrigger would have applied (non-Premium trigger). */
  forcePremium: boolean;
  /**
   * True when negativeTriggerProductId is Premium and wins over queue for this slot.
   * Submit must accept productId === negativeTriggerProductId even if queue row has another product.
   */
  premiumTriggerOverridesQueue: boolean;
};

/**
 * Resolves which product applies for today's evaluation index.
 *
 * - Random / normal-tier range ($100–$400) applies only when there is no explicit assignment (handled in allocate).
 * - Premium manual trigger (`negativeTriggerProductId` when productType === Premium`) **must** apply for that
 *   index and overrides a queue row on the same slot so the Premium minus path is never skipped by a General queue line.
 */
export async function resolveEffectiveAssignedProductId(opts: {
  queueRows: QueueRow[];
  dailyLimit: number;
  currentOrderIndex: number;
  negativeTriggerIndex: number | null;
  negativeTriggerProductId: string | null;
  nextOrderProductId: string | null;
}): Promise<EffectiveAssignment> {
  const queueMatchRow = findMatchingQueueItem(
    opts.queueRows,
    opts.dailyLimit,
    opts.currentOrderIndex
  );

  const triggerIndex = opts.negativeTriggerIndex;
  const triggerProductId = opts.negativeTriggerProductId;
  const triggerSlotMatches =
    triggerIndex != null && triggerIndex === opts.currentOrderIndex && !!triggerProductId;

  if (triggerSlotMatches && triggerProductId) {
    const triggerProduct = await prisma.product.findUnique({
      where: { id: triggerProductId },
      select: { productType: true },
    });
    if (triggerProduct?.productType === 'Premium') {
      return {
        selectedProductId: triggerProductId,
        queueMatchRow,
        forcePremium: true,
        premiumTriggerOverridesQueue: queueMatchRow != null && queueMatchRow.productId !== triggerProductId,
      };
    }
  }

  if (queueMatchRow) {
    return {
      selectedProductId: queueMatchRow.productId,
      queueMatchRow,
      forcePremium: false,
      premiumTriggerOverridesQueue: false,
    };
  }

  if (triggerSlotMatches && triggerProductId) {
    return {
      selectedProductId: triggerProductId,
      queueMatchRow: null,
      forcePremium: true,
      premiumTriggerOverridesQueue: false,
    };
  }

  if (opts.nextOrderProductId) {
    return {
      selectedProductId: opts.nextOrderProductId,
      queueMatchRow: null,
      forcePremium: false,
      premiumTriggerOverridesQueue: false,
    };
  }

  return {
    selectedProductId: null,
    queueMatchRow: null,
    forcePremium: false,
    premiumTriggerOverridesQueue: false,
  };
}
