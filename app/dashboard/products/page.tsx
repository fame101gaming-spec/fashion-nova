import prisma from '@/lib/prisma';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import EvaluationGrabClient from '@/components/dashboard/EvaluationGrabClient';
import { getEvaluationSessionState } from '@/lib/evaluationSessionState';
import { getEvaluationBatchContext } from '@/lib/evaluationBatch';

export const dynamic = 'force-dynamic';

export default async function ProductGalleryPage() {
  const cookieStore = await cookies();
  const userId = cookieStore.get('session')?.value;

  if (!userId) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { membershipLevelRef: true }
  });

  if (!user) {
    redirect('/login');
  }

  const batchCtx = await getEvaluationBatchContext(user);

  // Fetch all order data in a single query to minimise connection usage
  const allOrders = await prisma.order.findMany({
    where: { userId },
    select: { id: true, status: true, commission: true, createdAt: true },
  });

  const hasPendingOrder = batchCtx.hasPending;
  const completedOrders = allOrders.filter(o => o.status === 'Completed');
  const completedCount = completedOrders.length;
  const totalCommissionNum = completedOrders.reduce((sum, o) => sum + Number(o.commission), 0);

  const limit = batchCtx.dailyLimit;

  const evaluationSession = await getEvaluationSessionState(userId);

  return (
    <div className="min-h-[80vh] flex flex-col pt-8 px-4 md:px-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-white tracking-tight mb-1">Perform Evaluations</h1>
        <p className="text-zinc-500 text-sm">Complete evaluations to earn commissions</p>
      </div>

      <EvaluationGrabClient
        initialCompleted={batchCtx.completedInBatch}
        limit={limit}
        balance={user.balance.toString()}
        hasPendingOrder={hasPendingOrder}
        pendingSlot={batchCtx.pendingSlot}
        batchNextSlot={batchCtx.batchNextSlot}
        roundComplete={batchCtx.roundComplete}
        totalCommission={totalCommissionNum.toString()}
        completedCount={completedCount}
        evaluationSessionJson={JSON.stringify(evaluationSession)}
      />
    </div>
  );
}
