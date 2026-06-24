import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

/**
 * Storefront product grids: customers with a positive wallet balance only see
 * products priced at or below that balance. Guests, invalid sessions, and admins
 * see no price cap (full catalogue).
 */
export async function storeListingPriceWhere(): Promise<Pick<Prisma.ProductWhereInput, 'price'>> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;
  if (!sessionId || sessionId === 'active') return {};

  const user = await prisma.user.findUnique({
    where: { id: sessionId },
    select: { balance: true, role: true },
  });
  if (!user || user.role === 'admin') return {};
  if (!user.balance.gt(0)) return {};

  return { price: { lte: user.balance } };
}
