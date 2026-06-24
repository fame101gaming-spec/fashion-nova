'use client';

import React, { useState, useEffect } from 'react';
import { Search, Monitor, Smartphone, Globe, Shield, Clock, MapPin, RefreshCw } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { adminGetLoginHistory, adminGetSystemHistory } from '@/lib/actions/adminFeatures';
import { toast } from 'sonner';

interface HistoryProps {
  type: 'Login' | 'System';
  title: string;
}

export function HistoryPageClient({ type, title }: HistoryProps) {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ username: '', phone: '', ipAddress: '' });

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = type === 'Login' 
        ? await adminGetLoginHistory(filters)
        : await adminGetSystemHistory(filters);
      setLogs(data);
    } catch (error) {
      toast.error(`Failed to fetch ${title}`);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLogs();
  }, [type]); // Refetch if type changes

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
          {type === 'Login' ? <Clock className="text-blue-500" size={28} /> : <Shield className="text-purple-500" size={28} />}
          {title}
        </h1>
        <button onClick={fetchLogs} className="p-2 hover:bg-white/5 rounded-xl text-zinc-500 hover:text-white transition-all">
          <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Filters */}
      <GlassCard className="p-4 border-white/5 grid grid-cols-4 gap-4 items-end">
        <div className="space-y-2">
          <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Username</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={14} />
            <input 
              placeholder="Search user..." 
              value={filters.username}
              onChange={e => setFilters({...filters, username: e.target.value})}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:border-blue-500 outline-none transition-all"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Phone Number</label>
          <input 
            placeholder="Search phone..." 
            value={filters.phone}
            onChange={e => setFilters({...filters, phone: e.target.value})}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-blue-500 outline-none transition-all"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">IP Address</label>
          <input 
            placeholder="Search IP..." 
            value={filters.ipAddress}
            onChange={e => setFilters({...filters, ipAddress: e.target.value})}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:border-blue-500 outline-none transition-all"
          />
        </div>
        <button 
          onClick={fetchLogs}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-600/20"
        >
          Search Logs
        </button>
      </GlassCard>

      <GlassCard className="p-0 overflow-hidden border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/5">
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">Log ID</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">User Info</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">Geo Location</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">Device/OS</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">Browser</th>
                {type === 'System' && (
                  <>
                    <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">Prev Token</th>
                    <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">New Token</th>
                  </>
                )}
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap">Domain</th>
                <th className="p-4 text-[10px] font-black text-zinc-500 uppercase tracking-widest whitespace-nowrap text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={type === 'System' ? 10 : 8} className="p-12 text-center text-zinc-500 text-sm italic">Searching history...</td></tr>
              ) : logs.length === 0 ? (
                <tr><td colSpan={type === 'System' ? 10 : 8} className="p-12 text-center text-zinc-500 text-sm italic">No logs found matching filters.</td></tr>
              ) : logs.map((log, i) => (
                <tr key={log.id} className="hover:bg-white/[0.01] transition-colors group">
                  <td className="p-4">
                    <span className="text-[10px] font-bold text-zinc-500">#{i + 1}</span>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-black text-white">{log.username || 'N/A'}</span>
                      <span className="text-[10px] text-zinc-500">{log.phone || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="p-4 border-l border-white/5">
                    <div className="flex items-center gap-2">
                       <MapPin size={12} className="text-blue-400" />
                       <div className="flex flex-col">
                          <span className="text-[10px] font-bold text-white">{log.ipAddress}</span>
                          <span className="text-[9px] text-zinc-500 uppercase tracking-tighter">{log.city}, {log.country}</span>
                       </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {log.device === 'mobile' ? <Smartphone size={12} className="text-emerald-400" /> : <Monitor size={12} className="text-zinc-400" />}
                      <div className="flex flex-col uppercase">
                         <span className="text-[9px] font-black text-zinc-300">{log.device}</span>
                         <span className="text-[8px] font-bold text-zinc-500">{log.os}</span>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-[10px] font-bold text-zinc-400">{log.browser}</span>
                  </td>
                  {type === 'System' && (
                    <>
                       <td className="p-4">
                          <span className="text-[8px] font-mono text-zinc-500">{log.previousToken?.slice(0, 15)}...</span>
                       </td>
                       <td className="p-4">
                          <span className="text-[8px] font-mono text-emerald-400">{log.newToken?.slice(0, 15)}...</span>
                       </td>
                    </>
                  )}
                  <td className="p-4">
                    <span className="text-[10px] font-bold text-blue-400/70">{log.domain}</span>
                  </td>
                  <td className="p-4 text-right">
                    <span className="text-[10px] font-mono text-zinc-400">{formatTime(log.timestamp)}</span>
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
