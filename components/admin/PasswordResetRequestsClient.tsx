'use client';

import React, { useMemo, useState } from 'react';
import { KeyRound, User, CheckCircle, XCircle, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import {
  adminResolveMemberPasswordResetRequest,
  adminDismissMemberPasswordResetRequest,
} from '@/lib/actions/memberForgotPasswordRequest';
import { AccountDetailsModal } from '@/components/admin/AccountDetailsModal';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export type PasswordResetRequestRow = {
  id: string;
  submittedIdentifier: string;
  status: string;
  userId: string | null;
  createdAt: string;
  resolvedAt: string | null;
  user: {
    id: string;
    username: string;
    phone: string;
    email: string | null;
  } | null;
};

function statusOrder(s: string): number {
  if (s === 'Pending') return 0;
  if (s === 'Resolved') return 1;
  return 2;
}

export function PasswordResetRequestsClient({ initialRows }: { initialRows: PasswordResetRequestRow[] }) {
  const router = useRouter();
  const sorted = useMemo(
    () =>
      [...initialRows].sort(
        (a, b) =>
          statusOrder(a.status) - statusOrder(b.status) ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [initialRows],
  );

  const [accountUserId, setAccountUserId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <KeyRound className="text-amber-400" />
          Password reset requests
        </h1>
        <p className="text-zinc-400 max-w-2xl">
          Members submit <strong className="text-zinc-300">email, username, or phone</strong> from the public Forgot password
          page. Match the account here, set a new login
          password in Member details, then mark the request <strong className="text-zinc-300">Resolved</strong> after you
          have shared the new password manually (e.g. Live Chat).
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-zinc-900/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-black/40 text-zinc-500 uppercase text-[10px] font-black tracking-widest">
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3">Matched member</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-zinc-500">
                    No requests yet.
                  </td>
                </tr>
              ) : (
                sorted.map((row) => (
                  <tr key={row.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-mono text-white">{row.submittedIdentifier}</td>
                    <td className="px-4 py-3 text-zinc-300">
                      {row.user ? (
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-white">{row.user.username}</span>
                          <span className="text-xs text-zinc-500">{row.user.phone}</span>
                        </div>
                      ) : (
                        <span className="text-amber-400/90 text-xs font-semibold">No matching account</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-full ${
                          row.status === 'Pending'
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
                            : row.status === 'Resolved'
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                              : 'bg-zinc-700/50 text-zinc-400 border border-white/10'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-500 text-xs whitespace-nowrap">
                      {new Date(row.createdAt).toLocaleString()}
                      {row.resolvedAt && row.status !== 'Pending' && (
                        <div className="text-zinc-600 mt-1">
                          Done: {new Date(row.resolvedAt).toLocaleString()}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {row.status === 'Pending' ? (
                        <div className="flex flex-wrap justify-end gap-2">
                          {row.user && (
                            <button
                              type="button"
                              onClick={() => setAccountUserId(row.user!.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10px] font-black uppercase tracking-wider hover:bg-blue-500/25"
                            >
                              <User size={12} />
                              Open member
                            </button>
                          )}
                          <Link
                            href="/admin/users"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-zinc-300 text-[10px] font-black uppercase tracking-wider hover:bg-white/10"
                          >
                            <ExternalLink size={12} />
                            Users
                          </Link>
                          <button
                            type="button"
                            disabled={busyId === row.id}
                            onClick={async () => {
                              setBusyId(row.id);
                              const res = await adminResolveMemberPasswordResetRequest(row.id);
                              setBusyId(null);
                              if (res.success) {
                                toast.success('Marked resolved.');
                                router.refresh();
                              } else toast.error('error' in res ? res.error : 'Failed');
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-black uppercase tracking-wider hover:bg-emerald-600/30 disabled:opacity-50"
                          >
                            <CheckCircle size={12} />
                            Resolved
                          </button>
                          <button
                            type="button"
                            disabled={busyId === row.id}
                            onClick={async () => {
                              setBusyId(row.id);
                              const res = await adminDismissMemberPasswordResetRequest(row.id);
                              setBusyId(null);
                              if (res.success) {
                                toast.success('Dismissed.');
                                router.refresh();
                              } else toast.error('error' in res ? res.error : 'Failed');
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-800 border border-white/10 text-zinc-400 text-[10px] font-black uppercase tracking-wider hover:bg-zinc-700 disabled:opacity-50"
                          >
                            <XCircle size={12} />
                            Dismiss
                          </button>
                        </div>
                      ) : (
                        <span className="text-zinc-600 text-xs">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AccountDetailsModal
        userId={accountUserId}
        isOpen={accountUserId !== null}
        onClose={() => setAccountUserId(null)}
      />
    </div>
  );
}
