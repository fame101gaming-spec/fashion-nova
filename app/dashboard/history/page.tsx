import prisma from '@/lib/prisma';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import HistoryClient from '@/components/dashboard/HistoryClient';

export const dynamic = 'force-dynamic';

export default async function HistoryPage() {
  const cookieStore = await cookies();
  const userId = cookieStore.get('session')?.value;

  if (!userId) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { balance: true }
  });

  if (!user) {
    redirect('/login');
  }

  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      product: true
    }
  });

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Evaluation History</h1>
        <p className="text-gray-600 dark:text-gray-400">
           Review your past evaluations, commissions, and resolve any pending items.
        </p>
      </div>

      <HistoryClient orders={orders} userBalance={user.balance.toString()} />
    </div>
  );
}
