export const dynamic = 'force-dynamic';

import React from 'react';
import prisma from '@/lib/prisma';
import AdminChatClient from '@/components/admin/AdminChatClient';

export default async function AdminLiveChatPage() {
  // Fetch all unique users who have sent messages or had chats
  // For simplicity, we fetch all users who have sent at least one message
  const messages = await prisma.chatMessage.findMany({
    orderBy: { timestamp: 'desc' },
    select: { senderId: true, receiverId: true }
  });

  const uniqueUserIds = Array.from(new Set(
    messages.flatMap(m => [m.senderId, m.receiverId])
      .filter(id => id !== 'admin')
  ));

  // Fetch all messages sent TO admin that are UNREAD
  const unreadMessages = await prisma.chatMessage.groupBy({
    by: ['senderId'],
    where: { receiverId: 'admin', isRead: false },
    _count: { id: true },
  });

  // Calculate last message timestamps for sorting
  const lastMessages = await prisma.chatMessage.groupBy({
    by: ['senderId'],
    where: { receiverId: 'admin' },
    _max: { timestamp: true }
  });

  const unreadCountMap = new Map(unreadMessages.map(m => [m.senderId, m._count.id]));
  const lastMsgMap = new Map(lastMessages.map(m => [m.senderId, m._max.timestamp]));

  const users = await prisma.user.findMany({
    where: { id: { in: uniqueUserIds } },
    select: { id: true, username: true }
  });

  const chatUsers = users.map(u => ({
    id: u.id,
    username: u.username,
    unreadCount: unreadCountMap.get(u.id) || 0,
    lastMessageAt: lastMsgMap.get(u.id) || undefined
  })).sort((a, b) => {
    // Sort by unread count first, then by last message timestamp
    if (a.unreadCount !== b.unreadCount) {
        return (b.unreadCount || 0) - (a.unreadCount || 0);
    }
    const timeA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
    const timeB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
    return timeB - timeA;
  });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-white uppercase tracking-tighter">Live Support Center</h1>
        <p className="text-zinc-500">Real-time communication with users who need assistance or deposit confirmation.</p>
      </div>
      <AdminChatClient initialUsers={chatUsers} />
    </div>
  );
}
