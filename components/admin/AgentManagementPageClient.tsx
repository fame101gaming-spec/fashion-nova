'use client';

import React, { useState, useEffect } from 'react';
import { Search, Users, Shield, TrendingUp, MoreVertical, Copy, ArrowRight } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { adminGetAgents } from '@/lib/actions/adminFeatures';
import { toast } from 'sonner';

export function AgentManagementPageClient() {
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchAgents = async () => {
    setLoading(true);
    try {
      const data = await adminGetAgents();
      setAgents(data);
    } catch (error) {
      toast.error('Failed to fetch agents');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const filteredAgents = agents.filter(a => 
    a.username.toLowerCase().includes(search.toLowerCase()) || 
    a.id.toLowerCase().includes(search.toLowerCase())
  );

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
          <Users className="text-blue-500" size={28} />
          Agent Management
        </h1>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
            <input 
              type="text" 
              placeholder="Search agents..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white focus:border-blue-500 outline-none transition-all w-64"
            />
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-4 gap-6">
         {[
           { label: 'Total Agents', value: agents.length, icon: Users, color: 'text-blue-400' },
           { label: 'Active Today', value: agents.filter(a => a.status === 'Active').length, icon: TrendingUp, color: 'text-emerald-400' },
           { label: 'Total Referrals', value: agents.reduce((acc, a) => acc + (a._count?.referrals || 0), 0), icon: ArrowRight, color: 'text-purple-400' },
           { label: 'Avg Credibility', value: agents.length ? (agents.reduce((acc, a) => acc + Number(a.credibility), 0) / agents.length).toFixed(1) : 0, icon: Shield, color: 'text-orange-400' }
         ].map((stat, i) => (
           <GlassCard key={i} className="p-4 border-white/5">
              <div className="flex items-center justify-between">
                <stat.icon size={20} className={stat.color} />
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{stat.label}</span>
              </div>
              <div className="mt-3 text-2xl font-black text-white">{stat.value}</div>
           </GlassCard>
         ))}
      </div>

      <GlassCard className="p-0 overflow-hidden border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5">
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">ID</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">Agent Info</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">Superior</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">Balance</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">Referrals</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">Inv. Code</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">Status</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest text-right">Activity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={8} className="p-12 text-center text-zinc-500 text-sm italic">Loading agents...</td></tr>
              ) : filteredAgents.map((agent) => (
                <tr key={agent.id} className="hover:bg-white/[0.01] transition-colors group">
                  <td className="p-4">
                    <span className="text-[10px] font-bold text-zinc-500">#{agent.id.slice(0, 8)}</span>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-white">{agent.username}</span>
                      <span className="text-[10px] text-zinc-500">{agent.phone}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-blue-400">{agent.referredBy?.username || 'SYSTEM'}</span>
                      <span className="text-[10px] text-zinc-500">ID: {agent.referredBy?.id?.slice(0, 6) || 'root'}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-xs font-black text-white">{agent.balance.toFixed(2)}</span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-[10px] font-black text-blue-400">
                        {agent._count?.referrals || 0}
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2 group/code">
                      <span className="text-[10px] font-black text-zinc-300 uppercase underline decoration-white/10">{agent.invitationCode}</span>
                      <button onClick={() => copyToClipboard(agent.invitationCode)} className="opacity-0 group-hover/code:opacity-100 p-1 hover:bg-white/10 rounded transition-all">
                        <Copy size={10} className="text-zinc-500" />
                      </button>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${agent.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                      {agent.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button className="p-2 hover:bg-white/5 rounded-lg text-zinc-500 hover:text-white transition-all">
                      <MoreVertical size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
