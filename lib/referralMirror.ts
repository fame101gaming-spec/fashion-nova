import { Prisma } from '@prisma/client';

type TxLike = {
  user: { update: (args: Prisma.UserUpdateArgs) => Promise<unknown> };
  transaction: { create: (args: Prisma.TransactionCreateArgs) => Promise<unknown> };
};

/**
 * Credits the direct referrer (A) with an additional 28% of gross evaluation commission (on top of
 * the worker receiving 100% of gross).
 */
export async function creditReferrerEvaluationCommission(
  tx: TxLike,
  opts: {
    referredById: string | null | undefined;
    childUsername: string;
    referrerShare: Prisma.Decimal;
    productName: string;
  }
): Promise<void> {
  const { referredById, referrerShare, childUsername, productName } = opts;
  if (!referredById || referrerShare.lte(0)) return;

  await tx.user.update({
    where: { id: referredById },
    data: { balance: { increment: referrerShare } },
  });

  await tx.transaction.create({
    data: {
      userId: referredById,
      type: 'Referral Evaluation Commission',
      amount: referrerShare,
      remark: `28% referral bonus (on gross) — ${childUsername} · ${productName}`,
    },
  });
}
