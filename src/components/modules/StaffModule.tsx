'use client';

import React, { useState } from 'react';
import { Plus, Shield, Clock, Activity, UserCheck, MapPin, Calendar, Eye } from 'lucide-react';
import { formatCurrency } from '@/lib/data';
import { UserRole } from '@/lib/types';
import { useStaff, useBranches } from '@/lib/use-api';
import { useEffect } from 'react';

const roleConfig: Record<UserRole, { label: string; color: string; bg: string; permissions: string[] }> = {
  superadmin: { label: 'Super Admin', color: '#EF4444', bg: 'rgba(239,68,68,0.1)', permissions: ['All Access', 'Delete Data', 'Manage Roles'] },
  admin: { label: 'Admin', color: '#8B5CF6', bg: 'rgba(139,92,246,0.1)', permissions: ['Dashboard', 'Reports', 'Manage Staff'] },
  manager: { label: 'Manager', color: '#3B82F6', bg: 'rgba(59,130,246,0.1)', permissions: ['Branch Manage', 'Approve PO', 'View Reports'] },
  cashier: { label: 'Kasir', color: '#10B981', bg: 'rgba(16,185,129,0.1)', permissions: ['POS Only', 'View Inventory', 'Basic Reports'] },
  warehouse: { label: 'Gudang', color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', permissions: ['WMS Access', 'Stock Transfer', 'PO Receive'] },
};

const activityLogs = [
  { user: 'Budi Kasir', action: 'Transaksi SG-2604-00043 selesai', time: '05:15', type: 'pos' },
  { user: 'Budi Kasir', action: 'Login ke sistem', time: '07:01', type: 'auth' },
  { user: 'Sarah Putri', action: 'Approve PO-2 dari Unilever', time: '04:00', type: 'approval' },
  { user: 'Rafi Gudang', action: 'Transfer stok ST-2 diproses', time: '03:30', type: 'warehouse' },
  { user: 'Ahmad Rizky', action: 'Konfigurasi loyalty diperbarui', time: '01:15', type: 'settings' },
];

export default function StaffModule() {
  const [activeTab, setActiveTab] = useState<'staff' | 'roles' | 'activity' | 'schedule'>('staff');

  const { data: dbStaff, fetch: fetchStaff } = useStaff();
  const { data: dbBranches, fetch: fetchBranches } = useBranches();

  useEffect(() => {
    void fetchStaff();
    void fetchBranches();
  }, [fetchStaff, fetchBranches]);

  const users = dbStaff || [];
  const branches = dbBranches || [];

  return (
    <div className="animate-fade-in flex flex-col gap-4">
      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Staff', value: users.length, icon: '👨‍💼' },
          { label: 'Staff Aktif Hari Ini', value: 2, icon: '✅' },
          { label: 'Cabang Aktif', value: branches.filter(b => b.isActive).length, icon: '🏪' },
          { label: 'Role Terdefinisi', value: Object.keys(roleConfig).length, icon: '🛡️' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className="text-3xl mb-3">{s.icon}</div>
            <div className="text-2xl font-black text-white">{s.value}</div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs">
        {(['staff', 'roles', 'activity', 'schedule'] as const).map(t => (
          <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
            {t === 'staff' ? '👤 Staff' : t === 'roles' ? '🛡️ Hak Akses (RBAC)' : t === 'activity' ? '📋 Log Aktivitas' : '📅 Jadwal Shift'}
          </button>
        ))}
        <button className="btn btn-primary btn-sm gap-1.5 ml-auto"><Plus size={13} /> Tambah Staff</button>
      </div>

      {/* Staff Tab */}
      {activeTab === 'staff' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {users.map((u: any) => {
            const roleKey = u.role.toLowerCase() as UserRole;
            const role = roleConfig[roleKey] || roleConfig.cashier;
            const branch = branches.find((b: any) => b.id === u.branchId);
            return (
              <div key={u.id} className="card flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl text-white flex-shrink-0"
                  style={{ background: `linear-gradient(135deg, ${role.color}aa, ${role.color})` }}>
                  {u.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="font-bold text-white text-base">{u.name}</div>
                  <div className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>{u.email}</div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="badge" style={{ background: role.bg, color: role.color }}>{role.label}</span>
                    {branch && <span className="badge badge-muted"><MapPin size={9} /> {branch.name.split(' - ')[0]}</span>}
                    <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>{u.isActive ? 'Aktif' : 'Nonaktif'}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <button className="btn btn-secondary btn-icon btn-sm"><Eye size={13} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* RBAC Tab */}
      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {Object.entries(roleConfig).map(([key, role]) => {
            const count = users.filter((u: any) => u.role === key).length;
            return (
              <div key={key} className="card" style={{ borderColor: role.bg.replace('0.1)', '0.3)') }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Shield size={18} style={{ color: role.color }} />
                    <span className="font-bold text-white">{role.label}</span>
                  </div>
                  <span className="badge" style={{ background: role.bg, color: role.color }}>{count} user</span>
                </div>
                <div className="flex flex-col gap-2">
                  {role.permissions.map(p => (
                    <div key={p} className="flex items-center gap-2 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: role.color }}></div>
                      <span style={{ color: 'var(--text-secondary)' }}>{p}</span>
                    </div>
                  ))}
                </div>
                <button className="btn btn-secondary btn-sm mt-4 w-full">Edit Permissions</button>
              </div>
            );
          })}
        </div>
      )}

      {/* Activity Log Tab */}
      {activeTab === 'activity' && (
        <div className="card p-0">
          <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
            <div className="section-title">Log Aktivitas Real-time</div>
            <span className="badge badge-success animate-pulse">🟢 Live</span>
          </div>
          <div className="flex flex-col">
            {activityLogs.map((log, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
                <div className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: log.type === 'pos' ? 'var(--success)' : log.type === 'auth' ? 'var(--primary-light)' : log.type === 'approval' ? 'var(--warning)' : 'var(--info)' }}>
                </div>
                <div className="flex-1">
                  <span className="font-semibold text-white text-sm">{log.user}</span>
                  <span className="text-sm ml-2" style={{ color: 'var(--text-secondary)' }}>{log.action}</span>
                </div>
                <div className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{log.time}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Schedule Tab */}
      {activeTab === 'schedule' && (
        <div className="card">
          <div className="section-title mb-4">📅 Jadwal Shift Minggu Ini</div>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Staff</th>
                  <th>Senin</th>
                  <th>Selasa</th>
                  <th>Rabu</th>
                  <th>Kamis</th>
                  <th>Jumat</th>
                  <th>Sabtu</th>
                  <th>Minggu</th>
                </tr>
              </thead>
              <tbody>
                {users.filter((u: any) => u.role === 'CASHIER' || u.role === 'MANAGER' || u.role === 'cashier' || u.role === 'manager').map((u: any) => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)' }}>
                          {u.name.charAt(0)}
                        </div>
                        <span className="text-sm font-semibold">{u.name.split(' ')[0]}</span>
                      </div>
                    </td>
                    {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day, di) => (
                      <td key={day}>
                        {di < 5 ? (
                          <span className="badge badge-primary text-xs">07-15</span>
                        ) : di === 5 ? (
                          <span className="badge badge-warning text-xs">08-16</span>
                        ) : (
                          <span className="badge badge-muted text-xs">Libur</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
