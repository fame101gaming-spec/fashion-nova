'use client';

import React, { useState } from 'react';
import { Copy, RefreshCw, KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import { adminRegenerateGlobalInviteCode } from '@/lib/actions/adminFeatures';

export function GlobalInviteCodeCard({ initialCode }: { initialCode: string }) {
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('Code copy ho gaya');
    } catch {
      toast.error('Copy nahi ho saka');
    }
  };

  const regenerate = async () => {
    if (
      !confirm(
        'Naya code generate karein? Purana code band — naye signups sirf naya code use kar sakenge.'
      )
    ) {
      return;
    }
    setLoading(true);
    try {
      const r = await adminRegenerateGlobalInviteCode();
      setCode(r.code);
      toast.success('Naya invitation code tayyar hai');
    } catch {
      toast.error('Regenerate fail hua');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-8 rounded-2xl border border-violet-500/25 bg-violet-500/5 p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
            <KeyRound size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Platform invitation code</h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-zinc-400">
              Yeh wohi code hai jo sab naye customers ko do. Register form mein yeh ya kisi member ka
              personal code — dono chalenge. Kabhi bhi naya code bana sakte ho (purana band).
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 md:justify-end">
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white hover:bg-white/10"
          >
            <Copy size={14} /> Copy
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={regenerate}
            className="inline-flex items-center gap-2 rounded-xl border border-violet-400/40 bg-violet-600/20 px-4 py-2 text-xs font-bold uppercase tracking-wide text-violet-200 hover:bg-violet-600/35 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Regenerate
          </button>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-4 py-3">
        <code className="flex-1 break-all font-mono text-lg font-bold tracking-wide text-violet-300">
          {code}
        </code>
      </div>
    </div>
  );
}
