export const dynamic = 'force-dynamic';
import React from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { ChevronRight, DollarSign, Target, Copy, Clock, MessageCircle, ArrowDownCircle, Users } from 'lucide-react';
import prisma from '@/lib/prisma';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { CopyButton } from '@/components/ui/CopyButton';
export default async function UserDashboard() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;

  if (!sessionId || sessionId === 'active') {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { id: sessionId },
    include: {
      orders: { where: { status: 'Pending' } }
    }
  });

  if (!user) redirect('/login');

  // Show pending approval screen for inactive users
  if (user.status === 'Inactive') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto">
            <Clock size={36} className="text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white mb-2">Account Pending Approval</h1>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Your account has been registered successfully. Please wait for admin to activate your account before you can start earning.
            </p>
          </div>
          <div className="bg-zinc-900 border border-white/5 rounded-2xl p-5 text-left space-y-3">
            <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Account Info</p>
            <div className="flex justify-between">
              <span className="text-zinc-400 text-sm">Username</span>
              <span className="text-white font-bold text-sm">{user.username}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400 text-sm">Status</span>
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-500/20 text-amber-400">Pending Approval</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-400 text-sm">Membership</span>
              <span className="text-white text-sm">{user.membershipLevel}</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/dashboard/deposit"
              className="flex items-center justify-center gap-2 bg-zinc-900 border border-white/5 hover:border-blue-500/30 text-zinc-300 hover:text-white rounded-xl p-3 text-sm font-bold transition-all"
            >
              <ArrowDownCircle size={16} className="text-green-400" />
              Make Deposit
            </Link>
            <Link
              href="/dashboard/chat"
              className="flex items-center justify-center gap-2 bg-zinc-900 border border-white/5 hover:border-blue-500/30 text-zinc-300 hover:text-white rounded-xl p-3 text-sm font-bold transition-all"
            >
              <MessageCircle size={16} className="text-sky-400" />
              Contact Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const headersList = await headers();
  const host = headersList.get('host') || 'localhost:3000';
  const protocol = host.includes('localhost') ? 'http' : 'https';
  const forwardedProto = headersList.get('x-forwarded-proto');
  const actualProtocol = forwardedProto || protocol;
  const referralLink = `${actualProtocol}://${host}/register?ref=${user.invitationCode}`;

  const directReferrals = await prisma.user.findMany({
    where: { referredById: user.id },
    select: { id: true, username: true, isTrainingAccount: true },
  });

  let teamCommissionTotal = 0;
  const teamBreakdown: { username: string; isTraining: boolean; totalCommission: number }[] = [];

  if (directReferrals.length > 0) {
    const ids = directReferrals.map((r) => r.id);
    const grouped = await prisma.order.groupBy({
      by: ['userId'],
      where: { userId: { in: ids }, status: 'Completed' },
      _sum: { commission: true },
    });
    const sumByUser = new Map(grouped.map((g) => [g.userId, Number(g._sum.commission ?? 0)]));
    for (const r of directReferrals) {
      const totalCommission = sumByUser.get(r.id) ?? 0;
      teamBreakdown.push({
        username: r.username,
        isTraining: r.isTrainingAccount,
        totalCommission,
      });
      teamCommissionTotal += totalCommission;
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome, {user.username}</h1>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              user.status === 'Active' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}>
              {user.status}
            </span>
            <span className="text-sm text-zinc-400">Level: <span className="text-primary font-bold">{user.membershipLevel}</span></span>
          </div>
        </div>
        
        {user.status !== 'Active' && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-2 rounded-lg text-sm flex items-center gap-2">
            <span>Pay Activation Fee to start earning</span>
            <button className="bg-red-500 text-white px-3 py-1 rounded text-xs font-bold hover:bg-red-600 transition-colors">
              Activate Now
            </button>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <GlassCard className={`p-6 group cursor-pointer ${Number(user.balance) < 0 ? 'hover:border-rose-500/50 border-rose-500/20' : 'hover:border-primary/50'}`}>
          <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl bg-white/5 transition-colors ${Number(user.balance) < 0 ? 'text-rose-400' : 'text-emerald-400 group-hover:bg-primary/20 group-hover:text-primary'}`}>
              <DollarSign size={24} />
            </div>
          </div>
          <h3 className={`text-3xl font-bold mb-2 ${Number(user.balance) < 0 ? 'text-rose-400' : 'text-white'}`}>
            {Number(user.balance) < 0
              ? `- $${Math.abs(Number(user.balance)).toFixed(2)}`
              : `$${Number(user.balance).toFixed(2)}`
            }
          </h3>
          <p className="text-sm font-medium text-zinc-400">Available Balance</p>
          {Number(user.balance) < 0 && (
            <p className="text-xs text-rose-400 font-bold mt-1 uppercase tracking-wide">⚠ Negative Balance</p>
          )}
        </GlassCard>

        <GlassCard className="p-6 hover:border-secondary/50 group cursor-pointer">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 rounded-xl bg-white/5 text-indigo-400 group-hover:bg-secondary/20 group-hover:text-secondary transition-colors">
              <Target size={24} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-white mb-2">{user.orders.length}</h3>
          <p className="text-sm font-medium text-zinc-400">Pending Orders</p>
        </GlassCard>
        
        <GlassCard className="p-6 hover:border-amber-400/50 group cursor-pointer">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 rounded-xl bg-white/5 text-amber-500 group-hover:bg-amber-500/20 transition-colors">
              <DollarSign size={24} />
            </div>
          </div>
          <h3 className="text-3xl font-bold text-white mb-2">${Number(user.winningAmount).toFixed(2)}</h3>
          <p className="text-sm font-medium text-zinc-400">Total Profit Earned</p>
        </GlassCard>
      </div>

      {/* Quick Actions & Referral */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="col-span-1 lg:col-span-2 p-6">
          <h2 className="text-xl font-bold text-white mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/dashboard/orders" className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all group">
              <div>
                <h3 className="font-bold text-white mb-1">Take Orders</h3>
                <p className="text-xs text-zinc-400">Complete evaluations to earn commission</p>
              </div>
              <ChevronRight className="text-zinc-500 group-hover:text-primary transition-colors" />
            </Link>

            <Link href="/dashboard/deposit" className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all group">
              <div>
                <h3 className="font-bold text-white mb-1">Make Deposit</h3>
                <p className="text-xs text-zinc-400">Recharge your account balance</p>
              </div>
              <ChevronRight className="text-zinc-500 group-hover:text-emerald-400 transition-colors" />
            </Link>

            <Link href="/dashboard/withdraw" className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all group">
              <div>
                <h3 className="font-bold text-white mb-1">Withdraw Funds</h3>
                <p className="text-xs text-zinc-400">Request payout to wallet</p>
              </div>
              <ChevronRight className="text-zinc-500 group-hover:text-amber-400 transition-colors" />
            </Link>

            <Link href="/dashboard/history" className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all group">
              <div>
                <h3 className="font-bold text-white mb-1">Transactions</h3>
                <p className="text-xs text-zinc-400">View your wallet history</p>
              </div>
              <ChevronRight className="text-zinc-500 group-hover:text-emerald-400 transition-colors" />
            </Link>

            <Link href="/dashboard/chat" className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all group md:col-span-2">
              <div>
                <h3 className="font-bold text-white mb-1">Live Support</h3>
                <p className="text-xs text-zinc-400">Get assistance from our dedicated support team</p>
              </div>
              <ChevronRight className="text-zinc-500 group-hover:text-primary transition-colors" />
            </Link>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h2 className="text-xl font-bold text-white mb-6">Referral Program</h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2 block">Your Invite Code</label>
              <div className="flex items-center justify-between bg-black/40 border border-white/10 rounded-lg p-3">
                <code className="text-primary font-mono text-lg">{user.invitationCode}</code>
                <CopyButton textToCopy={user.invitationCode} />
              </div>
            </div>
            
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2 block">Referral Link</label>
              <div className="flex items-center justify-between bg-black/40 border border-white/10 rounded-lg p-3 overflow-hidden">
                <code className="text-zinc-300 font-mono text-xs truncate mr-4">{referralLink}</code>
                <CopyButton textToCopy={referralLink} className="text-zinc-400 hover:text-white transition-colors flex-shrink-0" />
              </div>
            </div>

            {directReferrals.length > 0 && (
              <div className="pt-4 border-t border-white/10">
                <div className="flex items-center gap-2 mb-3">
                  <Users size={16} className="text-sky-400" />
                  <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Team evaluation rewards</label>
                </div>
                <p className="text-[11px] text-zinc-500 mb-3 leading-relaxed">
                  Your direct referrals keep their own rewards; the same commission is also credited to your balance (see wallet history: Referral Evaluation Commission). Totals below reflect their completed-evaluation rewards.
                </p>
                <div className="rounded-lg bg-sky-500/10 border border-sky-500/20 p-3 mb-3">
                  <p className="text-[10px] font-bold text-zinc-500 uppercase">Total team completed commissions</p>
                  <p className="text-2xl font-black text-sky-300 font-mono">
                    ${teamCommissionTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
                <ul className="space-y-2 max-h-36 overflow-y-auto">
                  {teamBreakdown.map((row) => (
                    <li key={row.username} className="flex justify-between text-xs gap-2">
                      <span className="text-zinc-400 truncate">
                        {row.username}
                        {row.isTraining ? (
                          <span className="ml-1 text-amber-400 font-semibold">· training</span>
                        ) : null}
                      </span>
                      <span className="font-mono text-emerald-400 flex-shrink-0">
                        +${row.totalCommission.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </GlassCard>
      </div>

    </div>
  );
}
