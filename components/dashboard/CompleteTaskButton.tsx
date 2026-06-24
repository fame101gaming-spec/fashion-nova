'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { completeOrder } from '@/lib/actions/order';
import { CheckCircle2, Loader2 } from 'lucide-react';

interface CompleteTaskButtonProps {
  userId: string;
  orderId: string;
}

export function CompleteTaskButton({ userId, orderId }: CompleteTaskButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleComplete = async () => {
    setLoading(true);
    try {
      await completeOrder(userId, orderId);
      toast.success('Task completed successfully! Commission added to balance.');
    } catch (e: unknown) {
      if (e instanceof Error) {
        toast.error(e.message || 'Failed to complete task.');
      } else {
        toast.error('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleComplete}
      disabled={loading}
      className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-bold transition-all text-white bg-secondary hover:bg-indigo-500 disabled:bg-zinc-700 disabled:text-zinc-500 disabled:cursor-not-allowed"
    >
      {loading ? (
        <>
          <Loader2 className="animate-spin" size={18} />
          <span>Processing...</span>
        </>
      ) : (
        <>
          <CheckCircle2 size={18} />
          <span>Complete Task & Claim Reward</span>
        </>
      )}
    </button>
  );
}
