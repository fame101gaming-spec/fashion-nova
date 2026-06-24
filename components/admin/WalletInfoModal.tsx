'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { adminUpdateWallet } from '@/lib/actions/adminFeatures';
import { Modal } from '../ui/Modal';

interface WalletInfoModalProps {
  user: any;
  isOpen: boolean;
  onClose: () => void;
}

export function WalletInfoModal({ user, isOpen, onClose }: WalletInfoModalProps) {
  const [loading, setLoading] = useState(false);
  const [currency, setCurrency] = useState(user?.cryptoCurrency || 'USDT');
  const [network, setNetwork] = useState(user?.cryptoNetwork || 'TRC 20');

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    try {
      formData.set('userId', user.id);
      formData.set('cryptoCurrency', currency);
      formData.set('cryptoNetwork', network);
      
      const res = await adminUpdateWallet(formData);
      if (res.success) {
        toast.success('Wallet info updated');
        onClose();
      }
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Update failed');
    }
    setLoading(false);
  }

  const inputClass = 'w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white text-sm focus:border-blue-500 focus:outline-none placeholder:text-zinc-600';
  const labelClass = 'block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 ml-1';
  const radioLabelClass = 'text-sm text-zinc-300 font-medium cursor-pointer';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Wallet Information" maxWidth="max-w-2xl">
      <form action={handleSubmit} className="space-y-8">
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-6 items-center">
            <label className={`${labelClass} mb-0`}>Wallet Name</label>
            <div className="col-span-2">
              <input type="text" name="cryptoName" defaultValue={user?.cryptoName} placeholder="Please enter wallet name" className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 items-center">
            <label className={`${labelClass} mb-0`}>Wallet Address</label>
            <div className="col-span-2">
              <input type="text" name="cryptoWallet" defaultValue={user?.cryptoWallet} placeholder="Please enter wallet address" className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 items-center">
            <label className={`${labelClass} mb-0`}>Phone Number</label>
            <div className="col-span-2">
              <input type="text" name="phone_wallet" defaultValue={user?.phone} placeholder="Please enter phone number" className={`${inputClass} opacity-60`} readOnly />
            </div>
          </div>

          {/* Currency Selection */}
          <div className="grid grid-cols-3 gap-6 items-start">
            <label className={labelClass}>Currency</label>
            <div className="col-span-2 flex flex-wrap gap-6 items-center">
              {['USDT', 'USDC', 'ETH', 'BTC'].map((c) => (
                <label key={c} className="flex items-center gap-2 cursor-pointer group">
                  <div 
                    onClick={() => setCurrency(c)}
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${currency === c ? 'border-blue-500 bg-blue-500/10' : 'border-white/10 shadow-inner'}`}
                  >
                    {currency === c && <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />}
                  </div>
                  <span className={`${radioLabelClass} ${currency === c ? 'text-white font-bold' : 'group-hover:text-zinc-100'}`}>{c}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Network Selection */}
          <div className="grid grid-cols-3 gap-6 items-start">
            <label className={labelClass}>Network Type</label>
            <div className="col-span-2 flex flex-wrap gap-6 items-center">
              {['TRC 20', 'ERC 20', 'BTC'].map((n) => (
                <label key={n} className="flex items-center gap-2 cursor-pointer group">
                  <div 
                    onClick={() => setNetwork(n)}
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${network === n ? 'border-blue-500 bg-blue-500/10' : 'border-white/10 shadow-inner'}`}
                  >
                    {network === n && <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />}
                  </div>
                  <span className={`${radioLabelClass} ${network === n ? 'text-white font-bold' : 'group-hover:text-zinc-100'}`}>{n}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-6 flex justify-end gap-3 border-t border-white/10">
          <button 
            type="button" 
            onClick={onClose}
            className="px-6 py-2.5 text-sm font-semibold text-zinc-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 rounded-xl"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            disabled={loading}
            className="px-10 py-2.5 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Ok'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
