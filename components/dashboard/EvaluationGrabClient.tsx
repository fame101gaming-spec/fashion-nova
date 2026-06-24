'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { toast } from 'sonner';
import {
  Loader2,
  Box,
  PlayCircle,
  Clock,
  CheckCircle2,
  TrendingUp,
  Award,
  AlertTriangle,
  MessageCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  allocateEvaluationProduct,
  isNextEvaluationNegativeContinuous,
  submitGrabbedTask,
  releaseEvaluationHold,
} from '@/lib/actions/evaluation';
import type {
  EvaluationSessionStateDTO,
  EvaluationSessionProductPayload,
} from '@/lib/evaluationSessionState';

/** Client-side evaluation payload (matches allocate + session API). */
type MatchedEvaluationTask = {
  success?: boolean;
  product: EvaluationSessionProductPayload;
  commissionAmount: string;
  deductionAmount: string;
  negativeContinuousOrder: boolean;
  holdApplied: boolean;
  expectedGrossCommission?: string;
  newBalance?: string;
};

const MATCH_DURATION_MS = 10000;
const MIN_EVAL_BALANCE = 50;

type ViewState =
  | 'idle'
  | 'matching'
  | 'negative_balance'
  | 'pending_revealed'
  | 'product_revealed'
  | 'processing'
  | 'success';

function parseEvaluationSession(json: string): EvaluationSessionStateDTO {
  try {
    return JSON.parse(json) as EvaluationSessionStateDTO;
  } catch {
    return {
      balance: '0',
      hold: null,
      product: null,
      expectedGrossCommission: '0',
      expectedChildShare: '0',
      expectedReferrerShare: '0',
      deductionAmount: '0',
      negativeContinuousOrder: false,
      holdApplied: false,
      computedDisplayBalance: null,
    };
  }
}

function buildMatchedFromSession(s: EvaluationSessionStateDTO): MatchedEvaluationTask | null {
  if (!s.holdApplied || !s.product) return null;
  return {
    success: true,
    product: s.product,
    commissionAmount: s.expectedChildShare,
    deductionAmount: s.deductionAmount,
    negativeContinuousOrder: s.negativeContinuousOrder,
    holdApplied: true,
    expectedGrossCommission: s.expectedGrossCommission,
  };
}

function initialViewFromSession(balanceStr: string, s: EvaluationSessionStateDTO): ViewState {
  if (s.holdApplied && s.product) return 'product_revealed';
  if (Number(balanceStr) < 0) return 'negative_balance';
  return 'idle';
}

function fmtUsd(n: number) {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function EvaluationGrabClient({
  initialCompleted,
  limit,
  balance,
  hasPendingOrder,
  pendingSlot,
  batchNextSlot,
  roundComplete: roundCompleteProp = false,
  totalCommission,
  completedCount,
  evaluationSessionJson,
}: {
  initialCompleted: number;
  limit: number;
  balance: string;
  hasPendingOrder: boolean;
  pendingSlot?: number | null;
  batchNextSlot?: number;
  roundComplete?: boolean;
  totalCommission?: string;
  completedCount?: number;
  evaluationSessionJson: string;
}) {
  const router = useRouter();
  const initialSession = useMemo(
    () => parseEvaluationSession(evaluationSessionJson),
    [evaluationSessionJson],
  );
  const [completed, setCompleted] = useState(initialCompleted);
  const [currentBalance, setCurrentBalance] = useState(() => initialSession.balance);
  const [pendingExists, setPendingExists] = useState(hasPendingOrder);
  const [roundComplete, setRoundComplete] = useState(roundCompleteProp);
  const [view, setView] = useState<ViewState>(() =>
    initialViewFromSession(balance, parseEvaluationSession(evaluationSessionJson)),
  );
  const [matchedData, setMatchedData] = useState<MatchedEvaluationTask | null>(() =>
    buildMatchedFromSession(parseEvaluationSession(evaluationSessionJson)),
  );
  const [successData, setSuccessData] = useState<{ commission: string; newBalance: string } | null>(null);

  const [progress, setProgress] = useState(0);
  const [countdown, setCountdown] = useState(10);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  /** Negative Continuous: allocate runs before 10s; result applied to UI after countdown */
  const pendingNegativeAllocateRef = useRef<Awaited<
    ReturnType<typeof allocateEvaluationProduct>
  > | null>(null);

  const isMatching = view === 'matching';
  const progressPct = Math.min((completed / limit) * 100, 100);

  useEffect(() => {
    if (!isMatching) {
      if (progressRef.current) clearInterval(progressRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
      progressRef.current = null;
      countdownRef.current = null;
      queueMicrotask(() => {
        setProgress(0);
        setCountdown(10);
      });
      return;
    }
    queueMicrotask(() => {
      setProgress(0);
      setCountdown(10);
    });
    const steps = MATCH_DURATION_MS / 50;
    const increment = 100 / steps;
    progressRef.current = setInterval(() => {
      setProgress(prev => Math.min(prev + increment, 100));
    }, 50);
    countdownRef.current = setInterval(() => {
      setCountdown(prev => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => {
      if (progressRef.current) clearInterval(progressRef.current);
      if (countdownRef.current) clearInterval(countdownRef.current);
    };
  }, [isMatching]);

  useEffect(() => {
    queueMicrotask(() => {
      setCompleted(initialCompleted);
      setPendingExists(hasPendingOrder);
      setRoundComplete(roundCompleteProp);
    });
  }, [initialCompleted, hasPendingOrder, roundCompleteProp]);

  /** Sync wallet + active hold from server (refresh / re-login / after deposit). */
  useEffect(() => {
    const s = parseEvaluationSession(evaluationSessionJson);
    queueMicrotask(() => {
      setCurrentBalance(s.balance);
      if (s.holdApplied && s.product) {
        setMatchedData(buildMatchedFromSession(s));
        setView((v) =>
          v === 'matching' || v === 'processing' || v === 'success' ? v : 'product_revealed',
        );
      } else {
        setMatchedData(null);
        setView((v) => {
          if (v === 'matching' || v === 'processing' || v === 'success') return v;
          return Number(s.balance) < 0 ? 'negative_balance' : 'idle';
        });
      }
    });
  }, [evaluationSessionJson]);

  useEffect(() => {
    const s = parseEvaluationSession(evaluationSessionJson);
    if (view === 'negative_balance' && Number(s.balance) >= 0 && !s.holdApplied) {
      queueMicrotask(() => setView('idle'));
    }
  }, [evaluationSessionJson, view]);

  const applyAllocateFailure = (res: { error?: string } & Record<string, unknown>) => {
    if (res.error === 'NEGATIVE_BALANCE') {
      setView('negative_balance');
    } else if (res.error === 'MIN_EVALUATION_BALANCE') {
      toast.error(
        `Minimum balance of $${'minRequired' in res && res.minRequired ? String(res.minRequired) : MIN_EVAL_BALANCE} USD required. Your balance: $${'currentBalance' in res && res.currentBalance ? String(res.currentBalance) : currentBalance}.`
      );
      setView('idle');
    } else if (res.error?.toLowerCase().includes('pending')) {
      setPendingExists(true);
      setView('pending_revealed');
    } else {
      toast.error(res.error || 'Matching failed.');
      setView('idle');
    }
  };

  const startMatching = async () => {
    const sessionSnap = parseEvaluationSession(evaluationSessionJson);
    if (sessionSnap.holdApplied && sessionSnap.product) {
      toast.error('Finish your current evaluation first.');
      return;
    }
    if (Number(currentBalance) < 0) {
      setView('negative_balance');
      return;
    }
    const hasBlockingPending = pendingExists || hasPendingOrder;
    if (!hasBlockingPending && Number(currentBalance) < MIN_EVAL_BALANCE) {
      toast.error(
        `Minimum balance of $${MIN_EVAL_BALANCE} USD is required to start evaluations. Please deposit first (see FAQ).`
      );
      return;
    }
    if ((roundComplete || completed >= limit) && !hasBlockingPending) {
      toast.error('You have completed this round. New evaluations are not available right now.');
      return;
    }

    pendingNegativeAllocateRef.current = null;
    setView('matching');
    setMatchedData(null);

    try {
      const slot = await isNextEvaluationNegativeContinuous();
      if (!slot.success) {
        applyAllocateFailure(slot);
        return;
      }

      if (slot.isNegative) {
        const res = await allocateEvaluationProduct();
        if (!res.success) {
          applyAllocateFailure(res);
          return;
        }
        pendingNegativeAllocateRef.current = res;
        if ('newBalance' in res && res.newBalance) {
          setCurrentBalance(res.newBalance);
        }
      }

      await new Promise(resolve => setTimeout(resolve, MATCH_DURATION_MS));

      if (pendingExists) {
        setView('pending_revealed');
        return;
      }

      if (pendingNegativeAllocateRef.current?.success) {
        const res = pendingNegativeAllocateRef.current;
        pendingNegativeAllocateRef.current = null;
        setMatchedData(res as MatchedEvaluationTask);
        setView('product_revealed');
        return;
      }

      const res = await allocateEvaluationProduct();
      if (!res.success) {
        applyAllocateFailure(res);
        return;
      }
      setMatchedData(res as MatchedEvaluationTask);
      if ('newBalance' in res && res.newBalance) {
        setCurrentBalance(res.newBalance);
      }
      setView('product_revealed');
    } catch {
      toast.error('Network error during matching.');
      setView('idle');
    }
  };

  const submitEval = async () => {
    if (!matchedData?.product) return;
    setView('processing');
    try {
      const res = await submitGrabbedTask(matchedData.product.id);
      if (!res.success) {
        toast.error('error' in res ? res.error : 'Submission failed');
        setView('product_revealed');
        return;
      }
      if ('status' in res && res.status === 'Pending') {
        // Balance was deducted on server — update displayed balance immediately
        if ('newBalance' in res && res.newBalance) {
          setCurrentBalance(res.newBalance);
        }
        setPendingExists(true);
        toast.error('Insufficient balance! Evaluation moved to Pending. Please deposit to clear.');
        setView('pending_revealed');
        return;
      }
      const commission = matchedData?.commissionAmount ?? '0';
      // Use server-returned balance (accurate for both General and Premium products)
      const newBal = 'newBalance' in res && res.newBalance ? res.newBalance : (Number(currentBalance) + Number(commission)).toFixed(2);
      setSuccessData({ commission, newBalance: newBal });
      setCompleted(prev => prev + 1);
      setCurrentBalance(newBal);
      setView('success');
    } catch {
      toast.error('Submission failed.');
      setView('product_revealed');
    }
  };

  const handleDone = async () => {
    await releaseEvaluationHold();
    setMatchedData(null);
    setSuccessData(null);
    setPendingExists(false);
    setView('idle');
    router.refresh();
  };

  const handleShowPending = () => router.push('/dashboard/history');

  // ── RENDER ────────────────────────────────────────────────

  return (
    <div className="flex flex-col w-full gap-6">

      {/* ── TOP STATS CARDS ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className={`bg-zinc-900 border rounded-2xl p-4 flex flex-col gap-1 ${Number(currentBalance) < 0 ? 'border-rose-500/30' : 'border-white/5'}`}>
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest">Wallet (DB)</p>
          <p className={`font-black text-xl font-mono ${Number(currentBalance) < 0 ? 'text-rose-400' : 'text-white'}`}>
            {Number(currentBalance) < 0
              ? `- $${fmtUsd(Math.abs(Number(currentBalance)))}`
              : `$${fmtUsd(Number(currentBalance))}`}
          </p>
          <p className="text-zinc-600 text-[9px] leading-tight">Stored balance only — never merged with hold</p>
        </div>
        <div className="bg-zinc-900 border border-white/5 rounded-2xl p-4 flex flex-col gap-1">
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest">This round</p>
          <p className="text-white font-black text-xl font-mono">
            {completed} <span className="text-zinc-600 text-base">/ {limit}</span>
          </p>
          {pendingExists && pendingSlot != null && (
            <p className="text-amber-400 text-[9px] font-semibold">Stuck at #{pendingSlot} — clear in History</p>
          )}
          {!roundComplete && !pendingExists && batchNextSlot != null && (
            <p className="text-zinc-600 text-[9px]">Next: evaluation #{batchNextSlot}</p>
          )}
        </div>
        {totalCommission !== undefined && (
          <div className="bg-zinc-900 border border-white/5 rounded-2xl p-4 flex flex-col gap-1">
            <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest">Commission</p>
            <p className="text-emerald-400 font-black text-xl font-mono">
              ${Number(totalCommission).toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
          </div>
        )}
        {completedCount !== undefined && (
          <div className="bg-zinc-900 border border-white/5 rounded-2xl p-4 flex flex-col gap-1">
            <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest">Completed</p>
            <p className="text-white font-black text-xl font-mono">{completedCount + (completed - initialCompleted)}</p>
          </div>
        )}
      </div>

      {/* ── DAILY PROGRESS (big design) ── */}
      <div className="bg-zinc-900 border border-white/5 rounded-2xl p-5 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
              <TrendingUp size={16} className="text-blue-400" />
            </div>
            <span className="text-white font-bold text-sm">Round progress</span>
          </div>
          <div className="flex items-center gap-2">
            {roundComplete || completed >= limit ? (
              <span className="text-xs bg-rose-500/15 text-rose-400 border border-rose-500/20 px-2.5 py-1 rounded-full font-bold uppercase tracking-wide">Round complete</span>
            ) : (
              <span className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-1 rounded-full font-mono font-bold">{limit - completed} left</span>
            )}
          </div>
        </div>

        {/* Large counter */}
        <div className="flex items-end gap-3 mb-4">
          <span className="text-5xl md:text-6xl font-black text-white font-mono leading-none">{completed}</span>
          <span className="text-2xl font-black text-zinc-600 mb-1">/ {limit}</span>
          <span className="text-sm text-zinc-500 mb-2 ml-1 font-semibold uppercase tracking-widest">Evaluations</span>
        </div>

        {/* Segmented progress bar */}
        <div className="relative h-4 bg-zinc-800 rounded-full overflow-hidden mb-3">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out relative overflow-hidden ${
              completed >= limit ? 'bg-linear-to-r from-rose-600 to-rose-500' : 'bg-linear-to-r from-blue-600 to-blue-400'
            }`}
            style={{ width: `${progressPct}%` }}
          >
            {/* shimmer */}
            <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/20 to-transparent animate-[shimmer_2s_infinite]" />
          </div>
        </div>

        {/* Tick marks */}
        <div className="flex justify-between">
          {[0, 25, 50, 75, 100].map(tick => {
            const tickVal = Math.round(limit * tick / 100);
            const active = completed >= tickVal;
            return (
              <div key={tick} className="flex flex-col items-center gap-0.5">
                <div className={`w-1 h-1 rounded-full ${active ? 'bg-blue-400' : 'bg-zinc-700'}`} />
                <span className={`text-[9px] font-mono font-bold ${active ? 'text-blue-400' : 'text-zinc-600'}`}>{tickVal}</span>
              </div>
            );
          })}
        </div>

        {pendingExists && pendingSlot != null && (
          <div className="mt-4 flex items-center gap-2 text-xs text-amber-400 font-semibold bg-amber-500/5 border border-amber-500/15 rounded-xl px-4 py-2.5">
            <AlertTriangle size={14} />
            Evaluation #{pendingSlot} is pending — deposit and continue from History to resume at #
            {(pendingSlot ?? 0) + 1}
          </div>
        )}
      </div>

      {/* ── EVALUATION UI ── */}
      <div className="flex flex-col items-center w-full">

        {/* NEGATIVE BALANCE — evaluation on hold */}
        {view === 'negative_balance' && (
          <div className="w-full max-w-md animate-in fade-in zoom-in duration-300">
            <div className="bg-zinc-900 border border-rose-500/30 rounded-2xl overflow-hidden shadow-2xl">
              <div className="bg-linear-to-r from-rose-600 to-red-700 p-6 text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <AlertTriangle size={32} className="text-white" />
                </div>
                <h3 className="text-white font-black text-2xl uppercase tracking-wider">Balance Negative</h3>
                <p className="text-white/80 text-sm mt-1">Evaluation is currently on hold</p>
              </div>
              <div className="p-6 space-y-4">
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 text-center">
                  <p className="text-rose-400 font-black text-2xl font-mono">
                    - ${Math.abs(Number(currentBalance)).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-zinc-400 text-xs mt-1">Current Available Balance</p>
                </div>
                <p className="text-zinc-400 text-sm leading-relaxed text-center">
                  Your account balance is negative, deposit the negative amount to continue your evaluations
                </p>
                <div className="space-y-3 pt-2">
                  <Link
                    href="/dashboard/chat"
                    className="w-full py-4 bg-linear-to-r from-blue-500 to-sky-500 text-white font-black uppercase tracking-widest rounded-xl hover:opacity-90 transition shadow-lg shadow-blue-500/20 flex items-center justify-center gap-3"
                        >
                    <MessageCircle size={20} />
                    Contact Admin via Live Chat
                  </Link>
                  <Link
                    href="/dashboard/deposit"
                    className="w-full py-3 bg-white/5 border border-white/10 text-zinc-300 font-semibold text-sm rounded-xl hover:bg-white/10 transition flex items-center justify-center gap-2"
                  >
                    Make a Deposit
                  </Link>
                </div>
                <p className="text-zinc-600 text-xs text-center leading-relaxed">
                  Contact admin through Live Chat, explain your situation, and request a balance top-up. Once your balance is positive, you can resume evaluations.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* IDLE */}
        {view === 'idle' && (
          <div className="flex flex-col items-center w-full gap-4">
            <button
              onClick={startMatching}
              disabled={roundComplete || completed >= limit || pendingExists}
              className="relative w-full h-20 rounded-2xl overflow-hidden disabled:cursor-not-allowed focus:outline-none group"
              style={{ isolation: 'isolate' }}
            >
              <div className="absolute inset-0 bg-zinc-900 border border-zinc-700/50 rounded-2xl" />
              <div className="relative z-10 flex items-center justify-between px-6 h-full">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all
                    ${roundComplete || completed >= limit ? 'bg-zinc-700' : 'bg-blue-500/20 group-hover:bg-blue-500/40'}`}>
                    <PlayCircle size={22} className={`${roundComplete || completed >= limit ? 'text-zinc-500' : 'text-blue-400 group-hover:text-blue-300'} transition-colors`} />
                  </div>
                  <div>
                    <p className={`font-black text-sm uppercase tracking-widest transition-colors
                      ${roundComplete || completed >= limit ? 'text-zinc-500' : 'text-white group-hover:text-blue-200'}`}>
                      {roundComplete || completed >= limit
                        ? 'Round complete'
                        : pendingExists
                          ? 'Resume Evaluation'
                          : 'Start Evaluation'}
                    </p>
                    <p className="text-zinc-500 text-xs">
                      {pendingExists ? `Pending at #${pendingSlot ?? '?'} — open History` : '10 second matching process'}
                    </p>
                  </div>
                </div>
                <div className="text-zinc-600 font-mono text-sm font-bold">10s</div>
              </div>
            </button>

            {pendingExists && (
              <div className="w-full flex items-center gap-3 text-sm text-amber-400 bg-amber-500/5 border border-amber-500/20 rounded-xl px-4 py-3 font-medium">
                <Clock size={16} />
                You have a pending evaluation. Click Resume Evaluation to see it.
              </div>
            )}
          </div>
        )}

        {/* MATCHING */}
        {view === 'matching' && (
          <div className="flex flex-col w-full gap-4">
            <div className="relative w-full h-20 rounded-2xl overflow-hidden" style={{ isolation: 'isolate' }}>
              <div className="absolute inset-0 bg-zinc-900 border border-zinc-700/50 rounded-2xl" />
              <div
                className="absolute inset-y-0 left-0 rounded-2xl"
                style={{
                  width: `${progress}%`,
                  background: 'linear-gradient(90deg, #1d4ed8 0%, #3b82f6 50%, #60a5fa 100%)',
                  boxShadow: progress > 0 ? '4px 0 20px rgba(59,130,246,0.6)' : 'none',
                }}
              />
              <div className="absolute inset-0 rounded-2xl border-2 border-blue-500/60" style={{ boxShadow: '0 0 20px rgba(59,130,246,0.3) inset' }} />
              <div className="relative z-10 flex items-center justify-between px-6 h-full">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border-2 border-white/20 flex items-center justify-center">
                    <span className="text-white font-black text-sm font-mono">{countdown}</span>
                  </div>
                  <div>
                    <p className="text-white font-black text-sm uppercase tracking-widest">Matching System</p>
                    <p className="text-blue-200 text-xs font-medium">Finding best product...</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-white font-black text-2xl font-mono">{Math.round(progress)}</span>
                  <span className="text-blue-200 text-sm font-bold">%</span>
                </div>
              </div>
            </div>
            <div className="w-full space-y-1.5">
              <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${progress}%`, transition: 'width 50ms linear' }} />
              </div>
              <div className="flex justify-between text-xs font-mono text-zinc-500">
                <span>0s</span>
                <span className="text-blue-400 font-bold">{countdown}s remaining</span>
                <span>10s</span>
              </div>
            </div>
          </div>
        )}

        {/* PENDING REVEALED */}
        {view === 'pending_revealed' && (
          <div className="w-full max-w-md animate-in fade-in zoom-in duration-300">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
              <div className="bg-linear-to-r from-amber-500 to-orange-500 p-6 text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Clock size={32} className="text-white" />
                </div>
                <h3 className="text-white font-black text-2xl uppercase tracking-wider">Pending!</h3>
                <p className="text-white/80 text-sm mt-1">Questionnaire pending submission</p>
              </div>
              <div className="p-6 text-center space-y-4">
                <p className="text-zinc-400 text-sm leading-relaxed">
                  You have an incomplete evaluation. Complete it before starting a new one.
                </p>
                <button onClick={handleShowPending} className="w-full py-4 bg-linear-to-r from-amber-500 to-orange-500 text-white font-black uppercase tracking-widest rounded-xl hover:opacity-90 transition shadow-lg shadow-orange-500/20">
                  Show Pending
                </button>
                <button onClick={() => setView('idle')} className="w-full py-3 text-zinc-500 font-semibold text-sm hover:text-zinc-300 transition">
                  Back
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCT REVEALED + PROCESSING */}
        {(view === 'product_revealed' || view === 'processing') && matchedData && (
          <div className="w-full max-w-md animate-in fade-in zoom-in duration-300">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
              <div className="aspect-4/3 w-full bg-black overflow-hidden relative">
                {matchedData.product.imageUrl
                  ? // eslint-disable-next-line @next/next/no-img-element -- dynamic remote URLs (e.g. Cloudinary); next/image needs domain allowlist
                    <img src={matchedData.product.imageUrl} alt="Product" className="object-cover w-full h-full" />
                  : <div className="flex items-center justify-center w-full h-full text-zinc-600"><Box size={48} /></div>
                }
                <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm text-white px-3 py-1 rounded-lg text-xs font-mono">
                  {new Date().toLocaleDateString('en-GB')} {new Date().toLocaleTimeString('en-GB')}
                </div>
                {matchedData.product.productType === 'Premium' && (
                  <div className="absolute top-3 right-3 bg-rose-600 text-white px-3 py-1 rounded-full text-xs font-bold uppercase">Premium</div>
                )}
              </div>

              <div className="p-6">
                <h4 className="text-xl font-bold text-white mb-1">{matchedData.product.name}</h4>
                <div className="flex items-center gap-2 mb-6">
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(i => (
                      <svg key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                      </svg>
                    ))}
                  </div>
                  <span className="text-zinc-400 text-sm font-medium">({completed}/{limit})</span>
                </div>

                <div className="space-y-3 mb-8">
                  <div className="flex items-center justify-between bg-zinc-800 rounded-xl px-4 py-3">
                    <span className="text-zinc-400 font-semibold text-sm">Data Value</span>
                    <span className="font-black text-white font-mono">${Number(matchedData.product.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex items-center justify-between bg-zinc-800 rounded-xl px-4 py-3">
                    <span className="text-zinc-400 font-semibold text-sm">Rewards</span>
                    <span className="font-black text-emerald-400 font-mono">+${Number(matchedData.commissionAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                  {(matchedData.product.productType === 'Premium' ||
                    Number(matchedData.deductionAmount) > 0 ||
                    matchedData.negativeContinuousOrder) && (
                    <div
                      className={`flex items-center justify-between rounded-xl px-4 py-3 border ${
                        matchedData.product.productType === 'General' && !matchedData.negativeContinuousOrder
                          ? 'bg-blue-500/10 border-blue-500/25'
                          : 'bg-rose-500/10 border-rose-500/20'
                      }`}
                    >
                      <span
                        className={`font-semibold text-sm ${
                          matchedData.product.productType === 'General' && !matchedData.negativeContinuousOrder
                            ? 'text-blue-300'
                            : 'text-rose-400'
                        }`}
                      >
                        {matchedData.negativeContinuousOrder
                          ? 'Evaluation reserve (full hold)'
                          : matchedData.product.productType === 'General'
                            ? 'Temporary reserve (held from balance)'
                            : matchedData.product.evaluationValue != null && Number(matchedData.product.evaluationValue) < 0
                              ? 'Deduction (fixed)'
                              : `Deduction (${matchedData.product.premiumDeductPercent}%)`}
                      </span>
                      <span
                        className={`font-black font-mono ${
                          matchedData.product.productType === 'General' && !matchedData.negativeContinuousOrder
                            ? 'text-blue-300'
                            : 'text-rose-400'
                        }`}
                      >
                        −${Number(matchedData.deductionAmount).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between bg-zinc-800 rounded-xl px-4 py-3 border-2 border-blue-500/30">
                    <span className="text-zinc-400 font-semibold text-sm">Entitlement</span>
                    <span className="font-black text-blue-400 font-mono">${Number(matchedData.product.price).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>

                <button
                  onClick={submitEval}
                  disabled={view === 'processing'}
                  className={`w-full h-14 rounded-xl font-black text-white uppercase tracking-widest transition-all flex items-center justify-center gap-3 disabled:opacity-80
                    ${matchedData.negativeContinuousOrder ||
                    (matchedData.product.productType === 'Premium' &&
                      (Number(matchedData.deductionAmount) > 0 ||
                        (matchedData.product.evaluationValue != null && Number(matchedData.product.evaluationValue) < 0)))
                      ? 'bg-linear-to-r from-rose-600 to-rose-500 shadow-lg shadow-rose-600/20 hover:opacity-90'
                      : 'bg-linear-to-r from-blue-600 to-blue-500 shadow-lg shadow-blue-600/20 hover:opacity-90'
                    }`}
                >
                  {view === 'processing' ? <><Loader2 size={20} className="animate-spin" /> Please Wait</> : 'Process Evaluation'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SUCCESS */}
        {view === 'success' && successData && (
          <div className="w-full max-w-md animate-in fade-in zoom-in duration-300">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
              <div className="bg-linear-to-r from-emerald-500 to-teal-500 p-8 text-center">
                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={40} className="text-white" />
                </div>
                <h3 className="text-white font-black text-3xl uppercase tracking-widest">Successful</h3>
                <p className="text-white/80 text-sm mt-2 font-medium">Data successfully processed</p>
              </div>
              <div className="p-6 space-y-3">
                <div className="flex items-center justify-between bg-zinc-800 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Award size={16} />
                    <span className="font-semibold text-sm">Commission Earned</span>
                  </div>
                  <span className="font-black text-emerald-400 font-mono">+${Number(successData.commission).toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className={`flex items-center justify-between bg-zinc-800 rounded-xl px-4 py-3 border-2 ${Number(successData.newBalance) < 0 ? 'border-rose-500/40' : 'border-emerald-500/30'}`}>
                  <span className="text-zinc-400 font-semibold text-sm">Entitlement</span>
                  <span className={`font-black font-mono text-lg ${Number(successData.newBalance) < 0 ? 'text-rose-400' : 'text-white'}`}>
                    {Number(successData.newBalance) < 0
                      ? `- $${Math.abs(Number(successData.newBalance)).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                      : `$${Number(successData.newBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
                    }
                  </span>
                </div>
              </div>
              <div className="px-6 pb-6">
                <button onClick={handleDone} className="w-full py-4 bg-linear-to-r from-emerald-500 to-teal-500 text-white font-black uppercase tracking-widest rounded-xl hover:opacity-90 transition shadow-lg shadow-emerald-500/20 text-lg">
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
}
