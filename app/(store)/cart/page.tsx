'use client';

import React, { useState, useEffect } from 'react';
import { useCartStore } from '@/lib/store/useCartStore';
import Link from 'next/link';
import { Trash2, AlertCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export default function CartPage() {
  const { items, updateQuantity, removeItem, getCartTotal } = useCartStore();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const total = getCartTotal();

  // Prevent hydration mismatch for persisted states
  if (!mounted) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-zinc-300 border-t-black animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-[1600px] mx-auto px-6 py-20 min-h-[60vh] flex flex-col items-center justify-center text-center">
        <ShoppingBag size={48} className="text-zinc-200 mb-6 stroke-[1]" />
        <h1 className="text-3xl font-black uppercase tracking-tighter mb-4">Your Cart is Empty</h1>
        <p className="text-zinc-500 font-medium tracking-wide mb-8 max-w-sm">
          Looks like you haven't added anything to your cart yet. Discover our latest collections.
        </p>
        <Link 
          href="/new" 
          className="bg-black text-white px-8 py-4 text-sm font-bold uppercase tracking-widest hover:bg-zinc-800 transition-colors"
        >
          Shop New Arrivals
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1000px] mx-auto px-6 py-12 md:py-20">
      <h1 className="text-3xl font-black uppercase tracking-tighter mb-10">Shopping Bag</h1>

      <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
        {/* Cart Items List */}
        <div className="w-full lg:w-[60%] flex flex-col gap-8">
          {items.map((item) => (
            <div key={item.productId} className="flex gap-6 border-b border-zinc-100 pb-8 relative group">
              {/* Product Image */}
              <Link href={`/product/${item.productId}`} className="w-24 md:w-32 aspect-[3/4] bg-zinc-100 shrink-0 block">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-xs text-zinc-400 font-bold uppercase">No Img</span>
                )}
              </Link>
              
              {/* Details & Controls */}
              <div className="flex flex-col flex-1 py-1">
                <div className="flex justify-between items-start gap-4 mb-2">
                  <Link href={`/product/${item.productId}`} className="font-bold text-sm uppercase tracking-wide hover:underline line-clamp-2">
                    {item.name}
                  </Link>
                  <button 
                    onClick={() => removeItem(item.productId)}
                    className="text-zinc-400 hover:text-red-500 transition-colors shrink-0"
                    aria-label="Remove item"
                  >
                    <Trash2 size={18} className="stroke-[1.5]" />
                  </button>
                </div>
                
                <p className="text-zinc-500 text-sm mb-auto font-medium">${item.price.toFixed(2)}</p>
                
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center border border-zinc-200">
                    <button 
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="w-8 h-8 flex items-center justify-center text-zinc-500 hover:text-black hover:bg-zinc-50 disabled:opacity-30 transition-colors"
                    >
                      -
                    </button>
                    <div className="w-8 h-8 flex items-center justify-center font-bold text-xs">
                      {item.quantity}
                    </div>
                    <button 
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= item.maxStock}
                      className="w-8 h-8 flex items-center justify-center text-zinc-500 hover:text-black hover:bg-zinc-50 disabled:opacity-30 transition-colors"
                    >
                      +
                    </button>
                  </div>
                  {item.quantity >= item.maxStock && (
                    <span className="text-[10px] uppercase font-bold text-amber-500 flex items-center gap-1">
                      <AlertCircle size={12} /> Max stock
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-[40%]">
          <div className="bg-zinc-50 p-8 rounded-sm sticky top-28">
            <h2 className="text-sm font-bold uppercase tracking-widest mb-6">Order Summary</h2>
            
            <div className="flex flex-col gap-4 text-sm text-zinc-600 mb-6 border-b border-zinc-200 pb-6">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-zinc-900 font-medium">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>Calculated at checkout</span>
              </div>
            </div>
            
            <div className="flex justify-between items-center mb-8">
              <span className="font-bold uppercase tracking-wider text-sm">Total</span>
              <span className="font-black text-xl text-zinc-900">${total.toFixed(2)}</span>
            </div>
            
            <button 
              onClick={() => {
                toast.info('Checkout flow is mocked. Evaluation logic handles final orders.');
              }}
              className="w-full bg-black text-white py-4 font-bold uppercase tracking-widest text-xs hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight size={16} />
            </button>
            
            <p className="text-[10px] text-center text-zinc-500 uppercase tracking-widest mt-6 font-medium">
              Secure Checkout • Free Returns
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
