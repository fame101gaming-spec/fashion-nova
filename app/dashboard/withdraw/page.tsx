import React from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import prisma from '@/lib/prisma';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { WithdrawalForm } from '@/components/dashboard/WithdrawalForm';
import { WalletForm } from '@/components/dashboard/WalletForm';
import { type Withdrawal } from '@prisma/client';

type WithdrawalInfo = Withdrawal;

export default async function WithdrawPage() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;

  if (!sessionId || sessionId === 'active') {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { id: sessionId },
    include: { withdrawals: { orderBy: { createdAt: 'desc' }, take: 5 } }
  });

  if (!user) redirect('/login');

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Withdraw Funds</h1>
        <p className="text-zinc-400">Request a payout to your registered wallet.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Withdrawal Request Form */}
        <section>
          <GlassCard className="p-6 h-full">
            <h2 className="text-xl font-bold text-white mb-6">
              Available Balance:{' '}
              <span className={Number(user.balance) < 0 ? 'text-rose-400' : 'text-primary'}>
                {Number(user.balance) < 0
                  ? `- $${Math.abs(Number(user.balance)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  : `$${Number(user.balance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                }
              </span>
            </h2>
            <WithdrawalForm userId={user.id} maxAmount={Number(user.balance)} isActive={user.status === 'Active'} />
          </GlassCard>
        </section>

        {/* Recent Withdrawals History */}
        <section>
          <h2 className="text-xl font-bold text-white mb-4">Recent Requests</h2>
          <div className="space-y-4">
            {user.withdrawals.length === 0 ? (
              <div className="text-zinc-500 italic p-4 border border-white/5 rounded-lg text-center">No withdrawal history.</div>
            ) : (
              user.withdrawals.map((req: WithdrawalInfo) => (
                <GlassCard key={req.id} className="p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-lg font-bold text-white">${req.amount.toString()}</span>
                    <span className={`text-xs px-2 py-1 rounded-full font-bold uppercase tracking-wider ${
                      req.status === 'Approved' ? 'bg-green-500/20 text-green-400' :
                      req.status === 'Rejected' ? 'bg-red-500/20 text-red-400' :
                      'bg-amber-500/20 text-amber-400'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-500 flex justify-between">
                    <span>{new Date(req.createdAt).toLocaleDateString()}</span>
                    <span>ID: {req.id.slice(0, 8)}</span>
                  </div>
                  {req.remarks && (
                    <p className="mt-2 text-xs text-zinc-400 border-t border-white/5 pt-2">Note: {req.remarks}</p>
                  )}
                </GlassCard>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Wallet Configuration — moved here from main dashboard */}
      <WalletForm
        initialData={{
          cryptoName: user.cryptoName,
          cryptoWallet: user.cryptoWallet,
          cryptoCurrency: user.cryptoCurrency,
          cryptoNetwork: user.cryptoNetwork,
        }}
      />
    </div>
  );
}
