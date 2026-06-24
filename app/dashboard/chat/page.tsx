export const dynamic = 'force-dynamic';

import React from 'react';
import prisma from '@/lib/prisma';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import UserChat from '@/components/dashboard/UserChat';
import {
  ensureGuestSupportUser,
  GUEST_PASSWORD_SUPPORT_USER_ID,
  GUEST_SUPPORT_COOKIE_NAME,
} from '@/lib/supportGuest';

export default async function ChatPage() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;
  const guestSupport = cookieStore.get(GUEST_SUPPORT_COOKIE_NAME)?.value === '1';

  const sessionUser =
    sessionId && sessionId !== 'active'
      ? await prisma.user.findUnique({ where: { id: sessionId } })
      : null;

  /** Guest password-help: no login, or stale session id that is not a real user. */
  const useGuestChat =
    guestSupport && (!sessionId || sessionId === 'active' || !sessionUser);

  if (useGuestChat) {
    await ensureGuestSupportUser();
    const messages = await prisma.chatMessage.findMany({
      where: {
        OR: [
          { senderId: GUEST_PASSWORD_SUPPORT_USER_ID },
          { receiverId: GUEST_PASSWORD_SUPPORT_USER_ID },
        ],
      },
      orderBy: { timestamp: 'asc' },
    });
    return (
      <UserChat
        userId={GUEST_PASSWORD_SUPPORT_USER_ID}
        initialMessages={JSON.parse(JSON.stringify(messages))}
        guestMode
      />
    );
  }

  if (!sessionId || sessionId === 'active' || !sessionUser) {
    redirect('/login');
  }

  const user = sessionUser;

  // Fetch all messages involving this user to seed initial state
  const messages = await prisma.chatMessage.findMany({
    where: {
      OR: [
        { senderId: user.id },
        { receiverId: user.id }
      ]
    },
    orderBy: { timestamp: 'asc' }
  });

  return <UserChat userId={user.id} initialMessages={JSON.parse(JSON.stringify(messages))} />;
}
