'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { requestWithdrawal } from '@/lib/actions/withdrawal';
import { Loader2, ArrowRight } from 'lucide-react';

export function WithdrawalForm({ userId, maxAmount, isActive }: { userId: string, maxAmount: number, isActive: boolean }) {
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState('');
  const [paymentPassword, setPaymentPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isActive) {
      toast.error("Your account is not active. Cannot withdraw.");
      return;
    }
    
    const numAmount = Number(amount);
    if (numAmount > maxAmount) {
      toast.error("Amount exceeds available balance.");
      return;
    }

    setLoading(true);
    try {
      await requestWithdrawal(userId, numAmount, paymentPassword);
      toast.success('Withdrawal request submitted for Admin review.');
      setAmount('');
      setPaymentPassword('');
    } catch (e: unknown) {
      if (e instanceof Error) {
        toast.error(e.message || 'Withdrawal failed.');
      } else {
        toast.error('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-zinc-400 mb-1">Amount (USD)</label>
        <input 
          type="number" 
          required 
          min="100"
          max={maxAmount}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-primary transition-colors"
          placeholder="Min $100"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-400 mb-1">Payment Password</label>
        <input 
          type="password" 
          required 
          maxLength={6}
          value={paymentPassword}
          onChange={(e) => setPaymentPassword(e.target.value)}
          className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-secondary transition-colors"
          placeholder="Enter 6-digit PIN"
        />
      </div>

      <button 
        type="submit" 
        disabled={loading || !isActive}
        className="w-full mt-6 bg-primary hover:bg-emerald-500 text-black font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2 disabled:bg-zinc-700 disabled:text-zinc-500"
      >
        {loading ? (
          <Loader2 className="animate-spin" size={18} />
        ) : (
          <>
            <span>Submit Request</span>
            <ArrowRight size={18} />
          </>
        )}
      </button>
      
      {!isActive && (
        <p className="text-red-400 text-xs text-center mt-2">Account must be activated to withdraw.</p>
      )}
    </form>
  );
}
