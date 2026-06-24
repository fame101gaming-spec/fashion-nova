'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Package, CreditCard, Shield, Tags, Image, MessageCircle, KeyRound } from 'lucide-react';

const navItems = [
  { label: 'Analytics Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Member Management', href: '/admin/users', icon: Users },
  { label: 'Password reset requests', href: '/admin/password-reset-requests', icon: KeyRound },
  { label: 'Agent Management', href: '/admin/agent-management', icon: Users },
  { label: 'Member Level', href: '/admin/member-level', icon: Shield },
  { label: 'Categories', href: '/admin/categories', icon: Tags },
  { label: 'Home Banners', href: '/admin/banners', icon: Image },
  { label: 'Products & Orders', href: '/admin/products', icon: Package },
  { label: 'Withdrawal Requests', href: '/admin/withdrawals', icon: CreditCard },
  { label: 'Live Chat', href: '/admin/live-chat', icon: MessageCircle, badge: true },
  { label: 'Login History', href: '/admin/login-history', icon: LayoutDashboard },
  { label: 'System History', href: '/admin/system-history', icon: LayoutDashboard },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);

  // Poll unread message count every 5 seconds so admin sees badge without opening chat
  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await fetch('/api/admin/unread-count');
        if (res.ok) {
          const data = await res.json();
          setUnreadCount(data.count ?? 0);
        }
      } catch {}
    };

    fetchCount();
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchCount();
    }, 30000);

    const handleVisibility = () => {
      if (!document.hidden) fetchCount();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // When admin is on the live-chat page, unread count visually clears (server handles actual mark-as-read)
  useEffect(() => {
    if (pathname.startsWith('/admin/live-chat')) {
      queueMicrotask(() => setUnreadCount(0));
    }
  }, [pathname]);

  return (
    <aside className="w-64 fixed left-0 top-16 bottom-0 bg-[#0a0a0a] border-r border-white/5 hidden md:flex flex-col z-40">
      <div className="p-4 flex-1 overflow-y-auto space-y-1">
        <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 px-3 mt-4">Menu</div>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
          const showBadge = item.badge && unreadCount > 0;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(0,0,0,0.5)] shadow-primary/5'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={18} className={isActive ? 'text-primary' : 'text-zinc-500'} />
              <span className="flex-1">{item.label}</span>
              {showBadge && (
                <span className="min-w-[20px] h-5 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center px-1.5 animate-pulse">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/5 bg-black/50">
        <div className="flex items-center gap-3 px-3 py-3 rounded-lg bg-green-500/5 border border-green-500/10 text-sm">
          <Shield size={18} className="text-green-500" />
          <div>
            <div className="text-green-400 font-bold text-xs">System Secure</div>
            <div className="text-zinc-500" style={{ fontSize: '10px' }}>All services operational</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
