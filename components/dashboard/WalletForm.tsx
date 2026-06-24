'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { Wallet } from 'lucide-react';
import { updateWallet } from '@/lib/actions/wallet';
import { GlassCard } from '@/components/ui/GlassCard';

export function WalletForm({
  initialData
}: {
  initialData: {
    cryptoName: string | null;
    cryptoWallet: string | null;
    cryptoCurrency: string | null;
    cryptoNetwork: string | null;
  }
}) {
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    try {
      await updateWallet(formData);
      toast.success('Wallet info updated successfully');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Failed to update wallet');
    }
    setLoading(false);
  }

  return (
    <GlassCard className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded bg-primary/20 text-primary">
          <Wallet size={20} />
        </div>
        <h2 className="text-xl font-bold text-white">Wallet Configuration</h2>
      </div>

      <form action={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Wallet Name</label>
            <input 
              type="text" 
              name="cryptoName" 
              defaultValue={initialData.cryptoName || ''}
              required 
              placeholder="e.g. My Binance Account"
              className="w-full bg-black/40 border border-white/10 rounded-lg p-2.5 text-white text-sm focus:border-primary focus:outline-none" 
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1">Currency</label>
            <select 
              name="cryptoCurrency" 
              defaultValue={initialData.cryptoCurrency || 'USDT'}
              required 
              className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-white text-sm focus:border-primary focus:outline-none"
            >
              <option value="USDT">USDT</option>
              <option value="USDC">USDC</option>
              <option value="ETH">ETH</option>
              <option value="BTC">BTC</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Network Type</label>
          <select 
            name="cryptoNetwork" 
            defaultValue={initialData.cryptoNetwork || 'TRC20'}
            required 
            className="w-full bg-black border border-white/10 rounded-lg p-2.5 text-white text-sm focus:border-primary focus:outline-none"
          >
            <option value="TRC20">TRC20 (Tron)</option>
            <option value="ERC20">ERC20 (Ethereum)</option>
            <option value="BTC">Bitcoin Network</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">Wallet Address</label>
          <input 
            type="text" 
            name="cryptoWallet" 
            defaultValue={initialData.cryptoWallet || ''}
            required 
            placeholder="Network-specific receiving address"
            className="w-full bg-black/40 border border-white/10 rounded-lg p-2.5 text-white text-sm focus:border-primary focus:outline-none font-mono" 
          />
        </div>

        <div className="pt-2">
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-primary text-black font-semibold rounded-lg p-3 hover:opacity-90 transition-opacity disabled:opacity-50 text-sm"
          >
            {loading ? 'Saving...' : 'Save Wallet Details'}
          </button>
        </div>
      </form>
    </GlassCard>
  );
}
