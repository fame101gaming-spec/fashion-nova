'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Shield, Percent, Wallet, MousePointer2, AlertCircle } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { Modal } from '@/components/ui/Modal';
import { adminGetMembershipLevels, adminUpsertMembershipLevel, adminDeleteMembershipLevel } from '@/lib/actions/adminFeatures';
import { toast } from 'sonner';

export function MemberLevelPageClient() {
  const [levels, setLevels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLevel, setEditingLevel] = useState<any>(null);

  const fetchLevels = async () => {
    setLoading(true);
    try {
      const data = await adminGetMembershipLevels();
      setLevels(data);
    } catch (error) {
      toast.error('Failed to fetch levels');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLevels();
  }, []);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      id: editingLevel?.id,
      name: formData.get('name'),
      commissionRate: parseFloat(formData.get('commissionRate') as string),
      minimumBalance: parseFloat(formData.get('minimumBalance') as string),
      dailyOrderLimit: parseInt(formData.get('dailyOrderLimit') as string),
      dailyWithdrawalLimit: parseInt(formData.get('dailyWithdrawalLimit') as string),
      minWithdrawalAmount: parseFloat(formData.get('minWithdrawalAmount') as string),
      maxWithdrawalAmount: parseFloat(formData.get('maxWithdrawalAmount') as string),
      isDefault: formData.get('isDefault') === 'true',
    };

    try {
      await adminUpsertMembershipLevel(data);
      toast.success('Level saved successfully');
      setIsModalOpen(false);
      fetchLevels();
    } catch (error) {
      toast.error('Failed to save level');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this level?')) return;
    try {
      await adminDeleteMembershipLevel(id);
      toast.success('Level deleted');
      fetchLevels();
    } catch (error) {
      toast.error('Failed to delete level');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
          <Shield className="text-blue-500" size={28} />
          Member Level Management
        </h1>
        <button 
          onClick={() => { setEditingLevel(null); setIsModalOpen(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
        >
          <Plus size={16} />
          New Level
        </button>
      </div>

      <GlassCard className="p-0 overflow-hidden border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5">
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Name</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Default</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Commission</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Min Balance</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Order Limit</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest">Withdraw Limit</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Operation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={7} className="p-12 text-center text-zinc-500 text-sm italic">Loading tiers...</td></tr>
              ) : levels.map((level) => (
                <tr key={level.id} className="hover:bg-white/[0.01] transition-colors group">
                  <td className="p-4">
                    <span className="text-sm font-black text-white">{level.name}</span>
                  </td>
                  <td className="p-4">
                    <div className={`w-10 h-5 rounded-full relative transition-colors ${level.isDefault ? 'bg-blue-500' : 'bg-zinc-800'}`}>
                        <div className={`absolute top-1 w-3 h-3 rounded-full bg-white transition-all ${level.isDefault ? 'left-6' : 'left-1'}`} />
                    </div>
                  </td>
                  <td className="p-4 border-l border-white/5">
                    <span className="text-xs font-bold text-emerald-400">{level.commissionRate * 100}%</span>
                  </td>
                  <td className="p-4">
                    <span className="text-xs font-bold text-zinc-300">{level.minimumBalance}</span>
                  </td>
                  <td className="p-4">
                    <span className="text-xs font-bold text-zinc-300">{level.dailyOrderLimit}</span>
                  </td>
                  <td className="p-4">
                    <span className="text-xs font-bold text-zinc-300">{level.dailyWithdrawalLimit}</span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => { setEditingLevel(level); setIsModalOpen(true); }}
                        className="p-2 hover:bg-blue-500/10 rounded-lg text-blue-400 transition-colors"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => handleDelete(level.id)}
                        className="p-2 hover:bg-red-500/10 rounded-lg text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingLevel ? 'Edit Member Level' : 'New Member Level'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Level Name</label>
              <input name="name" defaultValue={editingLevel?.name} required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none transition-all" />
            </div>
            
            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Is Default Level</label>
              <select name="isDefault" defaultValue={editingLevel?.isDefault?.toString()} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none transition-all">
                <option value="false" className="bg-[#121212]">No</option>
                <option value="true" className="bg-[#121212]">Yes (Primary Level)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Commission Rate (e.g. 0.005)</label>
              <input type="number" step="0.0001" name="commissionRate" defaultValue={editingLevel?.commissionRate} required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none transition-all" />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Minimum Balance Requirement</label>
              <input type="number" name="minimumBalance" defaultValue={editingLevel?.minimumBalance} required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none transition-all" />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Daily Order Limit</label>
              <input type="number" name="dailyOrderLimit" defaultValue={editingLevel?.dailyOrderLimit} required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none transition-all" />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Daily Withdrawal Limit</label>
              <input type="number" name="dailyWithdrawalLimit" defaultValue={editingLevel?.dailyWithdrawalLimit} required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none transition-all" />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Min Withdrawal Amount</label>
              <input type="number" name="minWithdrawalAmount" defaultValue={editingLevel?.minWithdrawalAmount} required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none transition-all" />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Max Withdrawal Amount</label>
              <input type="number" name="maxWithdrawalAmount" defaultValue={editingLevel?.maxWithdrawalAmount} required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none transition-all" />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
            <button 
              type="button" 
              onClick={() => setIsModalOpen(false)}
              className="px-6 py-3 rounded-xl text-xs font-bold text-zinc-400 hover:bg-white/5 transition-all"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-10 py-3 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-blue-600/20 transition-all active:scale-95"
            >
              {editingLevel ? 'Update Level' : 'Create Level'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
