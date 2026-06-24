import prisma from '@/lib/prisma';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import EvaluationGrabClient from '@/components/dashboard/EvaluationGrabClient';
import { getEvaluationSessionState } from '@/lib/evaluationSessionState';
import { getEvaluationBatchContext } from '@/lib/evaluationBatch';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;

  if (!sessionId || sessionId === 'active') redirect('/login');

  const user = await prisma.user.findUnique({
    where: { id: sessionId },
    include: { membershipLevelRef: true },
  });

  if (!user) redirect('/login');

  if (user.status !== 'Active') {
    return (
      <div className="flex items-center justify-center min-h-screen p-8">
        <div className="text-center p-12 bg-red-950/10 border border-red-900/30 rounded-2xl max-w-md w-full">
          <h2 className="text-2xl font-bold text-white mb-2">Account Inactive</h2>
          <p className="text-zinc-500 text-sm">Contact admin to activate your account.</p>
        </div>
      </div>
    );
  }

  const batchCtx = await getEvaluationBatchContext(user);

  // Single query to minimise DB connections (avoids P2037 on Vercel serverless)
  const allOrders = await prisma.order.findMany({
    where: { userId: user.id },
    select: { id: true, status: true, commission: true, createdAt: true },
  });

  const hasPendingOrder = batchCtx.hasPending;
  const completedOrders = allOrders.filter(o => o.status === 'Completed');
  const completedCount = completedOrders.length;
  const totalCommissionNum = completedOrders.reduce((sum, o) => sum + Number(o.commission), 0);

  const limit = batchCtx.dailyLimit;

  const evaluationSession = await getEvaluationSessionState(user.id);

  return (
    <div className="min-h-screen pb-8 p-4 md:p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-white tracking-tight mb-1">Evaluation Center</h1>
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
