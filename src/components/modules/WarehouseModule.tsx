'use client';

import React, { useState } from 'react';
import {
  Warehouse, ArrowRight, ArrowLeftRight, Plus, Check, Clock,
  Truck, Package, FileText, AlertCircle, ChevronRight, Eye
} from 'lucide-react';
import { warehouses, suppliers, formatCurrency } from '@/lib/data';
import { StockTransfer, PurchaseOrder } from '@/lib/types';
import { useWarehouse, useProducts, useBranches } from '@/lib/use-api';
import { useEffect } from 'react';

type ActiveTab = 'overview' | 'transfers' | 'po' | 'suppliers';

const statusColors: Record<string, { color: string; bg: string; label: string }> = {
  draft: { color: '#6B7280', bg: 'rgba(107,114,128,0.1)', label: 'Draft' },
  pending: { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', label: 'Menunggu' },
  submitted: { color: '#3B82F6', bg: 'rgba(59,130,246,0.1)', label: 'Diajukan' },
  approved: { color: '#8B5CF6', bg: 'rgba(139,92,246,0.1)', label: 'Disetujui' },
  in_transit: { color: '#06B6D4', bg: 'rgba(6,182,212,0.1)', label: 'Transit' },
  received: { color: '#10B981', bg: 'rgba(16,185,129,0.1)', label: 'Diterima' },
  cancelled: { color: '#EF4444', bg: 'rgba(239,68,68,0.1)', label: 'Dibatalkan' },
};

const POStatusIcons: Record<string, React.ElementType> = {
  draft: FileText, submitted: FileText, approved: Check, received: Package,
};

export default function WarehouseModule() {
  const [tab, setTab] = useState<ActiveTab>('overview');

  const { data: warehouseData, fetch: fetchWarehouse } = useWarehouse();
  const { data: dbProducts, fetch: fetchProducts } = useProducts();
  const { data: dbBranches, fetch: fetchBranches } = useBranches();

  useEffect(() => {
    void fetchWarehouse();
    void fetchProducts();
    void fetchBranches();
  }, [fetchWarehouse, fetchProducts, fetchBranches]);

  const purchaseOrders = warehouseData?.purchaseOrders || [];
  const stockTransfers = warehouseData?.stockTransfers || [];
  const products = dbProducts || [];
  const branches = dbBranches || [];

  const getLocationName = (id?: string) => {
    if (!id) return '-';
    return warehouses.find(w => w.id === id)?.name || branches.find(b => b.id === id)?.name || id;
  };

  return (
    <div className="animate-fade-in flex flex-col gap-4">
      {/* Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Gudang', value: warehouses.length, icon: '🏭', color: '#3B82F6' },
          { label: 'PO Aktif', value: purchaseOrders.filter((p: any) => ['submitted', 'approved'].includes(p.status)).length, icon: '📋', color: '#8B5CF6' },
          { label: 'Transfer Pending', value: stockTransfers.filter((s: any) => s.status === 'pending').length, icon: '🚚', color: '#F59E0B' },
          { label: 'Supplier Aktif', value: suppliers.filter(s => s.isActive).length, icon: '🤝', color: '#10B981' },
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
        {(['overview', 'transfers', 'po', 'suppliers'] as ActiveTab[]).map(t => (
          <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'overview' ? '🏭 Gudang' : t === 'transfers' ? '🚚 Transfer Stok' : t === 'po' ? '📋 Purchase Order' : '🤝 Supplier'}
          </button>
        ))}
        <button className="btn btn-primary btn-sm gap-1.5 ml-auto">
          <Plus size={13} /> {tab === 'po' ? 'Buat PO' : tab === 'transfers' ? 'Transfer Baru' : tab === 'suppliers' ? 'Tambah Supplier' : 'Tambah Gudang'}
        </button>
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {warehouses.map(wh => (
            <div key={wh.id} className="card">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl"
                    style={{ background: 'rgba(59,130,246,0.1)' }}>🏭</div>
                  <div>
                    <div className="font-bold text-white">{wh.name}</div>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{wh.address}</div>
                  </div>
                </div>
                <div className={`dot ${wh.isActive ? 'dot-success dot-pulse' : 'dot-danger'}`}></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Total SKU', value: products.length },
                  { label: 'Total Stok', value: products.reduce((s: number, p: any) => s + (p.stock || 0), 0).toLocaleString('id-ID') },
                  { label: 'Nilai Stok', value: formatCurrency(products.reduce((s: number, p: any) => s + (p.stock || 0) * (p.cost || 0), 0)).replace('Rp\xa0', 'Rp ') },
                ].map(stat => (
                  <div key={stat.label} className="p-3 rounded-xl text-center" style={{ background: 'var(--bg-input)' }}>
                    <div className="text-sm font-bold text-white">{stat.value}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span>Manager: <strong className="text-white">{wh.manager}</strong></span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Stock Transfers Tab */}
      {tab === 'transfers' && (
        <div className="card p-0">
          <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <span className="section-title">Transfer Stok</span>
          </div>
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Dari</th>
                  <th></th>
                  <th>Ke</th>
                  <th>Item</th>
                  <th>Status</th>
                  <th>Diajukan</th>
                  <th>Catatan</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {stockTransfers.map((st: any) => {
                  const s = statusColors[st.status];
                  return (
                    <tr key={st.id}>
                      <td><span className="font-mono font-bold text-xs">{st.id.toUpperCase()}</span></td>
                      <td>
                        <div className="text-sm font-semibold">{getLocationName(st.fromWarehouseId)}</div>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Gudang</div>
                      </td>
                      <td><ArrowRight size={14} style={{ color: 'var(--text-muted)' }} /></td>
                      <td>
                        <div className="text-sm font-semibold">{getLocationName(st.toWarehouseId || st.toBranchId)}</div>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{st.toWarehouseId ? 'Gudang' : 'Cabang'}</div>
                      </td>
                      <td>
                        <span className="badge badge-muted">{st.items.length} produk</span>
                      </td>
                      <td>
                        <span className="badge" style={{ background: s.bg, color: s.color }}>{s.label}</span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                        {new Date(st.createdAt).toLocaleDateString('id-ID')}
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: 12, maxWidth: 120 }}>
                        <span className="truncate block">{st.notes || '-'}</span>
                      </td>
                      <td>
                        <div className="flex gap-1">
                          <button className="btn btn-secondary btn-icon btn-sm"><Eye size={13} /></button>
                          {st.status === 'pending' && (
                            <button className="btn btn-success btn-sm gap-1"><Check size={12} /> Approve</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Purchase Orders Tab */}
      {tab === 'po' && (
        <div className="card p-0">
          <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <span className="section-title">Purchase Orders</span>
          </div>
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>ID PO</th>
                  <th>Supplier</th>
                  <th>Gudang</th>
                  <th>Item</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Tanggal</th>
                  <th>Diterima</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {purchaseOrders.map((po: any) => {
                  const s = statusColors[po.status];
                  const sup = suppliers.find(x => x.id === po.supplierId);
                  const wh = warehouses.find(x => x.id === po.warehouseId);
                  return (
                    <tr key={po.id}>
                      <td><span className="font-mono font-bold text-xs">{po.id.toUpperCase()}</span></td>
                      <td>
                        <div className="font-semibold text-white text-sm">{sup?.name}</div>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{sup?.paymentTerms}</div>
                      </td>
                      <td><span className="text-sm">{wh?.name}</span></td>
                      <td><span className="badge badge-muted">{po.items.length} produk</span></td>
                      <td className="font-bold">{formatCurrency(po.totalAmount)}</td>
                      <td><span className="badge" style={{ background: s.bg, color: s.color }}>{s.label}</span></td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{new Date(po.createdAt).toLocaleDateString('id-ID')}</td>
                      <td style={{ color: po.receivedAt ? 'var(--success)' : 'var(--text-muted)', fontSize: 12 }}>
                        {po.receivedAt ? new Date(po.receivedAt).toLocaleDateString('id-ID') : 'Belum'}
                      </td>
                      <td>
                        <div className="flex gap-1">
                          <button className="btn btn-secondary btn-icon btn-sm"><Eye size={13} /></button>
                          {po.status === 'submitted' && (
                            <button className="btn btn-primary btn-sm gap-1"><Check size={12} /> Approve</button>
                          )}
                          {po.status === 'approved' && (
                            <button className="btn btn-success btn-sm gap-1"><Truck size={12} /> Terima</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Suppliers Tab */}
      {tab === 'suppliers' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          {suppliers.map(sup => (
            <div key={sup.id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ background: 'rgba(16,185,129,0.1)' }}>🤝</div>
                <span className={`badge ${sup.isActive ? 'badge-success' : 'badge-danger'}`}>
                  {sup.isActive ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>
              <div className="font-bold text-white mb-1">{sup.name}</div>
              <div className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>{sup.address}</div>
              <div className="flex flex-col gap-1.5 text-xs">
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-secondary)' }}>Telepon</span>
                  <span className="font-semibold">{sup.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-secondary)' }}>Email</span>
                  <span className="font-semibold">{sup.email || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-secondary)' }}>Termin</span>
                  <span className="font-semibold" style={{ color: 'var(--primary-light)' }}>{sup.paymentTerms}</span>
                </div>
                <div className="divider"></div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--text-secondary)' }}>Total PO</span>
                  <span className="font-bold text-white">{purchaseOrders.filter((po: any) => po.supplierId === sup.id).length} PO</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
