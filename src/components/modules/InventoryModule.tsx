'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Download,
  Edit3,
  RefreshCw,
} from 'lucide-react';
import { formatCurrency } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { useInventory } from '@/lib/use-api';

type StockFilter = 'all' | 'low' | 'ok';
type SortBy = 'name' | 'stock' | 'price';

type InventoryItem = {
  id: string;
  quantity: number;
  product: {
    id: string;
    sku: string;
    name: string;
    price: number;
    cost: number;
    minStock: number;
    hasExpiry: boolean;
    expiryDate?: string | null;
    isActive: boolean;
    category?: {
      id: string;
      name: string;
      icon?: string;
    };
    unit?: {
      name: string;
    };
  };
};

function stockStatus(quantity: number, minStock: number) {
  if (quantity === 0) {
    return { label: 'Habis', color: '#EF4444', bg: 'rgba(239,68,68,0.1)' };
  }

  if (quantity <= minStock) {
    return { label: 'Rendah', color: '#F59E0B', bg: 'rgba(245,158,11,0.1)' };
  }

  return { label: 'Aman', color: '#10B981', bg: 'rgba(16,185,129,0.1)' };
}

export default function InventoryModule() {
  const { currentUser } = useAppStore();
  const branchId = currentUser?.branchId;
  const { data, loading, error, fetch } = useInventory(branchId);
  const [expiryCutoff] = useState(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date.getTime() + 90 * 24 * 60 * 60 * 1000;
  });

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [filterStock, setFilterStock] = useState<StockFilter>('all');
  const [sortBy, setSortBy] = useState<SortBy>('name');

  useEffect(() => {
    void fetch();
  }, [fetch]);

  const inventory = useMemo(() => (Array.isArray(data) ? (data as InventoryItem[]) : []), [data]);

  const categories = useMemo(() => {
    const map = new Map<string, { id: string; name: string; icon: string }>();

    for (const item of inventory) {
      const category = item.product.category;
      if (category && !map.has(category.id)) {
        map.set(category.id, {
          id: category.id,
          name: category.name,
          icon: category.icon || '📦',
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [inventory]);

  useEffect(() => {
    if (filterCat !== 'all' && !categories.some((category) => category.id === filterCat)) {
      setFilterCat('all');
    }
  }, [categories, filterCat]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return inventory
      .filter((item) => {
        const product = item.product;
        const matchSearch =
          query === '' ||
          product.name.toLowerCase().includes(query) ||
          product.sku.toLowerCase().includes(query);
        const matchCat = filterCat === 'all' || product.category?.id === filterCat;
        const matchStock =
          filterStock === 'all' ||
          (filterStock === 'low' ? item.quantity <= product.minStock : item.quantity > product.minStock);

        return matchSearch && matchCat && matchStock && product.isActive;
      })
      .sort((a, b) => {
        if (sortBy === 'stock') {
          return a.quantity - b.quantity;
        }

        if (sortBy === 'price') {
          return b.product.price - a.product.price;
        }

        return a.product.name.localeCompare(b.product.name);
      });
  }, [inventory, search, filterCat, filterStock, sortBy]);

  const totalProducts = inventory.length;
  const totalValue = inventory.reduce((sum, item) => sum + item.quantity * item.product.cost, 0);
  const lowStock = inventory.filter((item) => item.quantity <= item.product.minStock).length;
  const expiring = inventory.filter((item) => {
    if (!item.product.hasExpiry || !item.product.expiryDate) {
      return false;
    }

    const expiryDate = new Date(item.product.expiryDate).getTime();
    return expiryDate <= expiryCutoff;
  }).length;

  const isInitialLoading = loading && inventory.length === 0;

  return (
    <div className="animate-fade-in flex flex-col gap-4">
      {error && (
        <div className="card" style={{ borderColor: 'rgba(239,68,68,0.3)' }}>
          <div className="text-sm" style={{ color: 'var(--danger)' }}>
            Gagal memuat inventory: {error}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Total Lokasi Stok', value: isInitialLoading ? 'Memuat...' : totalProducts, icon: '📦' },
          { label: 'Nilai Inventaris', value: isInitialLoading ? 'Memuat...' : formatCurrency(totalValue), icon: '💰' },
          { label: 'Stok Rendah', value: isInitialLoading ? 'Memuat...' : lowStock, icon: '⚠️', alert: lowStock > 0 },
          { label: 'Segera Kadaluarsa', value: isInitialLoading ? 'Memuat...' : expiring, icon: '⏰', alert: expiring > 0 },
        ].map((stat) => (
          <div key={stat.label} className="stat-card">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{stat.icon}</span>
              {stat.alert && <span className="badge badge-warning animate-pulse">Perhatian</span>}
            </div>
            <div className="text-xl font-black text-white">{stat.value}</div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1" style={{ minWidth: 240 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="input input-search"
              placeholder="Cari produk atau SKU..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select className="input" style={{ width: 'auto' }} value={filterCat} onChange={(event) => setFilterCat(event.target.value)}>
            <option value="all">Semua Kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.icon} {category.name}
              </option>
            ))}
          </select>
          <select className="input" style={{ width: 'auto' }} value={filterStock} onChange={(event) => setFilterStock(event.target.value as StockFilter)}>
            <option value="all">Semua Stok</option>
            <option value="low">Stok Rendah/Habis</option>
            <option value="ok">Stok Aman</option>
          </select>
          <select className="input" style={{ width: 'auto' }} value={sortBy} onChange={(event) => setSortBy(event.target.value as SortBy)}>
            <option value="name">Urutkan: Nama</option>
            <option value="stock">Urutkan: Stok</option>
            <option value="price">Urutkan: Harga</option>
          </select>
          <button className="btn btn-secondary gap-2 ml-auto" onClick={() => void fetch()}>
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button className="btn btn-primary gap-2">
            <Plus size={15} /> Tambah Produk
          </button>
          <button className="btn btn-secondary gap-2">
            <Download size={15} /> Export
          </button>
        </div>
      </div>

      <div className="card p-0">
        <div className="px-5 py-4 border-b flex items-center gap-3" style={{ borderColor: 'var(--border)' }}>
          <span className="section-title">Daftar Inventory</span>
          <span className="badge badge-muted">{filtered.length} item</span>
        </div>

        <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Produk</th>
                <th>SKU</th>
                <th>Kategori</th>
                <th>Harga Jual</th>
                <th>HPP</th>
                <th>Margin</th>
                <th>Stok</th>
                <th>Min. Stok</th>
                <th>Status</th>
                <th>Kadaluarsa</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const product = item.product;
                const category = product.category;
                const status = stockStatus(item.quantity, product.minStock);
                const margin = product.price > 0 ? (((product.price - product.cost) / product.price) * 100).toFixed(1) : '0.0';

                return (
                  <tr key={item.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{category?.icon || '📦'}</span>
                        <div>
                          <div className="font-semibold text-white">{product.name}</div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            {product.unit?.name || 'pcs'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td><span className="font-mono text-xs font-semibold">{product.sku}</span></td>
                    <td><span className="badge badge-muted">{category?.name || '-'}</span></td>
                    <td className="font-semibold">{formatCurrency(product.price)}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{formatCurrency(product.cost)}</td>
                    <td>
                      <span className="font-bold" style={{ color: Number(margin) > 25 ? 'var(--success)' : Number(margin) > 15 ? 'var(--warning)' : 'var(--danger)' }}>
                        {margin}%
                      </span>
                    </td>
                    <td>
                      <div>
                        <span className="font-bold" style={{ color: status.color }}>{item.quantity}</span>
                        <span className="text-xs ml-1" style={{ color: 'var(--text-muted)' }}>{product.unit?.name || 'pcs'}</span>
                      </div>
                      <div className="progress-bar mt-1" style={{ width: 60 }}>
                        <div
                          className="progress-fill"
                          style={{ width: `${Math.min((item.quantity / ((product.minStock || 1) * 3)) * 100, 100)}%`, background: status.color }}
                        />
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{product.minStock} {product.unit?.name || 'pcs'}</td>
                    <td>
                      <span className="badge" style={{ background: status.bg, color: status.color }}>
                        {status.label}
                      </span>
                    </td>
                    <td style={{ color: product.hasExpiry ? 'var(--warning)' : 'var(--text-muted)' }}>
                      {product.hasExpiry && product.expiryDate ? new Date(product.expiryDate).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}
                    </td>
                    <td>
                      <button className="btn btn-secondary btn-icon btn-sm">
                        <Edit3 size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {!isInitialLoading && filtered.length === 0 && (
                <tr>
                  <td colSpan={11} className="text-center py-10" style={{ color: 'var(--text-muted)' }}>
                    Tidak ada inventory yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
