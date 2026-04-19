'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Eye,
  RefreshCw,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPie,
  Pie,
  Cell,
} from 'recharts';
import { formatCurrency } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { useFinance } from '@/lib/use-api';

type ActiveTab = 'pl' | 'cashflow' | 'expenses' | 'shifts';

type FinanceMetric = {
  date: string;
  totalRevenue: number;
  totalProfit: number;
  totalTransactions: number;
};

type FinanceSummary = {
  revenue: number;
  profit: number;
  expenses: number;
  netProfit: number;
  transactions: number;
  metrics: FinanceMetric[];
};

type FinanceExpense = {
  id: string;
  category: string;
  description: string;
  amount: number;
  date?: string;
  createdAt?: string;
};

type FinanceDailyClosing = {
  id: string;
  date: string;
  openingCash: number;
  closingCash: number;
  expectedCash: number;
  variance: number;
};

type FinanceShiftReport = {
  id: string;
  startTime: string;
  endTime?: string;
  openingBalance: number;
  closingBalance?: number;
  totalSales: number;
  totalTransactions: number;
  cashSales: number;
  nonCashSales: number;
  status?: 'open' | 'closed';
};

const EXPENSE_COLORS: Record<string, string> = {
  rent: '#3B82F6',
  utilities: '#06B6D4',
  salaries: '#F59E0B',
  marketing: '#8B5CF6',
  logistics: '#10B981',
  other: '#6B7280',
};

const expenseLabels: Record<string, string> = {
  rent: 'Sewa',
  utilities: 'Listrik & Air',
  salaries: 'Gaji Staff',
  marketing: 'Marketing',
  logistics: 'Logistik',
  other: 'Lainnya',
};

function formatMetricDate(value: string) {
  return new Date(value).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
  });
}

function toNumber(value: unknown) {
  return Number(value || 0);
}

export default function FinanceModule() {
  const [tab, setTab] = useState<ActiveTab>('pl');
  const { currentUser } = useAppStore();
  const branchId = currentUser?.branchId;

  const summaryQuery = useFinance(branchId);
  const detailsQuery = useFinance(branchId);
  const fetchSummary = summaryQuery.fetch;
  const fetchDetails = detailsQuery.fetch;

  useEffect(() => {
    void fetchSummary('pl');
    void fetchDetails();
  }, [fetchSummary, fetchDetails]);

  const summary = summaryQuery.data as FinanceSummary | null;
  const details = detailsQuery.data as {
    expenses?: FinanceExpense[];
    dailyClosing?: FinanceDailyClosing[];
    shiftReports?: FinanceShiftReport[];
  } | null;

  const metrics = useMemo(() => summary?.metrics || [], [summary?.metrics]);
  const expenses = useMemo(() => details?.expenses || [], [details?.expenses]);
  const dailyClosing = useMemo(() => details?.dailyClosing || [], [details?.dailyClosing]);
  const shiftReports = useMemo(() => details?.shiftReports || [], [details?.shiftReports]);

  const expensePieData = useMemo(() => {
    const grouped = expenses.reduce<Record<string, number>>((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + toNumber(expense.amount);
      return acc;
    }, {});

    return Object.entries(grouped).map(([category, amount]) => ({
      name: expenseLabels[category] || category,
      value: amount,
      color: EXPENSE_COLORS[category] || '#6B7280',
    }));
  }, [expenses]);

  const cashflowData = useMemo(() => {
    if (dailyClosing.length > 0) {
      return dailyClosing.map((entry) => ({
        date: formatMetricDate(entry.date),
        masuk: toNumber(entry.closingCash),
        keluar: Math.max(toNumber(entry.openingCash) - toNumber(entry.closingCash), 0),
        saldo: toNumber(entry.variance),
      }));
    }

    return metrics.map((metric) => ({
      date: formatMetricDate(metric.date),
      masuk: metric.totalRevenue,
      keluar: 0,
      saldo: metric.totalRevenue - metric.totalProfit,
    }));
  }, [dailyClosing, metrics]);

  const totalRevenue = summary?.revenue ?? metrics.reduce((sum, metric) => sum + metric.totalRevenue, 0);
  const totalProfit = summary?.profit ?? metrics.reduce((sum, metric) => sum + metric.totalProfit, 0);
  const totalExpenses = summary?.expenses ?? expenses.reduce((sum, expense) => sum + toNumber(expense.amount), 0);
  const netProfit = summary?.netProfit ?? totalProfit - totalExpenses;
  const totalTransactions = summary?.transactions ?? metrics.reduce((sum, metric) => sum + toNumber(metric.totalTransactions), 0);

  const isLoading = summaryQuery.loading || detailsQuery.loading;
  const error = summaryQuery.error || detailsQuery.error;

  return (
    <div className="animate-fade-in flex flex-col gap-4">
      {error && (
        <div className="card" style={{ borderColor: 'rgba(239,68,68,0.3)' }}>
          <div className="text-sm" style={{ color: 'var(--danger)' }}>
            Gagal memuat finance: {error}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Pendapatan', value: isLoading ? 'Memuat...' : formatCurrency(totalRevenue), icon: <TrendingUp size={20} color="#3B82F6" />, positive: true, subtitle: 'Data real dari API finance' },
          { label: 'Total Profit Kotor', value: isLoading ? 'Memuat...' : formatCurrency(totalProfit), icon: <DollarSign size={20} color="#10B981" />, positive: true, subtitle: `${totalTransactions} transaksi tercatat` },
          { label: 'Total Pengeluaran', value: isLoading ? 'Memuat...' : formatCurrency(totalExpenses), icon: <TrendingDown size={20} color="#F59E0B" />, positive: false, subtitle: `${expenses.length} pengeluaran aktif` },
          { label: 'Profit Bersih', value: isLoading ? 'Memuat...' : formatCurrency(netProfit), icon: <DollarSign size={20} color={netProfit >= 0 ? '#10B981' : '#EF4444'} />, positive: netProfit >= 0, subtitle: 'Setelah biaya operasional' },
        ].map((stat) => (
          <div key={stat.label} className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: stat.positive ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)' }}>
                {stat.icon}
              </div>
              <span className={`badge ${stat.positive ? 'badge-success' : 'badge-danger'}`}>
                {stat.positive ? 'Sehat' : 'Biaya'}
              </span>
            </div>
            <div className="text-xl font-black text-white">{stat.value}</div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
            <div className="text-xs mt-0.5" style={{ color: stat.positive ? 'var(--success)' : 'var(--warning)' }}>{stat.subtitle}</div>
          </div>
        ))}
      </div>

      <div className="tabs">
        {(['pl', 'cashflow', 'expenses', 'shifts'] as ActiveTab[]).map((value) => (
          <button key={value} className={`tab ${tab === value ? 'active' : ''}`} onClick={() => setTab(value)}>
            {value === 'pl' ? '📊 Laba Rugi' : value === 'cashflow' ? '💰 Arus Kas' : value === 'expenses' ? '💸 Pengeluaran' : '🔄 Rekap Shift'}
          </button>
        ))}
        <button className="btn btn-secondary btn-sm gap-1.5 ml-auto" onClick={() => { void summaryQuery.fetch('pl'); void detailsQuery.fetch(); }}>
          <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} /> Refresh Data
        </button>
      </div>

      {tab === 'pl' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="card xl:col-span-2">
            <div className="section-header">
              <div>
                <div className="section-title">Grafik Laba Rugi Harian</div>
                <div className="section-subtitle">Revenue vs Profit 14 hari terakhir</div>
              </div>
            </div>
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="date" tickFormatter={formatMetricDate} tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(value: any, name: string) => [formatCurrency(value as number), name === 'revenue' ? 'Pemasukan' : 'Pengeluaran']} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
                  <Bar dataKey="totalRevenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="totalProfit" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <div className="section-title mb-4">Ringkasan P&L</div>
            <div className="flex flex-col gap-3">
              {[
                { label: 'Pendapatan Kotor', value: totalRevenue, color: 'var(--primary-light)' },
                { label: 'Gross Profit', value: totalProfit, color: 'var(--success)' },
                { label: 'Biaya Operasional', value: -totalExpenses, color: 'var(--danger)' },
                { label: 'EBIT (Net Profit)', value: netProfit, color: netProfit > 0 ? 'var(--success)' : 'var(--danger)' },
              ].map((item, index) => (
                <div key={item.label}>
                  {index === 1 || index === 3 ? <div className="divider"></div> : null}
                  <div className="flex justify-between items-center">
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                    <span className="text-sm font-bold" style={{ color: item.color }}>{formatCurrency(Math.abs(item.value))}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'cashflow' && (
        <div className="card">
          <div className="section-header">
            <div>
              <div className="section-title">Arus Kas Harian</div>
              <div className="section-subtitle">Berbasis daily closing atau metrik penjualan</div>
            </div>
          </div>
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cashflowData}>
                <defs>
                  <linearGradient id="masukGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="keluarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
                <Area type="monotone" dataKey="masuk" stroke="#10B981" strokeWidth={2} fill="url(#masukGrad)" name="Pemasukan" />
                <Area type="monotone" dataKey="keluar" stroke="#EF4444" strokeWidth={2} fill="url(#keluarGrad)" name="Pengeluaran" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {tab === 'expenses' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="card">
            <div className="section-title mb-4">Distribusi Pengeluaran</div>
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie data={expensePieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                    {expensePieData.map((item) => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any) => formatCurrency(value as number)} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12 }} />
                </RechartsPie>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-2 mt-2">
              {expensePieData.length > 0 ? expensePieData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: item.color }}></span>
                  <span className="text-xs flex-1" style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
                  <span className="text-xs font-bold">{formatCurrency(item.value)}</span>
                </div>
              )) : (
                <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Belum ada data pengeluaran.</div>
              )}
            </div>
          </div>

          <div className="card xl:col-span-2 p-0">
            <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
              <span className="section-title">Riwayat Pengeluaran</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Kategori</th>
                  <th>Deskripsi</th>
                  <th>Jumlah</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((expense) => {
                  const category = expense.category || 'other';
                  const color = EXPENSE_COLORS[category] || EXPENSE_COLORS.other;
                  const expenseDate = expense.date || expense.createdAt;

                  return (
                    <tr key={expense.id}>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {expenseDate ? new Date(expenseDate).toLocaleDateString('id-ID') : '-'}
                      </td>
                      <td>
                        <span className="badge" style={{ background: `${color}20`, color }}>{expenseLabels[category] || category}</span>
                      </td>
                      <td className="text-sm">{expense.description}</td>
                      <td className="font-bold" style={{ color: 'var(--danger)' }}>{formatCurrency(expense.amount)}</td>
                      <td><button className="btn btn-secondary btn-icon btn-sm"><Eye size={13} /></button></td>
                    </tr>
                  );
                })}
                {expenses.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>
                      Belum ada pengeluaran.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'shifts' && (
        <div className="flex flex-col gap-3">
          {shiftReports.map((shift) => {
            const status = String(shift.status || (shift.endTime ? 'closed' : 'open')).toLowerCase();
            const isOpen = status === 'open';

            return (
              <div key={shift.id} className="card">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: 'rgba(59,130,246,0.1)' }}>
                      {isOpen ? '🔓' : '🔒'}
                    </div>
                    <div>
                      <div className="font-bold text-white">Shift {isOpen ? 'Aktif' : 'Selesai'}</div>
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {new Date(shift.startTime).toLocaleString('id-ID')} {shift.endTime ? `— ${new Date(shift.endTime).toLocaleString('id-ID')}` : '(berlangsung)'}
                      </div>
                    </div>
                  </div>
                  <span className={`badge ${isOpen ? 'badge-success' : 'badge-muted'}`}>
                    {isOpen ? '🟢 Buka' : '⬛ Tutup'}
                  </span>
                </div>
                <div className="grid grid-cols-2 xl:grid-cols-5 gap-3">
                  {[
                    { label: 'Saldo Awal', value: formatCurrency(shift.openingBalance), color: 'var(--text-primary)' },
                    { label: 'Total Penjualan', value: formatCurrency(shift.totalSales), color: 'var(--success)' },
                    { label: 'Transaksi', value: shift.totalTransactions, color: 'var(--primary-light)' },
                    { label: 'Cash', value: formatCurrency(shift.cashSales), color: 'var(--text-primary)' },
                    { label: 'Non-Cash', value: formatCurrency(shift.nonCashSales), color: 'var(--text-primary)' },
                  ].map((item) => (
                    <div key={item.label} className="p-3 rounded-xl text-center" style={{ background: 'var(--bg-input)' }}>
                      <div className="font-bold" style={{ color: item.color }}>{item.value}</div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          {shiftReports.length === 0 && (
            <div className="card text-center py-10" style={{ color: 'var(--text-muted)' }}>
              Belum ada rekap shift.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
