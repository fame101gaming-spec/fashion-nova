/** Allowed image MIME types for chat uploads */
export const CHAT_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export const CHAT_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'] as const;

/** Max upload size per image (5 MB) */
export const CHAT_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export const CHAT_CLOUDINARY_FOLDER = 'fashion_nova/chat';

/** Hostnames allowed for stored imageUrl values */
export const CHAT_IMAGE_URL_HOSTS = ['res.cloudinary.com'] as const;

export type ChatMessageType = 'text' | 'image';

export function isChatImageMime(mime: string): boolean {
  return (CHAT_IMAGE_MIME_TYPES as readonly string[]).includes(mime.toLowerCase());
}

export function isAllowedChatImageUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    if (!(CHAT_IMAGE_URL_HOSTS as readonly string[]).includes(parsed.hostname)) return false;
    return parsed.pathname.includes('/image/upload/');
  } catch {
    return false;
  }
}

export function chatMessagePreview(content: string, messageType: string): string {
  if (messageType === 'image') return 'Photo';
  const t = content.trim();
  if (!t) return 'Message';
  return t.length > 40 ? `${t.slice(0, 40)}...` : t;
}
