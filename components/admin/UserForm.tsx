'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { adminAddUser, adminUpdateUser } from '@/lib/actions/adminFeatures';

interface UserFormProps {
  user?: any;
  onComplete: () => void;
}

export function UserForm({ user, onComplete }: UserFormProps) {
  const [loading, setLoading] = useState(false);
  const [matchMin, setMatchMin] = useState(user?.matchingRangeMin ?? 30);
  const [matchMax, setMatchMax] = useState(user?.matchingRangeMax ?? 70);
  const [allowRob, setAllowRob] = useState(user?.allowRobOrder ?? true);
  const [allowWithdraw, setAllowWithdraw] = useState(user?.allowWithdrawal ?? true);
  const [isTrainingAccount, setIsTrainingAccount] = useState(user?.isTrainingAccount ?? false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    try {
      formData.set('matchingRangeMin', String(matchMin));
      formData.set('matchingRangeMax', String(matchMax));
      formData.set('allowRobOrder', String(allowRob));
      formData.set('allowWithdrawal', String(allowWithdraw));
      formData.set('isTrainingAccount', isTrainingAccount ? 'true' : 'false');

      if (user) {
        formData.set('userId', user.id);
        await adminUpdateUser(formData);
        toast.success('User updated successfully');
      } else {
        await adminAddUser(formData);
        toast.success('User created successfully');
      }
      onComplete();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Operation failed');
    }
    setLoading(false);
  }

  const inputClass = 'w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 focus:outline-none transition-all placeholder:text-zinc-600';
  const labelClass = 'block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5 ml-1';

  return (
    <form action={handleSubmit} className="space-y-5">
      {/* Account Status — shown only when editing */}
      {user && (
        <div className={`p-4 rounded-xl border ${
          user.status === 'Active' ? 'bg-emerald-500/5 border-emerald-500/20' :
          user.status === 'Blocked' ? 'bg-red-500/5 border-red-500/20' :
          'bg-amber-500/5 border-amber-500/20'
        }`}>
          <label className={labelClass}>
            Account Status
            <span className={`ml-2 px-2 py-0.5 rounded text-[10px] font-black uppercase ${
              user.status === 'Active' ? 'bg-emerald-500/20 text-emerald-400' :
              user.status === 'Blocked' ? 'bg-red-500/20 text-red-400' :
              'bg-amber-500/20 text-amber-400'
            }`}>
              Current: {user.status}
            </span>
          </label>
          <select name="status" defaultValue={user.status} className={inputClass}>
            <option className="bg-[#1f1f1f] text-white" value="Active">✅ Active — can login and evaluate</option>
            <option className="bg-[#1f1f1f] text-white" value="Inactive">⏳ Inactive — pending approval (cannot evaluate)</option>
            <option className="bg-[#1f1f1f] text-white" value="Blocked">🚫 Blocked — account suspended</option>
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className={labelClass}>Username <span className="text-red-500">*</span></label>
          <input type="text" name="username" defaultValue={user?.username} required placeholder="Please enter user name" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Level <span className="text-red-500">*</span></label>
          <select name="level" defaultValue={user?.membershipLevel || 'New Comer'} className={inputClass}>
            <option className="bg-[#1f1f1f] text-white" value="New Comer">New comer evaluator</option>
            <option className="bg-[#1f1f1f] text-white" value="Evaluator">Senior evaluator</option>
            <option className="bg-[#1f1f1f] text-white" value="Active">Expert evaluator</option>
            <option className="bg-[#1f1f1f] text-white" value="Master">Master evaluator</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className={labelClass}>Superior (referrer)</label>
          <input
            type="text"
            name="parent"
            defaultValue={user?.referredBy?.username}
            placeholder="Member username, full user ID, or first 8+ chars of ID"
            className={inputClass}
          />
          <p className="mt-1 text-[10px] text-zinc-500 leading-snug">
            Leave empty to remove superior. Must match an existing member — not the platform invite code.
          </p>
        </div>
        <div>
          <label className={labelClass}>Phone Number <span className="text-red-500">*</span></label>
          <input type="text" name="phone" defaultValue={user?.phone} required placeholder="Please enter phone number" className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className={labelClass}>Balance</label>
          <input type="number" name="balance" defaultValue={user?.balance || 0} min="0" step="0.01" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Today Commission</label>
          <input type="number" step="0.01" defaultValue={user?.todayCommission || 0} className={`${inputClass} opacity-60`} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div>
          <label className={labelClass}>Freeze amount</label>
          <input type="number" name="withdrawalOrderReq" defaultValue={user?.withdrawalOrderReq || 0} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Credibility <span className="text-red-500">*</span></label>
          <input type="number" name="credibility" defaultValue={user?.credibility || 100} required className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Order Limit</label>
          <input type="number" name="availableDailyOrders" defaultValue={user?.availableDailyOrders || 30} className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className={labelClass}>Withdrawal Minimum Amount</label>
          <input type="number" name="withdrawalMin" defaultValue={user?.withdrawalMin || 10} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Withdrawal Maximum Amount</label>
          <input type="number" name="withdrawalMax" defaultValue={user?.withdrawalMax || 10000} className={inputClass} />
        </div>
      </div>

      <div>
        <label className={labelClass}>Matching Range</label>
        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
          <div className="flex items-center gap-4">
            <span className="text-[10px] font-bold text-zinc-500 w-6">0</span>
            <div className="flex-1 flex gap-2 relative group py-4">
               <input
                type="range"
                min={0}
                max={100}
                value={matchMin}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (v < matchMax) setMatchMin(v);
                }}
                className="absolute inset-0 w-full h-1.5 appearance-none bg-transparent pointer-events-none accent-blue-500 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-500"
              />
              <input
                type="range"
                min={0}
                max={100}
                value={matchMax}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (v > matchMin) setMatchMax(v);
                }}
                className="absolute inset-0 w-full h-1.5 appearance-none bg-transparent pointer-events-none accent-blue-500 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-blue-500"
              />
              {/* Fake Track */}
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-1.5 bg-white/10 rounded-full" />
              <div 
                className="absolute top-1/2 -translate-y-1/2 h-1.5 bg-blue-500 rounded-full"
                style={{ left: `${matchMin}%`, right: `${100 - matchMax}%` }}
              />
            </div>
            <span className="text-[10px] font-bold text-zinc-500 w-6">100</span>
          </div>
          <p className="text-center text-xs font-bold text-blue-400 mt-2">{matchMin}% - {matchMax}%</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className={labelClass}>Password</label>
          <input type="password" name="password" placeholder={user ? "Leave blank to keep current" : "Please enter password"} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Payment Password</label>
          <input type="password" name="paymentPassword" placeholder={user ? "Leave blank to keep current" : "Please enter payment password"} className={inputClass} />
        </div>
      </div>

      <div className="md:col-span-2 flex items-center justify-between bg-amber-500/10 border border-amber-500/25 p-4 rounded-xl">
        <div>
          <label className="text-sm text-amber-200 font-medium">Training / practice account</label>
          <p className="text-[11px] text-zinc-500 mt-1 max-w-xl">
            General tasks: 5% commission on price. Premium tasks: 25% reward on price. Parent sees this user&apos;s earned commissions under Team on their dashboard.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsTrainingAccount(!isTrainingAccount)}
          className={`relative inline-flex h-6 w-12 flex-shrink-0 items-center rounded-full transition-all duration-300 ${isTrainingAccount ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.4)]' : 'bg-zinc-700'}`}
        >
          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${isTrainingAccount ? 'translate-x-7' : 'translate-x-1'}`} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/5 p-4 rounded-xl border border-white/5">
        <div className="flex items-center justify-between">
          <label className="text-sm text-zinc-300 font-medium">Allow rob order</label>
          <button
            type="button"
            onClick={() => setAllowRob(!allowRob)}
            className={`relative inline-flex h-6 w-12 items-center rounded-full transition-all duration-300 ${allowRob ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'bg-zinc-700'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${allowRob ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <label className="text-sm text-zinc-300 font-medium">Allow withdrawal</label>
          <button
            type="button"
            onClick={() => setAllowWithdraw(!allowWithdraw)}
            className={`relative inline-flex h-6 w-12 items-center rounded-full transition-all duration-300 ${allowWithdraw ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'bg-zinc-700'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${allowWithdraw ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className={labelClass}>Number of draws</label>
          <input type="number" name="draws" defaultValue={user?.draws || 0} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Winning amount</label>
          <input type="number" name="winningPercentage" defaultValue={user?.winningPercentage || 0} step="0.01" className={inputClass} />
        </div>
      </div>

      <div className="pt-6 flex justify-end gap-3 border-t border-white/10">
        <button 
          type="button" 
          onClick={onComplete}
          className="px-6 py-2.5 text-sm font-semibold text-zinc-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 rounded-xl"
        >
          Cancel
        </button>
        <button 
          type="submit" 
          disabled={loading}
          className="px-8 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-50"
        >
          {loading ? 'Processing...' : user ? 'Update' : 'Add'}
        </button>
      </div>
    </form>
  );
}
