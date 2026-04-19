'use client';

import React, { useState } from 'react';
import {
  Bell, Search, ChevronDown, Wifi, WifiOff,
  AlertCircle, AlertTriangle, CheckCircle, Info, LogOut
} from 'lucide-react';
import { useAppStore } from '@/lib/store';

const moduleNames: Record<string, { title: string; sub: string }> = {
  dashboard:  { title: 'Dashboard',          sub: 'Ringkasan performa bisnis hari ini' },
  pos:        { title: 'Point of Sale',       sub: 'Kasir & transaksi real-time' },
  inventory:  { title: 'Inventaris',          sub: 'Manajemen stok dan produk' },
  warehouse:  { title: 'Gudang (WMS)',        sub: 'Purchase order & transfer stok' },
  finance:    { title: 'Keuangan',            sub: 'Laporan keuangan & pengeluaran' },
  crm:        { title: 'Pelanggan (CRM)',     sub: 'Database & loyalitas pelanggan' },
  staff:      { title: 'Staff & SDM',         sub: 'Manajemen tim dan hak akses' },
  analytics:  { title: 'Analytics',           sub: 'Insight penjualan & AI forecast' },
  branches:   { title: 'Multi-Cabang',        sub: 'Monitor semua cabang' },
  settings:   { title: 'Pengaturan',          sub: 'Konfigurasi sistem' },
};

const AlertIcon = ({ severity }: { severity: string }) => {
  const props = { size: 14, style: { flexShrink: 0 } };
  if (severity === 'error')   return <AlertCircle   {...props} style={{ ...props.style, color: '#F87171' }} />;
  if (severity === 'warning') return <AlertTriangle {...props} style={{ ...props.style, color: '#FCD34D' }} />;
  if (severity === 'success') return <CheckCircle   {...props} style={{ ...props.style, color: '#34D399' }} />;
  return <Info {...props} style={{ ...props.style, color: '#22D3EE' }} />;
};

export default function Header() {
  const { activeModule, currentUser, alerts, markAllAlertsRead, unreadAlerts, mode, setMode, logout } = useAppStore();
  const [showAlerts, setShowAlerts] = useState(false);
  const [showUser, setShowUser]     = useState(false);
  const [isOnline] = useState(true);

  const unread = unreadAlerts();
  const mod = moduleNames[activeModule] ?? { title: activeModule, sub: '' };

  return (
    <header className="header">
      {/* Left: Title */}
      <div className="flex-1 min-w-0">
        <h1 className="font-semibold text-white truncate" style={{ fontSize: 15 }}>{mod.title}</h1>
        <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
          {mod.sub}
        </p>
      </div>

      {/* Center: Search */}
      <div className="relative hidden lg:block" style={{ width: 260 }}>
        <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
        <input
          className="input input-search text-sm"
          placeholder="Cari produk, transaksi..."
          style={{ height: 36, fontSize: 12 }}
        />
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">

        {/* Mode Toggle */}
        <div className="mode-toggle hidden sm:flex">
          <button className={`mode-btn ${mode === 'cashier' ? 'active' : ''}`} onClick={() => setMode('cashier')}>Kasir</button>
          <button className={`mode-btn ${mode === 'admin'   ? 'active' : ''}`} onClick={() => setMode('admin')}>Admin</button>
        </div>

        {/* Online indicator */}
        <div
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md"
          style={{
            background: isOnline ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
            border: `1px solid ${isOnline ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
          }}
        >
          {isOnline
            ? <><Wifi size={12} style={{ color: 'var(--success)' }} /><span className="text-xs font-medium" style={{ color: 'var(--success)' }}>Online</span></>
            : <><WifiOff size={12} style={{ color: 'var(--danger)' }} /><span className="text-xs font-medium" style={{ color: 'var(--danger)' }}>Offline</span></>
          }
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            className="btn btn-secondary btn-icon relative"
            style={{ padding: 7 }}
            onClick={() => { setShowAlerts(!showAlerts); setShowUser(false); if (!showAlerts) markAllAlertsRead(); }}
          >
            <Bell size={16} />
            {unread > 0 && <span className="notif-dot">{unread > 9 ? '9+' : unread}</span>}
          </button>

          {showAlerts && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowAlerts(false)} />
              <div
                className="absolute right-0 top-11 glass z-50 overflow-hidden animate-fade-in"
                style={{ width: 320, boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}
              >
                <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                  <span className="font-semibold text-sm">Notifikasi</span>
                  <button className="text-xs" style={{ color: 'var(--primary-light)' }} onClick={markAllAlertsRead}>Baca semua</button>
                </div>
                <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                  {alerts.slice(0, 6).map((alert) => (
                    <div
                      key={alert.id}
                      className="flex gap-3 px-4 py-3 border-b items-start"
                      style={{
                        borderColor: 'var(--border)',
                        background: alert.isRead ? 'transparent' : 'rgba(59,130,246,0.04)',
                      }}
                    >
                      <AlertIcon severity={alert.severity} />
                      <div className="min-w-0">
                        <div className="text-sm font-medium leading-tight">{alert.title}</div>
                        <div className="text-xs mt-0.5 leading-snug" style={{ color: 'var(--text-muted)' }}>{alert.message}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* User Menu */}
        {currentUser && (
          <div className="relative">
            <button
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all"
              style={{ background: showUser ? 'rgba(255,255,255,0.06)' : 'transparent' }}
              onClick={() => { setShowUser(!showUser); setShowAlerts(false); }}
            >
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #2563EB, #7C3AED)' }}
              >
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-sm font-medium text-white leading-tight">{currentUser.name.split(' ')[0]}</div>
                <div className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>{currentUser.role}</div>
              </div>
              <ChevronDown size={13} style={{ color: 'var(--text-muted)' }} />
            </button>

            {showUser && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowUser(false)} />
                <div
                  className="absolute right-0 top-11 glass z-50 overflow-hidden animate-fade-in"
                  style={{ width: 200, boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}
                >
                  <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
                    <div className="text-sm font-semibold">{currentUser.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{currentUser.email}</div>
                    <div className="text-xs mt-1 capitalize">
                      <span className="badge badge-primary">{currentUser.role}</span>
                    </div>
                  </div>
                  <div className="p-2">
                    <button
                      className="btn btn-ghost w-full justify-start gap-2 text-sm"
                      style={{ color: 'var(--danger)' }}
                      onClick={logout}
                    >
                      <LogOut size={14} />
                      Keluar
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
