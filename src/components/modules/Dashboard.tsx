'use client';

import React, { useEffect, useMemo } from 'react';
import {
  TrendingUp, ShoppingCart, Users, Package, AlertTriangle,
  ArrowUpRight, ArrowDownRight, Clock, Zap, RefreshCw
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { formatCurrency, formatNumber, alerts } from '@/lib/data';
import { useCustomers, useInventory, useTransactions, useAnalytics, useBranches } from '@/lib/use-api';
import { useAppStore } from '@/lib/store';

const PIE_COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B'];

interface StatCardProps {
  title: string;
  value: string;
  change: number;
  changeLabel: string;
  icon: React.ReactNode;
  color: string;
  glow: string;
}

function StatCard({ title, value, change, changeLabel, icon, color, glow }: StatCardProps) {
  const isPositive = change >= 0;
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between mb-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{ background: `rgba(${color}, 0.15)`, boxShadow: `0 4px 14px rgba(${color}, 0.2)` }}>
          {icon}
        </div>
        <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${isPositive ? 'badge-success' : 'badge-danger'}`}>
          {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {Math.abs(change)}%
        </div>
      </div>
      <div className="text-2xl font-black text-white mb-1">{value}</div>
      <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{title}</div>
      <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{changeLabel}</div>
    </div>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload) return null;
  return (
    <div className="glass p-3 rounded-xl" style={{ border: '1px solid var(--border)', fontSize: 12 }}>
      <div className="font-semibold mb-1">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: p.color }}>
          {p.name}: {p.name === 'revenue' || p.name === 'profit' ? formatCurrency(p.value) : p.value}
        </div>
      ))}
    </div>
  );
}



export default function Dashboard() {
  const { currentUser } = useAppStore();
  const branchId = currentUser?.branchId;

  const { data: transactionData, loading: txLoading, error: txError, fetch: fetchTransactions } = useTransactions(branchId);
  const { data: lowStockData, loading: invLoading, error: invError, fetch: fetchInventory } = useInventory(branchId);
  const { data: analyticsData, loading: analyticsLoading, fetch: fetchAnalytics } = useAnalytics(branchId);
  const { data: branchesData, loading: branchesLoading, fetch: fetchBranches } = useBranches();
  const { data: customerData, loading: custLoading, error: custError, fetch: fetchCustomers } = useCustomers();

  useEffect(() => {
    void fetchTransactions();
    void fetchInventory(true);
    void fetchCustomers();
    void fetchAnalytics();
    void fetchBranches();
  }, [fetchTransactions, fetchInventory, fetchCustomers, fetchAnalytics, fetchBranches]);

  const salesData = analyticsData?.salesTrend || [];
  const hourlyData = analyticsData?.hourly || [];
  const productPerformance = analyticsData?.topProducts || [];
  const branches = branchesData || [];

  const transactions = useMemo(() => {
    if (!transactionData?.data || !Array.isArray(transactionData.data)) return [];
    return transactionData.data;
  }, [transactionData]);

  const recentTransactions = useMemo(() => transactions.slice(0, 5), [transactions]);

  const paymentMix = useMemo(() => {
    if (transactions.length === 0) return [
      { name: 'QRIS', value: 0 },
      { name: 'CASH', value: 0 },
      { name: 'DEBIT', value: 0 },
      { name: 'EWALLET', value: 0 },
    ];

    const mix: Record<string, number> = {};
    let total = 0;
    transactions.forEach((tx: any) => {
      const pm = (tx.paymentMethod || 'OTHER').toUpperCase();
      mix[pm] = (mix[pm] || 0) + 1;
      total++;
    });

    return Object.keys(mix).map(key => ({
      name: key,
      value: Math.round((mix[key] / total) * 100)
    })).sort((a, b) => b.value - a.value);
  }, [transactions]);

  const revenueToday = useMemo(() => {
    const today = new Date().toDateString();
    return transactions
      .filter((tx: any) => new Date(tx.createdAt).toDateString() === today)
      .reduce((sum: number, tx: any) => sum + Number(tx.totalAmount || 0), 0);
  }, [transactions]);

  const transactionsToday = useMemo(() => {
    const today = new Date().toDateString();
    return transactions.filter((tx: any) => new Date(tx.createdAt).toDateString() === today).length;
  }, [transactions]);

  const activeCustomers = useMemo(() => {
    if (!customerData || !Array.isArray(customerData)) return 0;
    return customerData.filter((c: any) => c.segment !== 'INACTIVE').length;
  }, [customerData]);

  const lowStockCount = useMemo(() => {
    if (!lowStockData || !Array.isArray(lowStockData)) return 0;
    return lowStockData.length;
  }, [lowStockData]);

  const isLoading = txLoading || invLoading || custLoading;
  const dashboardError = txError || invError || custError;
  const unreadAlerts = alerts.filter(a => !a.isRead);

  return (
    <div className="animate-fade-in">
      {dashboardError && (
        <div className="card mb-4" style={{ borderColor: 'rgba(239,68,68,0.3)' }}>
          <div className="text-sm" style={{ color: 'var(--danger)' }}>
            Gagal memuat data dashboard: {dashboardError}
          </div>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Pendapatan Hari Ini"
          value={isLoading ? 'Memuat...' : formatCurrency(revenueToday)}
          change={0}
          changeLabel={isLoading ? 'Mengambil data transaksi' : 'Data real-time dari transaksi hari ini'}
          icon={<TrendingUp size={20} color="#3B82F6" />}
          color="59, 130, 246"
          glow="59, 130, 246"
        />
        <StatCard
          title="Transaksi"
          value={isLoading ? 'Memuat...' : `${transactionsToday}`}
          change={0}
          changeLabel={isLoading ? 'Mengambil data transaksi' : 'Total transaksi hari ini'}
          icon={<ShoppingCart size={20} color="#10B981" />}
          color="16, 185, 129"
          glow="16, 185, 129"
        />
        <StatCard
          title="Pelanggan Aktif"
          value={isLoading ? 'Memuat...' : `${activeCustomers}`}
          change={0}
          changeLabel={isLoading ? 'Mengambil data pelanggan' : 'Total pelanggan aktif'}
          icon={<Users size={20} color="#8B5CF6" />}
          color="139, 92, 246"
          glow="139, 92, 246"
        />
        <StatCard
          title="Produk Low Stock"
          value={isLoading ? 'Memuat...' : `${lowStockCount}`}
          change={0}
          changeLabel={isLoading ? 'Mengambil data inventory' : 'Produk perlu restok'}
          icon={<Package size={20} color="#F59E0B" />}
          color="245, 158, 11"
          glow="245, 158, 11"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-6">
        {/* Revenue Chart */}
        <div className="card xl:col-span-2">
          <div className="section-header">
            <div>
              <div className="section-title">Tren Penjualan (14 Hari)</div>
              <div className="section-subtitle">Revenue & Profit harian</div>
            </div>
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1"><span className="inline-block w-3 h-1 rounded" style={{ background: '#3B82F6' }}></span> Revenue</span>
              <span className="flex items-center gap-1"><span className="inline-block w-3 h-1 rounded" style={{ background: '#10B981' }}></span> Profit</span>
            </div>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`} tick={{ fontSize: 11, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={2.5} fill="url(#revGrad)" name="revenue" />
                <Area type="monotone" dataKey="profit" stroke="#10B981" strokeWidth={2.5} fill="url(#profGrad)" name="profit" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Mix */}
        <div className="card">
          <div className="section-header">
            <div>
              <div className="section-title">Mix Pembayaran</div>
              <div className="section-subtitle">Hari ini</div>
            </div>
          </div>
          <div style={{ height: 180, display: 'flex', justifyContent: 'center' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={paymentMix} cx="50%" cy="50%" innerRadius={52} outerRadius={78} paddingAngle={3} dataKey="value">
                  {paymentMix.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {paymentMix.map((p, i) => (
              <div key={p.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}></span>
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{p.name}</span>
                <span className="text-xs font-bold ml-auto text-white">{p.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Hourly Peak */}
        <div className="card">
          <div className="section-header">
            <div>
              <div className="section-title">Jam Tersibuk</div>
              <div className="section-subtitle">Transaksi per jam</div>
            </div>
            <span className="badge badge-warning"><Clock size={10} /> Peak: 18:00</span>
          </div>
          <div style={{ height: 160 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyData.slice(0, 12)} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="hour" tickFormatter={(h) => `${h}`} tick={{ fontSize: 9, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 11 }} />
                <Bar dataKey="transactions" fill="#3B82F6" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products */}
        <div className="card">
          <div className="section-header">
            <div className="section-title">Produk Terlaris</div>
          </div>
          <div className="flex flex-col gap-3">
            {productPerformance.slice(0, 4).map((p: any, i: number) => (
              <div key={p.productId} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-black text-white flex-shrink-0"
                  style={{ background: i === 0 ? '#F59E0B' : i === 1 ? '#9CA3AF' : i === 2 ? '#D97706' : 'var(--bg-input)' }}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{p.productName}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{formatNumber(p.totalSold)} terjual</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-white">{formatCurrency(p.revenue)}</div>
                  <div className="text-xs" style={{ color: 'var(--success)' }}>+{p.profitMargin}% margin</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts & Recent Tx */}
        <div className="card">
          <div className="section-header">
            <div className="section-title">Transaksi Terakhir</div>
            <span className="badge badge-primary">{recentTransactions.length} terbaru</span>
          </div>
          <div className="flex flex-col gap-3">
            {recentTransactions.map((tx: any) => (
              <div key={tx.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--bg-input)' }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(59,130,246,0.15)' }}>
                  <ShoppingCart size={15} color="#3B82F6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold">{tx.receiptNumber}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {(tx.items?.length || 0)} item • {(tx.paymentMethod || 'unknown').toUpperCase()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-white">{formatCurrency(Number(tx.totalAmount || 0))}</div>
                  <span className={`badge badge-${tx.status === 'COMPLETED' ? 'success' : 'warning'}`} style={{ fontSize: 10 }}>{String(tx.status || '').toLowerCase()}</span>
                </div>
              </div>
            ))}
            {!isLoading && recentTransactions.length === 0 && (
              <div className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Belum ada transaksi.
              </div>
            )}
          </div>

          {/* Alert Banners */}
          <div className="mt-4 flex flex-col gap-2">
            {alerts.filter(a => !a.isRead && (a.severity === 'error' || a.severity === 'warning')).slice(0, 2).map(alert => (
              <div key={alert.id} className="flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ background: alert.severity === 'error' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)', border: `1px solid ${alert.severity === 'error' ? 'rgba(239,68,68,0.2)' : 'rgba(245,158,11,0.2)'}` }}>
                <AlertTriangle size={14} style={{ color: alert.severity === 'error' ? 'var(--danger)' : 'var(--warning)', flexShrink: 0 }} />
                <span className="text-xs font-medium">{alert.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Branch Overview */}
      <div className="card mt-4">
        <div className="section-header">
          <div>
            <div className="section-title">Overview Multi-Cabang</div>
            <div className="section-subtitle">Status real-time semua cabang hari ini</div>
          </div>
          <button className="btn btn-secondary btn-sm gap-1.5">
            <RefreshCw size={13} /> Refresh
          </button>
        </div>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          {branches.map((b) => (
            <div key={b.id} className="p-4 rounded-xl" style={{ background: 'var(--bg-input)', border: '1px solid var(--border)' }}>
              <div className="flex items-center gap-2 mb-3">
                <div className={`dot ${b.isActive ? 'dot-success dot-pulse' : 'dot-danger'}`}></div>
                <span className="text-sm font-semibold">{b.name.split(' - ')[0]}</span>
              </div>
              <div className="text-lg font-black text-white">{b.isActive ? formatCurrency(b.metrics?.revenueToday || 0) : '-'}</div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{b.isActive ? `${b.metrics?.transactionsToday || 0} transaksi` : 'Tidak aktif'}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
