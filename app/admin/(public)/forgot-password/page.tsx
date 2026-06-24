'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { requestAdminPasswordReset } from '@/lib/actions/adminPasswordReset';
import { toast } from 'sonner';

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetUrl, setResetUrl] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResetUrl(null);
    const result = await requestAdminPasswordReset(email);
    setLoading(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    setResetUrl(result.resetUrl);
    toast.success('Reset link ready. Open it within one hour.');
  }

  async function copyLink() {
    if (!resetUrl) return;
    try {
      await navigator.clipboard.writeText(resetUrl);
      toast.success('Link copied');
    } catch {
      toast.error('Could not copy');
    }
  }

  return (
    <div className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-2xl p-8 shadow-2xl">
      <h1 className="text-2xl font-black text-white uppercase tracking-tight mb-2">Administrator reset</h1>
      <p className="text-zinc-400 text-sm leading-relaxed mb-6">
        Enter the email address registered on your admin account. You will receive a one-time link to set a new password.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Email</label>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 outline-none focus:border-white/30"
            placeholder="admin@yourcompany.com"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-white text-black font-black uppercase tracking-widest py-4 rounded-xl hover:bg-zinc-200 disabled:opacity-50"
        >
          {loading ? 'Working…' : 'Send reset link'}
        </button>
      </form>

      {resetUrl && (
        <div className="mt-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-100/90 space-y-3">
          <p className="font-bold text-emerald-400 uppercase text-xs tracking-wide">Your reset link</p>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Configure email delivery later if needed; for now copy this link and open it in the same browser. It expires in one hour.
          </p>
          <p className="break-all text-xs font-mono text-white/90">{resetUrl}</p>
          <button
            type="button"
            onClick={copyLink}
            className="text-xs font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300"
          >
            Copy link
          </button>
        </div>
      )}

      <div className="mt-8 text-center">
        <Link href="/login" className="text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-white">
          ← Back to sign in
        </Link>
      </div>
    </div>
  );
}
