'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { adminAddDebit } from '@/lib/actions/adminFeatures';

export function AddDebitForm({ userId, onComplete }: { userId: string, onComplete: () => void }) {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    formData.append('userId', userId);
    try {
      await adminAddDebit(formData);
      toast.success('Funds adjusted successfully');
      onComplete();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Operation failed');
    }
    setLoading(false);
  }

  const inputClass = 'w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white text-sm focus:border-blue-500 focus:outline-none transition-all placeholder:text-zinc-600';
  const labelClass = 'block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5 ml-1';

  return (
    <form action={handleSubmit} className="space-y-6">
      <div>
        <label className={labelClass}>Category</label>
        <select name="type" className={inputClass} required>
          <option value="deposit">Deposit</option>
          <option value="rewards">Rewards</option>
          <option value="rebate">Rebate / Activation / Salary</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Type</label>
          <select name="operation" className={inputClass} required>
            <option value="credit">Credit (+)</option>
            <option value="debit">Debit (-)</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Amount</label>
          <input type="number" name="amount" min="1" step="0.01" required placeholder="0.00" className={inputClass} />
        </div>
      </div>

      <div>
        <label className={labelClass}>Remarks</label>
        <textarea 
          name="remarks" 
          required 
          placeholder="Enter adjustment reason..." 
          className={`${inputClass} min-h-[100px] resize-none`}
        />
      </div>

      <div className="pt-4 flex justify-end gap-3 border-t border-white/10">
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
          {loading ? 'Processing...' : 'Submit Transaction'}
        </button>
      </div>
    </form>
  );
}
