'use client';

import React, { useState, useEffect } from 'react';
import { User, Shield, Wallet, Map, RefreshCw, Copy, KeyRound } from 'lucide-react';
import { adminGetUserDetails, adminResetUserLoginPassword } from '@/lib/actions/adminFeatures';
import { Modal } from '../ui/Modal';
import { toast } from 'sonner';

interface AccountDetailsModalProps {
  userId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AccountDetailsModal({ userId, isOpen, onClose }: AccountDetailsModalProps) {
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [showResetLogin, setShowResetLogin] = useState(false);
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [resetting, setResetting] = useState(false);

  const fetchDetails = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await adminGetUserDetails(userId);
      setUserData(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch user details');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen && userId) {
      fetchDetails();
      setShowResetLogin(false);
      setNewPwd('');
      setConfirmPwd('');
    }
  }, [isOpen, userId]);

  if (!isOpen) return null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const InfoRow = ({ label, value, highlight = false }: { label: string, value: any, highlight?: boolean }) => (
    <div className="flex items-center justify-between py-2 border-b border-white/5 text-xs">
      <span className="text-zinc-500 font-medium">{label}</span>
      <span className={`font-bold ${highlight ? 'text-white' : 'text-zinc-300'}`}>{value || 'null'}</span>
    </div>
  );

  const SectionHeader = ({ icon: Icon, title }: { icon: any, title: string }) => (
    <div className="flex items-center gap-2 bg-blue-600/10 border-l-4 border-blue-600 px-3 py-2 my-4">
      <Icon size={14} className="text-blue-500" />
      <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">{title}</span>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Account Details" maxWidth="max-w-2xl">
      <div className="relative">
        {loading && !userData ? (
          <div className="py-20 text-center text-zinc-500 text-sm font-medium flex flex-col items-center gap-4">
            <RefreshCw className="animate-spin text-blue-500" size={32} />
            Loading profile details...
          </div>
        ) : userData ? (
          <div className="space-y-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
            {/* Header / Profile Info */}
            <div className="flex gap-6 items-start pb-6">
              <div className="flex flex-col items-center gap-2">
                <div className="w-24 h-24 rounded-2xl bg-zinc-800 border border-white/10 flex items-center justify-center text-zinc-600 overflow-hidden relative group">
                   <User size={48} />
                   <div className="absolute inset-x-0 bottom-0 bg-black/60 py-1 text-[8px] text-center uppercase font-black tracking-tighter opacity-0 group-hover:opacity-100 transition-opacity">NO IMAGE</div>
                </div>
                <div className="text-center">
                    <div className="text-sm font-black text-white">{userData.username}</div>
                    <div className="flex items-center gap-1 mt-1">
                        <span className="text-[10px] font-bold text-blue-400">{userData.invitationCode}</span>
                        <button onClick={() => copyToClipboard(userData.invitationCode)} className="p-1 hover:bg-white/10 rounded transition-colors">
                            <Copy size={10} className="text-zinc-500" />
                        </button>
                    </div>
                </div>
              </div>

              <div className="flex-1 space-y-1">
                <InfoRow label="ID" value={userData.id.slice(0, 8)} />
                <InfoRow label="Username" value={userData.username} highlight />
                <InfoRow label="Phone Number" value={userData.phone} />
                <InfoRow label="Superior ID" value={userData.referredById?.slice(0, 8) || 'NONE'} />
                <InfoRow label="Superior User" value={userData.referredBy?.username || 'NONE'} />
                <InfoRow label="Registration Date" value={new Date(userData.createdAt).toLocaleString()} />
                <InfoRow label="Last Login" value={userData.lastLoginAt ? new Date(userData.lastLoginAt).toLocaleString() : 'Never'} />
                <InfoRow
                  label="Training account"
                  value={userData.isTrainingAccount ? 'Yes' : 'No'}
                />
              </div>
            </div>

            <SectionHeader icon={KeyRound} title="Login credentials" />
            <div className="space-y-0.5 mb-4">
              <div className="flex items-center justify-between py-2 border-b border-white/5 text-xs">
                <span className="text-zinc-500 font-medium">Phone (login)</span>
                <span className="font-bold text-white">{userData.phone}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/5 text-xs">
                <span className="text-zinc-500 font-medium">Login password</span>
                <span className="text-zinc-400">
                  {userData.loginPasswordSet ? 'Set (hidden)' : 'Not set'}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/5 text-xs">
                <span className="text-zinc-500 font-medium">Redemption / payment password</span>
                <span className="text-zinc-400">
                  {userData.paymentPasswordSet ? 'Set (hidden)' : 'Not set'}
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 pt-2 leading-relaxed">
                Passwords are stored securely and cannot be viewed. After the customer verifies identity in{' '}
                <span className="text-zinc-400">Live Chat</span>, set a new login password below.
              </p>
              {!showResetLogin ? (
                <button
                  type="button"
                  onClick={() => setShowResetLogin(true)}
                  className="mt-3 w-full py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-black uppercase tracking-widest hover:bg-amber-500/25 transition-colors"
                >
                  Reset login password
                </button>
              ) : (
                <div className="mt-3 space-y-3 p-4 rounded-xl bg-white/[0.03] border border-white/10">
                  <input
                    type="password"
                    autoComplete="new-password"
                    placeholder="New password (min 6 chars)"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-amber-500/50 outline-none"
                  />
                  <input
                    type="password"
                    autoComplete="new-password"
                    placeholder="Confirm new password"
                    value={confirmPwd}
                    onChange={(e) => setConfirmPwd(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-amber-500/50 outline-none"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={resetting}
                      onClick={async () => {
                        if (!userId) return;
                        setResetting(true);
                        const res = await adminResetUserLoginPassword(userId, newPwd, confirmPwd);
                        setResetting(false);
                        if (res.success) {
                          toast.success('Login password updated.');
                          setShowResetLogin(false);
                          setNewPwd('');
                          setConfirmPwd('');
                          fetchDetails();
                        } else {
                          toast.error('error' in res ? res.error : 'Failed');
                        }
                      }}
                      className="flex-1 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold uppercase disabled:opacity-50"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      disabled={resetting}
                      onClick={() => {
                        setShowResetLogin(false);
                        setNewPwd('');
                        setConfirmPwd('');
                      }}
                      className="flex-1 py-2 rounded-lg bg-white/5 border border-white/10 text-zinc-300 text-xs font-bold uppercase"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Account Details */}
            <SectionHeader icon={Shield} title="User Account Details" />
            
            <div className="grid grid-cols-3 gap-3 mb-6">
                {[
                    { label: 'Balance', value: userData.balance.toFixed(2), color: 'text-white' },
                    { label: 'Commission', value: userData.commissionToday.toFixed(2), color: 'text-emerald-400' },
                    { label: 'Froze Amount', value: userData.frozenBalance.toFixed(2), color: 'text-red-400' }
                ].map((stat, i) => (
                    <div key={i} className="bg-white/[0.02] border border-white/5 rounded-xl p-3 text-center">
                        <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">{stat.label}</div>
                        <div className={`text-sm font-black ${stat.color}`}>{stat.value}</div>
                    </div>
                ))}
            </div>

            <div className="space-y-0.5">
                <InfoRow label="Membership" value={userData.membershipLevel} highlight />
                <div className="flex items-center justify-between py-3 border-b border-white/5">
                    <span className="text-xs text-zinc-500 font-medium">Credibility</span>
                    <div className="flex items-center gap-3 w-48">
                        <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]" style={{ width: `${userData.credibility}%` }} />
                        </div>
                        <span className="text-[10px] font-black text-blue-400">{userData.credibility}%</span>
                    </div>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/5 text-xs">
                    <span className="text-zinc-500 font-medium">Account Status</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${userData.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                        {userData.status}
                    </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/5 text-xs">
                    <span className="text-zinc-500 font-medium">Rob Single</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${userData.allowRobOrder ? 'bg-emerald-500/10 text-emerald-400' : 'bg-zinc-800 text-zinc-500'}`}>
                        {userData.allowRobOrder ? 'ALLOWED' : 'FORBIDDEN'}
                    </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-white/5 text-xs">
                    <span className="text-zinc-500 font-medium">Allow Withdrawal</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${userData.allowWithdrawal ? 'bg-emerald-500/10 text-emerald-400' : 'bg-zinc-800 text-zinc-500'}`}>
                        {userData.allowWithdrawal ? 'ALLOWED' : 'FORBIDDEN'}
                    </span>
                </div>
            </div>

            {/* Wallet Information */}
            <SectionHeader icon={Wallet} title="Wallet Information" />
            <div className="space-y-0.5">
                <InfoRow label="Wallet Name" value={userData.cryptoName} />
                <InfoRow label="Wallet Phone" value={userData.phone} />
                <InfoRow label="Wallet Address" value={userData.cryptoWallet} />
                <InfoRow label="Network Type" value={userData.cryptoNetwork} />
                <InfoRow label="Currency" value={userData.cryptoCurrency} />
            </div>

            {/* Journey Information */}
            <SectionHeader icon={Map} title="Journey Information" />
            <div className="space-y-0.5">
                <InfoRow label="Current Stage" value={userData.currentStage} highlight />
                <InfoRow label="Available for daily order" value={userData.availableDailyOrders} />
                <InfoRow label="Progress" value={`${userData.ordersCountToday}/${userData.availableDailyOrders}`} highlight />
                <InfoRow label="Product Range" value={`${userData.matchingRangeMin}% - ${userData.matchingRangeMax}%`} />
            </div>

            {/* Footer Actions */}
            <div className="pt-6">
                <button 
                    onClick={fetchDetails}
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-3 rounded-xl text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-lg shadow-blue-600/20"
                >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
