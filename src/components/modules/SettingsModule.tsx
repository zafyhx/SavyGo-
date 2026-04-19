'use client';

import React, { useState } from 'react';
import {
  Settings, Shield, Percent, Globe, Bell, Database, Wifi, Save,
  ChevronRight, Zap, Key, Lock, Cloud, RefreshCw
} from 'lucide-react';

type SettingTab = 'general' | 'tax' | 'sync' | 'security' | 'integrations' | 'backup';

export default function SettingsModule() {
  const [tab, setTab] = useState<SettingTab>('general');
  const [taxRate, setTaxRate] = useState(11);
  const [syncInterval, setSyncInterval] = useState(30);
  const [autoBackup, setAutoBackup] = useState(true);
  const [offlineMode, setOfflineMode] = useState(true);

  const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!value)}
      className="relative w-12 h-6 rounded-full transition-all flex-shrink-0"
      style={{ background: value ? 'var(--primary)' : 'var(--bg-input)', border: value ? 'none' : '1px solid var(--border)' }}>
      <div className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all"
        style={{ left: value ? '26px' : '2px' }}></div>
    </button>
  );

  const settingTabs = [
    { id: 'general', label: '⚙️ Umum' },
    { id: 'tax', label: '💲 Pajak & Harga' },
    { id: 'sync', label: '🔄 Sinkronisasi' },
    { id: 'security', label: '🔒 Keamanan' },
    { id: 'integrations', label: '🔌 Integrasi' },
    { id: 'backup', label: '☁️ Backup' },
  ] as const;

  return (
    <div className="animate-fade-in flex flex-col gap-4">
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* Setting Nav */}
        <div className="card p-2">
          <div className="px-3 py-2 mb-2 text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>Pengaturan</div>
          {settingTabs.map(t => (
            <button
              key={t.id}
              className={`nav-item w-full text-left ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id as SettingTab)}>
              {t.label}
              <ChevronRight size={14} className="ml-auto" style={{ color: 'var(--text-muted)' }} />
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="xl:col-span-3 flex flex-col gap-4">
          {/* General Settings */}
          {tab === 'general' && (
            <div className="card">
              <div className="section-title mb-4">⚙️ Pengaturan Umum</div>
              <div className="flex flex-col gap-6">
                {[
                  { label: 'Nama Toko', placeholder: 'SavyGo Pusat', type: 'text' },
                  { label: 'Alamat Toko', placeholder: 'Jl. Sudirman No. 1, Jakarta', type: 'text' },
                  { label: 'Telepon', placeholder: '021-5551234', type: 'tel' },
                  { label: 'Email Bisnis', placeholder: 'admin@savygo.id', type: 'email' },
                ].map(f => (
                  <div key={f.label}>
                    <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>{f.label}</label>
                    <input type={f.type} className="input" placeholder={f.placeholder} defaultValue={f.placeholder} />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Zona Waktu</label>
                  <select className="input">
                    <option>Asia/Jakarta (WIB +07:00)</option>
                    <option>Asia/Makassar (WITA +08:00)</option>
                    <option>Asia/Jayapura (WIT +09:00)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Mata Uang</label>
                  <select className="input"><option>IDR - Rupiah Indonesia</option></select>
                </div>
                <button className="btn btn-primary gap-2"><Save size={15} /> Simpan Perubahan</button>
              </div>
            </div>
          )}

          {/* Tax Settings */}
          {tab === 'tax' && (
            <div className="card">
              <div className="section-title mb-4">💲 Pengaturan Pajak & Harga</div>
              <div className="flex flex-col gap-5">
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
                    Tarif PPN (%) — Default: {taxRate}%
                  </label>
                  <div className="flex items-center gap-3">
                    <input type="range" min={0} max={15} step={1} value={taxRate} onChange={e => setTaxRate(Number(e.target.value))}
                      style={{ flex: 1, accentColor: 'var(--primary)' }} />
                    <span className="badge badge-primary font-bold text-base px-3">{taxRate}%</span>
                  </div>
                  <div className="flex gap-2 mt-2">
                    {[0, 5, 11, 12].map(v => (
                      <button key={v} className={`btn btn-sm ${taxRate === v ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTaxRate(v)}>
                        {v}%
                      </button>
                    ))}
                  </div>
                </div>

                {[
                  { label: 'Harga sudah termasuk PPN', desc: 'Harga produk yang diinput sudah include PPN', key: 'inclusive' },
                  { label: 'Tampilkan PPN di struk', desc: 'Detail pajak ditampilkan dalam receipt', key: 'show' },
                  { label: 'Rounding harga', desc: 'Pembulatan ke ratusan terdekat', key: 'round' },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--bg-input)' }}>
                    <div>
                      <div className="text-sm font-semibold">{item.label}</div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{item.desc}</div>
                    </div>
                    <Toggle value={item.key === 'show'} onChange={() => {}} />
                  </div>
                ))}
                <button className="btn btn-primary gap-2"><Save size={15} /> Simpan Pajak</button>
              </div>
            </div>
          )}

          {/* Sync Settings */}
          {tab === 'sync' && (
            <div className="card">
              <div className="section-title mb-4">🔄 Sinkronisasi & Offline Mode</div>
              <div className="flex flex-col gap-5">
                <div className="p-4 rounded-xl flex items-center gap-4" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.15)' }}>
                    <Wifi size={18} style={{ color: 'var(--success)' }} />
                  </div>
                  <div>
                    <div className="font-bold text-white">Status: Online</div>
                    <div className="text-xs" style={{ color: 'var(--success)' }}>Sync terakhir: 3 menit lalu</div>
                  </div>
                  <button className="btn btn-secondary btn-sm gap-1 ml-auto"><RefreshCw size={13} /> Sync Sekarang</button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--bg-input)' }}>
                  <div>
                    <div className="text-sm font-semibold">Offline Mode</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Aktifkan operasi offline penuh</div>
                  </div>
                  <Toggle value={offlineMode} onChange={setOfflineMode} />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
                    Interval Sync: {syncInterval} detik
                  </label>
                  <input type="range" min={10} max={300} step={10} value={syncInterval} onChange={e => setSyncInterval(Number(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--primary)' }} />
                  <div className="flex justify-between text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                    <span>10 dtk (real-time)</span><span>5 menit (hemat data)</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Conflict Resolution</label>
                  <select className="input">
                    <option value="lww">Last Write Wins (Default)</option>
                    <option value="manual">Manual Review</option>
                    <option value="server">Server Wins</option>
                  </select>
                </div>
                <button className="btn btn-primary gap-2"><Save size={15} /> Simpan Pengaturan Sync</button>
              </div>
            </div>
          )}

          {/* Security Settings */}
          {tab === 'security' && (
            <div className="card">
              <div className="section-title mb-4">🔒 Keamanan & Enkripsi</div>
              <div className="flex flex-col gap-5">
                {[
                  { icon: Shield, label: 'End-to-End Encryption', desc: 'Semua data terenkripsi AES-256', enabled: true },
                  { icon: Lock, label: 'Immutable Audit Log', desc: 'Log tidak dapat diubah atau dihapus', enabled: true },
                  { icon: Key, label: 'Two-Factor Authentication', desc: '2FA untuk login admin', enabled: false },
                  { icon: Shield, label: 'Fraud Detection AI', desc: 'Deteksi anomali transaksi otomatis', enabled: true },
                ].map(s => {
                  const Icon = s.icon;
                  return (
                    <div key={s.label} className="flex items-center gap-4 p-4 rounded-xl" style={{ background: 'var(--bg-input)' }}>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: s.enabled ? 'rgba(16,185,129,0.1)' : 'rgba(107,114,128,0.1)' }}>
                        <Icon size={18} style={{ color: s.enabled ? 'var(--success)' : 'var(--text-muted)' }} />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold">{s.label}</div>
                        <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{s.desc}</div>
                      </div>
                      <Toggle value={s.enabled} onChange={() => {}} />
                    </div>
                  );
                })}
                <button className="btn btn-primary gap-2"><Save size={15} /> Simpan Keamanan</button>
              </div>
            </div>
          )}

          {/* Integrations */}
          {tab === 'integrations' && (
            <div className="card">
              <div className="section-title mb-4">🔌 Integrasi Sistem</div>
              <div className="flex flex-col gap-4">
                {[
                  { name: 'WhatsApp Business API', desc: 'Struk digital & broadcast promo', icon: '💬', connected: true },
                  { name: 'Payment Gateway (Midtrans)', desc: 'QRIS, debit, dan e-wallet', icon: '💳', connected: true },
                  { name: 'Tokopedia Seller', desc: 'Sync produk & stok otomatis', icon: '🛍️', connected: false },
                  { name: 'Shopee Seller Center', desc: 'Sync produk & stok otomatis', icon: '🟠', connected: false },
                  { name: 'Xendit Payment', desc: 'Payment gateway alternatif', icon: '⚡', connected: false },
                  { name: 'Open API', desc: 'Developer access — REST API', icon: '🔧', connected: true },
                ].map(int => (
                  <div key={int.name} className="flex items-center gap-4 p-4 rounded-xl"
                    style={{ background: 'var(--bg-input)', border: int.connected ? '1px solid rgba(16,185,129,0.2)' : '1px solid var(--border)' }}>
                    <span className="text-2xl">{int.icon}</span>
                    <div className="flex-1">
                      <div className="text-sm font-semibold">{int.name}</div>
                      <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{int.desc}</div>
                    </div>
                    <button className={`btn btn-sm gap-1 ${int.connected ? 'btn-secondary' : 'btn-primary'}`}>
                      {int.connected ? '✓ Terhubung' : 'Hubungkan'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Backup */}
          {tab === 'backup' && (
            <div className="card">
              <div className="section-title mb-4">☁️ Backup & Restore</div>
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'rgba(59,130,246,0.05)', border: '1px solid rgba(59,130,246,0.2)' }}>
                  <div>
                    <div className="text-sm font-semibold">Auto Backup Harian</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>Backup otomatis pukul 04:00 WIB ke cloud</div>
                  </div>
                  <Toggle value={autoBackup} onChange={setAutoBackup} />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Storage Backup</label>
                  <select className="input">
                    <option>Google Cloud Storage</option>
                    <option>AWS S3</option>
                    <option>Local Server</option>
                  </select>
                </div>

                <div className="p-4 rounded-xl" style={{ background: 'var(--bg-input)' }}>
                  <div className="text-sm font-semibold mb-3">Riwayat Backup</div>
                  <div className="flex flex-col gap-2">
                    {[
                      { time: '16 Apr 2026 04:00', size: '124 MB', status: 'success' },
                      { time: '15 Apr 2026 04:00', size: '121 MB', status: 'success' },
                      { time: '14 Apr 2026 04:00', size: '119 MB', status: 'success' },
                    ].map(b => (
                      <div key={b.time} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ background: 'var(--success)' }}></span>
                          {b.time}
                        </div>
                        <span style={{ color: 'var(--text-muted)' }}>{b.size}</span>
                        <button className="btn btn-secondary btn-sm">Restore</button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button className="btn btn-primary gap-2 flex-1"><Cloud size={15} /> Backup Sekarang</button>
                  <button className="btn btn-secondary gap-2">Export CSV</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
