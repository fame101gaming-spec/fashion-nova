'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { completeAdminPasswordReset } from '@/lib/actions/adminPasswordReset';
import { toast } from 'sonner';

function AdminResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) {
      toast.error('Missing reset token. Open the link from your email or copy the full URL.');
      return;
    }
    setLoading(true);
    const result = await completeAdminPasswordReset(token, password, confirm);
    setLoading(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success('Password updated. You can sign in now.');
    router.push('/login');
  }

  return (
    <div className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-2xl p-8 shadow-2xl">
      <h1 className="text-2xl font-black text-white uppercase tracking-tight mb-2">New password</h1>
      <p className="text-zinc-400 text-sm leading-relaxed mb-6">Choose a strong password for your administrator account.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">New password</label>
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 outline-none focus:border-white/30"
            placeholder="At least 8 characters"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">Confirm password</label>
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 outline-none focus:border-white/30"
            placeholder="Repeat password"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-white text-black font-black uppercase tracking-widest py-4 rounded-xl hover:bg-zinc-200 disabled:opacity-50"
        >
          {loading ? 'Saving…' : 'Update password'}
        </button>
      </form>

      <div className="mt-8 text-center space-y-2">
        <Link href="/admin/forgot-password" className="block text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-white">
          Request a new link
        </Link>
        <Link href="/login" className="block text-xs font-bold uppercase tracking-wider text-zinc-500 hover:text-white">
          ← Back to sign in
        </Link>
      </div>
    </div>
  );
}

export default function AdminResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-2xl p-8 text-zinc-400 text-sm">Loading…</div>
      }
    >
      <AdminResetPasswordForm />
    </Suspense>
  );
}
