export const dynamic = 'force-dynamic';
import React from 'react';
import prisma from '@/lib/prisma';
import { type Transaction } from '@prisma/client';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { 
  Users, DollarSign, Activity, FileText, 
  TrendingUp, Shield, UserCheck, UserPlus, 
  ArrowUpRight, ArrowDownRight, Clock
} from 'lucide-react';
import { ReferralBonusConfig } from '@/components/admin/ReferralBonusConfig';

interface MembershipLevelBreakdown {
  membershipLevel: string;
  _count: number;
}

type RecentTransaction = Transaction & { user: { username: string } };
type RecentUser = { id: string; username: string; membershipLevel: string; balance: { toString(): string } | number; createdAt: Date };

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const role = cookieStore.get('role')?.value;

  if (role !== 'admin') {
    redirect('/login');
  }

  // Sequential queries — max:1 pool on Neon serverless; avoids P2037 connection exhaustion
  const allUsers = await prisma.user.findMany({
    select: { id: true, role: true, status: true, membershipLevel: true, balance: true, username: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
  const allOrders = await prisma.order.findMany({ select: { status: true, commission: true } });
  const allWithdrawals = await prisma.withdrawal.findMany({ select: { status: true, amount: true } });
  const allTransactions = await prisma.transaction.findMany({
    orderBy: { timestamp: 'desc' },
    take: 6,
    select: { id: true, amount: true, type: true, remark: true, timestamp: true, user: { select: { username: true } } },
  });
  const systemConfig = await prisma.systemConfig.findUnique({ where: { id: 'main' } });

  // In-memory aggregations — no extra DB round trips
  const totalUsers = allUsers.length;
  const activeUsers = allUsers.filter(u => u.status === 'Active').length;
  const adminCount = allUsers.filter(u => u.role === 'admin').length;
  const practiceAccounts = allUsers.filter(u => u.membershipLevel === 'New Comer').length;
  const completedOrders = allOrders.filter(o => o.status === 'Completed').length;
  const pendingOrders = allOrders.filter(o => o.status === 'Pending').length;
  const totalCommissions = allOrders
    .filter(o => o.status === 'Completed')
    .reduce((s, o) => s + Number(o.commission), 0);
  const pendingWithdrawals = allWithdrawals.filter(w => w.status === 'Pending').length;
  const totalWithdrawn = allWithdrawals
    .filter(w => w.status === 'Approved')
    .reduce((s, w) => s + Number(w.amount), 0);
  const recentUsers = allUsers.filter(u => u.role === 'user').slice(0, 8);
  const recentTransactions = allTransactions as RecentTransaction[];
  const membershipBreakdown: MembershipLevelBreakdown[] = Object.entries(
    allUsers.filter(u => u.role === 'user').reduce<Record<string, number>>((acc, u) => {
      acc[u.membershipLevel] = (acc[u.membershipLevel] ?? 0) + 1;
      return acc;
    }, {})
  ).map(([membershipLevel, _count]) => ({ membershipLevel, _count }));

  const referralBonus = systemConfig?.referralBonus?.toString() ?? '10';
  const totalVolume = allTransactions.reduce((s, tx) => s + Number(tx.amount), 0);
  const customerCount = totalUsers - adminCount;

  // Commission rates table
  const commissionRates = [
    { level: 'New Comer', normalTicket: '0%', accountBalance: '—', orderLimit: '0/day' },
    { level: 'Evaluator', normalTicket: '5%', accountBalance: '50+', orderLimit: '30/day' },
    { level: 'Active', normalTicket: '2%', accountBalance: '100+', orderLimit: '30/day' },
  ];

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-white">Platform Analytics</h1>
          <p className="text-zinc-500 text-sm mt-1">Real-time overview of platform performance and metrics</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <Clock size={14} />
          <span>Last updated: {new Date().toLocaleString()}</span>
        </div>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Users" value={totalUsers} sub={`${activeUsers} Active`} color="blue" trend="+12%" up />
        <StatCard icon={DollarSign} label="Total Volume" value={`$${totalVolume.toFixed(2)}`} sub="All transactions" color="emerald" trend="+8.3%" up />
        <StatCard icon={FileText} label="Orders Completed" value={completedOrders} sub={`${pendingOrders} Pending`} color="indigo" />
        <StatCard icon={Activity} label="Commissions Paid" value={`$${totalCommissions.toFixed(2)}`} sub="Total earnings" color="amber" trend="+5.1%" up />
      </div>

      {/* Second Row: Role Breakdown + Withdrawals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* User Role Distribution */}
        <div className="bg-[#111]/80 backdrop-blur border border-white/[0.06] rounded-xl p-5">
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">User Distribution</h3>
          <div className="space-y-4">
            <RoleBar label="Administrator" count={adminCount} total={totalUsers} color="bg-red-500" icon={Shield} />
            <RoleBar label="Customer" count={customerCount} total={totalUsers} color="bg-blue-500" icon={UserCheck} />
            <RoleBar label="Practice Account" count={practiceAccounts} total={totalUsers} color="bg-amber-500" icon={UserPlus} />
          </div>
          <div className="mt-4 pt-4 border-t border-white/5 flex justify-between text-xs text-zinc-500">
            <span>Total Accounts</span>
            <span className="text-white font-semibold">{totalUsers}</span>
          </div>
        </div>

        {/* Membership Level Breakdown */}
        <div className="bg-[#111]/80 backdrop-blur border border-white/[0.06] rounded-xl p-5">
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Membership Levels</h3>
          <div className="space-y-3">
            {(membershipBreakdown as unknown as MembershipLevelBreakdown[]).map((m) => {
              const pct = totalUsers > 0 ? ((m._count / totalUsers) * 100).toFixed(0) : '0';
              return (
                <div key={m.membershipLevel} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${m.membershipLevel === 'Evaluator' ? 'bg-emerald-500' : m.membershipLevel === 'Active' ? 'bg-blue-500' : 'bg-zinc-500'}`} />
                    <span className="text-sm text-zinc-300">{m.membershipLevel}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-white">{m._count}</span>
                    <span className="text-xs text-zinc-500 w-10 text-right">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
          {/* Mini Visual Bar Chart */}
          <div className="mt-4 pt-4 border-t border-white/5">
            <div className="flex gap-1 h-20 items-end">
              {(membershipBreakdown as unknown as MembershipLevelBreakdown[]).map((m) => {
                const maxCount = Math.max(...(membershipBreakdown as unknown as MembershipLevelBreakdown[]).map((x) => x._count), 1);
                const heightPct = (m._count / maxCount) * 100;
                return (
                  <div key={m.membershipLevel} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[10px] text-zinc-500">{m._count}</span>
                    <div 
                      className={`w-full rounded-t ${m.membershipLevel === 'Evaluator' ? 'bg-emerald-500/60' : m.membershipLevel === 'Active' ? 'bg-blue-500/60' : 'bg-zinc-600/60'}`}
                      style={{ height: `${Math.max(heightPct, 8)}%` }}
                    />
                    <span className="text-[9px] text-zinc-600 truncate w-full text-center">{m.membershipLevel}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Withdrawal Summary */}
        <div className="bg-[#111]/80 backdrop-blur border border-white/[0.06] rounded-xl p-5">
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Withdrawal Overview</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-white/[0.03] rounded-lg">
              <span className="text-sm text-zinc-400">Pending Requests</span>
              <span className="text-lg font-bold text-orange-400">{pendingWithdrawals}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-white/[0.03] rounded-lg">
              <span className="text-sm text-zinc-400">Total Withdrawn</span>
              <span className="text-lg font-bold text-emerald-400">${totalWithdrawn.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-white/[0.03] rounded-lg">
              <span className="text-sm text-zinc-400">Available Products</span>
              <span className="text-lg font-bold text-blue-400">{pendingOrders + completedOrders}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Referral Bonus Config */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ReferralBonusConfig initialBonus={referralBonus} />
      </div>

      {/* Third Row: Commission Rates Table + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Commission Rate Table */}
        <div className="bg-[#111]/80 backdrop-blur border border-white/[0.06] rounded-xl p-5">
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Commission Rates</h3>
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs text-zinc-500 uppercase border-b border-white/5">
                <th className="pb-3 font-medium">Membership</th>
                <th className="pb-3 font-medium">Commission (%)</th>
                <th className="pb-3 font-medium">Min Balance</th>
                <th className="pb-3 font-medium">Order Limit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {commissionRates.map((r: typeof commissionRates[0]) => (
                <tr key={r.level} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 text-sm text-white font-medium">{r.level}</td>
                  <td className="py-3 text-sm text-emerald-400 font-semibold">{r.normalTicket}</td>
                  <td className="py-3 text-sm text-zinc-400">{r.accountBalance}</td>
                  <td className="py-3 text-sm text-zinc-400">{r.orderLimit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Recent Transactions */}
        <div className="bg-[#111]/80 backdrop-blur border border-white/[0.06] rounded-xl p-5">
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Recent Transactions</h3>
          <div className="space-y-2">
            {recentTransactions.length === 0 ? (
              <p className="text-sm text-zinc-600 text-center py-4">No transactions yet.</p>
            ) : (
              recentTransactions.map((tx: RecentTransaction) => (
                <div key={tx.id} className="flex items-center justify-between p-3 hover:bg-white/[0.03] rounded-lg transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${Number(tx.amount) >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                      {Number(tx.amount) >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">{tx.user.username}</p>
                      <p className="text-[10px] text-zinc-500">{tx.type} • {tx.remark.slice(0, 30)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${Number(tx.amount) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {Number(tx.amount) >= 0 ? '+' : ''}${Number(tx.amount).toFixed(2)}
                    </p>
                    <p className="text-[10px] text-zinc-600">{new Date(tx.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Fourth Row: Recent Registrations */}
      <div className="bg-[#111]/80 backdrop-blur border border-white/[0.06] rounded-xl p-5">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Recent Registrations</h3>
          <span className="text-xs text-zinc-600">{recentUsers.length} latest</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {recentUsers.map((user: RecentUser) => (
            <div key={user.id} className="flex items-center gap-3 p-3 bg-white/[0.02] rounded-lg border border-white/5 hover:border-white/10 transition-colors">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500/40 to-indigo-500/40 flex items-center justify-center text-white font-bold text-sm shrink-0">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">{user.username}</p>
                <p className="text-[10px] text-zinc-500">{user.membershipLevel} • ${Number(user.balance).toFixed(2)}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[10px] text-zinc-600">{new Date(user.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// --- Sub Components ---

function StatCard({ icon: Icon, label, value, sub, color, trend, up }: {
  icon: React.ElementType; label: string; value: string | number; sub: string; color: string;
  trend?: string; up?: boolean;
}) {
  const colorMap: Record<string, string> = {
    blue: 'text-blue-400 bg-blue-500/10',
    emerald: 'text-emerald-400 bg-emerald-500/10',
    indigo: 'text-indigo-400 bg-indigo-500/10',
    amber: 'text-amber-400 bg-amber-500/10',
  };
  const cls = colorMap[color] || colorMap.blue;

  return (
    <div className="bg-[#111]/80 backdrop-blur border border-white/[0.06] rounded-xl p-5 group hover:border-white/10 transition-colors">
      <div className="flex justify-between items-start mb-3">
        <div className={`p-2.5 rounded-lg ${cls}`}>
          <Icon size={20} />
        </div>
        {trend && (
          <span className={`flex items-center gap-0.5 text-xs font-medium ${up ? 'text-emerald-400' : 'text-red-400'}`}>
            {up ? <TrendingUp size={12} /> : <ArrowDownRight size={12} />}
            {trend}
          </span>
        )}
      </div>
      <h3 className="text-2xl font-bold text-white mb-0.5">{value}</h3>
      <p className="text-xs text-zinc-400">{label}</p>
      <p className="text-[10px] text-zinc-600 mt-1">{sub}</p>
    </div>
  );
}

function RoleBar({ label, count, total, color, icon: Icon }: {
  label: string; count: number; total: number; color: string; icon: React.ElementType;
}) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <div className="flex items-center gap-2">
          <Icon size={14} className="text-zinc-500" />
          <span className="text-sm text-zinc-300">{label}</span>
        </div>
        <span className="text-sm font-bold text-white">{count}</span>
      </div>
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${Math.max(pct, 2)}%` }} />
      </div>
    </div>
  );
}
