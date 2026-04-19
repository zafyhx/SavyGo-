'use client';

import React, { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell, RadialBarChart, RadialBar
} from 'recharts';
import { Zap, TrendingUp, AlertTriangle, Brain, Target, RefreshCw } from 'lucide-react';
import { formatCurrency } from '@/lib/data';
import { useAnalytics } from '@/lib/use-api';
import { useAppStore } from '@/lib/store';
import { useEffect } from 'react';
const aiInsights = [
  { icon: '🔮', title: 'Prediksi Penjualan Besok', value: 'Rp 5.8 Jt', detail: 'Berdasarkan pola 30 hari terakhir, confidence 87%', color: '#3B82F6' },
  { icon: '📦', title: 'Restok Otomatis Disarankan', value: '3 Produk', detail: 'Minyak Goreng, Sampoerna, Beras perlu restok dalam 3 hari', color: '#F59E0B' },
  { icon: '💡', title: 'Rekomendasi Bundle', value: '2 Paket', detail: 'Indomie + Teh Botol terjual bersamaan 68% transaksi', color: '#8B5CF6' },
  { icon: '⚠️', title: 'Anomali Terdeteksi', value: '1 Alert', detail: 'Void transaksi meningkat 200% kemarin pukul 22:00', color: '#EF4444' },
];

export default function AnalyticsModule() {
  const [period, setPeriod] = useState<'7d' | '30d' | '90d'>('30d');
  const { currentUser } = useAppStore();
  const branchId = currentUser?.branchId;
  const { data: analyticsData, loading, fetch: fetchAnalytics } = useAnalytics(branchId);

  useEffect(() => {
    void fetchAnalytics();
  }, [fetchAnalytics, period]);

  const salesData = analyticsData?.salesTrend || [];
  const hourlyData = analyticsData?.hourly || [];
  const productPerformance = analyticsData?.topProducts || [];


  const radialData = [
    { name: 'Makanan', value: 42, fill: '#3B82F6' },
    { name: 'Minuman', value: 31, fill: '#10B981' },
    { name: 'Sembako', value: 16, fill: '#F59E0B' },
    { name: 'Snack', value: 11, fill: '#8B5CF6' },
  ];

  return (
    <div className="animate-fade-in flex flex-col gap-4">
      {/* AI Insights Banner */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-3">
        {aiInsights.map(ins => (
          <div key={ins.title} className="card" style={{ borderColor: `${ins.color}30`, background: `${ins.color}08` }}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">{ins.icon}</span>
              <Brain size={14} style={{ color: ins.color, marginLeft: 'auto' }} />
            </div>
            <div className="text-xl font-black text-white mb-1">{ins.value}</div>
            <div className="text-xs font-semibold mb-1" style={{ color: ins.color }}>{ins.title}</div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{ins.detail}</div>
          </div>
        ))}
      </div>

      {/* Period Selector */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Periode:</span>
        <div className="tabs">
          {(['7d', '30d', '90d'] as const).map(p => (
            <button key={p} className={`tab ${period === p ? 'active' : ''}`} onClick={() => setPeriod(p)}>
              {p === '7d' ? '7 Hari' : p === '30d' ? '30 Hari' : '90 Hari'}
            </button>
          ))}
        </div>
        <button className="btn btn-secondary btn-sm gap-1.5 ml-auto"><RefreshCw size={13} /> Refresh AI</button>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Sales Trend */}
        <div className="card">
          <div className="section-header">
            <div>
              <div className="section-title">📈 Tren Penjualan + Forecast</div>
              <div className="section-subtitle">Garis putus = prediksi AI 7 hari ke depan</div>
            </div>
          </div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[
                ...salesData,
                { date: '17 Apr', revenue: 5800000, profit: 1624000, transactions: 118, forecast: true },
                { date: '18 Apr', revenue: 6200000, profit: 1736000, transactions: 125, forecast: true },
                { date: '19 Apr', revenue: 7100000, profit: 1988000, transactions: 143, forecast: true },
              ]}>
                <defs>
                  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: any) => formatCurrency(v)} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={2.5} fill="url(#areaGrad)" strokeDasharray="0" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Peak Hour Heatmap */}
        <div className="card">
          <div className="section-header">
            <div>
              <div className="section-title">🕐 Heatmap Jam Sibuk</div>
              <div className="section-subtitle">Transaksi per jam, 14 hari terakhir</div>
            </div>
          </div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="hour" tickFormatter={(h) => `${h}:00`} tick={{ fontSize: 9, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="transactions" radius={[3, 3, 0, 0]}>
                  {hourlyData.map((d: any, i: number) => (
                    <Cell key={i} fill={d.transactions > 70 ? '#EF4444' : d.transactions > 50 ? '#F59E0B' : d.transactions > 30 ? '#3B82F6' : '#374151'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-3 mt-2 justify-center text-xs">
            {[{ c: '#EF4444', l: 'Peak (>70)' }, { c: '#F59E0B', l: 'Sibuk (>50)' }, { c: '#3B82F6', l: 'Normal (>30)' }, { c: '#374151', l: 'Sepi' }].map(x => (
              <span key={x.l} className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm" style={{ background: x.c }}></span>{x.l}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Product Analytics & Category Mix */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Product Performance */}
        <div className="card xl:col-span-2">
          <div className="section-title mb-4">🏆 Analisis Performa Produk</div>
          <div className="flex flex-col gap-3">
            {productPerformance.map((p: any, i: number) => (
              <div key={p.productId} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black flex-shrink-0"
                  style={{ background: i === 0 ? 'rgba(245,158,11,0.2)' : i === 1 ? 'rgba(156,163,175,0.2)' : 'rgba(107,114,128,0.1)', color: i === 0 ? '#F59E0B' : i === 1 ? '#9CA3AF' : '#6B7280' }}>
                  #{i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold">{p.productName}</span>
                    <span className="text-xs font-bold" style={{ color: 'var(--success)' }}>{p.profitMargin}% margin</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="progress-bar flex-1">
                      <div className="progress-fill" style={{ width: `${productPerformance.length > 0 ? (p.revenue / productPerformance[0].revenue) * 100 : 0}%` }} />
                    </div>
                    <span className="text-xs" style={{ color: 'var(--text-muted)', width: 70, textAlign: 'right' }}>{formatCurrency(p.revenue)}</span>
                  </div>
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{p.totalSold} terjual</div>
              </div>
            ))}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="card">
          <div className="section-title mb-4">📊 Distribusi Kategori</div>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="20%" outerRadius="90%" data={radialData} startAngle={180} endAngle={0}>
                {/* @ts-ignore */}
                <RadialBar minAngle={15} dataKey="value" cornerRadius={4} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col gap-2 mt-2">
            {radialData.map(d => (
              <div key={d.name} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: d.fill }}></span>
                <span className="text-xs flex-1" style={{ color: 'var(--text-secondary)' }}>{d.name}</span>
                <span className="text-xs font-bold">{d.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Smart Bundle Recommendation */}
      <div className="card" style={{ background: 'rgba(139,92,246,0.05)', border: '1px solid rgba(139,92,246,0.2)' }}>
        <div className="flex items-center gap-3 mb-4">
          <Brain size={20} style={{ color: '#8B5CF6' }} />
          <div className="section-title gradient-text">AI Smart Bundle Recommendation</div>
          <span className="badge badge-primary ml-auto">Beta</span>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
          {[
            { bundle: 'Indomie Goreng + Teh Botol', freq: '68%', uplift: '+Rp 2.700/trx', conf: 94 },
            { bundle: 'Beras + Minyak Goreng', freq: '45%', uplift: '+Rp 17.000/trx', conf: 88 },
            { bundle: 'Sampoerna + Kopi Kapal Api', freq: '39%', uplift: '+Rp 2.300/trx', conf: 82 },
          ].map(b => (
            <div key={b.bundle} className="p-4 rounded-xl" style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.15)' }}>
              <div className="font-semibold text-sm text-white mb-2">{b.bundle}</div>
              <div className="flex gap-2 flex-wrap">
                <span className="badge" style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--success)', fontSize: 11 }}>📊 {b.freq} bersama</span>
                <span className="badge badge-primary" style={{ fontSize: 11 }}>⬆️ {b.uplift}</span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="progress-bar flex-1">
                  <div className="progress-fill" style={{ width: `${b.conf}%`, background: '#8B5CF6' }} />
                </div>
                <span className="text-xs font-bold" style={{ color: '#8B5CF6' }}>{b.conf}%</span>
              </div>
              <button className="btn btn-sm mt-2 w-full" style={{ background: 'rgba(139,92,246,0.2)', color: '#8B5CF6', border: '1px solid rgba(139,92,246,0.3)' }}>
                Aktifkan Bundle
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
