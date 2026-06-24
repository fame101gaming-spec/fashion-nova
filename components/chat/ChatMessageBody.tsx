'use client';

import Image from 'next/image';
import type { ChatMessageRecord } from '@/lib/chat/types';
import { normalizeChatMessage } from '@/lib/chat/types';

export function ChatMessageBody({ message }: { message: ChatMessageRecord }) {
  const normalized = normalizeChatMessage(message);

  if (normalized.messageType === 'image' && normalized.imageUrl) {
    return (
      <div className="space-y-2">
        <a
          href={normalized.imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-xl overflow-hidden border border-white/10 max-w-[240px] md:max-w-[280px]"
        >
          <Image
            src={normalized.imageUrl}
            alt="Shared image"
            width={280}
            height={280}
            className="w-full h-auto object-cover max-h-[320px]"
            unoptimized
          />
        </a>
        {normalized.content.trim() ? (
          <p className="text-sm md:text-base leading-relaxed break-words">{normalized.content}</p>
        ) : null}
      </div>
    );
  }

  return (
    <p className="text-sm md:text-base leading-relaxed break-words pr-2">{normalized.content}</p>
  );
}

export default ChatMessageBody;
