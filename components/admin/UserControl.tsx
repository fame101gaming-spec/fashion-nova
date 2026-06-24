'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { activateUser, deactivateUser, adjustBalance, updateMembershipLevel, updateNegativeTrigger } from '@/lib/actions/user';

interface UserControlProps {
  user: {
    id: string;
    username: string;
    status: string;
    membershipLevel: string;
    balance: { toString: () => string };
    negativeTriggerIndex?: number | null;
  };
}

export function UserControl({ user }: UserControlProps) {
  const [balanceAmount, setBalanceAmount] = useState(0);
  const [triggerIndex, setTriggerIndex] = useState<number | string>(user.negativeTriggerIndex || '');
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(false);

  // ... (previous handles)

  const handleTriggerUpdate = async () => {
    setLoading(true);
    try {
      const value = triggerIndex === '' ? null : parseInt(String(triggerIndex));
      await updateNegativeTrigger(user.id, value);
      toast.success('Negative trigger updated.');
    } catch {
      toast.error('Failed to update trigger.');
    }
    setLoading(false);
  };

  const handleToggleStatus = async () => {
    setLoading(true);
    try {
      if (user.status === 'Active') {
        await deactivateUser(user.id);
        toast.success(`User ${user.username} deactivated.`);
      } else {
        await activateUser(user.id);
        toast.success(`User ${user.username} activated.`);
      }
    } catch {
      toast.error('Failed to update status.');
    }
    setLoading(false);
  };

  const handleAdjustBalance = async () => {
    setLoading(true);
    try {
      await adjustBalance(user.id, balanceAmount, remark);
      toast.success('Balance adjusted successfully.');
      setBalanceAmount(0);
      setRemark('');
    } catch {
      toast.error('Failed to adjust balance.');
    }
    setLoading(false);
  };

  const handleLevelChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLevel = e.target.value;
    setLoading(true);
    try {
      await updateMembershipLevel(user.id, newLevel);
      toast.success(`Level updated to ${newLevel}.`);
    } catch {
      toast.error('Failed to update level.');
    }
    setLoading(false);
  };

  return (
    <div className="p-4 border rounded-lg space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-bold">{user.username}</h3>
        <button
          onClick={handleToggleStatus}
          disabled={loading}
          className={`px-3 py-1 rounded text-white text-sm ${user.status === 'Active' ? 'bg-red-500' : 'bg-green-500'}`}
        >
          {user.status === 'Active' ? 'Deactivate' : 'Activate'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-500">Level</label>
          <select
            value={user.membershipLevel}
            onChange={handleLevelChange}
            disabled={loading}
            className="w-full text-sm border rounded p-1"
          >
            <option value="New Comer">New Comer</option>
            <option value="Evaluator">Evaluator</option>
            <option value="Active">Active</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 font-bold uppercase mb-1 text-red-500">Negative Trigger (Index)</label>
          <div className="flex gap-2">
            <input
              type="number"
              value={triggerIndex}
              onChange={(e) => setTriggerIndex(e.target.value)}
              placeholder="e.g. 5"
              className="flex-1 text-sm border rounded p-1"
            />
            <button
              onClick={handleTriggerUpdate}
              disabled={loading}
              className="bg-red-500 text-white text-[10px] px-2 py-1 rounded hover:bg-red-600 font-bold"
            >
              SAVE
            </button>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center text-sm border-t pt-2">
        <span className="text-gray-500">Current Balance:</span>
        <span className="font-bold text-emerald-600">${user.balance.toString()}</span>
      </div>

      <div className="space-y-2 border-t pt-4">
        <h4 className="text-xs font-bold text-gray-400 uppercase">Adjust Balance</h4>
        <div className="flex gap-2">
          <input
            type="number"
            value={balanceAmount}
            onChange={(e) => setBalanceAmount(parseFloat(e.target.value))}
            placeholder="Amount"
            className="w-1/3 text-sm border rounded p-1"
          />
          <input
            type="text"
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="Remark"
            className="w-2/3 text-sm border rounded p-1"
          />
          <button
            onClick={handleAdjustBalance}
            disabled={loading || !remark}
            className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 disabled:opacity-50"
          >
            Go
          </button>
        </div>
      </div>
    </div>
  );
}
