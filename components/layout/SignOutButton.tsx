'use client';

import { LogOut } from 'lucide-react';
import { logoutAction } from '@/lib/actions/auth';
import { useTransition } from 'react';

export function SignOutButton() {
  const [isPending, startTransition] = useTransition();

  const handleSignOut = () => {
    startTransition(() => {
      logoutAction();
    });
  };

  return (
    <button
      onClick={handleSignOut}
      disabled={isPending}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
        ${isPending 
          ? 'bg-red-500/10 text-red-500/50 cursor-not-allowed' 
          : 'bg-red-500/10 text-red-500 hover:bg-red-500/20 hover:text-red-400'
        }`}
    >
      <LogOut size={16} />
      <span>{isPending ? 'Logging out...' : 'Sign Out'}</span>
    </button>
  );
}
