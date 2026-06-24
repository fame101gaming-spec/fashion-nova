'use client'

import React, { useState } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { ArrowLeft, CheckCircle2, MessageCircle, Wallet } from 'lucide-react';
import Link from 'next/link';
import { createDepositRequest } from '@/lib/actions/deposit';
import { toast } from 'sonner';

const PREDEFINED_AMOUNTS = [50, 100, 300, 3000];

export default function DepositPage({ userId }: { userId: string }) {
  const [amount, setAmount] = useState<string>('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setLoading(true);
    const result = await createDepositRequest(userId, numAmount);
    setLoading(false);

    if (result.success) {
      setIsSuccess(true);
    } else {
      toast.error(result.error || 'Something went wrong');
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-6">
        <GlassCard className="max-w-md w-full p-12 text-center animate-in fade-in zoom-in duration-500">
          <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-3xl font-black text-white mb-4 uppercase tracking-tighter">Successful!</h2>
          <p className="text-zinc-400 mb-8 leading-relaxed">
            Your deposit request for <span className="text-white font-bold">${parseFloat(amount).toFixed(2)}</span> has been submitted. 
            Please contact our live support to confirm your payment and update your balance.
          </p>
          <div className="space-y-4">
            <Link 
              href="/dashboard/chat" 
              className="w-full bg-primary text-white p-4 rounded-xl font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-[0_0_20px_rgba(var(--primary-rgb),0.3)]"
            >
              <MessageCircle size={20} /> Contact Live Chat
            </Link>
            <Link 
              href="/dashboard" 
              className="w-full bg-white/5 text-zinc-400 p-4 rounded-xl font-bold uppercase tracking-widest block hover:bg-white/10 transition-all"
            >
              Back to Dashboard
            </Link>
          </div>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center mb-8 border-b border-zinc-200/10 pb-4">
        <Link href="/dashboard" className="text-white p-2 -ml-2 hover:bg-zinc-900 rounded-full transition-colors mr-2">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-white font-black text-2xl tracking-tighter uppercase flex items-center gap-2">
          <Wallet className="text-primary" /> Make a Deposit
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-bold text-white mb-6">Choose Amount</h2>
          <div className="grid grid-cols-2 gap-4">
            {PREDEFINED_AMOUNTS.map((amt) => (
              <button
                key={amt}
                onClick={() => setAmount(amt.toString())}
                className={`p-6 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-2 group ${
                  amount === amt.toString() 
                    ? 'border-primary bg-primary/10 text-primary shadow-[0_0_20px_rgba(var(--primary-rgb),0.2)]' 
                    : 'border-white/5 bg-white/5 text-zinc-500 hover:border-white/20 hover:text-white'
                }`}
              >
                <span className="text-sm font-bold uppercase tracking-widest opacity-60">USDT</span>
                <span className="text-2xl font-black tracking-tighter">${amt}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-end">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3 block">Custom Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-black text-zinc-600">$</span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full bg-zinc-900 border-2 border-white/5 rounded-2xl p-6 pl-10 text-3xl font-black text-white focus:border-primary transition-all outline-none"
                  required
                  min="0.01"
                  step="0.01"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black p-6 rounded-2xl font-black uppercase tracking-widest text-xl hover:bg-zinc-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_30px_rgba(255,255,255,0.1)]"
            >
              {loading ? 'Processing...' : 'Deposit Now'}
            </button>
            
            <p className="text-center text-zinc-500 text-xs">
              Secure blockchain payment processing. Values are in USDT equivalent.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
