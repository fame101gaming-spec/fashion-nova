'use client';

import React, { useState } from 'react';
import { Gift, Save } from 'lucide-react';
import { updateSystemConfig } from '@/lib/actions/adminFeatures';
import { toast } from 'sonner';

export function ReferralBonusConfig({ initialBonus }: { initialBonus: string }) {
  const [bonus, setBonus] = useState(initialBonus);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const val = parseFloat(bonus);
    if (isNaN(val) || val < 0) {
      toast.error('Please enter a valid positive amount');
      return;
    }
    setSaving(true);
    try {
      await updateSystemConfig(val);
      toast.success(`Referral bonus updated to $${val.toFixed(2)}`);
    } catch {
      toast.error('Failed to update referral bonus');
    }
    setSaving(false);
  };

  return (
    <div className="bg-[#111]/80 backdrop-blur border border-white/[0.06] rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Gift size={16} className="text-amber-400" />
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Referral Bonus Config</h3>
      </div>
      <p className="text-xs text-zinc-500 mb-4 leading-relaxed">
        Amount automatically credited to a new user&apos;s balance when they register using a valid invitation code.
      </p>
      <div className="flex gap-3 items-center">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 font-bold text-sm">$</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={bonus}
            onChange={(e) => setBonus(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-2.5 text-white font-bold text-sm focus:outline-none focus:border-amber-500/50 transition-all"
          />
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all disabled:opacity-50"
        >
          <Save size={14} />
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
      <p className="text-[10px] text-zinc-600 mt-3">
        Current: <span className="text-amber-400 font-bold">${parseFloat(bonus || '0').toFixed(2)}</span> per new registration
      </p>
    </div>
  );
}
