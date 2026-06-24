'use client';

import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { useCartStore } from '@/lib/store/useCartStore';

export function AddToCartButton({ 
  productId, 
  maxStock, 
  isAvailable,
  productName,
  price,
  imageUrl
}: { 
  productId: string; 
  maxStock: number; 
  isAvailable: boolean;
  productName: string;
  price: number;
  imageUrl: string | null;
}) {
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const addItem = useCartStore(state => state.addItem);

  const handleDecrease = () => setQuantity(prev => Math.max(1, prev - 1));
  const handleIncrease = () => setQuantity(prev => Math.min(maxStock, prev + 1));

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      addItem({
        productId,
        name: productName,
        price,
        imageUrl,
        maxStock
      }, quantity);
      toast.success(`${quantity} added to cart`);
    } catch (e) {
      toast.error('Failed to add to cart');
    } finally {
      setLoading(false);
    }
  };

  if (!isAvailable) {
    return (
      <div className="w-full bg-zinc-200 text-zinc-500 font-bold uppercase tracking-widest text-sm py-4 text-center cursor-not-allowed">
        Out of Stock
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        {/* Quantity Selector */}
        <div className="flex items-center border border-zinc-200">
          <button 
            type="button" 
            onClick={handleDecrease}
            className="w-12 h-12 flex items-center justify-center text-zinc-500 hover:text-black hover:bg-zinc-50 transition-colors"
          >
            <Minus size={16} className="stroke-[1.5]" />
          </button>
          <div className="w-12 h-12 flex items-center justify-center font-bold text-sm">
            {quantity}
          </div>
          <button 
            type="button" 
            onClick={handleIncrease}
            className="w-12 h-12 flex items-center justify-center text-zinc-500 hover:text-black hover:bg-zinc-50 transition-colors"
          >
            <Plus size={16} className="stroke-[1.5]" />
          </button>
        </div>

        {/* Add Button */}
        <button 
          onClick={handleAddToCart}
          disabled={loading}
          className="flex-1 bg-black text-white hover:bg-zinc-800 transition-colors h-12 flex items-center justify-center gap-3 font-bold uppercase tracking-wider text-sm disabled:opacity-50"
        >
          {loading ? 'Adding...' : (
            <>
              <ShoppingBag size={18} className="stroke-[1.5]" />
              Add to Cart
            </>
          )}
        </button>
      </div>
      <p className="text-[11px] font-medium uppercase tracking-widest text-zinc-500 text-right">
        {maxStock} in stock
      </p>
    </div>
  );
}
