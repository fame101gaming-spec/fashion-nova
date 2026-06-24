'use client';

import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Send, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  CHAT_IMAGE_MIME_TYPES,
  CHAT_IMAGE_MAX_BYTES,
  isChatImageMime,
} from '@/lib/chat/constants';

type ChatComposerProps = {
  input: string;
  onInputChange: (value: string) => void;
  onSendText: () => void;
  onSendImage: (imageUrl: string) => Promise<void>;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  placeholder?: string;
  disabled?: boolean;
};

export default function ChatComposer({
  input,
  onInputChange,
  onSendText,
  onSendImage,
  onKeyDown,
  placeholder = 'Write a message...',
  disabled = false,
}: ChatComposerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const clearPreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setPendingFile(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const validateFile = (file: File): string | null => {
    if (!isChatImageMime(file.type)) {
      return 'Only JPG, PNG, WEBP, and GIF images are allowed';
    }
    if (file.size > CHAT_IMAGE_MAX_BYTES) {
      return 'Image must be 5 MB or smaller';
    }
    return null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const err = validateFile(file);
    if (err) {
      toast.error(err);
      e.target.value = '';
      return;
    }

    clearPreview();
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const uploadAndSend = async () => {
    if (!pendingFile || uploading) return;

    const err = validateFile(pendingFile);
    if (err) {
      toast.error(err);
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append('file', pendingFile);

      const res = await fetch('/api/chat/upload', { method: 'POST', body });
      const data = (await res.json()) as { success?: boolean; url?: string; error?: string };

      if (!res.ok || !data.success || !data.url) {
        toast.error(data.error || 'Failed to upload image');
        return;
      }

      await onSendImage(data.url);
      clearPreview();
    } catch {
      toast.error('Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const busy = disabled || uploading;

  return (
    <div className="space-y-3">
      {previewUrl && (
        <div className="flex items-start gap-3 px-2">
          <div className="relative rounded-xl overflow-hidden border border-white/10 max-w-[120px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt="Preview" className="max-h-24 w-auto object-cover" />
          </div>
          <div className="flex flex-col gap-2 flex-1 min-w-0">
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest truncate">
              {pendingFile?.name}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={uploadAndSend}
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-wider disabled:opacity-50 flex items-center gap-2"
              >
                {uploading ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                Send image
              </button>
              <button
                type="button"
                onClick={clearPreview}
                disabled={uploading}
                className="p-2 rounded-xl bg-white/5 text-zinc-400 hover:text-white disabled:opacity-50"
                aria-label="Remove image"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <input
          ref={fileRef}
          type="file"
          accept={CHAT_IMAGE_MIME_TYPES.join(',')}
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="bg-white/5 border border-white/10 text-zinc-300 p-4 rounded-2xl hover:bg-white/[0.08] hover:text-white disabled:opacity-50 transition-all shrink-0"
          aria-label="Attach image"
          title="Send image (JPG, PNG, WEBP, GIF — max 5 MB)"
        >
          {uploading ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={20} />}
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          disabled={busy}
          className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm text-white placeholder-zinc-500 outline-none focus:border-primary/50 focus:bg-white/[0.08] transition-all disabled:opacity-50"
        />
        <button
          type="button"
          onClick={onSendText}
          disabled={busy || !input.trim()}
          className="bg-primary text-white p-4 rounded-2xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all shadow-xl shadow-primary/20 shrink-0"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
