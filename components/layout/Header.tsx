import React from 'react';
import { SignOutButton } from './SignOutButton';
import Link from 'next/link';
import { Shield, LayoutDashboard } from 'lucide-react';

interface HeaderProps {
  role: 'admin' | 'user';
}

export function Header({ role }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/50 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <Link href={role === 'admin' ? '/admin' : '/dashboard'} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-black
              ${role === 'admin' ? 'bg-gradient-to-br from-primary to-blue-500' : 'bg-gradient-to-br from-primary to-secondary'}`}
            >
              E
            </div>
            <span className="font-bold text-white hidden sm:inline-block">
              {role === 'admin' ? 'Admin Control Center' : 'User Dashboard'}
            </span>
          </Link>
          
          <div className="h-4 w-px bg-white/10 mx-2 hidden sm:block" />
          
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
             {role === 'admin' ? (
                <>
                  <Shield size={14} className="text-primary" />
                  <span className="text-xs font-medium text-zinc-300">Admin Mode</span>
                </>
             ) : (
                <>
                  <LayoutDashboard size={14} className="text-secondary" />
                  <span className="text-xs font-medium text-zinc-300">Member Mode</span>
                </>
             )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
