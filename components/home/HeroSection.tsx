import React from 'react';
import Link from 'next/link';
import { ChevronRight, LayoutDashboard, ShieldCheck } from 'lucide-react';

export const HeroSection = () => {
  return (
    <div className="relative pt-32 pb-20 px-4 overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-0 -left-20 w-96 h-96 bg-primary/20 blur-[120px] rounded-full" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-secondary/10 blur-[120px] rounded-full" />

      <div className="max-w-4xl mx-auto text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-primary text-xs font-medium mb-8 animate-fade-in">
          <ShieldCheck size={14} />
          <span>Constitution Version 1.3.0 Verified</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 text-gradient">
          Admin Supremacy & <br />
          <span className="text-primary italic">Dynamic Evaluation</span>
        </h1>
        
        <p className="text-lg text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
          Streamline product assessments, govern performance, and ensure operational excellence 
          with comprehensive administrative control and real-time impact analysis.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link 
            href="/dashboard"
            className="flex items-center gap-2 bg-primary hover:bg-emerald-500 text-black px-8 py-4 rounded-full font-bold transition-all hover:scale-105"
          >
            <LayoutDashboard size={20} />
            User Dashboard
          </Link>
          <Link 
            href="/admin"
            className="flex items-center gap-2 glass hover:bg-white/10 text-white px-8 py-4 rounded-full font-bold transition-all hover:scale-105"
          >
            Access Admin Control
            <ChevronRight size={20} />
          </Link>
        </div>
      </div>
    </div>
  );
};
