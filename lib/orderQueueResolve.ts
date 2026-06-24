import { Prisma } from '@prisma/client';

export type QueueRow = {
  id: string;
  position: number;
  productId: string;
  commissionPercent: Prisma.Decimal | null;
};

/** Map queue position to today's evaluation index. Positive = nth from start; negative = nth from end (-1 = last). */
export function resolveOrderQueueSlot(position: number, dailyLimit: number): number | null {
  if (dailyLimit < 1) return null;
  if (position > 0) {
    if (position > dailyLimit) return null;
    return position;
  }
  if (position < 0) {
    const slot = dailyLimit + position + 1;
    if (slot < 1 || slot > dailyLimit) return null;
    return slot;
  }
  return null;
}

/** Prefer explicit start-based slots over end-based when both match the same day index. */
export function findMatchingQueueItem(
  items: QueueRow[],
  dailyLimit: number,
  currentOrderIndex: number
): QueueRow | null {
  const withSlot = items
    .map((i) => ({
      row: i,
      slot: resolveOrderQueueSlot(i.position, dailyLimit),
    }))
    .filter((x): x is { row: QueueRow; slot: number } => x.slot !== null && x.slot === currentOrderIndex);

  const fromStart = withSlot.find((x) => x.row.position > 0);
  if (fromStart) return fromStart.row;
  const fromEnd = withSlot.find((x) => x.row.position < 0);
  return fromEnd?.row ?? null;
}
