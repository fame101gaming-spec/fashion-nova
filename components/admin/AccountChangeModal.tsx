'use client';

import React, { useState, useEffect } from 'react';
import { Search, Calendar, Filter, FileText } from 'lucide-react';
import { adminGetAccountChanges } from '@/lib/actions/adminFeatures';
import { Modal } from '../ui/Modal';


interface AccountChangeModalProps {
  user?: any; // Optional: If provided, filter by this user initially
  isOpen: boolean;
  onClose: () => void;
}

export function AccountChangeModal({ user, isOpen, onClose }: AccountChangeModalProps) {
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState(user?.username || '');
  const [phoneSearch, setPhoneSearch] = useState(user?.phone || '');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const data = await adminGetAccountChanges(user?.id, searchTerm || phoneSearch, dateFrom, dateTo);
      setTransactions(data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      fetchTransactions();
    }
  }, [isOpen]);

  const totalAmount = transactions.reduce((sum, tx) => sum + tx.amount, 0);

  const inputClass = 'bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-white text-xs focus:border-blue-500 focus:outline-none transition-all placeholder:text-zinc-600 w-full';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Account Change" maxWidth="max-w-6xl">
      <div className="space-y-6">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 bg-white/[0.02] p-4 rounded-xl border border-white/5">
          <div className="w-40">
            <input 
              type="text" 
              placeholder="Please enter username" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={inputClass} 
            />
          </div>
          <div className="w-40">
            <input 
              type="text" 
              placeholder="Please enter phone number" 
              value={phoneSearch}
              onChange={(e) => setPhoneSearch(e.target.value)}
              className={inputClass} 
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-zinc-500 uppercase">Date:</span>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className={`${inputClass} w-36`} />
            <span className="text-zinc-600 group-hover:text-zinc-400">→</span>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className={`${inputClass} w-36`} />
          </div>
          
          <div className="flex gap-2 ml-auto">
            <button 
                onClick={() => { setSearchTerm(''); setPhoneSearch(''); setDateFrom(''); setDateTo(''); }}
                className="px-4 py-1.5 bg-white/5 hover:bg-white/10 text-zinc-400 rounded-lg text-xs font-bold transition-all"
            >
                Reset
            </button>
            <button 
                onClick={fetchTransactions}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-1.5 rounded-lg text-xs font-bold shadow-lg shadow-blue-600/20 active:scale-95 transition-all flex items-center gap-2"
            >
                {loading ? 'Searching...' : <><Search size={14} /> Search</>}
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="border border-white/10 rounded-xl overflow-hidden bg-black/20">
          <div className="overflow-x-auto max-h-[50vh] scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-[#1a1a1a]">
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-zinc-500 font-black">
                  <th className="p-4">Username</th>
                  <th className="p-4">Phone Number</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Amount After Operation</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Created At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-zinc-600 text-sm font-medium">
                      {loading ? 'Loading transactions...' : 'No transaction records found.'}
                    </td>
                  </tr>
                ) : (
                  <>
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors text-xs text-zinc-300">
                        <td className="p-4 font-bold text-white">{tx.user?.username}</td>
                        <td className="p-4 text-zinc-500">{tx.user?.phone}</td>
                        <td className={`p-4 font-bold ${tx.amount < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                          {tx.amount > 0 ? `+${tx.amount.toFixed(2)}` : tx.amount.toFixed(2)}
                        </td>
                        <td className="p-4 font-mono font-bold text-blue-400/80">
                          {/* We don't have balanceAfter in model, showing current progress mock for UI */}
                          —
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter border ${
                            tx.type.includes('COMMISSION') ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}>
                            {tx.type}
                          </span>
                        </td>
                        <td className="p-4 text-zinc-500">{new Date(tx.timestamp).toLocaleString()}</td>
                      </tr>
                    ))}
                    {/* Total Row */}
                    <tr className="bg-white/5 font-black text-xs border-t border-white/10">
                      <td colSpan={2} className="p-4 text-zinc-400 uppercase tracking-widest">Total</td>
                      <td className={`p-4 ${totalAmount < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                         {totalAmount.toFixed(2)}
                      </td>
                      <td className="p-4 text-blue-400">
                         {/* Optional total after sum */}
                         —
                      </td>
                      <td colSpan={2} className="p-4" />
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Modal>
  );
}
