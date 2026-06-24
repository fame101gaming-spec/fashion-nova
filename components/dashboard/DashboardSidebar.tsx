'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  PlayCircle,
  History,
  ArrowDownCircle,
  ArrowUpCircle,
  MessageCircle,
  LogOut,
  Menu,
  X,
  ShoppingBag,
  Home,
} from 'lucide-react';
import { logoutAction } from '@/lib/actions/auth';

const navItems = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    color: 'text-blue-400',
    activeBg: 'bg-blue-500/10 border-blue-500/30',
  },
  {
    label: 'Start Evaluation',
    href: '/dashboard/orders',
    icon: PlayCircle,
    color: 'text-emerald-400',
    activeBg: 'bg-emerald-500/10 border-emerald-500/30',
  },
  {
    label: 'Order History',
    href: '/dashboard/history',
    icon: History,
    color: 'text-amber-400',
    activeBg: 'bg-amber-500/10 border-amber-500/30',
  },
  {
    label: 'My Products',
    href: '/dashboard/products',
    icon: ShoppingBag,
    color: 'text-purple-400',
    activeBg: 'bg-purple-500/10 border-purple-500/30',
  },
  {
    label: 'Deposit',
    href: '/dashboard/deposit',
    icon: ArrowDownCircle,
    color: 'text-green-400',
    activeBg: 'bg-green-500/10 border-green-500/30',
  },
  {
    label: 'Withdraw',
    href: '/dashboard/withdraw',
    icon: ArrowUpCircle,
    color: 'text-rose-400',
    activeBg: 'bg-rose-500/10 border-rose-500/30',
  },
  {
    label: 'Live Support',
    href: '/dashboard/chat',
    icon: MessageCircle,
    color: 'text-sky-400',
    activeBg: 'bg-sky-500/10 border-sky-500/30',
  },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const NavContent = () => (
    <nav className="flex flex-col gap-1 p-4">
      <div className="flex items-center gap-3 px-3 py-4 mb-2 border-b border-white/5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center font-black text-white text-sm">E</div>
        <div>
          <p className="text-white font-bold text-sm">Member Panel</p>
          <p className="text-zinc-500 text-[10px] uppercase tracking-widest">User Dashboard</p>
        </div>
      </div>

      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all group
              ${isActive
                ? `${item.activeBg} border-opacity-100`
                : 'border-transparent hover:bg-white/5 hover:border-white/10'
              }`}
          >
            <Icon
              size={18}
              className={`${isActive ? item.color : 'text-zinc-500 group-hover:text-zinc-300'} transition-colors flex-shrink-0`}
            />
            <span className={`text-sm font-semibold ${isActive ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-200'} transition-colors`}>
              {item.label}
            </span>
          </Link>
        );
      })}

      <div className="mt-auto pt-4 border-t border-white/5 mt-6 space-y-1">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-transparent hover:bg-white/5 hover:border-white/10 transition-all group"
        >
          <Home size={18} className="text-zinc-500 group-hover:text-zinc-300 transition-colors flex-shrink-0" />
          <span className="text-sm font-semibold text-zinc-400 group-hover:text-zinc-200 transition-colors">Home</span>
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-transparent hover:bg-rose-500/10 hover:border-rose-500/20 w-full text-left transition-all group"
          >
            <LogOut size={18} className="text-zinc-500 group-hover:text-rose-400 transition-colors flex-shrink-0" />
            <span className="text-sm font-semibold text-zinc-400 group-hover:text-rose-400 transition-colors">Logout</span>
          </button>
        </form>
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-56 min-h-screen bg-zinc-950 border-r border-white/5 sticky top-0">
        <NavContent />
      </aside>

      {/* Mobile: Top bar with hamburger */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-zinc-950/95 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center font-black text-white text-xs">E</div>
          <span className="text-white font-bold text-sm">Dashboard</span>
        </div>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="text-white p-1">
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/70" onClick={() => setMobileOpen(false)}>
          <div className="w-64 h-full bg-zinc-950 border-r border-white/10" onClick={(e) => e.stopPropagation()}>
            <div className="pt-14">
              <NavContent />
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Nav (quick links) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-zinc-950/95 backdrop-blur-xl border-t border-white/10 flex items-center justify-around px-2 h-16">
        {/* Home button */}
        <Link
          href="/"
          className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-all text-zinc-500 hover:text-zinc-300"
        >
          <Home size={20} />
          <span className="text-[9px] font-bold uppercase tracking-wide leading-none">Home</span>
        </Link>
        {navItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-all
                ${isActive ? item.color : 'text-zinc-500'}`}
            >
              <Icon size={20} />
              <span className="text-[9px] font-bold uppercase tracking-wide leading-none">
                {item.label.split(' ')[0]}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
