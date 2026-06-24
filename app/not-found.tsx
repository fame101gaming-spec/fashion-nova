import React from 'react';
import Link from 'next/link';
import { ShoppingBag, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6 text-center">
      <div className="max-w-4xl w-full">
        <h1 className="text-[120px] md:text-[200px] font-black leading-none tracking-tighter text-zinc-100 absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 select-none pointer-events-none">
          404
        </h1>
        
        <div className="relative z-10">
          <span className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-400 mb-4 block">Oops! You've gone off-runway</span>
          <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tighter mb-8 bg-white/80 backdrop-blur-sm py-4">Page Not Found</h2>
          <p className="text-zinc-500 max-w-md mx-auto mb-12 text-sm md:text-base leading-relaxed uppercase tracking-wider font-bold">
            The page you're looking for doesn't exist or has been moved to a different collection.
          </p>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            <Link 
              href="/" 
              className="w-full md:w-auto bg-black text-white px-10 py-5 font-black uppercase tracking-widest text-sm hover:bg-zinc-800 transition-all flex items-center justify-center gap-3"
            >
              <ArrowLeft size={18} /> Back to Home
            </Link>
            <Link 
              href="/new" 
              className="w-full md:w-auto border-2 border-black text-black px-10 py-5 font-black uppercase tracking-widest text-sm hover:bg-black hover:text-white transition-all flex items-center justify-center gap-3"
            >
              <ShoppingBag size={18} /> Shop New In
            </Link>
          </div>
        </div>

        {/* Thematic Image Background Placeholder / Decoration */}
        <div className="mt-20 opacity-20 filter grayscale">
          <div className="grid grid-cols-3 gap-4">
             <div className="aspect-[3/4] bg-zinc-200"></div>
             <div className="aspect-[3/4] bg-zinc-300 translate-y-4"></div>
             <div className="aspect-[3/4] bg-zinc-100"></div>
          </div>
        </div>
      </div>

      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
        Fashion Nova &copy; 2026
      </div>
    </div>
  );
}
