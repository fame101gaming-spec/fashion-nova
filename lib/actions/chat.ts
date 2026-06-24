'use server';

import prisma from '@/lib/prisma';

export async function getChatMessagesForUser(userId: string) {
  try {
    const messages = await prisma.chatMessage.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: 'admin' },
          { senderId: 'admin', receiverId: userId }
        ]
      },
      orderBy: { timestamp: 'asc' }
    });
    return { success: true, messages };
  } catch (error) {
    console.error('Error fetching chat messages:', error);
    return { success: false, messages: [] };
  }
}

export async function getActiveChatUsers() {
  try {
    const unreadMessages = await prisma.chatMessage.groupBy({
      by: ['senderId'],
      where: { receiverId: 'admin', isRead: false },
      _count: { id: true },
    });

    const lastMessages = await prisma.chatMessage.groupBy({
      by: ['senderId'],
      where: { receiverId: 'admin' },
      _max: { timestamp: true }
    });

    const unreadCountMap = new Map(unreadMessages.map(m => [m.senderId, m._count.id]));
    const lastMsgMap = new Map(lastMessages.map(m => [m.senderId, m._max.timestamp]));

    const uniqueUserIds = Array.from(new Set([...unreadCountMap.keys(), ...lastMsgMap.keys()])).filter(id => id !== 'admin');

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
      if (a.unreadCount !== b.unreadCount) {
          return (b.unreadCount || 0) - (a.unreadCount || 0);
      }
      const timeA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
      const timeB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
      return timeB - timeA;
    });

    return { success: true, chatUsers };
  } catch (error) {
    console.error('Error fetching active chat users:', error);
    return { success: false, chatUsers: [] };
  }
}

export async function getUnreadCountForUser(userId: string) {
  try {
     const count = await prisma.chatMessage.count({
       where: { senderId: 'admin', receiverId: userId, isRead: false }
     });
     return count;
  } catch(e) {
     return 0;
  }
}
