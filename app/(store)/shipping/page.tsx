import React from 'react';
import { Truck, RotateCcw, ShieldCheck, Globe } from 'lucide-react';

export default function ShippingPage() {
  return (
    <div className="min-h-screen bg-white pt-32 pb-20 px-6">
      <div className="max-w-[1200px] mx-auto">
        <div className="text-center mb-20">
          <h1 className="text-5xl font-black uppercase tracking-tighter mb-6">Shipping & Returns</h1>
          <p className="text-zinc-500 uppercase tracking-[0.2em] text-xs font-black">Fast delivery. Easy returns. Every time.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 mb-24">
          <div className="space-y-8">
            <div className="flex gap-6">
              <div className="w-12 h-12 bg-black text-white flex items-center justify-center shrink-0">
                <Truck size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black uppercase tracking-tight mb-2">Domestic Shipping</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">
                  We offer standard shipping (3-5 business days) and express shipping (1-2 business days) for all domestic orders. 
                  Free standard shipping applies to all orders over $150.
                </p>
              </div>
            </div>

            <div className="flex gap-6">
              <div className="w-12 h-12 bg-black text-white flex items-center justify-center shrink-0">
                <Globe size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black uppercase tracking-tight mb-2">International Shipping</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">
                  Fashion Nova ships worldwide. International shipping times range from 7 to 14 business days depending on 
                  the destination and customs processing.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="flex gap-6">
              <div className="w-12 h-12 bg-black text-white flex items-center justify-center shrink-0">
                <RotateCcw size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black uppercase tracking-tight mb-2">14-Day Returns</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">
                  Not satisfied? Return your items within 14 days of delivery for a full refund or exchange. Items must be 
                  unworn and in their original packaging with tags attached.
                </p>
              </div>
            </div>

            <div className="flex gap-6">
              <div className="w-12 h-12 bg-black text-white flex items-center justify-center shrink-0">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h3 className="text-xl font-black uppercase tracking-tight mb-2">Secure Packaging</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">
                  Every order is carefully inspected and packaged in our signature premium boxes to ensure your items 
                  arrive in perfect condition.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-black text-white p-12 md:p-20 relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-3xl font-black uppercase tracking-tighter mb-6">Global Fulfillment</h2>
            <p className="text-zinc-400 text-sm leading-relaxed mb-10">
              Our state-of-the-art warehouses are strategically located across the globe to ensure the fastest possible delivery times. 
              We partner with the world's leading logistics providers including DHL, FedEx, and UPS.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <span className="block text-2xl font-black mb-1">100+</span>
                <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Countries</span>
              </div>
              <div>
                <span className="block text-2xl font-black mb-1">24h</span>
                <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Processing</span>
              </div>
              <div>
                <span className="block text-2xl font-black mb-1">08+</span>
                <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Hubs</span>
              </div>
              <div>
                <span className="block text-2xl font-black mb-1">99%</span>
                <span className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Accuracy</span>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 h-full w-1/3 bg-white/5 skew-x-12 translate-x-1/2"></div>
        </div>
      </div>
    </div>
  );
}
