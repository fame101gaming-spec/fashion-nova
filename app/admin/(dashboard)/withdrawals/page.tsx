import React from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import prisma from '@/lib/prisma';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { processWithdrawalRequest } from '@/lib/actions/withdrawalAdmin';
import { Prisma } from '@prisma/client';

interface WithdrawalWithUser {
  id: string;
  userId: string;
  amount: Prisma.Decimal;
  status: string;
  adminId: string | null;
  remarks: string | null;
  createdAt: Date;
  processedAt: Date | null;
  user: {
    id: string;
    username: string;
    [key: string]: any;
  };
}

export default async function AdminWithdrawalsPage() {
  const cookieStore = await cookies();
  const role = cookieStore.get('role')?.value;

  if (role !== 'admin') {
    redirect('/login');
  }

  const pendingWithdrawals = await prisma.withdrawal.findMany({
    where: { status: 'Pending' },
    include: { user: true },
    orderBy: { createdAt: 'asc' }
  });

  const history = await prisma.withdrawal.findMany({
    where: { status: { not: 'Pending' } },
    include: { user: true },
    orderBy: { processedAt: 'desc' },
    take: 10
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Withdrawal Management</h1>
        <p className="text-zinc-400">Review and process user payout requests.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section>
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            Pending Requests 
            <span className="bg-primary/20 text-primary px-2 py-0.5 rounded-full text-xs">{pendingWithdrawals.length}</span>
          </h2>
          <div className="space-y-4">
            {pendingWithdrawals.length === 0 ? (
              <div className="text-zinc-500 italic p-4 border border-white/5 rounded-lg text-center">No pending requests.</div>
            ) : (
              (pendingWithdrawals as unknown as WithdrawalWithUser[]).map((req) => (
                <GlassCard key={req.id} className="p-4 border-l-4 border-l-amber-500">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-white text-lg">${req.amount.toString()}</h3>
                      <p className="text-sm text-zinc-400">User: {req.user.username} (ID: {req.user.id.slice(0,6)})</p>
                      <p className="text-xs text-zinc-500">Req: {new Date(req.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <form action={async () => {
                      'use server'
                      await processWithdrawalRequest(req.id, 'Approved');
                    }} className="flex-1">
                      <button className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 rounded transition-colors text-sm">
                        Approve
                      </button>
                    </form>
                    <form action={async () => {
                      'use server'
                      await processWithdrawalRequest(req.id, 'Rejected');
                    }} className="flex-1">
                      <button className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-2 rounded transition-colors text-sm">
                        Reject
                      </button>
                    </form>
                  </div>
                </GlassCard>
              ))
            )}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4">Recent History</h2>
          <div className="space-y-4">
            {(history as unknown as WithdrawalWithUser[]).map((req) => (
              <GlassCard key={req.id} className="p-4 bg-white/5 opacity-70">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-white">${req.amount.toString()}</h3>
                    <p className="text-xs text-zinc-400">User: {req.user.username}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded font-bold uppercase ${
                    req.status === 'Approved' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {req.status}
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
