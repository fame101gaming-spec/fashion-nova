'use client'

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { ArrowLeft, Check, CheckCheck, Trash2, Loader2, User } from 'lucide-react';
import Link from 'next/link';
import {
  createChatMessage,
  deleteChatMessage,
  markMessagesAsRead,
} from '@/lib/actions/chatMessage';
import { getChatMessagesForUser } from '@/lib/actions/chat';
import { toast } from 'sonner';
import ChatMessageBody from '@/components/chat/ChatMessageBody';
import ChatComposer from '@/components/chat/ChatComposer';
import type { ChatMessageRecord } from '@/lib/chat/types';
import { chatMessagePreview } from '@/lib/chat/constants';

// Vercel-friendly near real-time: short-interval polling of Next.js server actions.
const POLL_MS = 4000;

export default function UserChat({
  userId,
  initialMessages = [],
  guestMode = false,
}: {
  userId: string;
  initialMessages: ChatMessageRecord[];
  guestMode?: boolean;
}) {
  const [messages, setMessages] = useState<ChatMessageRecord[]>(initialMessages);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    markMessagesAsRead(userId, 'user');

    const syncMessages = async () => {
      const result = await getChatMessagesForUser(userId);
      if (result.success && result.messages) {
        setMessages((prev) => {
          const oldIds = new Set(prev.map((m) => m.id));
          const newAdminMessages = result.messages.filter(
            (m) => !oldIds.has(m.id) && m.senderId === 'admin',
          );

          if (newAdminMessages.length > 0) {
            newAdminMessages.forEach((msg) => {
              toast('New message from Support', {
                description: chatMessagePreview(msg.content, msg.messageType ?? 'text'),
                icon: '💬',
              });
            });
            markMessagesAsRead(userId, 'user');
          }

          return result.messages as ChatMessageRecord[];
        });
      }
    };

    // Only poll while the tab is visible; resume with an immediate sync on focus.
    // Cuts background DB load without changing message/delete behavior (full fetch retained).
    const pollInterval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      void syncMessages();
    }, POLL_MS);

    const handleVisibility = () => {
      if (!document.hidden) void syncMessages();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(pollInterval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [userId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const persistMessage = useCallback(
    async (
      tempId: string,
      payload: { content: string; messageType?: 'text' | 'image'; imageUrl?: string },
    ) => {
      const result = await createChatMessage(userId, 'admin', payload.content, {
        messageType: payload.messageType,
        imageUrl: payload.imageUrl,
      });

      if (result.success && result.message) {
        const savedMsg = JSON.parse(JSON.stringify(result.message)) as ChatMessageRecord;
        setMessages((prev) => prev.map((m) => (m.id === tempId ? savedMsg : m)));
      } else {
        toast.error(result.error || 'Failed to send message. Please try again.');
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
      }
    },
    [userId],
  );

  const handleSend = useCallback(async () => {
    if (!input.trim()) return;

    const content = input.trim();
    setInput('');

    const tempId = `temp-${Date.now()}`;
    const tempMsg: ChatMessageRecord = {
      id: tempId,
      senderId: userId,
      receiverId: 'admin',
      content,
      messageType: 'text',
      timestamp: new Date(),
      isRead: false,
    };

    setMessages((prev) => [...prev, tempMsg]);
    await persistMessage(tempId, { content });
  }, [input, userId, persistMessage]);

  const handleSendImage = useCallback(
    async (imageUrl: string) => {
      const tempId = `temp-${Date.now()}`;
      const tempMsg: ChatMessageRecord = {
        id: tempId,
        senderId: userId,
        receiverId: 'admin',
        content: '',
        messageType: 'image',
        imageUrl,
        timestamp: new Date(),
        isRead: false,
      };

      setMessages((prev) => [...prev, tempMsg]);
      await persistMessage(tempId, {
        content: '',
        messageType: 'image',
        imageUrl,
      });
    },
    [userId, persistMessage],
  );

  const handleDelete = async (msgId: string) => {
    const removed = messages.find((m) => m.id === msgId);
    setMessages((prev) => prev.filter((m) => m.id !== msgId));

    const ok = await deleteChatMessage(msgId);
    if (!ok.success) {
      toast.error(ok.error === 'Unauthorized' ? 'You cannot delete this message' : 'Failed to delete message');
      if (removed) {
        setMessages((prev) =>
          [...prev, removed].sort(
            (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime(),
          ),
        );
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto h-[88vh] flex flex-col">
      <div className="flex items-center mb-6 border-b border-zinc-200/10 pb-4 shrink-0 px-2">
        <Link
          href={guestMode ? '/login' : '/dashboard'}
          className="text-white p-2 -ml-2 hover:bg-white/5 rounded-full transition-colors mr-2"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary border border-primary/20">
            <User size={20} />
          </div>
          <div>
            <h1 className="text-white font-black text-xl tracking-tight uppercase">Live Support</h1>
            <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-1.5 leading-none">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" /> Agent Online
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col bg-black/40 border border-white/5 rounded-3xl backdrop-blur-xl mb-4">
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-5">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center opacity-20 select-none">
              <Loader2 className="animate-spin mb-4" size={32} />
              <p className="font-bold uppercase tracking-[0.2em] text-xs">Start the conversation...</p>
            </div>
          )}

          {messages.map((msg, i) => {
            const isMe = msg.senderId === userId;
            const timeStr = new Date(msg.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div key={msg.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'} group`}>
                <div className="relative">
                  <div
                    className={`max-w-[280px] md:max-w-md px-5 py-3 rounded-2xl shadow-2xl relative ${
                      isMe
                        ? 'bg-gradient-to-br from-primary to-indigo-600 text-white rounded-tr-none'
                        : 'bg-zinc-800/80 text-zinc-100 rounded-tl-none border border-white/5'
                    }`}
                  >
                    <div
                      className={`absolute top-0 w-2 h-2 ${
                        isMe
                          ? '-right-1 bg-indigo-600 [clip-path:polygon(0_0,0_100%,100%_0)]'
                          : '-left-1 bg-zinc-800 [clip-path:polygon(0_0,100%_100%,100%_0)]'
                      }`}
                    />

                    <ChatMessageBody message={msg} />

                    <div className="mt-1 flex items-center justify-end gap-1.5">
                      <span className="text-[9px] font-bold opacity-60 uppercase tracking-tighter">
                        {timeStr}
                      </span>
                      {isMe && (
                        <span className="opacity-80">
                          {msg.isRead ? (
                            <CheckCheck size={12} className="text-sky-300" />
                          ) : (
                            <Check size={12} />
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  {isMe && !msg.id.startsWith('temp-') && (
                    <button
                      onClick={() => msg.id && handleDelete(msg.id)}
                      className="absolute -left-8 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-2 text-zinc-600 hover:text-red-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={scrollRef} />
        </div>

        <div className="p-4 bg-white/[0.02] border-t border-white/5 shrink-0">
          <ChatComposer
            input={input}
            onInputChange={setInput}
            onSendText={() => void handleSend()}
            onSendImage={handleSendImage}
            onKeyDown={handleKeyDown}
            placeholder="Write a message..."
          />
        </div>
      </div>

      <p className="text-center text-[10px] text-zinc-600 uppercase tracking-widest font-bold">
        Live Support • Images via secure Cloudinary storage
      </p>
    </div>
  );
}
