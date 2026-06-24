'use server';

import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import {
  type ChatMessageType,
  isAllowedChatImageUrl,
} from '@/lib/chat/constants';
import { ensureGuestSupportUser, GUEST_PASSWORD_SUPPORT_USER_ID, GUEST_SUPPORT_COOKIE_NAME } from '@/lib/supportGuest';

export type CreateChatMessageInput = {
  senderId: string;
  receiverId: string;
  content: string;
  messageType?: ChatMessageType;
  imageUrl?: string | null;
};

async function assertCanSendAs(senderId: string): Promise<void> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;
  const role = cookieStore.get('role')?.value;

  if (senderId === 'admin') {
    if (!sessionId || role !== 'admin') throw new Error('Unauthorized');
    const admin = await prisma.user.findUnique({
      where: { id: sessionId },
      select: { role: true },
    });
    if (!admin || admin.role !== 'admin') throw new Error('Unauthorized');
    return;
  }

  if (senderId === GUEST_PASSWORD_SUPPORT_USER_ID) {
    const guest = cookieStore.get(GUEST_SUPPORT_COOKIE_NAME)?.value === '1';
    if (!guest) throw new Error('Unauthorized');
    return;
  }

  if (!sessionId || sessionId === 'active' || sessionId !== senderId) {
    throw new Error('Unauthorized');
  }
}

async function ensureChatParticipants(senderId: string, receiverId: string) {
  if (senderId === 'admin' || receiverId === 'admin') {
    await prisma.user.upsert({
      where: { id: 'admin' },
      update: {},
      create: {
        id: 'admin',
        username: 'System Admin',
        phone: 'admin-support-system',
        password: 'none',
        paymentPassword: 'none',
        role: 'admin',
        status: 'Active',
      },
    });
  }

  if (
    senderId === GUEST_PASSWORD_SUPPORT_USER_ID ||
    receiverId === GUEST_PASSWORD_SUPPORT_USER_ID
  ) {
    await ensureGuestSupportUser();
  }
}

function normalizePayload(input: CreateChatMessageInput) {
  const messageType: ChatMessageType = input.messageType === 'image' ? 'image' : 'text';
  const content = (input.content ?? '').trim();

  if (messageType === 'image') {
    const imageUrl = input.imageUrl?.trim();
    if (!imageUrl || !isAllowedChatImageUrl(imageUrl)) {
      return { error: 'Invalid image URL' as const };
    }
    return {
      messageType,
      content: content || '',
      imageUrl,
    };
  }

  if (!content) {
    return { error: 'Message cannot be empty' as const };
  }

  return { messageType, content, imageUrl: null as string | null };
}

export async function createChatMessage(
  senderId: string,
  receiverId: string,
  content: string,
  options?: { messageType?: ChatMessageType; imageUrl?: string | null },
) {
  return createChatMessageFull({
    senderId,
    receiverId,
    content,
    messageType: options?.messageType,
    imageUrl: options?.imageUrl,
  });
}

export async function createChatMessageFull(input: CreateChatMessageInput) {
  try {
    await assertCanSendAs(input.senderId);
    const normalized = normalizePayload(input);
    if ('error' in normalized) {
      return { success: false as const, error: normalized.error };
    }

    await ensureChatParticipants(input.senderId, input.receiverId);

    const msg = await prisma.chatMessage.create({
      data: {
        senderId: input.senderId,
        receiverId: input.receiverId,
        content: normalized.content,
        messageType: normalized.messageType,
        imageUrl: normalized.imageUrl,
        isRead: false,
      },
    });

    return { success: true as const, message: msg };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to save message';
    if (message === 'Unauthorized') {
      return { success: false as const, error: 'Unauthorized' };
    }
    console.error('[createChatMessage] Failed:', error);
    return { success: false as const, error: 'Failed to save message' };
  }
}

export async function deleteChatMessage(messageId: string) {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get('session')?.value;
    const role = cookieStore.get('role')?.value;
    const guestSupport = cookieStore.get(GUEST_SUPPORT_COOKIE_NAME)?.value === '1';

    const existing = await prisma.chatMessage.findUnique({
      where: { id: messageId },
      select: { senderId: true },
    });
    if (!existing) {
      return { success: false as const, error: 'Message not found' };
    }

    const isAdmin = role === 'admin' && sessionId;
    if (isAdmin) {
      const admin = await prisma.user.findUnique({
        where: { id: sessionId },
        select: { role: true },
      });
      if (!admin || admin.role !== 'admin') {
        return { success: false as const, error: 'Unauthorized' };
      }
    } else {
      const guestOk =
        guestSupport && existing.senderId === GUEST_PASSWORD_SUPPORT_USER_ID;
      if (!guestOk && (!sessionId || sessionId !== existing.senderId)) {
        return { success: false as const, error: 'Unauthorized' };
      }
    }

    await prisma.chatMessage.delete({ where: { id: messageId } });
    return { success: true as const };
  } catch (error) {
    console.error('Error deleting message:', error);
    return { success: false as const, error: 'Failed to delete message' };
  }
}

export async function markMessagesAsRead(userId: string, currentRole: 'admin' | 'user') {
  try {
    if (currentRole === 'admin') {
      const cookieStore = await cookies();
      const role = cookieStore.get('role')?.value;
      if (role !== 'admin') {
        return { success: false as const, error: 'Unauthorized' };
      }

      await prisma.chatMessage.updateMany({
        where: {
          senderId: userId,
          receiverId: 'admin',
          isRead: false,
        },
        data: { isRead: true },
      });
    } else {
      const cookieStore = await cookies();
      const sessionId = cookieStore.get('session')?.value;
      const guest =
        cookieStore.get(GUEST_SUPPORT_COOKIE_NAME)?.value === '1' &&
        userId === GUEST_PASSWORD_SUPPORT_USER_ID;

      if (!guest && (!sessionId || sessionId !== userId)) {
        return { success: false as const, error: 'Unauthorized' };
      }

      await prisma.chatMessage.updateMany({
        where: {
          senderId: 'admin',
          receiverId: userId,
          isRead: false,
        },
        data: { isRead: true },
      });
    }
    return { success: true as const };
  } catch (error) {
    console.error('Error marking messages as read:', error);
    return { success: false as const, error: 'Failed to mark read' };
  }
}
