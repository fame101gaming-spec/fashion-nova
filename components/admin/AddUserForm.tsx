'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { adminAddUser } from '@/lib/actions/adminFeatures';

export function AddUserForm({ onComplete }: { onComplete: () => void }) {
  const [loading, setLoading] = useState(false);
  const [matchMin, setMatchMin] = useState(30);
  const [matchMax, setMatchMax] = useState(70);
  const [allowRob, setAllowRob] = useState(true);
  const [allowWithdraw, setAllowWithdraw] = useState(true);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    try {
      // Append JS-managed state
      formData.set('matchingRangeMin', String(matchMin));
      formData.set('matchingRangeMax', String(matchMax));
      formData.set('allowRobOrder', String(allowRob));
      formData.set('allowWithdrawal', String(allowWithdraw));
      await adminAddUser(formData);
      toast.success('User created successfully');
      onComplete();
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to create user';
      toast.error(msg);
    }
    setLoading(false);
  }

  const inputClass = 'w-full bg-black border border-white/10 rounded p-2 text-white text-sm focus:border-emerald-500 focus:outline-none';
  const labelClass = 'block text-xs font-medium text-zinc-400 mb-1';

  return (
    <form action={handleSubmit} className="p-6 bg-[#1a1a1a] border border-white/10 rounded-xl space-y-4 max-w-lg w-full max-h-[85vh] overflow-y-auto">
      <h3 className="text-lg font-bold text-white mb-4">Add User | Add Practice Account</h3>
      
      {/* Row 1: Username & Level */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Username *</label>
          <input type="text" name="username" required placeholder="Please enter user name" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Level *</label>
          <select name="level" className={inputClass}>
            <option value="New Comer">New Comer</option>
            <option value="Evaluator">Evaluator</option>
            <option value="Active">Active</option>
          </select>
        </div>
      </div>

      {/* Row 2: Parent ID & Phone */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Parent ID</label>
          <input type="text" name="parent" placeholder="Please enter parent id" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Phone Number *</label>
          <input type="text" name="phone" required placeholder="Please enter phone number" className={inputClass} />
        </div>
      </div>

      {/* Row 3: Balance */}
      <div>
        <label className={labelClass}>Balance</label>
        <input type="number" name="balance" defaultValue="0" min="0" step="0.01" placeholder="Please enter balance" className={inputClass} />
      </div>

      {/* Row 4: Withdrawal Min & Max */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Withdrawal Minimum Amount</label>
          <input type="number" name="withdrawalMin" defaultValue="10" min="1" placeholder="Please enter withdrawal minimum amount" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Withdrawal Maximum Amount</label>
          <input type="number" name="withdrawalMax" defaultValue="10000" min="10" placeholder="Please enter withdrawal maximum amount" className={inputClass} />
        </div>
      </div>

      {/* Row 5: Withdrawal Order Req */}
      <div>
        <label className={labelClass}>Withdrawal Needed to Complete Order</label>
        <input type="number" name="withdrawalOrderReq" defaultValue="0" min="0" placeholder="Please enter withdrawal needed to complete order" className={inputClass} />
      </div>

      {/* Row 6: Matching Range Slider */}
      <div>
        <label className={labelClass}>Matching Range</label>
        <div className="flex items-center gap-4 mt-1">
          <span className="text-xs text-zinc-500">0</span>
          <input
            type="range"
            min={0}
            max={100}
            value={matchMin}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (v < matchMax) setMatchMin(v);
            }}
            className="flex-1 accent-blue-500"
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
            className="flex-1 accent-blue-500"
          />
          <span className="text-xs text-zinc-500">100</span>
        </div>
        <p className="text-center text-sm text-blue-400 mt-1">{matchMin}% - {matchMax}%</p>
      </div>

      {/* Row 7: Password & Payment Password */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Password *</label>
          <input type="text" name="password" required placeholder="Please enter password" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Payment Password *</label>
          <input type="text" name="paymentPassword" required placeholder="Please enter payment password" className={inputClass} />
        </div>
      </div>

      {/* Row 8: Toggles */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center justify-between">
          <label className={labelClass}>Whether to allow rob order</label>
          <button
            type="button"
            onClick={() => setAllowRob(!allowRob)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${allowRob ? 'bg-blue-500' : 'bg-zinc-600'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${allowRob ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <label className={labelClass}>Whether to allow withdrawal</label>
          <button
            type="button"
            onClick={() => setAllowWithdraw(!allowWithdraw)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${allowWithdraw ? 'bg-blue-500' : 'bg-zinc-600'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${allowWithdraw ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
      </div>

      {/* Row 9: Draws & Winning Amount */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Number of Draws</label>
          <input type="number" name="draws" defaultValue="0" min="0" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Winning Amount (%)</label>
          <input type="number" name="winningPercentage" defaultValue="0" min="0" max="100" step="0.01" className={inputClass} />
        </div>
      </div>

      {/* Row 10: Available Daily Orders & Negative Trigger */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Available for Daily Order</label>
          <input type="number" name="availableDailyOrders" defaultValue="30" min="0" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Negative Trigger Order Index</label>
          <input type="number" name="negativeTriggerIndex" placeholder="e.g. 5 (Optional)" min="0" className={inputClass} />
        </div>
      </div>

      {/* Actions */}
      <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
        <button 
          type="button" 
          onClick={onComplete}
          className="px-4 py-2 text-sm text-zinc-400 hover:text-white transition-colors"
        >
          Cancel
        </button>
        <button 
          type="submit" 
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 text-sm"
        >
          {loading ? 'Creating...' : 'Add'}
        </button>
      </div>
    </form>
  );
}
