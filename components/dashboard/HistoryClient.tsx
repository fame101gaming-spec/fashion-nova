'use client';

import React, { useState } from 'react';
import { payPendingOrder } from '@/lib/actions/evaluation';
import { toast } from 'sonner';
import { Loader2, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function HistoryClient({ orders, userBalance }: { orders: any[], userBalance: string }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'All' | 'Pending' | 'Completed'>('All');
  const [processingId, setProcessingId] = useState<string | null>(null);

  const filteredOrders = orders.filter(
    (order) => activeTab === 'All' || order.status === activeTab
  );

  const premiumTaskDeduction = (product: {
    price: unknown;
    premiumDeductPercent: unknown;
    evaluationValue?: unknown;
  }) => {
    const ev = Number(product.evaluationValue ?? 0);
    if (ev < 0) return Math.abs(ev);
    return (Number(product.price) * Number(product.premiumDeductPercent)) / 100;
  };

  const handlePay = async (orderId: string) => {
    // Deduction was already applied when the task went Pending; server only requires balance >= 0 to release commission.
    if (parseFloat(userBalance) < 0) {
      toast.error('Please deposit until your balance is no longer negative, then tap Deposit and Continue again.');
      return;
    }

    setProcessingId(orderId);
    try {
      const res = await payPendingOrder(orderId);
      if (res.success) {
        toast.success('Evaluation resolved and completed successfully!');
        router.refresh();
      } else {
        toast.error(res.error || 'Failed to process payment.');
      }
    } catch {
      toast.error('Network error during payment processing.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
      
      {/* Tabs */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800">
        {['All', 'Pending', 'Completed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`flex-1 py-4 text-sm font-semibold tracking-wider uppercase transition-colors
              ${activeTab === tab 
                ? 'bg-blue-50/50 dark:bg-blue-900/10 text-blue-600 border-b-2 border-blue-600' 
                : 'text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800/50'
              }
            `}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="p-0">
        {filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-zinc-500 flex flex-col items-center">
            <Clock size={48} className="mb-4 opacity-50" />
            <p className="text-lg">No evaluations found for "{activeTab}"</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {filteredOrders.map((order) => {
              const isPending = order.status === 'Pending';
              const isPremium = order.product?.productType === 'Premium';
              const deductedAmount =
                isPending && order.product && !isPremium
                  ? Number(order.product.price).toFixed(2)
                  : isPending && isPremium && order.product
                    ? premiumTaskDeduction(order.product).toFixed(2)
                    : '0';

              return (
                <div key={order.id} className={`p-4 md:p-6 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between transition-colors ${isPending ? 'bg-orange-50/30 dark:bg-orange-900/5' : ''}`}>
                  
                  <div className="flex items-center gap-4 flex-1">
                    <div className="w-16 h-16 rounded-xl bg-zinc-100 dark:bg-black overflow-hidden flex-shrink-0 border border-zinc-200 dark:border-zinc-800">
                      {order.product?.imageUrl ? (
                        <img src={order.product.imageUrl} alt="Product" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-zinc-800 text-zinc-600">No Img</div>
                      )}
                    </div>
                    
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h4 className="font-bold text-zinc-900 dark:text-white line-clamp-1">{order.product?.name || 'Unknown Product'}</h4>
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider
                          ${isPending ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'}
                        `}>
                          {order.status}
                        </span>
                        {isPremium && (
                          <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400">
                            ⭐ Premium
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        {new Date(order.createdAt).toLocaleString()}
                        {order.evaluationSlot != null && (
                          <span className="ml-2 text-zinc-400">· Round slot #{order.evaluationSlot}</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col md:items-end w-full md:w-auto gap-3 border-t md:border-t-0 border-zinc-100 dark:border-zinc-800 pt-4 md:pt-0">
                    <div className="flex justify-between md:flex-col gap-1 w-full md:text-right">
                      <span className="text-sm text-zinc-500">Commission</span>
                      <span className="font-bold text-emerald-600">+ ${order.commission.toString()}</span>
                    </div>

                    {isPending ? (
                      <div className="flex flex-col items-end gap-2 w-full mt-2">
                        <div className="flex items-center gap-2 text-rose-500 bg-rose-50 dark:bg-rose-500/10 px-3 py-1.5 rounded-lg text-sm w-full md:w-auto justify-between">
                          <AlertCircle size={16} />
                          <span className="font-semibold">Task deduction: ${deductedAmount}</span>
                        </div>
                        <p className="text-[11px] text-zinc-500 text-right max-w-xs">
                          {isPremium
                            ? 'Commission is released when your balance is zero or above (deduction was already applied).'
                            : 'Evaluation hold applied — commission releases when your balance is no longer negative.'}
                        </p>
                        <button
                          onClick={() => handlePay(order.id)}
                          disabled={processingId === order.id}
                          className="w-full md:w-auto px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {processingId === order.id ? <Loader2 size={16} className="animate-spin" /> : 'Deposit and Continue'}
                        </button>
                      </div>
                    ) : order.status === 'Completed' ? (
                      <div className="flex items-center gap-1 text-emerald-600 font-medium">
                        <CheckCircle2 size={16} /> Completed
                      </div>
                    ) : null}
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
