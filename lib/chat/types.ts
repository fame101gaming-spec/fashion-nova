import type { ChatMessageType } from '@/lib/chat/constants';

export interface ChatMessageRecord {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  messageType?: string;
  imageUrl?: string | null;
  timestamp: string | Date;
  isRead: boolean;
}

export function normalizeChatMessage(msg: ChatMessageRecord): ChatMessageRecord & { messageType: ChatMessageType } {
  const messageType: ChatMessageType =
    msg.messageType === 'image' && msg.imageUrl ? 'image' : 'text';
  return { ...msg, messageType };
}
