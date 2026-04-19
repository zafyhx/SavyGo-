'use client';

import React, { useState } from 'react';
import { Plus, MapPin, TrendingUp, Users, Package, Eye, Settings, Wifi, WifiOff } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '@/lib/data';
import { Branch } from '@/lib/types';
import { useBranches } from '@/lib/use-api';
import { useEffect } from 'react';

export default function BranchesModule() {
  const [selected, setSelected] = useState<Branch | null>(null);
  const { data: dbBranches, loading, fetch: fetchBranches } = useBranches();

  useEffect(() => {
    void fetchBranches();
  }, [fetchBranches]);

  const branches = dbBranches || [];

  const comparisonData = branches.filter((b: any) => b.isActive).map((b: any) => ({
    name: b.name.split(' ').slice(0, 2).join(' '),
    revenue: b.metrics?.revenueToday || 0,
    transactions: b.metrics?.transactionsToday || 0,
  }));

  const totalRevenue = branches.reduce((s: number, b: any) => s + (b.metrics?.revenueToday || 0), 0);
  const totalTransactions = branches.reduce((s: number, b: any) => s + (b.metrics?.transactionsToday || 0), 0);

  return (
    <div className="animate-fade-in flex flex-col gap-4">
      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Cabang', value: branches.length, icon: '🏪' },
          { label: 'Cabang Aktif', value: branches.filter((b: any) => b.isActive).length, icon: '✅' },
          { label: 'Revenue Hari Ini (Total)', value: formatCurrency(totalRevenue), icon: '💰' },
          { label: 'Transaksi Total', value: totalTransactions, icon: '🛒' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="text-3xl mb-3">{s.icon}</div>
            <div className="text-xl font-black text-white">{s.value}</div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Branch Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {branches.map((b: any) => {
          const isActive = b.isActive;
          return (
            <div
              key={b.id}
              className="card cursor-pointer transition-all"
              style={{ borderColor: selected?.id === b.id ? 'var(--primary-light)' : 'var(--border)' }}
              onClick={() => setSelected(b === selected ? null : b)}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                    style={{ background: isActive ? 'rgba(16,185,129,0.1)' : 'rgba(107,114,128,0.1)' }}>
                    🏪
                  </div>
                  <div>
                    <div className="font-bold text-white">{b.name}</div>
                    <div className="flex items-center gap-1 text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      <MapPin size={10} /> {b.address.split(',')[0]}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isActive ? (
                    <span className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg"
                      style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--success)', border: '1px solid rgba(16,185,129,0.2)' }}>
                      <Wifi size={11} /> Online
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg"
                      style={{ background: 'rgba(107,114,128,0.1)', color: 'var(--text-muted)', border: '1px solid rgba(107,114,128,0.15)' }}>
                      <WifiOff size={11} /> Offline
                    </span>
                  )}
                </div>
              </div>

              {isActive ? (
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Revenue', value: formatCurrency(b.metrics?.revenueToday || 0), color: 'var(--success)' },
                    { label: 'Transaksi', value: `${b.metrics?.transactionsToday || 0}x`, color: 'var(--primary-light)' },
                    { label: 'Staff', value: `${b._count?.users || 0} orang`, color: 'var(--text-primary)' },
                  ].map(st => (
                    <div key={st.label} className="p-2 rounded-xl text-center" style={{ background: 'var(--bg-input)' }}>
                      <div className="font-bold text-sm" style={{ color: st.color }}>{st.value}</div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{st.label}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-xl text-center text-sm" style={{ background: 'var(--bg-input)', color: 'var(--text-muted)' }}>
                  Cabang tidak aktif
                </div>
              )}

              <div className="flex gap-2 mt-3">
                <button className="btn btn-secondary btn-sm gap-1 flex-1"><Eye size={12} /> Monitor</button>
                <button className="btn btn-secondary btn-sm gap-1 flex-1"><Settings size={12} /> Kelola</button>
              </div>
            </div>
          );
        })}

        {/* Add Branch Card */}
        <button className="card flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-blue-500 transition-all border-dashed"
          style={{ minHeight: 200, borderStyle: 'dashed', borderColor: 'rgba(59,130,246,0.3)' }}>
          <div className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(59,130,246,0.1)', border: '2px dashed rgba(59,130,246,0.3)' }}>
            <Plus size={20} style={{ color: 'var(--primary-light)' }} />
          </div>
          <div className="text-sm font-semibold" style={{ color: 'var(--primary-light)' }}>Tambah Cabang Baru</div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Unlimited cabang tersedia</div>
        </button>
      </div>

      {/* Branch Comparison Chart */}
      <div className="card">
        <div className="section-header">
          <div>
            <div className="section-title">📊 Perbandingan Performa Cabang</div>
            <div className="section-subtitle">Revenue hari ini</div>
          </div>
        </div>
        <div style={{ height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v: any) => formatCurrency(v)} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
              <Bar dataKey="revenue" fill="#3B82F6" radius={[8, 8, 0, 0]} name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
