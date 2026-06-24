'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, ShoppingBag, User, Menu, X } from 'lucide-react';


type CategoryInfo = {
  id: string;
  name: string;
  slug: string;
};

export function StoreHeader({ categories }: { categories: CategoryInfo[] }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Avoid hydration mismatch for persisted store by only rendering count after mount
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white/80 backdrop-blur-md shadow-sm' : 'bg-transparent'
    }`}>


      <div className="max-w-[1600px] mx-auto px-6 h-[60px] flex items-center justify-between">
        
        {/* Mobile Menu Toggle */}
        <button 
          className="md:hidden p-2 -ml-2 text-zinc-900" 
          onClick={() => setMobileMenuOpen(true)}
        >
          <Menu size={20} className="stroke-[1.5]" />
        </button>

        {/* Logo */}
        <Link href="/" className="text-xl md:text-2xl font-black tracking-tighter uppercase shrink-0">
          Fashion Nova
        </Link>
        
        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-[13px] font-semibold tracking-wide uppercase text-zinc-800 absolute left-1/2 -translate-x-1/2">
          <Link href="/new" className="hover:text-black transition-colors">New In</Link>
          {categories.slice(0, 4).map(cat => (
            <Link key={cat.id} href={`/category/${cat.slug}`} className="hover:text-black transition-colors">
              {cat.name}
            </Link>
          ))}
          <Link href="/sale" className="text-red-600 hover:text-red-700 transition-colors">Sale</Link>
        </nav>

        {/* Icons */}
        <div className="flex items-center gap-5 shrink-0">
          <button className="text-zinc-900 hover:opacity-70 transition-opacity">
            <Search size={20} className="stroke-[1.5]" />
          </button>
          
          <Link href="/dashboard" className="text-zinc-900 hover:opacity-70 transition-opacity relative group hidden md:block">
            <User size={20} className="stroke-[1.5]" />
            <span className="absolute -bottom-12 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black text-white text-[10px] uppercase font-bold px-3 py-1.5 rounded whitespace-nowrap pointer-events-none">
              Account / Evaluator
            </span>
          </Link>
          

        </div>
      </div>

      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
          <div 
            className="w-72 h-full bg-zinc-950 border-r border-white/10 flex flex-col shadow-2xl animate-in slide-in-from-left duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 flex justify-between items-center border-b border-white/5">
              <span className="text-xl font-black tracking-tighter uppercase text-white">Menu</span>
              <button onClick={() => setMobileMenuOpen(false)} className="text-zinc-400 hover:text-white transition-colors">
                <X size={24} className="stroke-[1.5]" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5 text-[15px] font-bold uppercase tracking-widest text-zinc-300">
              <Link href="/" className="hover:text-white transition-colors" onClick={() => setMobileMenuOpen(false)}>Home</Link>
              <Link href="/new" className="hover:text-white transition-colors" onClick={() => setMobileMenuOpen(false)}>New In</Link>
              {categories.map(cat => (
                <Link key={cat.id} className="hover:text-white transition-colors" href={`/category/${cat.slug}`} onClick={() => setMobileMenuOpen(false)}>
                  {cat.name}
                </Link>
              ))}
              <Link href="/sale" className="text-rose-500 hover:text-rose-400 transition-colors" onClick={() => setMobileMenuOpen(false)}>Sale</Link>
              
              <div className="mt-auto pt-6 border-t border-white/5">
                <Link href="/dashboard" className="flex items-center gap-3 text-xs text-zinc-400 hover:text-white transition-colors" onClick={() => setMobileMenuOpen(false)}>
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center font-black text-white text-xs shrink-0">E</div>
                  <span>My Account / Evaluator Dashboard</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
