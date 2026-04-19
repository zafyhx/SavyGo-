'use client';

import React, { Suspense, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { useAppStore } from '@/lib/store';

import Dashboard from '@/components/modules/Dashboard';
import POSModule from '@/components/modules/POSModule';
import InventoryModule from '@/components/modules/InventoryModule';
import WarehouseModule from '@/components/modules/WarehouseModule';
import FinanceModule from '@/components/modules/FinanceModule';
import CRMModule from '@/components/modules/CRMModule';
import StaffModule from '@/components/modules/StaffModule';
import AnalyticsModule from '@/components/modules/AnalyticsModule';
import BranchesModule from '@/components/modules/BranchesModule';
import SettingsModule from '@/components/modules/SettingsModule';

function ModuleRenderer() {
  const { activeModule } = useAppStore();

  switch (activeModule) {
    case 'dashboard':  return <Dashboard />;
    case 'pos':        return <POSModule />;
    case 'inventory':  return <InventoryModule />;
    case 'warehouse':  return <WarehouseModule />;
    case 'finance':    return <FinanceModule />;
    case 'crm':        return <CRMModule />;
    case 'staff':      return <StaffModule />;
    case 'analytics':  return <AnalyticsModule />;
    case 'branches':   return <BranchesModule />;
    case 'settings':   return <SettingsModule />;
    default:           return <Dashboard />;
  }
}

export default function Home() {
  const router = useRouter();
  const { activeModule, isAuthenticated, currentUser } = useAppStore();
  const isPOS = activeModule === 'pos';

  useEffect(() => {
    if (!isAuthenticated || !currentUser) {
      router.push('/login');
    }
  }, [isAuthenticated, currentUser, router]);

  if (!isAuthenticated || !currentUser) {
    return null;
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Header />
        <div className={isPOS ? 'flex flex-col flex-1 overflow-hidden' : 'page-content'} style={isPOS ? { flex: 1, overflow: 'hidden' } : {}}>
          <Suspense fallback={
            <div className="flex items-center justify-center h-64">
              <div className="flex flex-col items-center gap-3">
                <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--primary-light)', borderTopColor: 'transparent' }}></div>
                <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Memuat modul...</div>
              </div>
            </div>
          }>
            <ModuleRenderer />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
