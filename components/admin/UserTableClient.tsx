'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Search, CreditCard, UserCog, Wallet, RotateCcw, Settings2, FileText, CheckCircle, XCircle, Ban, Shield } from 'lucide-react';

import { adminUpdateUser, adminResetOrderQuantity, adminChangeUserStatus, adminResetDailyEvals } from '@/lib/actions/adminFeatures';
import { GlassCard } from '@/components/ui/GlassCard';
import { toast } from 'sonner';
import { Modal } from '../ui/Modal';
import { UserForm } from './UserForm';
import { WalletInfoModal } from './WalletInfoModal';
import { AddDebitModal } from './AddDebitModal';
import { AccountChangeModal } from './AccountChangeModal';
import { DealingHistoryModal } from './DealingHistoryModal';
import { AccountDetailsModal } from './AccountDetailsModal';
import { SetupOrdersModal } from './SetupOrdersModal';





type UserData = {
  id: string;
  username: string;
  phone: string;
  balance: number;
  status: string;
  membershipLevel: string;
  referredBy?: { id: string; username: string } | null;
  referredById?: string | null;
  createdAt: Date;
  weeklyCommission?: number;
  availableDailyOrders?: number;
  credibility?: number;
  invitationCode?: string;
  takingOrderToday?: number;
  roundComplete?: boolean;
  todayCommission?: number;
  negativeTriggerIndex?: number | null;
  isTrainingAccount?: boolean;
  // Wallet fields
  cryptoName?: string | null;
  cryptoWallet?: string | null;
  cryptoCurrency?: string | null;
  cryptoNetwork?: string | null;
};

export function UserTableClient({
  users,
  hasPublicPlatformInvite = false,
}: {
  users: UserData[];
  /** When true, copy explains that platform-code signups have no member superior in DB. */
  hasPublicPlatformInvite?: boolean;
}) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  
  // Modal States
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [walletUser, setWalletUser] = useState<UserData | null>(null);
  const [debitUser, setDebitUser] = useState<UserData | null>(null);
  const [accountChangeUser, setAccountChangeUser] = useState<UserData | null>(null);
  const [dealingHistoryUser, setDealingHistoryUser] = useState<UserData | null>(null);
  const [detailsUser, setDetailsUser] = useState<UserData | null>(null);
  const [setupOrdersUser, setSetupOrdersUser] = useState<UserData | null>(null);
  const [resetUser, setResetUser] = useState<UserData | null>(null);
  const [isReportsOpen, setIsReportsOpen] = useState(false); // For general reports modal





  
  // Dropdown State
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch = 
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
        user.phone.includes(searchTerm);
      
      const userDate = new Date(user.createdAt).getTime();
      const afterFrom = dateFrom ? userDate >= new Date(dateFrom).getTime() : true;
      const beforeTo = dateTo ? userDate <= new Date(dateTo).getTime() : true;

      return matchesSearch && afterFrom && beforeTo;
    });
  }, [users, searchTerm, dateFrom, dateTo]);

  async function handleQuickStatus(userId: string, status: 'Active' | 'Inactive' | 'Blocked', username: string) {
    try {
      await adminChangeUserStatus(userId, status);
      toast.success(`${username} → ${status}`);
    } catch {
      toast.error('Failed to update status');
    }
  }

  function handleSetupOrders(userId: string) {
    toast.success('Orders setup initiated for user');
  }

  async function handleResetOrderQty(userId: string) {
    try {
      await adminResetOrderQuantity(userId);
      toast.success('Evaluation round reset to slot 1');
      router.refresh();
    } catch {
      toast.error('Failed to reset order quantity');
    }
  }

  return (
    <div className="space-y-6">
      {/* Search & Filter Header (inspired by tab design) */}
      <GlassCard className="p-2 bg-white/[0.02] border-white/5 rounded-xl">
        <div className="flex flex-col md:flex-row gap-2">
            <div className="flex items-center gap-2 px-4 py-2 border-b-2 border-blue-500 text-blue-500 font-bold text-sm bg-blue-500/10 rounded-t-lg">
                <UserCog size={16} />
                Member List
            </div>
            <div className="flex-1" />
        </div>
      </GlassCard>

      <GlassCard className="p-4 border-white/10 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="flex items-center bg-white/5 border border-white/10 rounded-xl px-4 py-1 group focus-within:border-blue-500/50 transition-all">
            <Search size={16} className="text-zinc-500 group-focus-within:text-blue-500" />
            <input 
              type="text" 
              placeholder="Username or Phone" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none focus:outline-none text-white text-sm p-2 w-full placeholder:text-zinc-600"
            />
          </div>
          
          <input 
            type="date" 
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl text-white text-sm p-2.5 w-full focus:outline-none focus:border-blue-500/50"
          />

          <input 
            type="date" 
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl text-white text-sm p-2.5 w-full focus:outline-none focus:border-blue-500/50"
          />

          <button 
            onClick={() => { setSearchTerm(''); setDateFrom(''); setDateTo(''); }}
            className="bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white rounded-xl px-4 py-2 text-sm font-bold transition-all border border-white/5"
          >
            Reset
          </button>
        </div>
      </GlassCard>

      {/* Modern Table Container */}
      <GlassCard className="p-0 overflow-hidden border-white/10 shadow-2xl">
        <div className="overflow-x-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.03] border-b border-white/10 text-[10px] uppercase tracking-widest text-zinc-500 font-black">
                <th className="p-4">ID</th>
                <th className="p-4">Username</th>
                <th className="p-4">Superior</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Balance</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-center">Daily Orders</th>
                <th className="p-4 text-center">Round done</th>
                <th className="p-4 text-center">Today Comm.</th>
                <th className="p-4 text-center">Credibility</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={11} className="p-12 text-center text-zinc-500 font-medium">No members found matching filters.</td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-white/[0.02] transition-all text-sm group">
                    <td className="p-4 font-mono text-[10px] text-zinc-500">{user.id.slice(0, 8)}</td>
                    <td className="p-4">
                        <div className="flex flex-col">
                            <span className="font-bold text-white group-hover:text-blue-400 transition-colors">{user.username}</span>
                            <span className="text-[10px] text-zinc-500">{user.membershipLevel}</span>
                            {user.isTrainingAccount ? (
                              <span className="text-[9px] font-bold uppercase text-amber-400/90 mt-0.5">Training 5% / 25%</span>
                            ) : null}
                        </div>
                    </td>
                    <td className="p-4">
                        {user.referredBy ? (
                          <div className="flex flex-col gap-0.5 grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all">
                            <div className="flex items-center gap-1.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,0.5)] shrink-0" />
                              <span className="text-zinc-300 font-medium">{user.referredBy.username}</span>
                            </div>
                            <span
                              className="text-[10px] text-zinc-600 font-mono pl-3 break-all max-w-[14rem] leading-snug select-all"
                              title="Superior user id"
                            >
                              {user.referredBy.id}
                            </span>
                          </div>
                        ) : user.referredById ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="text-amber-400/90 text-xs font-mono break-all max-w-[14rem] select-all" title="Stale superior id (user may be deleted)">
                              {user.referredById}
                            </span>
                            <span className="text-[10px] text-zinc-600">Superior account missing</span>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-0.5 max-w-[16rem]">
                            <span className="text-zinc-500 font-medium text-xs">No member superior</span>
                            <span className="text-[10px] text-zinc-600 leading-snug">
                              {hasPublicPlatformInvite
                                ? 'Usually: registered with the admin platform invite code (no parent in database). To show a chain, sign up with a member\'s personal invite code, or edit the user and set Superior (username or full ID from the ID column).'
                                : 'No referrer saved. Edit the user and set Superior using username or full user ID.'}
                            </span>
                          </div>
                        )}
                    </td>
                    <td className="p-4 text-zinc-400 font-medium">{user.phone}</td>
                    <td className="p-4">
                        <span className={`font-black text-xs px-2 py-1 rounded-md ${Number(user.balance) < 0 ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                            {Number(user.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                    </td>
                    <td className="p-4 text-center">
                        <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${
                          user.status === 'Active' ? 'bg-emerald-500/15 text-emerald-400' :
                          user.status === 'Blocked' ? 'bg-red-500/15 text-red-400' :
                          'bg-amber-500/15 text-amber-400'
                        }`}>
                          {user.status}
                        </span>
                    </td>
                    <td className="p-4 text-center font-bold text-zinc-300">{user.availableDailyOrders ?? 30}</td>
                    <td className="p-4 text-center">
                        <div className="inline-flex flex-col items-center gap-0.5">
                          <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 font-black text-white text-xs border border-white/5">
                            {user.takingOrderToday ?? 0}
                          </div>
                          {user.roundComplete && (
                            <span className="text-[8px] font-bold uppercase text-amber-400">Reset needed</span>
                          )}
                        </div>
                    </td>
                    <td className="p-4 text-center font-black text-blue-400">{user.todayCommission?.toFixed(2) || '0.00'}</td>
                    <td className="p-4 text-center">
                        <span className="text-xs font-bold text-zinc-300 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
                            {Number(user.credibility ?? 100).toFixed(0)}
                        </span>
                    </td>
                    <td className="p-4 text-right relative">
                        <div className="flex items-center justify-end gap-2">
                             <div className="flex flex-col gap-1">
                                <button onClick={() => handleSetupOrders(user.id)} className="text-[9px] font-black uppercase tracking-tighter bg-orange-500/10 text-orange-400 hover:bg-orange-500 hover:text-white px-2 py-1 rounded transition-all border border-orange-500/20">
                                    Set up orders
                                </button>
                                <button onClick={() => setDebitUser(user)} className="text-[9px] font-black uppercase tracking-tighter bg-blue-600 shadow-md shadow-blue-600/20 text-white px-2 py-1 rounded transition-all active:scale-95">
                                    Add Debit
                                </button>
                             </div>
                             <div className="flex flex-col gap-1">
                                <button onClick={() => handleResetOrderQty(user.id)} className="text-[9px] font-black uppercase tracking-tighter bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white px-2 py-1 rounded transition-all border border-blue-500/20">
                                    Reset round
                                </button>
                                <button 
                                    onClick={() => setOpenMenu(openMenu === user.id ? null : user.id)}
                                    className={`text-[9px] font-black uppercase tracking-tighter px-2 py-1 rounded transition-all border ${openMenu === user.id ? 'bg-white text-black' : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'}`}
                                >
                                    More actions
                                </button>
                             </div>

                             {/* Premium Dropdown Menu */}
                             {openMenu === user.id && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setOpenMenu(null)} />
                                    <div className="absolute right-4 top-16 z-50 bg-[#121212]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] py-2 min-w-[180px] animate-in slide-in-from-top-2 duration-200">
                                        <button onClick={() => { setSetupOrdersUser(user); setOpenMenu(null); }} className="bg-blue-600/10 hover:bg-blue-600 text-blue-500 hover:text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all whitespace-nowrap">
                                            Set up orders
                                        </button>
                                        <button onClick={() => { setResetUser(user); setOpenMenu(null); }} className="bg-cyan-500/10 hover:bg-cyan-500 text-cyan-500 hover:text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all whitespace-nowrap">
                                            Reset order quantity
                                        </button>
                                        <button onClick={() => { setDebitUser(user); setOpenMenu(null); }} className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all whitespace-nowrap">
                                            Add Debit
                                        </button>
                                        <button
                                            onClick={async () => {
                                                setOpenMenu(null);
                                                try {
                                                    await adminResetDailyEvals(user.id);
                                                    toast.success(`Evaluation round reset for ${user.username}`);
                                                    router.refresh();
                                                } catch {
                                                    toast.error('Failed to reset daily evals');
                                                }
                                            }}
                                            className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-amber-400 hover:bg-amber-500/10 transition-all font-bold"
                                        >
                                            <RotateCcw size={14} className="text-amber-400" />
                                            Reset evaluation round
                                        </button>

                                        <button onClick={() => { setWalletUser(user); setOpenMenu(null); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-zinc-300 hover:bg-white/10 transition-all font-bold">
                                            <Wallet size={14} className="text-blue-500" />
                                            Wallet Information
                                        </button>
                                        <button onClick={() => { setEditingUser(user); setOpenMenu(null); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-zinc-300 hover:bg-white/10 transition-all font-bold">
                                            <Settings2 size={14} className="text-emerald-500" />
                                            Edit Member
                                        </button>
                                        <button onClick={() => { setAccountChangeUser(user); setOpenMenu(null); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-zinc-300 hover:bg-white/10 transition-all font-bold">
                                            <FileText size={14} className="text-orange-500" />
                                            Account Change
                                        </button>
                                        <button onClick={() => { setDealingHistoryUser(user); setOpenMenu(null); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-zinc-300 hover:bg-white/10 transition-all font-bold">
                                            <RotateCcw size={14} className="text-purple-500" />
                                            Dealing History
                                        </button>
                                        <button onClick={() => { setDetailsUser(user); setOpenMenu(null); }} className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-zinc-300 hover:bg-white/10 transition-all font-bold">
                                            <UserCog size={14} className="text-blue-500" />
                                            Account Details
                                        </button>
                                        <div className="h-px bg-white/5 my-1 mx-2" />
                                        {/* Quick Status Change */}
                                        <p className="px-4 py-1 text-[9px] font-black uppercase tracking-widest text-zinc-600">Account Status</p>
                                        {user.status !== 'Active' && (
                                          <button
                                            onClick={() => { handleQuickStatus(user.id, 'Active', user.username); setOpenMenu(null); }}
                                            className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-emerald-400 hover:bg-emerald-500/10 transition-all font-bold"
                                          >
                                            <CheckCircle size={14} />
                                            Activate Account
                                          </button>
                                        )}
                                        {user.status !== 'Inactive' && (
                                          <button
                                            onClick={() => { handleQuickStatus(user.id, 'Inactive', user.username); setOpenMenu(null); }}
                                            className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-amber-400 hover:bg-amber-500/10 transition-all font-bold"
                                          >
                                            <XCircle size={14} />
                                            Deactivate Account
                                          </button>
                                        )}
                                        {user.status !== 'Blocked' && (
                                          <button
                                            onClick={() => { handleQuickStatus(user.id, 'Blocked', user.username); setOpenMenu(null); }}
                                            className="w-full flex items-center gap-3 px-4 py-2.5 text-xs text-red-400 hover:bg-red-500/10 transition-all font-bold"
                                          >
                                            <Ban size={14} />
                                            Block Account
                                          </button>
                                        )}
                                    </div>
                                </>
                             )}
                        </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Modals */}
      <Modal 
        isOpen={!!editingUser} 
        onClose={() => setEditingUser(null)} 
        title={`Update Member: ${editingUser?.username}`}
        maxWidth="max-w-4xl"
      >
        {editingUser && <UserForm user={editingUser} onComplete={() => setEditingUser(null)} />}
      </Modal>

      {walletUser && (
        <WalletInfoModal 
            user={walletUser} 
            isOpen={!!walletUser} 
            onClose={() => setWalletUser(null)} 
        />
      )}

      {debitUser && (
        <AddDebitModal 
            user={debitUser} 
            isOpen={!!debitUser} 
            onClose={() => setDebitUser(null)} 
        />
      )}

      {accountChangeUser && (
        <AccountChangeModal 
            user={accountChangeUser} 
            isOpen={!!accountChangeUser} 
            onClose={() => setAccountChangeUser(null)} 
        />
      )}

      {dealingHistoryUser && (
        <DealingHistoryModal 
            user={dealingHistoryUser} 
            isOpen={!!dealingHistoryUser} 
            onClose={() => setDealingHistoryUser(null)} 
        />
      )}

      {detailsUser && (
        <AccountDetailsModal 
            userId={detailsUser.id} 
            isOpen={!!detailsUser} 
            onClose={() => setDetailsUser(null)} 
        />
      )}

      {setupOrdersUser && (
        <SetupOrdersModal 
            user={setupOrdersUser} 
            isOpen={!!setupOrdersUser} 
            onClose={() => setSetupOrdersUser(null)} 
        />
      )}

      {resetUser && (
        <Modal 
            isOpen={!!resetUser} 
            onClose={() => setResetUser(null)} 
            title="Reset the number of received orders"
            maxWidth="max-w-md"
        >
            <div className="p-2">
                <div className="flex items-center gap-3 text-orange-500 mb-4">
                    <Shield size={24} />
                    <p className="text-sm font-medium text-zinc-300">
                        Confirm reset <span className="text-white font-bold">"{resetUser.username}"</span>'s number of received orders?
                    </p>
                </div>
                <div className="flex justify-end gap-3 mt-6">
                    <button 
                        onClick={() => setResetUser(null)}
                        className="px-6 py-2 rounded-lg text-xs font-bold text-zinc-400 hover:bg-white/5 transition-all"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={async () => {
                            try {
                                await adminResetOrderQuantity(resetUser.id);
                                toast.success('Evaluation round reset to slot 1');
                                setResetUser(null);
                                router.refresh();
                            } catch (error) {
                                toast.error('Failed to reset quantity');
                            }
                        }}
                        className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-2 rounded-lg text-xs font-black uppercase tracking-widest shadow-lg shadow-orange-500/20 transition-all active:scale-95"
                    >
                        Confirm Reset
                    </button>
                </div>
            </div>
        </Modal>
      )}
      
      {/* General Audit Log (No specific user) */}




      <AccountChangeModal 
        isOpen={isReportsOpen} 
        onClose={() => setIsReportsOpen(false)} 
      />
    </div>
  );
}

