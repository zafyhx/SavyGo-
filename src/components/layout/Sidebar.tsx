'use client';

import React from 'react';
import {
  LayoutDashboard, ShoppingCart, Package, Warehouse, DollarSign,
  Users, UserCheck, BarChart3, GitBranch, Settings, ChevronLeft,
  ChevronRight, Zap
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { ActiveModule } from '@/lib/types';

interface NavItem {
  id: ActiveModule;
  label: string;
  icon: React.ElementType;
  badge?: string;
  badgeColor?: string;
}

const navItems: NavItem[] = [
  { id: 'dashboard',  label: 'Dashboard',     icon: LayoutDashboard },
  { id: 'pos',        label: 'Kasir (POS)',    icon: ShoppingCart,  badge: 'LIVE', badgeColor: '#10b981' },
  { id: 'inventory',  label: 'Inventaris',     icon: Package },
  { id: 'warehouse',  label: 'Gudang (WMS)',   icon: Warehouse },
  { id: 'finance',    label: 'Keuangan',       icon: DollarSign },
  { id: 'crm',        label: 'Pelanggan (CRM)',icon: Users },
  { id: 'staff',      label: 'Staff & SDM',    icon: UserCheck },
  { id: 'analytics',  label: 'Analytics & AI', icon: BarChart3,     badge: 'AI', badgeColor: '#8b5cf6' },
  { id: 'branches',   label: 'Multi-Cabang',   icon: GitBranch },
  { id: 'settings',   label: 'Pengaturan',     icon: Settings },
];

export default function Sidebar() {
  const { activeModule, setActiveModule, sidebarOpen, toggleSidebar } = useAppStore();

  return (
    <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b" style={{ borderColor: 'var(--border)', minHeight: 'var(--header-height)' }}>
        <div className="flex items-center justify-center w-9 h-9 rounded-xl flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #2563EB, #3B82F6)', boxShadow: '0 4px 14px rgba(59,130,246,0.4)' }}>
          <Zap size={18} color="white" fill="white" />
        </div>
        {sidebarOpen && (
          <div className="animate-fade-in">
            <div className="font-black text-white" style={{ fontSize: '16px', letterSpacing: '-0.5px' }}>SavyGo</div>
            <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>POS System v2.0</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3">
        {sidebarOpen && (
          <div className="px-4 mb-2" style={{ fontSize: '10px', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Menu Utama
          </div>
        )}
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeModule === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveModule(item.id)}
              className={`nav-item w-full text-left ${isActive ? 'active' : ''}`}
              title={!sidebarOpen ? item.label : undefined}
              style={{ justifyContent: sidebarOpen ? 'flex-start' : 'center', padding: sidebarOpen ? '10px 16px' : '10px' }}
            >
              <Icon size={19} className="nav-icon flex-shrink-0" />
              {sidebarOpen && (
                <span className="flex-1 animate-fade-in">{item.label}</span>
              )}
              {sidebarOpen && item.badge && (
                <span className="text-white text-xs font-bold px-2 py-0.5 rounded-md animate-fade-in"
                  style={{ background: item.badgeColor, fontSize: '9px' }}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Collapse Toggle */}
      <div className="p-3 border-t" style={{ borderColor: 'var(--border)' }}>
        <button
          onClick={toggleSidebar}
          className="btn btn-secondary w-full gap-2 text-sm"
          style={{ justifyContent: sidebarOpen ? 'flex-start' : 'center' }}
        >
          {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
          {sidebarOpen && <span>Tutup Sidebar</span>}
        </button>
      </div>
    </aside>
  );
}
