export const dynamic = 'force-dynamic';

import React from 'react';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { GUEST_SUPPORT_COOKIE_NAME } from '@/lib/supportGuest';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;
  const guestSupport = cookieStore.get(GUEST_SUPPORT_COOKIE_NAME)?.value === '1';

  const sessionUser =
    sessionId && sessionId !== 'active'
      ? await prisma.user.findUnique({ where: { id: sessionId }, select: { id: true } })
      : null;

  // Must match app/dashboard/chat/page.tsx: guest forgot-password flow when guest_support is set
  // and there is no valid member session (same as chat useGuestChat).
  const guestChatOnly =
    guestSupport && (!sessionId || sessionId === 'active' || !sessionUser);

  if (guestChatOnly) {
    return (
      <div className="min-h-screen bg-zinc-950">
        <main className="min-w-0">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex">
      <DashboardSidebar />
      {/* Main content — offset for mobile top bar and bottom nav */}
      <main className="flex-1 min-w-0 pt-14 pb-20 md:pt-0 md:pb-0">
        {children}
      </main>
    </div>
  );
}
