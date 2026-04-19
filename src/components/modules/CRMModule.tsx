'use client';

import React, { useState } from 'react';
import { Search, Plus, Star, Gift, MessageSquare, Users, TrendingUp, Phone, Mail, MapPin } from 'lucide-react';
import { formatCurrency } from '@/lib/data';
import { Customer, CustomerSegment } from '@/lib/types';
import { useCustomers } from '@/lib/use-api';
import { useEffect } from 'react';

const segmentConfig: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  vip: { label: 'VIP', color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', icon: '⭐' },
  regular: { label: 'Regular', color: '#3B82F6', bg: 'rgba(59,130,246,0.1)', icon: '👤' },
  new: { label: 'Baru', color: '#10B981', bg: 'rgba(16,185,129,0.1)', icon: '🆕' },
  inactive: { label: 'Tidak Aktif', color: '#6B7280', bg: 'rgba(107,114,128,0.1)', icon: '💤' },
};

export default function CRMModule() {
  const [search, setSearch] = useState('');
  const [filterSegment, setFilterSegment] = useState<CustomerSegment | 'all'>('all');
  const [selected, setSelected] = useState<Customer | null>(null);

  const { data: dbCustomers, fetch: fetchCustomers } = useCustomers();

  useEffect(() => {
    void fetchCustomers();
  }, [fetchCustomers]);

  const customers = dbCustomers || [];

  const filtered = customers.filter((c: any) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search);
    const matchSeg = filterSegment === 'all' || c.segment === filterSegment;
    return matchSearch && matchSeg;
  });

  const totalCustomers = customers.length;
  const totalPoints = customers.reduce((s: number, c: any) => s + (c.loyaltyPoints || 0), 0);
  const vip = customers.filter((c: any) => c.segment === 'VIP' || c.segment === 'vip').length;
  const totalSpend = customers.reduce((s: number, c: any) => s + (c.totalSpend || 0), 0);

  return (
    <div className="animate-fade-in flex flex-col gap-4">
      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Pelanggan', value: totalCustomers, icon: '👥', sub: 'Terdaftar' },
          { label: 'VIP Member', value: vip, icon: '⭐', sub: `${((vip / totalCustomers) * 100).toFixed(0)}% dari total` },
          { label: 'Total Points Beredar', value: totalPoints.toLocaleString('id-ID'), icon: '🎁', sub: 'Loyalty points' },
          { label: 'Total Spend Kumulatif', value: formatCurrency(totalSpend), icon: '💰', sub: 'Semua pelanggan' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="text-3xl mb-3">{s.icon}</div>
            <div className="text-xl font-black text-white">{s.value}</div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Customer List */}
        <div className="card xl:col-span-2 p-0">
          <div className="px-5 py-4 border-b flex flex-wrap gap-3 items-center" style={{ borderColor: 'var(--border)' }}>
            <div className="relative flex-1" style={{ minWidth: 200 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input className="input input-search text-sm" style={{ height: 36 }} placeholder="Cari nama / HP..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="flex gap-2">
              {(['all', 'vip', 'regular', 'new', 'inactive'] as const).map(seg => (
                <button
                  key={seg}
                  className={`btn btn-sm ${filterSegment === seg ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setFilterSegment(seg)}>
                  {seg === 'all' ? 'Semua' : segmentConfig[seg as CustomerSegment]?.label}
                </button>
              ))}
            </div>
            <button className="btn btn-primary btn-sm gap-1"><Plus size={12} /> Pelanggan</button>
          </div>
          <table>
            <thead>
              <tr>
                <th>Pelanggan</th>
                <th>Segmen</th>
                <th>Total Belanja</th>
                <th>Trx</th>
                <th>Poin</th>
                <th>Terakhir Kunjungan</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => {
                const seg = segmentConfig[String(c.segment).toLowerCase()] || segmentConfig.new;
                return (
                  <tr key={c.id} className="cursor-pointer" onClick={() => setSelected(c === selected ? null : c)}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-white flex-shrink-0"
                          style={{ background: c.segment === 'vip' ? 'linear-gradient(135deg, #F59E0B, #D97706)' : 'linear-gradient(135deg, #3B82F6, #2563EB)' }}>
                          {c.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-white text-sm">{c.name}</div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge" style={{ background: seg.bg, color: seg.color }}>
                        {seg.icon} {seg.label}
                      </span>
                    </td>
                    <td className="font-semibold">{formatCurrency(c.totalSpend)}</td>
                    <td><span className="badge badge-muted">{c.totalTransactions}x</span></td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <Star size={12} style={{ color: '#F59E0B' }} />
                        <span className="font-bold text-sm" style={{ color: '#F59E0B' }}>{c.loyaltyPoints.toLocaleString('id-ID')}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {c.lastVisit ? new Date(c.lastVisit).toLocaleDateString('id-ID') : '-'}
                    </td>
                    <td>
                      <button className="btn btn-secondary btn-icon btn-sm">
                        <MessageSquare size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Right: Detail / Loyalty Config */}
        <div className="flex flex-col gap-4">
          {/* Selected Customer Detail */}
          {selected ? (
            <div className="card animate-fade-in">
              <div className="text-center mb-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center font-black text-2xl text-white mx-auto mb-3"
                  style={{ background: selected.segment === 'vip' ? 'linear-gradient(135deg, #F59E0B, #D97706)' : 'linear-gradient(135deg, #3B82F6, #2563EB)' }}>
                  {selected.name.charAt(0)}
                </div>
                <div className="font-bold text-white text-lg">{selected.name}</div>
                <span className="badge mt-1" style={{ background: segmentConfig[selected.segment].bg, color: segmentConfig[selected.segment].color }}>
                  {segmentConfig[selected.segment].icon} {segmentConfig[selected.segment].label}
                </span>
              </div>
              <div className="flex flex-col gap-2 text-sm">
                <div className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                  <Phone size={13} /> {selected.phone}
                </div>
                {selected.email && <div className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}><Mail size={13} /> {selected.email}</div>}
                <div className="divider"></div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { l: 'Total Belanja', v: formatCurrency(selected.totalSpend), c: 'var(--success)' },
                    { l: 'Transaksi', v: `${selected.totalTransactions}x`, c: 'var(--primary-light)' },
                    { l: 'Loyalty Poin', v: selected.loyaltyPoints.toLocaleString('id-ID'), c: '#F59E0B' },
                    { l: 'Rata Belanja', v: formatCurrency(selected.totalSpend / (selected.totalTransactions || 1)), c: 'var(--text-primary)' },
                  ].map(s => (
                    <div key={s.l} className="p-2 rounded-lg text-center" style={{ background: 'var(--bg-input)' }}>
                      <div className="font-bold text-sm" style={{ color: s.c }}>{s.v}</div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{s.l}</div>
                    </div>
                  ))}
                </div>
                <div className="divider"></div>
                <div className="flex gap-2">
                  <button className="btn btn-primary btn-sm flex-1 gap-1"><Gift size={12} /> Beri Reward</button>
                  <button className="btn btn-secondary btn-sm flex-1 gap-1"><MessageSquare size={12} /> WA</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="card text-center py-8">
              <Users size={32} style={{ color: 'var(--text-muted)', margin: '0 auto 12px' }} />
              <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Pilih pelanggan untuk melihat detail</div>
            </div>
          )}

          {/* Loyalty Config */}
          <div className="card">
            <div className="section-title mb-3">⚙️ Konfigurasi Loyalty</div>
            <div className="flex flex-col gap-3">
              {[
                { label: 'Poin per Rp 1.000', value: '1 poin', editable: true },
                { label: 'Redeem 1 poin', value: 'Rp 10', editable: true },
                { label: 'Upgrade ke VIP', value: '5.000 poin', editable: true },
                { label: 'Reward Ulang Tahun', value: '500 poin', editable: true },
              ].map(c => (
                <div key={c.label} className="flex items-center justify-between text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>{c.label}</span>
                  <span className="font-bold" style={{ color: 'var(--primary-light)' }}>{c.value}</span>
                </div>
              ))}
              <button className="btn btn-secondary btn-sm mt-2">Edit Konfigurasi</button>
            </div>
          </div>

          {/* Broadcast */}
          <div className="card" style={{ background: 'rgba(37,99,235,0.05)', border: '1px solid rgba(59,130,246,0.2)' }}>
            <div className="section-title mb-3">📢 Broadcast Promo</div>
            <textarea className="input text-sm" rows={3} placeholder="Tulis pesan promo untuk pelanggan..." />
            <div className="flex gap-2 mt-3">
              <button className="btn btn-primary btn-sm flex-1 gap-1">
                <MessageSquare size={12} /> Kirim WhatsApp
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
