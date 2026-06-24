'use client';

import React, { useState, useEffect } from 'react';
import { adminGetDealingHistory } from '@/lib/actions/adminFeatures';
import { Modal } from '../ui/Modal';

interface DealingHistoryModalProps {
  user: any;
  isOpen: boolean;
  onClose: () => void;
}

export function DealingHistoryModal({ user, isOpen, onClose }: DealingHistoryModalProps) {
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen && user) {
      const fetchHistory = async () => {
        setLoading(true);
        try {
          const data = await adminGetDealingHistory(user.id);
          setOrders(data);
        } catch (error) {
          console.error(error);
        }
        setLoading(false);
      };
      fetchHistory();
    }
  }, [isOpen, user]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Dealing History" maxWidth="max-w-6xl">
      <div className="space-y-4">
        <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">Recent Transactions for {user?.username}</h4>
        
        <div className="border border-white/10 rounded-xl overflow-hidden bg-black/20">
          <div className="overflow-x-auto max-h-[50vh] scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-[#1a1a1a]">
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-widest text-zinc-500 font-black">
                  <th className="p-4">ID</th>
                  <th className="p-4">Product Name</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Ticket</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Created At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-zinc-600 text-sm font-medium">
                      {loading ? 'Loading dealing history...' : 'No dealing records found.'}
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id} className="hover:bg-white/[0.02] transition-colors text-xs text-zinc-300">
                      <td className="p-4 font-mono text-zinc-500">{order.id.slice(0, 6)}</td>
                      <td className="p-4 font-bold text-white max-w-xs truncate">{order.productName}</td>
                      <td className="p-4 font-black text-blue-400">{order.price.toFixed(2)}</td>
                      <td className="p-4 font-mono text-zinc-500">{order.ticket}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter border ${
                          order.status === 'Completed' || order.status === 'COMPLETED' 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.1)]' 
                          : 'bg-orange-500/10 text-orange-400 border-orange-500/20'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col">
                            <span className="text-zinc-500">{new Date(order.createdAt).toLocaleString()}</span>
                            <span className="text-[10px] text-zinc-700 font-medium">
                                ({Math.floor((Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60 * 60 * 24))} days ago)
                            </span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Modal>
  );
}
