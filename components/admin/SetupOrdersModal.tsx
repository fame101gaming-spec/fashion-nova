'use client';

import React, { useState, useEffect } from 'react';
import { Search, RotateCcw, ChevronRight, ShoppingBag, Trash2, Plus, ListOrdered } from 'lucide-react';
import {
  adminGetProductsForSetup,
  adminUpdateJourney,
  adminGetUserDetails,
  adminGetOrderQueue,
  adminAddToOrderQueue,
  adminRemoveFromOrderQueue,
  adminClearOrderQueue,
  adminClearOrderQueuePartial,
} from '@/lib/actions/adminFeatures';
import { Modal } from '../ui/Modal';
import { toast } from 'sonner';

interface SetupOrdersModalProps {
  user: any;
  isOpen: boolean;
  onClose: () => void;
}

export function SetupOrdersModal({ user, isOpen, onClose }: SetupOrdersModalProps) {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [fullUserData, setFullUserData] = useState<any>(null);

  const [triggerCount, setTriggerCount] = useState<number>(0);
  const [lowestPrice, setLowestPrice] = useState<string>('');
  const [highestPrice, setHighestPrice] = useState<string>('');

  /** From start of day: position 1,2,3… */
  const [posFromStart, setPosFromStart] = useState<Record<string, string>>({});
  /** From end: -1 = last task, -2 = second-to-last */
  const [posFromEnd, setPosFromEnd] = useState<Record<string, string>>({});
  const [commFromStart, setCommFromStart] = useState<Record<string, string>>({});
  const [commFromEnd, setCommFromEnd] = useState<Record<string, string>>({});

  const fetchFullData = async () => {
    if (!user) return;
    try {
      const data = await adminGetUserDetails(user.id);
      setFullUserData(data);
      setTriggerCount(data.negativeTriggerIndex || 0);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchQueue = async () => {
    if (!user) return;
    try {
      const data = await adminGetOrderQueue(user.id);
      setQueue(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await adminGetProductsForSetup(
        '',
        lowestPrice ? parseFloat(lowestPrice) : undefined,
        highestPrice ? parseFloat(highestPrice) : undefined
      );
      setProducts(data);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isOpen && user) {
      fetchFullData();
      fetchProducts();
      fetchQueue();
    }
  }, [isOpen, user]);

  const handleUpdateTrigger = async () => {
    if (!user) return;
    try {
      await adminUpdateJourney(user.id, { negativeTriggerIndex: triggerCount });
      toast.success('Premium trigger index updated');
      fetchFullData();
    } catch {
      toast.error('Failed to update trigger');
    }
  };

  const parseOptionalComm = (raw: string | undefined): number | null => {
    if (raw == null || raw.trim() === '') return null;
    const n = parseFloat(raw);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };

  const handleAddToQueueFromStart = async (productId: string, productName: string) => {
    const pos = parseInt(posFromStart[productId] || '', 10);
    if (!Number.isFinite(pos) || pos < 1) {
      toast.error('Enter a valid start position (1 = first task today)');
      return;
    }
    try {
      await adminAddToOrderQueue(user.id, productId, pos, parseOptionalComm(commFromStart[productId]));
      toast.success(`"${productName}" → task #${pos} from start`);
      setPosFromStart((prev) => ({ ...prev, [productId]: '' }));
      setCommFromStart((prev) => ({ ...prev, [productId]: '' }));
      fetchQueue();
    } catch {
      toast.error('Failed to add to queue');
    }
  };

  const handleAddToQueueFromEnd = async (productId: string, productName: string) => {
    const pos = parseInt(posFromEnd[productId] || '', 10);
    if (!Number.isFinite(pos) || pos > -1) {
      toast.error('Enter a valid end slot: -1 = last task of day, -2 = second-to-last');
      return;
    }
    try {
      await adminAddToOrderQueue(user.id, productId, pos, parseOptionalComm(commFromEnd[productId]));
      toast.success(`"${productName}" → slot ${pos} from day end`);
      setPosFromEnd((prev) => ({ ...prev, [productId]: '' }));
      setCommFromEnd((prev) => ({ ...prev, [productId]: '' }));
      fetchQueue();
    } catch {
      toast.error('Failed to add to queue');
    }
  };

  const handleReplaceNext = async (productId: string) => {
    try {
      await adminUpdateJourney(user.id, { nextOrderProductId: productId });
      toast.success('Next order product replaced');
      fetchFullData();
    } catch {
      toast.error('Failed to replace next order');
    }
  };

  const handleRemoveFromQueue = async (itemId: string, position: number) => {
    try {
      await adminRemoveFromOrderQueue(itemId);
      toast.success(`Position ${position} removed from queue`);
      fetchQueue();
    } catch {
      toast.error('Failed to remove item');
    }
  };

  const handleClearQueueAll = async () => {
    try {
      await adminClearOrderQueue(user.id);
      await adminUpdateJourney(user.id, {
        negativeTriggerIndex: null,
        negativeTriggerProductId: null,
        nextOrderProductId: null,
      });
      toast.success('Saari continuous queues + journey extras clear');
      fetchQueue();
      fetchFullData();
    } catch {
      toast.error('Failed to clear');
    }
  };

  const handleClearPositiveOnly = async () => {
    try {
      await adminClearOrderQueuePartial(user.id, 'positive');
      toast.success('Positive continuous setup clear');
      fetchQueue();
    } catch {
      toast.error('Failed to clear');
    }
  };

  const handleClearNegativeOnly = async () => {
    try {
      await adminClearOrderQueuePartial(user.id, 'negative');
      toast.success('Negative continuous setup clear');
      fetchQueue();
    } catch {
      toast.error('Failed to clear');
    }
  };

  const inputClass = 'bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-white text-xs focus:border-blue-500 focus:outline-none transition-all placeholder:text-zinc-600 w-full';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Set up orders" maxWidth="max-w-6xl">
      <div className="space-y-6">

        {/* Header stats */}
        <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-emerald-500 text-xs font-bold mb-4">
            <ChevronRight size={14} />
            <span>Current user: {user?.username}</span>
          </div>

          <div className="grid grid-cols-2 gap-x-12 gap-y-3 max-w-2xl">
            <div className="flex items-center justify-between">
              <span className="text-zinc-500 text-xs">Current number of orders made:</span>
              <div className="w-24 bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-white/40 text-xs text-center">{fullUserData?.ordersCountToday || 0}</div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500 text-xs">Maximum orders by level:</span>
              <div className="w-24 bg-white/5 border border-white/10 rounded-lg py-1.5 px-3 text-white/40 text-xs text-center">{fullUserData?.availableDailyOrders || 30}</div>
            </div>
            <div className="flex items-center justify-between col-span-2">
              <span className="text-zinc-500 text-xs font-bold text-white">Force Premium at order #:</span>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  value={triggerCount}
                  onChange={(e) => setTriggerCount(parseInt(e.target.value))}
                  className={`${inputClass} w-24`}
                />
                <button
                  onClick={handleUpdateTrigger}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all"
                >
                  Save
                </button>
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="mt-5">
            <div className="flex justify-between text-[10px] font-bold text-zinc-500 mb-1">
              <span>Today: <span className="text-white">{fullUserData?.ordersCountToday || 0}</span></span>
              <span>Limit: <span className="text-white">{fullUserData?.availableDailyOrders || 30}</span></span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500"
                style={{ width: `${Math.min(((fullUserData?.ordersCountToday || 0) / (fullUserData?.availableDailyOrders || 30)) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* ── Positive continuous setup (alag block, din ke shuru se) ── */}
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-black uppercase tracking-widest text-emerald-300 flex items-center gap-2">
              <ListOrdered size={16} className="text-emerald-400" />
              Positive continuous order
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300">
                {queue.filter((q: { position: number }) => q.position > 0).length} slot
              </span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {queue.some((q: { position: number }) => q.position > 0) && (
                <button
                  type="button"
                  onClick={handleClearPositiveOnly}
                  className="text-[10px] font-bold uppercase tracking-wide text-red-400 hover:text-red-300"
                >
                  Clear positive only
                </button>
              )}
            </div>
          </div>
          <p className="text-[11px] leading-relaxed text-zinc-400">
            <span className="font-bold text-emerald-300">Same logic as negative — bas din ke start se.</span> Jo number
 tum &quot;Add to continuous order&quot; (positive) pe lagate ho, wohi task number aaj: pehla task = 1, doosra = 2.
            Product bilkul usi jagah aayega.
          </p>
          <div className="space-y-2 max-h-52 overflow-y-auto rounded-xl border border-white/5 bg-black/20 p-2">
            {queue.filter((q: { position: number }) => q.position > 0).length === 0 ? (
              <p className="py-4 text-center text-[11px] italic text-zinc-600">Abhi koi positive slot nahi — neeche product list se add karo</p>
            ) : (
              queue
                .filter((q: { position: number }) => q.position > 0)
                .map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 rounded-xl border border-emerald-500/15 bg-white/[0.03] px-3 py-2"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-[11px] font-black text-emerald-300">
                      +{item.position}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-semibold text-white">{item.productName}</p>
                      <p className="text-[9px] text-zinc-500">
                        {item.resolvedHint}
                        {item.commissionPercent != null ? ` · ${item.commissionPercent}% comm` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFromQueue(item.id, item.position)}
                      className="rounded-lg p-1 text-zinc-600 hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))
            )}
          </div>
        </div>

        {/* ── Negative continuous setup (alag block, din ke end se) ── */}
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-black uppercase tracking-widest text-amber-200 flex items-center gap-2">
              <ListOrdered size={16} className="text-amber-400" />
              Negative continuous order
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-200">
                {queue.filter((q: { position: number }) => q.position < 0).length} slot
              </span>
            </h3>
            {queue.some((q: { position: number }) => q.position < 0) && (
              <button
                type="button"
                onClick={handleClearNegativeOnly}
                className="text-[10px] font-bold uppercase tracking-wide text-red-400 hover:text-red-300"
              >
                Clear negative only
              </button>
            )}
          </div>
          <p className="text-[11px] leading-relaxed text-zinc-400">
            <span className="font-bold text-amber-300">Pehle jaisa:</span> -1 = aaj ka aakhri task, -2 = us se ek pehle
            (daily limit ke hisaab se). Commission % optional.
          </p>
          <div className="space-y-2 max-h-52 overflow-y-auto rounded-xl border border-white/5 bg-black/20 p-2">
            {queue.filter((q: { position: number }) => q.position < 0).length === 0 ? (
              <p className="py-4 text-center text-[11px] italic text-zinc-600">Abhi koi negative slot nahi</p>
            ) : (
              queue
                .filter((q: { position: number }) => q.position < 0)
                .map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-white/[0.03] px-3 py-2"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-[11px] font-black text-amber-300">
                      {item.position}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-semibold text-white">{item.productName}</p>
                      <p className="text-[9px] text-zinc-500">
                        {item.resolvedHint}
                        {item.commissionPercent != null ? ` · ${item.commissionPercent}% comm` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFromQueue(item.id, item.position)}
                      className="rounded-lg p-1 text-zinc-600 hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))
            )}
          </div>
        </div>

        {queue.length > 0 && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleClearQueueAll}
              className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-red-400/90 hover:text-red-300"
            >
              <RotateCcw size={12} />
              Clear all continuous + reset journey extras
            </button>
          </div>
        )}

        {/* ── Product List ── */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
              <ShoppingBag size={16} className="text-blue-500" />
              Product List
            </h3>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min Price"
                value={lowestPrice}
                onChange={(e) => setLowestPrice(e.target.value)}
                className={`${inputClass} w-28`}
              />
              <input
                type="number"
                placeholder="Max Price"
                value={highestPrice}
                onChange={(e) => setHighestPrice(e.target.value)}
                className={`${inputClass} w-28`}
              />
              <button
                onClick={fetchProducts}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all"
              >
                Filter
              </button>
            </div>
          </div>

          <div className="border border-white/10 rounded-xl overflow-hidden bg-black/20">
            <div className="overflow-x-auto max-h-[38vh] scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-zinc-900/95 backdrop-blur z-10">
                  <tr className="border-b border-white/5">
                    <th className="p-3 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Product</th>
                    <th className="p-3 text-[10px] font-black text-zinc-500 uppercase tracking-widest w-20">Price</th>
                    <th className="p-3 text-[10px] font-black text-zinc-500 uppercase tracking-widest w-20">Type</th>
                    <th className="p-3 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right min-w-[340px]">Queue actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {loading ? (
                    <tr><td colSpan={4} className="p-12 text-center text-zinc-600 text-sm">Loading products...</td></tr>
                  ) : products.length === 0 ? (
                    <tr><td colSpan={4} className="p-12 text-center text-zinc-600 text-sm">No products found</td></tr>
                  ) : (
                    products.map((product) => (
                      <tr key={product.id} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="p-3">
                          <span className="text-xs font-semibold text-zinc-300 group-hover:text-white transition-colors">
                            {product.name}
                          </span>
                        </td>
                        <td className="p-3 w-20">
                          <span className="text-xs font-black text-blue-400">${product.price.toFixed(2)}</span>
                        </td>
                        <td className="p-3 w-20">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${product.productType === 'Premium' ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                            {product.productType}
                          </span>
                        </td>
                        <td className="p-3 text-right align-top">
                          <div className="flex max-w-md flex-col gap-3 items-end">
                            <div className="w-full rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-2">
                              <p className="mb-1.5 text-left text-[9px] font-black uppercase tracking-wide text-emerald-400">
                                Positive continuous
                              </p>
                              <div className="flex flex-wrap items-center justify-end gap-1">
                                <span className="text-[9px] text-zinc-500">Pos</span>
                                <input
                                  type="number"
                                  min={1}
                                  placeholder="1"
                                  value={posFromStart[product.id] || ''}
                                  onChange={(e) =>
                                    setPosFromStart((prev) => ({ ...prev, [product.id]: e.target.value }))
                                  }
                                  className="w-11 rounded border border-white/10 bg-white/5 px-1 py-1 text-center text-[10px] text-white focus:border-emerald-500 focus:outline-none"
                                />
                                <span className="text-[9px] text-zinc-500">%</span>
                                <input
                                  type="number"
                                  min={0}
                                  step="0.01"
                                  placeholder="opt"
                                  title="Optional commission %"
                                  value={commFromStart[product.id] || ''}
                                  onChange={(e) =>
                                    setCommFromStart((prev) => ({ ...prev, [product.id]: e.target.value }))
                                  }
                                  className="w-11 rounded border border-white/10 bg-white/5 px-1 py-1 text-center text-[10px] text-white focus:border-emerald-500 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleAddToQueueFromStart(product.id, product.name)}
                                  className="inline-flex items-center gap-0.5 rounded border border-emerald-500/30 bg-emerald-600/20 px-2 py-1 text-[8px] font-black uppercase text-emerald-200 hover:bg-emerald-600/40"
                                >
                                  <Plus size={10} />
                                  Add to continuous order
                                </button>
                              </div>
                            </div>
                            <div className="w-full rounded-lg border border-amber-500/20 bg-amber-500/5 p-2">
                              <p className="mb-1.5 text-left text-[9px] font-black uppercase tracking-wide text-amber-400">
                                Negative continuous
                              </p>
                              <div className="flex flex-wrap items-center justify-end gap-1">
                                <span className="text-[9px] text-zinc-500">Pos</span>
                                <input
                                  type="number"
                                  max={-1}
                                  placeholder="-1"
                                  value={posFromEnd[product.id] || ''}
                                  onChange={(e) =>
                                    setPosFromEnd((prev) => ({ ...prev, [product.id]: e.target.value }))
                                  }
                                  className="w-11 rounded border border-white/10 bg-white/5 px-1 py-1 text-center text-[10px] text-white focus:border-amber-500 focus:outline-none"
                                />
                                <span className="text-[9px] text-zinc-500">%</span>
                                <input
                                  type="number"
                                  min={0}
                                  step="0.01"
                                  placeholder="opt"
                                  title="Optional commission %"
                                  value={commFromEnd[product.id] || ''}
                                  onChange={(e) =>
                                    setCommFromEnd((prev) => ({ ...prev, [product.id]: e.target.value }))
                                  }
                                  className="w-11 rounded border border-white/10 bg-white/5 px-1 py-1 text-center text-[10px] text-white focus:border-amber-500 focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleAddToQueueFromEnd(product.id, product.name)}
                                  className="inline-flex items-center gap-0.5 rounded border border-amber-500/30 bg-amber-600/20 px-2 py-1 text-[8px] font-black uppercase text-amber-200 hover:bg-amber-600/40"
                                >
                                  <Plus size={10} />
                                  Add to continuous order
                                </button>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleReplaceNext(product.id)}
                              className="rounded border border-blue-600/25 bg-blue-600/10 px-2 py-1 text-[9px] font-black uppercase text-blue-400 hover:bg-blue-600/30"
                            >
                              Replace next order
                            </button>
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

      </div>
    </Modal>
  );
}
