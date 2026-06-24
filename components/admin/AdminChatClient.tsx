'use client'

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { GlassCard } from '@/components/ui/GlassCard';
import { Search, MessageSquare, Check, CheckCheck, Trash2 } from 'lucide-react';
import {
  createChatMessage,
  deleteChatMessage,
  markMessagesAsRead,
} from '@/lib/actions/chatMessage';
import { getChatMessagesForUser, getActiveChatUsers } from '@/lib/actions/chat';
import { toast } from 'sonner';
import ChatMessageBody from '@/components/chat/ChatMessageBody';
import ChatComposer from '@/components/chat/ChatComposer';
import type { ChatMessageRecord } from '@/lib/chat/types';

interface ChatUser {
  id: string;
  username: string;
  unreadCount?: number;
  lastMessageAt?: string | Date;
}

// Vercel-friendly near real-time: short-interval polling of Next.js server actions.
const INBOX_POLL_MS = 8000;
const ROOM_POLL_MS = 4000;

export default function AdminChatClient({ initialUsers }: { initialUsers: ChatUser[] }) {
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [chatUsers, setChatUsers] = useState<ChatUser[]>(initialUsers);
  const [input, setInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const scrollRef = useRef<HTMLDivElement>(null);
  const selectedUserRef = useRef<ChatUser | null>(null);

  useEffect(() => {
    const syncInbox = async () => {
      const res = await getActiveChatUsers();
      if (res.success && res.chatUsers) {
        setChatUsers((prev) => {
          const prevUnreadCounts = new Map(prev.map((p) => [p.id, p.unreadCount || 0]));

          res.chatUsers.forEach((u) => {
            const oldUnread = prevUnreadCounts.get(u.id) || 0;
            if ((u.unreadCount || 0) > oldUnread) {
              if (selectedUserRef.current?.id !== u.id) {
                toast.success('New message received!', { description: `Message from ${u.username}` });
              }
            }
          });

          return res.chatUsers as ChatUser[];
        });
      }
    };

    // Poll only while the tab is visible; immediate refresh when admin returns.
    const pollInbox = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      void syncInbox();
    }, INBOX_POLL_MS);

    const handleVisibility = () => {
      if (!document.hidden) void syncInbox();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(pollInbox);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  useEffect(() => {
    selectedUserRef.current = selectedUser;

    if (!selectedUser) return;

    setMessages([]);
    markMessagesAsRead(selectedUser.id, 'admin');

    const fetchMessages = async () => {
      const result = await getChatMessagesForUser(selectedUser.id);
      if (result.success && result.messages) {
        setMessages(result.messages as ChatMessageRecord[]);
        setChatUsers((prev) =>
          prev.map((u) => (u.id === selectedUser.id ? { ...u, unreadCount: 0 } : u)),
        );
      }
    };

    fetchMessages();

    // Skip room polling + mark-as-read while the tab is hidden (admin isn't reading);
    // resume immediately on focus. Message/read logic itself is unchanged.
    const pollRoom = setInterval(async () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      await markMessagesAsRead(selectedUser.id, 'admin');
      await fetchMessages();
    }, ROOM_POLL_MS);

    const handleVisibility = async () => {
      if (!document.hidden) {
        await markMessagesAsRead(selectedUser.id, 'admin');
        await fetchMessages();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(pollRoom);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [selectedUser]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const persistMessage = useCallback(
    async (
      tempId: string,
      payload: { content: string; messageType?: 'text' | 'image'; imageUrl?: string },
    ) => {
      if (!selectedUser) return;

      const result = await createChatMessage('admin', selectedUser.id, payload.content, {
        messageType: payload.messageType,
        imageUrl: payload.imageUrl,
      });

      if (result.success && result.message) {
        const savedMsg = JSON.parse(JSON.stringify(result.message)) as ChatMessageRecord;
        setMessages((prev) => prev.map((m) => (m.id === tempId ? savedMsg : m)));

        setChatUsers((prev) => {
          const updated = prev.map((u) =>
            u.id === selectedUser.id ? { ...u, lastMessageAt: new Date() } : u,
          );
          return updated.sort(
            (a, b) =>
              new Date(b.lastMessageAt || 0).getTime() - new Date(a.lastMessageAt || 0).getTime(),
          );
        });
      } else {
        toast.error(result.error || 'Message failed to send. Database error.');
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
      }
    },
    [selectedUser],
  );

  const handleSend = useCallback(async () => {
    if (!input.trim() || !selectedUser) return;

    const content = input.trim();
    setInput('');

    const tempId = `temp-${Date.now()}`;
    const tempMsg: ChatMessageRecord = {
      id: tempId,
      senderId: 'admin',
      receiverId: selectedUser.id,
      content,
      messageType: 'text',
      timestamp: new Date(),
      isRead: false,
    };

    setMessages((prev) => [...prev, tempMsg]);
    await persistMessage(tempId, { content });
  }, [input, selectedUser, persistMessage]);

  const handleSendImage = useCallback(
    async (imageUrl: string) => {
      if (!selectedUser) return;

      const tempId = `temp-${Date.now()}`;
      const tempMsg: ChatMessageRecord = {
        id: tempId,
        senderId: 'admin',
        receiverId: selectedUser.id,
        content: '',
        messageType: 'image',
        imageUrl,
        timestamp: new Date(),
        isRead: false,
      };

      setMessages((prev) => [...prev, tempMsg]);
      await persistMessage(tempId, { content: '', messageType: 'image', imageUrl });
    },
    [selectedUser, persistMessage],
  );

  const handleDelete = async (msgId: string) => {
    if (!selectedUser) return;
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

  const filteredUsers = chatUsers.filter((u) =>
    u.username.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="flex h-[calc(100vh-140px)] gap-6 p-4">
      <GlassCard className="w-80 flex flex-col p-4 border-white/5 bg-black/20 shrink-0">
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
          <input
            type="text"
            placeholder="Search active users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-xs text-white outline-none focus:border-primary/50 transition-all font-medium"
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {filteredUsers.length === 0 && (
            <div className="text-center py-10 text-zinc-600 text-xs font-bold uppercase tracking-widest">
              No Active Chats
            </div>
          )}
          {filteredUsers.map((user) => (
            <button
              key={user.id}
              onClick={() => setSelectedUser(user)}
              className={`w-full p-4 rounded-2xl flex items-center justify-between transition-all group border ${
                selectedUser?.id === user.id
                  ? 'bg-primary/10 border-primary/20'
                  : 'hover:bg-white/5 border-transparent'
              }`}
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-12 h-12 bg-zinc-800 rounded-full flex items-center justify-center text-primary font-black border border-white/5 text-lg group-hover:scale-105 transition-transform shrink-0">
                  {user.username[0].toUpperCase()}
                </div>
                <div className="text-left overflow-hidden">
                  <div className="text-sm font-black text-white uppercase tracking-tight truncate">
                    {user.username}
                  </div>
                  <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                    {user.lastMessageAt ? 'Recently active' : 'Tap to respond'}
                  </div>
                </div>
              </div>

              {user.unreadCount && user.unreadCount > 0 ? (
                <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-[10px] font-black shrink-0 animate-pulse">
                  {user.unreadCount}
                </div>
              ) : null}
            </button>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="flex-1 flex flex-col p-0 border-white/5 overflow-hidden bg-black/40 backdrop-blur-2xl">
        {selectedUser ? (
          <>
            <div className="p-5 border-b border-white/5 flex items-center bg-white/[0.02] shrink-0">
              <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary font-black border border-primary/20 shadow-lg shadow-primary/10 mr-4">
                {selectedUser.username[0].toUpperCase()}
              </div>
              <div>
                <div className="text-sm font-black text-white uppercase tracking-tight leading-none mb-1">
                  {selectedUser.username}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                  <span className="text-[9px] text-emerald-400 font-black uppercase tracking-[0.15em]">
                    Admin Session Active
                  </span>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-5 bg-black/20">
              {messages.length === 0 && (
                <div className="flex items-center justify-center h-full opacity-20 select-none">
                  <p className="text-xs font-bold uppercase tracking-widest">No messages yet in this session</p>
                </div>
              )}
              {messages.map((msg, i) => {
                const isMe = msg.senderId === 'admin';
                const timeStr = new Date(msg.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div key={msg.id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'} group`}>
                    <div className="relative">
                      <div
                        className={`max-w-[280px] md:max-w-lg px-5 py-3 rounded-2xl relative shadow-xl ${
                          isMe
                            ? 'bg-gradient-to-br from-primary to-indigo-600 text-white rounded-tr-none'
                            : 'bg-zinc-800/90 text-zinc-100 rounded-tl-none border border-white/5'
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
                          <span className="text-[9px] font-bold opacity-60 uppercase">{timeStr}</span>
                          {isMe && (
                            <span className="opacity-80">
                              {msg.isRead ? (
                                <CheckCheck size={11} className="text-sky-300" />
                              ) : (
                                <Check size={11} />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                      {!msg.id.startsWith('temp-') && (
                        <button
                          onClick={() => handleDelete(msg.id)}
                          className={`absolute top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-2 text-zinc-600 hover:text-red-500 ${isMe ? '-left-10' : '-right-10'}`}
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
                placeholder={`Reply to ${selectedUser.username}...`}
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-700 select-none grayscale opacity-30">
            <MessageSquare size={120} strokeWidth={1} className="mb-6 animate-bounce duration-[3000ms]" />
            <h3 className="font-black text-2xl uppercase tracking-[0.3em] mb-2">Support Protocol</h3>
            <p className="text-sm font-bold uppercase tracking-widest">Select a channel to respond</p>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
