'use client';

import React, { useState } from 'react';
import { useCartStore, type CartItem } from '@/lib/store/useCartStore';
import { ShoppingBag, ChevronRight, CreditCard, Truck, Landmark, Wallet } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart, getCartTotal } = useCartStore();
  const total = getCartTotal();
  
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('stripe');
  const [isProcessing, setIsProcessing] = useState(false);

  if (items.length === 0 && !isProcessing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-zinc-100 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="text-zinc-400" size={32} />
        </div>
        <h1 className="text-2xl font-black uppercase tracking-tight mb-2">Your bag is empty</h1>
        <p className="text-zinc-500 mb-8 max-w-xs">You need some style in your life before you can check out.</p>
        <Link href="/" className="bg-black text-white px-8 py-4 font-black uppercase tracking-widest hover:bg-zinc-800 transition-all">
          Start Shopping
        </Link>
      </div>
    );
  }

  const handleCompleteOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    toast.success("Order placed successfully!", {
      description: "Thank you for shopping with Fashion Nova. You will receive an email confirmation shortly."
    });
    
    clearCart();
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-zinc-50 pt-12 pb-24 px-6">
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Left Column: Checkout Steps */}
        <div className="lg:col-span-8 space-y-8">
          <div className="flex items-center gap-4 text-xs font-black uppercase tracking-widest mb-4">
            <span className={step >= 1 ? "text-black" : "text-zinc-300"}>Shipping</span>
            <ChevronRight size={14} className="text-zinc-300" />
            <span className={step >= 2 ? "text-black" : "text-zinc-300"}>Payment</span>
            <ChevronRight size={14} className="text-zinc-300" />
            <span className={step >= 3 ? "text-black" : "text-zinc-300"}>Review</span>
          </div>

          {/* Shipping Form */}
          <div className="bg-white p-8 border border-zinc-200 shadow-sm">
            <h2 className="text-xl font-black uppercase tracking-tight mb-6 flex items-center gap-3">
              <Truck size={20} /> Shipping Details
            </h2>
            <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2 grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">First Name</label>
                  <input required className="w-full border border-zinc-200 p-3 focus:outline-none focus:border-black" placeholder="Jane" />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Last Name</label>
                  <input required className="w-full border border-zinc-200 p-3 focus:outline-none focus:border-black" placeholder="Doe" />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Address</label>
                <input required className="w-full border border-zinc-200 p-3 focus:outline-none focus:border-black" placeholder="123 Fashion Ave" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">City</label>
                <input required className="w-full border border-zinc-200 p-3 focus:outline-none focus:border-black" placeholder="Dubai" />
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Postal Code</label>
                <input required className="w-full border border-zinc-200 p-3 focus:outline-none focus:border-black" placeholder="00000" />
              </div>
            </form>
          </div>

          {/* Payment Method Selection */}
          <div className="bg-white p-8 border border-zinc-200 shadow-sm">
            <h2 className="text-xl font-black uppercase tracking-tight mb-6 flex items-center gap-3">
              <CreditCard size={20} /> Payment Method
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button 
                onClick={() => setPaymentMethod('stripe')}
                className={`p-6 border-2 flex flex-col items-center gap-3 transition-all ${paymentMethod === 'stripe' ? 'border-black bg-zinc-50' : 'border-zinc-100 hover:border-zinc-200'}`}
              >
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white">
                  <CreditCard size={20} />
                </div>
                <span className="text-xs font-black uppercase tracking-widest">Stripe</span>
              </button>
              
              <button 
                onClick={() => setPaymentMethod('paypal')}
                className={`p-6 border-2 flex flex-col items-center gap-3 transition-all ${paymentMethod === 'paypal' ? 'border-black bg-zinc-50' : 'border-zinc-100 hover:border-zinc-200'}`}
              >
                <div className="w-10 h-10 rounded-full bg-blue-700 flex items-center justify-center text-white">
                  <Landmark size={20} />
                </div>
                <span className="text-xs font-black uppercase tracking-widest">PayPal</span>
              </button>

              <button 
                onClick={() => setPaymentMethod('cod')}
                className={`p-6 border-2 flex flex-col items-center gap-3 transition-all ${paymentMethod === 'cod' ? 'border-black bg-zinc-50' : 'border-zinc-100 hover:border-zinc-200'}`}
              >
                <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                  <Wallet size={20} />
                </div>
                <span className="text-xs font-black uppercase tracking-widest">COD</span>
              </button>
            </div>

            {paymentMethod === 'stripe' && (
              <div className="mt-8 p-6 bg-zinc-50 border border-zinc-200 space-y-4">
                <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2">Card Details (Mocked)</label>
                <input disabled className="w-full border border-zinc-200 p-3 bg-white" placeholder="4242 4242 4242 4242" />
                <div className="grid grid-cols-2 gap-4">
                  <input disabled className="w-full border border-zinc-200 p-3 bg-white" placeholder="MM/YY" />
                  <input disabled className="w-full border border-zinc-200 p-3 bg-white" placeholder="CVC" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-4">
          <div className="bg-black text-white p-8 sticky top-24">
            <h2 className="text-lg font-black uppercase tracking-widest mb-8 border-b border-white/20 pb-4">Order Summary</h2>
            
            <div className="space-y-4 mb-8">
              {items.map((item: CartItem) => (
                <div key={item.productId} className="flex justify-between text-sm">
                  <span className="opacity-60">{item.name} x {item.quantity}</span>
                  <span className="font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-4 mb-8 pt-4 border-t border-white/20">
              <div className="flex justify-between text-sm">
                <span className="opacity-60 uppercase tracking-widest">Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-emerald-400">
                <span className="uppercase tracking-widest">Shipping</span>
                <span>FREE</span>
              </div>
              <div className="flex justify-between text-xl font-black pt-4 border-t border-white/20">
                <span className="uppercase tracking-tighter">Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button 
              disabled={isProcessing}
              onClick={handleCompleteOrder}
              className="w-full bg-white text-black p-5 font-black uppercase tracking-widest hover:bg-zinc-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing...' : `Pay $${total.toFixed(2)}`}
            </button>

            <p className="text-[10px] text-center mt-6 opacity-40 uppercase tracking-tighter leading-tight">
              By clicking the button, you agree to our Terms of Sale and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
