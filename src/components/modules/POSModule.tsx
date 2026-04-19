'use client';

import React, { useState, useMemo } from 'react';
import {
  Search, Plus, Minus, Trash2, ShoppingCart, User, Tag,
  Percent, Receipt, CreditCard, Banknote, Smartphone, QrCode,
  ChevronRight, X, Check, Keyboard, Scan
} from 'lucide-react';
import { useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { formatCurrency } from '@/lib/data';
import { Product } from '@/lib/types';
import { useProducts, useCustomers, useTransactions } from '@/lib/use-api';

type PayView = 'cart' | 'payment' | 'success';

function ProductCard({ product, onAdd }: { product: any; onAdd: () => void }) {
  const isLowStock = (product.stock ?? product.quantity ?? 0) <= (product.minStock ?? 0);
  const isOutOfStock = (product.stock ?? product.quantity ?? 0) === 0;
  const categoryIcon = product.category?.icon ?? '📦';
  return (
    <button
      className="product-card"
      onClick={onAdd}
      disabled={isOutOfStock}
      style={{ opacity: isOutOfStock ? 0.4 : 1 }}
    >
      {isLowStock && !isOutOfStock && (
        <span className="stock-badge badge badge-warning">Low</span>
      )}
      <div className="text-3xl mb-2">
        {categoryIcon}
      </div>
      <div className="text-sm font-semibold text-white leading-tight mb-1 text-left">{product.name}</div>
      <div className="text-xs mb-2 text-left" style={{ color: 'var(--text-muted)' }}>Stok: {product.stock ?? product.quantity ?? 0} {product.unit?.name ?? product.unit ?? 'pcs'}</div>
      <div className="text-sm font-black text-left" style={{ color: 'var(--primary-light)' }}>{formatCurrency(product.price)}</div>
    </button>
  );
}

const PAYMENT_OPTIONS = [
  { key: 'cash',   label: 'Tunai',  icon: Banknote,    color: '#10B981' },
  { key: 'qris',   label: 'QRIS',   icon: QrCode,      color: '#3B82F6' },
  { key: 'debit',  label: 'Debit',  icon: CreditCard,  color: '#8B5CF6' },
  { key: 'ewallet',label: 'E-Wallet',icon: Smartphone, color: '#F59E0B' },
];

export default function POSModule() {
  const { data: dbProducts, fetch: fetchProducts } = useProducts();
  const { data: dbCustomers, fetch: fetchCustomers } = useCustomers();
  const { create: createTransaction } = useTransactions();
  const { currentUser } = useAppStore();
  const branchId = currentUser?.branchId || '';

  useEffect(() => {
    fetchProducts();
    fetchCustomers();
  }, [fetchProducts, fetchCustomers]);

  const products = dbProducts || [];
  const customers = dbCustomers || [];

  const {
    cart, addToCart, removeFromCart, updateCartItem, clearCart,
    cartSubtotal, cartDiscount, cartTax, cartTotal, cartProfit,
    taxRate, globalDiscount, globalDiscountType, setGlobalDiscount,
    selectedCustomer, setSelectedCustomer
  } = useAppStore();

  const [activeCat, setActiveCat] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [payView, setPayView] = useState<PayView>('cart');
  const [selectedPayment, setSelectedPayment] = useState('qris');
  const [cashReceived, setCashReceived] = useState('');
  const [showCustomerSearch, setShowCustomerSearch] = useState(false);
  const [custSearch, setCustSearch] = useState('');

  // Derive unique categories from fetched products
  const dbCategories = useMemo(() => {
    const map = new Map<string, { id: string; name: string; icon: string }>();
    for (const p of products) {
      const cat = (p as any).category;
      if (cat && !map.has(cat.id)) {
        map.set(cat.id, { id: cat.id, name: cat.name, icon: cat.icon || '📦' });
      }
    }
    return Array.from(map.values());
  }, [products]);

  const filteredProducts = products.filter((p: any) => {
    const matchCat = activeCat === 'all' || (p.category?.id === activeCat || p.categoryId === activeCat);
    const matchSearch = search === '' || p.name.toLowerCase().includes(search.toLowerCase()) || (p.barcode && p.barcode.includes(search));
    return matchCat && matchSearch && p.isActive;
  });

  const totalAmt = cartTotal();
  const cashAmt = parseFloat(cashReceived.replace(/\./g, '')) || 0;
  const change = cashAmt - totalAmt;

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setPayView('payment');
  };

  const handlePay = async () => {
    if (selectedPayment === 'cash' && cashAmt < totalAmt) return;

    try {
      await createTransaction({
        branchId,
        totalAmount: totalAmt,
        subtotal: cartSubtotal(),
        taxAmount: cartTax(),
        taxRate: taxRate,
        discountAmount: cartDiscount(),
        globalDiscountType: globalDiscountType.toUpperCase(),
        globalDiscount,
        paymentMethod: selectedPayment.toUpperCase(),
        status: 'COMPLETED',
        amountPaid: selectedPayment === 'cash' ? cashAmt : totalAmt,
        customerId: selectedCustomer?.id,
        items: cart.map(c => ({
          productId: c.productId,
          quantity: c.quantity,
          unitPrice: c.unitPrice,
          subtotal: c.subtotal,
          discount: c.discount || 0,
          discountType: (c.discountType || 'FIXED').toUpperCase()
        }))
      });
      setPayView('success');
      setTimeout(() => { clearCart(); setPayView('cart'); setSelectedPayment('qris'); setCashReceived(''); }, 3000);
    } catch (e) {
      alert("Gagal memproses transaksi: " + (e instanceof Error ? e.message : 'Unknown error'));
    }
  };

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(custSearch.toLowerCase()) || c.phone.includes(custSearch)
  );

  return (
    <div className="flex h-full gap-0 -m-6">
      {/* Left: Product Panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Search & Category */}
        <div className="p-4 border-b flex flex-col gap-3" style={{ borderColor: 'var(--border)', background: 'var(--bg-surface)' }}>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                className="input input-search text-sm"
                placeholder="Cari produk atau scan barcode..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ height: 40 }}
              />
            </div>
            <button className="btn btn-secondary btn-icon"><Scan size={16} /></button>
            <button className="btn btn-secondary btn-icon"><Keyboard size={16} /></button>
          </div>
          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              className={`btn btn-sm flex-shrink-0 ${activeCat === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveCat('all')}>Semua</button>
            {dbCategories.map(c => (
              <button
                key={c.id}
                className={`btn btn-sm flex-shrink-0 gap-1 ${activeCat === c.id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveCat(c.id)}>
                <span>{c.icon}</span>{c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 gap-3">
              <span className="text-5xl">🔍</span>
              <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Produk tidak ditemukan</div>
            </div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map(p => (
                <ProductCard key={p.id} product={p} onAdd={() => addToCart(p)} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart Panel */}
      <div className="cart-panel flex flex-col">
        {payView === 'cart' && (
          <>
            {/* Cart Header */}
            <div className="p-4 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <ShoppingCart size={17} style={{ color: 'var(--primary-light)' }} />
                  <span className="font-bold">Keranjang</span>
                  {cart.length > 0 && <span className="badge badge-primary">{cart.length}</span>}
                </div>
                {cart.length > 0 && (
                  <button className="btn btn-danger btn-sm gap-1" onClick={clearCart}>
                    <Trash2 size={12} /> Kosongkan
                  </button>
                )}
              </div>
              {/* Customer */}
              <button
                className="w-full flex items-center gap-2 p-2.5 rounded-xl text-sm"
                style={{ background: 'var(--bg-input)', border: '1px solid var(--border)' }}
                onClick={() => setShowCustomerSearch(true)}>
                <User size={15} style={{ color: 'var(--text-muted)' }} />
                {selectedCustomer
                  ? <><span className="font-semibold flex-1 text-left">{selectedCustomer.name}</span><span style={{ color: 'var(--success)', fontSize: 11 }}>⭐ {selectedCustomer.loyaltyPoints} pts</span></>
                  : <span className="flex-1 text-left" style={{ color: 'var(--text-muted)' }}>Pelanggan umum (klik pilih)</span>
                }
              </button>
            </div>

            {/* Customer Search Modal */}
            {showCustomerSearch && (
              <div className="overlay" onClick={() => setShowCustomerSearch(false)}>
                <div className="modal" onClick={e => e.stopPropagation()}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg">Pilih Pelanggan</h3>
                    <button onClick={() => setShowCustomerSearch(false)}><X size={18} /></button>
                  </div>
                  <input className="input mb-3" placeholder="Cari nama / nomor HP..." value={custSearch} onChange={e => setCustSearch(e.target.value)} />
                  <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                    <button className="flex items-center gap-3 p-3 rounded-xl text-left hover:bg-white hover:bg-opacity-5"
                      onClick={() => { setSelectedCustomer(null); setShowCustomerSearch(false); setCustSearch(''); }}>
                      <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Tidak ada pelanggan (umum)</span>
                    </button>
                    {filteredCustomers.map(c => (
                      <button key={c.id} className="flex items-center gap-3 p-3 rounded-xl text-left hover:bg-white hover:bg-opacity-5"
                        onClick={() => { setSelectedCustomer(c); setShowCustomerSearch(false); setCustSearch(''); }}>
                        <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white flex-shrink-0"
                          style={{ background: c.segment === 'vip' ? 'linear-gradient(135deg, #F59E0B, #D97706)' : 'linear-gradient(135deg, #3B82F6, #2563EB)' }}>
                          {c.name.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-sm">{c.name}</div>
                          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.phone} • {c.loyaltyPoints} pts</div>
                        </div>
                        <span className={`badge badge-${c.segment === 'vip' ? 'warning' : c.segment === 'new' ? 'success' : 'muted'}`}>{c.segment}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 py-12">
                  <ShoppingCart size={48} style={{ color: 'var(--text-muted)', opacity: 0.3 }} />
                  <div className="text-sm" style={{ color: 'var(--text-muted)' }}>Keranjang kosong</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Klik produk untuk menambahkan</div>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.productId} className="p-3 rounded-xl" style={{ background: 'var(--bg-input)', border: '1px solid var(--border)' }}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex-1">
                        <div className="text-sm font-semibold leading-tight">{item.product.name}</div>
                        <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{formatCurrency(item.unitPrice)} / {item.product.unit}</div>
                      </div>
                      <button onClick={() => removeFromCart(item.productId)}><X size={14} style={{ color: 'var(--text-muted)' }} /></button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <button className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{ background: 'var(--bg-card)' }}
                          onClick={() => updateCartItem(item.productId, item.quantity - 1)}>
                          <Minus size={12} />
                        </button>
                        <span className="text-sm font-bold w-8 text-center">{item.quantity}</span>
                        <button className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{ background: 'var(--primary)', color: 'white' }}
                          onClick={() => updateCartItem(item.productId, item.quantity + 1)}>
                          <Plus size={12} />
                        </button>
                      </div>
                      <div className="font-bold text-sm">{formatCurrency(item.subtotal)}</div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Totals */}
            {cart.length > 0 && (
              <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
                {/* Discount */}
                <div className="flex gap-2 mb-3">
                  <div className="relative flex-1">
                    <Tag size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      type="number"
                      className="input text-sm"
                      placeholder="Diskon"
                      value={globalDiscount || ''}
                      onChange={e => setGlobalDiscount(Number(e.target.value), globalDiscountType)}
                      style={{ paddingLeft: 30 }}
                    />
                  </div>
                  <button
                    className={`btn btn-sm ${globalDiscountType === 'percentage' ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setGlobalDiscount(globalDiscount, globalDiscountType === 'percentage' ? 'fixed' : 'percentage')}>
                    <Percent size={13} />
                  </button>
                </div>

                <div className="flex flex-col gap-1 text-sm mb-3">
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                    <span>{formatCurrency(cartSubtotal())}</span>
                  </div>
                  {cartDiscount() > 0 && (
                    <div className="flex justify-between" style={{ color: 'var(--danger)' }}>
                      <span>Diskon</span>
                      <span>-{formatCurrency(cartDiscount())}</span>
                    </div>
                  )}
                  <div className="flex justify-between" style={{ color: 'var(--text-secondary)' }}>
                    <span>PPN {taxRate}%</span>
                    <span>{formatCurrency(cartTax())}</span>
                  </div>
                  <div className="divider"></div>
                  <div className="flex justify-between font-black text-lg">
                    <span className="text-white">TOTAL</span>
                    <span style={{ color: 'var(--primary-light)' }}>{formatCurrency(totalAmt)}</span>
                  </div>
                </div>

                {/* Profit Preview */}
                <div className="p-2.5 rounded-xl mb-3 flex items-center justify-between"
                  style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)' }}>
                  <span className="text-xs font-medium" style={{ color: 'var(--success)' }}>💰 Estimasi Profit</span>
                  <span className="text-sm font-bold" style={{ color: 'var(--success)' }}>{formatCurrency(cartProfit())}</span>
                </div>

                <button className="btn btn-success w-full btn-lg gap-2" onClick={handleCheckout}>
                  <Receipt size={18} /> Bayar Sekarang <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}

        {/* Payment View */}
        {payView === 'payment' && (
          <div className="flex flex-col h-full">
            <div className="p-4 border-b flex items-center gap-3" style={{ borderColor: 'var(--border)' }}>
              <button onClick={() => setPayView('cart')}><X size={18} /></button>
              <span className="font-bold text-lg">Pilih Pembayaran</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="text-center mb-6">
                <div className="text-sm mb-1" style={{ color: 'var(--text-muted)' }}>Total Tagihan</div>
                <div className="text-3xl font-black" style={{ color: 'var(--primary-light)' }}>{formatCurrency(totalAmt)}</div>
              </div>

              {/* Payment Methods */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                {PAYMENT_OPTIONS.map(p => {
                  const Icon = p.icon;
                  return (
                    <button
                      key={p.key}
                      onClick={() => setSelectedPayment(p.key)}
                      className="p-4 rounded-xl flex flex-col items-center gap-2 transition-all"
                      style={{
                        background: selectedPayment === p.key ? `rgba(${p.color.replace('#', '')}, 0.15)` : 'var(--bg-input)',
                        border: `2px solid ${selectedPayment === p.key ? p.color : 'var(--border)'}`,
                      }}>
                      <Icon size={24} style={{ color: p.color }} />
                      <span className="text-sm font-semibold">{p.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Cash Input */}
              {selectedPayment === 'cash' && (
                <div className="mb-4 animate-fade-in">
                  <label className="text-sm font-semibold mb-2 block" style={{ color: 'var(--text-secondary)' }}>Uang Diterima</label>
                  <input
                    type="number"
                    className="input text-lg font-bold"
                    placeholder="0"
                    value={cashReceived}
                    onChange={e => setCashReceived(e.target.value)}
                  />
                  {cashAmt >= totalAmt && (
                    <div className="mt-2 p-3 rounded-xl flex justify-between items-center animate-fade-in"
                      style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                      <span className="text-sm font-semibold" style={{ color: 'var(--success)' }}>Kembalian</span>
                      <span className="text-lg font-black" style={{ color: 'var(--success)' }}>{formatCurrency(change)}</span>
                    </div>
                  )}
                  {/* Quick Cash */}
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    {[totalAmt, 50000, 100000, 50000 * Math.ceil(totalAmt / 50000)].map(v => (
                      <button key={v} className="btn btn-secondary btn-sm" onClick={() => setCashReceived(String(v))}>
                        {formatCurrency(v)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* QRIS Display */}
              {selectedPayment === 'qris' && (
                <div className="text-center p-4 rounded-xl animate-fade-in" style={{ background: 'var(--bg-input)', border: '1px solid var(--border)' }}>
                  <div className="text-4xl mb-2">📱</div>
                  <div className="text-sm font-semibold">Scan QRIS</div>
                  <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Arahkan kamera ke kode QR</div>
                  <div className="mt-3 p-4 bg-white rounded-xl text-gray-900 text-xs font-mono">
                    [QR CODE SIMULATION]
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
              <button
                className="btn btn-success w-full btn-lg gap-2"
                onClick={handlePay}
                disabled={selectedPayment === 'cash' && cashAmt < totalAmt}>
                <Check size={18} /> Konfirmasi Bayar
              </button>
            </div>
          </div>
        )}

        {/* Success View */}
        {payView === 'success' && (
          <div className="flex flex-col items-center justify-center h-full p-6 text-center animate-fade-in">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-4 animate-pulse-glow"
              style={{ background: 'rgba(16,185,129,0.2)', border: '3px solid var(--success)' }}>
              <Check size={36} style={{ color: 'var(--success)' }} strokeWidth={3} />
            </div>
            <h2 className="text-2xl font-black text-white mb-2">Pembayaran Berhasil!</h2>
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
              Transaksi #{Math.random().toString(36).substring(2, 8).toUpperCase()} selesai
            </p>
            <div className="w-full p-4 rounded-xl mb-4" style={{ background: 'var(--bg-input)', border: '1px solid var(--border)' }}>
              <div className="flex justify-between text-sm mb-2">
                <span style={{ color: 'var(--text-muted)' }}>Total</span>
                <span className="font-bold text-white">{formatCurrency(totalAmt)}</span>
              </div>
              {selectedPayment === 'cash' && (
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-muted)' }}>Kembalian</span>
                  <span className="font-bold" style={{ color: 'var(--success)' }}>{formatCurrency(Math.max(0, change))}</span>
                </div>
              )}
            </div>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Layar akan reset otomatis...</p>
          </div>
        )}
      </div>
    </div>
  );
}
