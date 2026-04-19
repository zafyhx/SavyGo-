// ============================================================
// SavyGo POS - Mock Data Store (Simulating backend)
// ============================================================

import {
  Product, Category, Transaction, Customer, Branch, Warehouse,
  Supplier, User, Alert, SalesDataPoint, ProductPerformance,
  HourlyData, Expense, ShiftReport, StockTransfer, PurchaseOrder
} from './types';

// ---- Categories ----
export const categories: Category[] = [
  { id: 'cat-1', name: 'Makanan', icon: '🍔', color: '#f97316' },
  { id: 'cat-2', name: 'Minuman', icon: '🥤', color: '#3b82f6' },
  { id: 'cat-3', name: 'Snack', icon: '🍿', color: '#eab308' },
  { id: 'cat-4', name: 'Elektronik', icon: '📱', color: '#8b5cf6' },
  { id: 'cat-5', name: 'Sembako', icon: '🛒', color: '#10b981' },
  { id: 'cat-6', name: 'Kebersihan', icon: '🧽', color: '#06b6d4' },
  { id: 'cat-7', name: 'Rokok', icon: '🚬', color: '#6b7280' },
  { id: 'cat-8', name: 'Kecantikan', icon: '💄', color: '#ec4899' },
];

// ---- Products ----
export const products: Product[] = [
  { id: 'p-001', sku: 'SKU001', name: 'Indomie Goreng', categoryId: 'cat-1', price: 4000, cost: 2800, stock: 150, minStock: 20, unit: 'pcs', barcode: '8992388101006', imageUrl: '', isActive: true, hasExpiry: true, expiryDate: '2026-12-31', hasSerial: false, stockMethod: 'FIFO', branchId: 'branch-1', createdAt: '2026-01-01', updatedAt: '2026-04-01' },
  { id: 'p-002', sku: 'SKU002', name: 'Aqua 600ml', categoryId: 'cat-2', price: 4500, cost: 3000, stock: 200, minStock: 30, unit: 'pcs', barcode: '8992388102003', imageUrl: '', isActive: true, hasExpiry: true, expiryDate: '2027-06-30', hasSerial: false, stockMethod: 'FIFO', branchId: 'branch-1', createdAt: '2026-01-01', updatedAt: '2026-04-01' },
  { id: 'p-003', sku: 'SKU003', name: 'Chitato Sapi Panggang', categoryId: 'cat-3', price: 12000, cost: 8500, stock: 80, minStock: 15, unit: 'pcs', barcode: '8992388103000', imageUrl: '', isActive: true, hasExpiry: true, expiryDate: '2026-09-30', hasSerial: false, stockMethod: 'FIFO', branchId: 'branch-1', createdAt: '2026-01-01', updatedAt: '2026-04-01' },
  { id: 'p-004', sku: 'SKU004', name: 'Beras Premium 5kg', categoryId: 'cat-5', price: 85000, cost: 68000, stock: 45, minStock: 10, unit: 'kg', barcode: '8992388104007', imageUrl: '', isActive: true, hasExpiry: false, hasSerial: false, stockMethod: 'FIFO', branchId: 'branch-1', createdAt: '2026-01-01', updatedAt: '2026-04-01' },
  { id: 'p-005', sku: 'SKU005', name: 'Sabun Lifebuoy', categoryId: 'cat-6', price: 8500, cost: 6000, stock: 120, minStock: 20, unit: 'pcs', barcode: '8992388105004', imageUrl: '', isActive: true, hasExpiry: false, hasSerial: false, stockMethod: 'FIFO', branchId: 'branch-1', createdAt: '2026-01-01', updatedAt: '2026-04-01' },
  { id: 'p-006', sku: 'SKU006', name: 'Sampoerna Mild 16', categoryId: 'cat-7', price: 28000, cost: 22000, stock: 8, minStock: 10, unit: 'bks', barcode: '8992388106001', imageUrl: '', isActive: true, hasExpiry: false, hasSerial: false, stockMethod: 'FIFO', branchId: 'branch-1', createdAt: '2026-01-01', updatedAt: '2026-04-01' },
  { id: 'p-007', sku: 'SKU007', name: 'Teh Botol Sosro', categoryId: 'cat-2', price: 6000, cost: 4000, stock: 96, minStock: 24, unit: 'pcs', barcode: '8992388107008', imageUrl: '', isActive: true, hasExpiry: true, expiryDate: '2026-11-15', hasSerial: false, stockMethod: 'FIFO', branchId: 'branch-1', createdAt: '2026-01-01', updatedAt: '2026-04-01' },
  { id: 'p-008', sku: 'SKU008', name: 'Minyak Goreng 1L', categoryId: 'cat-5', price: 22000, cost: 17500, stock: 3, minStock: 5, unit: 'ltr', barcode: '8992388108005', imageUrl: '', isActive: true, hasExpiry: false, hasSerial: false, stockMethod: 'FIFO', branchId: 'branch-1', createdAt: '2026-01-01', updatedAt: '2026-04-01' },
  { id: 'p-009', sku: 'SKU009', name: 'Pond\'s Facial Wash', categoryId: 'cat-8', price: 35000, cost: 25000, stock: 55, minStock: 10, unit: 'pcs', barcode: '8992388109002', imageUrl: '', isActive: true, hasExpiry: false, hasSerial: false, stockMethod: 'FIFO', branchId: 'branch-1', createdAt: '2026-01-01', updatedAt: '2026-04-01' },
  { id: 'p-010', sku: 'SKU010', name: 'Kopi Kapal Api Special', categoryId: 'cat-2', price: 3000, cost: 2000, stock: 200, minStock: 30, unit: 'sck', barcode: '8992388110009', imageUrl: '', isActive: true, hasExpiry: true, expiryDate: '2027-03-31', hasSerial: false, stockMethod: 'FIFO', branchId: 'branch-1', createdAt: '2026-01-01', updatedAt: '2026-04-01' },
  { id: 'p-011', sku: 'SKU011', name: 'Gula Pasir 1kg', categoryId: 'cat-5', price: 16000, cost: 12500, stock: 60, minStock: 10, unit: 'kg', barcode: '8992388111006', imageUrl: '', isActive: true, hasExpiry: false, hasSerial: false, stockMethod: 'FIFO', branchId: 'branch-1', createdAt: '2026-01-01', updatedAt: '2026-04-01' },
  { id: 'p-012', sku: 'SKU012', name: 'Oreo Original', categoryId: 'cat-3', price: 8000, cost: 5500, stock: 72, minStock: 12, unit: 'pcs', barcode: '8992388112003', imageUrl: '', isActive: true, hasExpiry: true, expiryDate: '2026-10-31', hasSerial: false, stockMethod: 'FIFO', branchId: 'branch-1', createdAt: '2026-01-01', updatedAt: '2026-04-01' },
];

// ---- Branches ----
export const branches: Branch[] = [
  { id: 'branch-1', name: 'SavyGo Pusat - Jakarta', address: 'Jl. Sudirman No. 1, Jakarta', phone: '021-5551234', isActive: true, createdAt: '2025-01-01' },
  { id: 'branch-2', name: 'SavyGo Bandung', address: 'Jl. Asia Afrika No. 5, Bandung', phone: '022-4445678', isActive: true, createdAt: '2025-03-01' },
  { id: 'branch-3', name: 'SavyGo Surabaya', address: 'Jl. Pemuda No. 10, Surabaya', phone: '031-7778901', isActive: true, createdAt: '2025-06-01' },
  { id: 'branch-4', name: 'SavyGo Yogyakarta', address: 'Jl. Malioboro No. 15, Yogyakarta', phone: '0274-9991234', isActive: false, createdAt: '2025-09-01' },
];

// ---- Warehouses ----
export const warehouses: Warehouse[] = [
  { id: 'wh-1', name: 'Gudang Utama Jakarta', address: 'Kawasan Industri Pulogadung, Jakarta', manager: 'Budi Santoso', isActive: true, createdAt: '2025-01-01' },
  { id: 'wh-2', name: 'Gudang Bandung', address: 'Jl. Raya Dayeuhkolot, Bandung', manager: 'Siti Rahayu', isActive: true, createdAt: '2025-03-01' },
];

// ---- Suppliers ----
export const suppliers: Supplier[] = [
  { id: 'sup-1', name: 'PT Indofood Sukses Makmur', phone: '021-5781111', email: 'purchase@indofood.com', address: 'Jl. Jend. Sudirman, Jakarta', paymentTerms: 'Net 30', isActive: true, createdAt: '2025-01-01' },
  { id: 'sup-2', name: 'PT Unilever Indonesia', phone: '021-7884000', email: 'trade@unilever.com', address: 'Jl. Jababeka, Bekasi', paymentTerms: 'Net 14', isActive: true, createdAt: '2025-01-01' },
  { id: 'sup-3', name: 'CV Bumi Jaya Trading', phone: '021-8882222', email: 'order@bumijaya.co.id', address: 'Jl. Kramat Jaya, Jakarta', paymentTerms: 'COD', isActive: true, createdAt: '2025-02-01' },
];

// ---- Users ----
export const users: User[] = [
  { id: 'usr-1', name: 'Ahmad Rizky', email: 'ahmad@savygo.id', role: 'superadmin', avatar: '', branchId: undefined, isActive: true, createdAt: '2025-01-01' },
  { id: 'usr-2', name: 'Sarah Putri', email: 'sarah@savygo.id', role: 'manager', avatar: '', branchId: 'branch-1', isActive: true, createdAt: '2025-01-01' },
  { id: 'usr-3', name: 'Budi Kasir', email: 'budi@savygo.id', role: 'cashier', avatar: '', branchId: 'branch-1', isActive: true, createdAt: '2025-02-01' },
  { id: 'usr-4', name: 'Dewi Admin', email: 'dewi@savygo.id', role: 'admin', avatar: '', branchId: 'branch-2', isActive: true, createdAt: '2025-03-01' },
  { id: 'usr-5', name: 'Rafi Gudang', email: 'rafi@savygo.id', role: 'warehouse', avatar: '', branchId: undefined, isActive: true, createdAt: '2025-04-01' },
];

// ---- Customers ----
export const customers: Customer[] = [
  { id: 'cust-1', name: 'Ibu Sari', phone: '08123456789', email: 'sari@gmail.com', segment: 'vip', loyaltyPoints: 4500, totalSpend: 4500000, totalTransactions: 87, lastVisit: '2026-04-15', createdAt: '2025-02-01' },
  { id: 'cust-2', name: 'Pak Hendra', phone: '08234567890', email: '', segment: 'regular', loyaltyPoints: 1200, totalSpend: 1200000, totalTransactions: 34, lastVisit: '2026-04-14', createdAt: '2025-05-01' },
  { id: 'cust-3', name: 'Rina Melati', phone: '08345678901', email: 'rina@email.com', segment: 'new', loyaltyPoints: 150, totalSpend: 150000, totalTransactions: 3, lastVisit: '2026-04-13', createdAt: '2026-04-01' },
  { id: 'cust-4', name: 'Doni Prasetyo', phone: '08456789012', email: '', segment: 'inactive', loyaltyPoints: 800, totalSpend: 800000, totalTransactions: 19, lastVisit: '2026-01-20', createdAt: '2025-03-15' },
  { id: 'cust-5', name: 'Fitri Wulandari', phone: '08567890123', email: 'fitri@mail.com', segment: 'vip', loyaltyPoints: 7800, totalSpend: 7800000, totalTransactions: 156, lastVisit: '2026-04-15', createdAt: '2025-01-10' },
];

// ---- Alerts ----
export const alerts: Alert[] = [
  { id: 'alert-1', type: 'low_stock', severity: 'warning', title: 'Stok Hampir Habis', message: 'Sampoerna Mild 16 tinggal 8 pcs (min: 10)', isRead: false, createdAt: '2026-04-16T05:00:00Z' },
  { id: 'alert-2', type: 'low_stock', severity: 'error', title: 'Stok Kritis!', message: 'Minyak Goreng 1L tinggal 3 ltr (min: 5)', isRead: false, createdAt: '2026-04-16T04:30:00Z' },
  { id: 'alert-3', type: 'expiry', severity: 'warning', title: 'Mendekati Kadaluarsa', message: 'Chitato Sapi Panggang exp 30 Sep 2026', isRead: true, createdAt: '2026-04-15T08:00:00Z' },
  { id: 'alert-4', type: 'sync', severity: 'info', title: 'Sync Berhasil', message: 'Data berhasil disinkronkan ke cloud (3 menit lalu)', isRead: true, createdAt: '2026-04-16T05:20:00Z' },
  { id: 'alert-5', type: 'system', severity: 'success', title: 'Backup Selesai', message: 'Backup otomatis pukul 04:00 berhasil', isRead: true, createdAt: '2026-04-16T04:00:00Z' },
];

// ---- Sales Data (last 14 days) ----
export const salesData: SalesDataPoint[] = [
  { date: '03 Apr', revenue: 4250000, profit: 1190000, transactions: 89 },
  { date: '04 Apr', revenue: 3800000, profit: 1064000, transactions: 76 },
  { date: '05 Apr', revenue: 5100000, profit: 1428000, transactions: 103 },
  { date: '06 Apr', revenue: 6200000, profit: 1736000, transactions: 127 },
  { date: '07 Apr', revenue: 7800000, profit: 2184000, transactions: 158 },
  { date: '08 Apr', revenue: 4100000, profit: 1148000, transactions: 83 },
  { date: '09 Apr', revenue: 3600000, profit: 1008000, transactions: 71 },
  { date: '10 Apr', revenue: 4800000, profit: 1344000, transactions: 97 },
  { date: '11 Apr', revenue: 5300000, profit: 1484000, transactions: 108 },
  { date: '12 Apr', revenue: 5700000, profit: 1596000, transactions: 115 },
  { date: '13 Apr', revenue: 6900000, profit: 1932000, transactions: 139 },
  { date: '14 Apr', revenue: 8100000, profit: 2268000, transactions: 164 },
  { date: '15 Apr', revenue: 5200000, profit: 1456000, transactions: 105 },
  { date: '16 Apr', revenue: 2100000, profit: 588000, transactions: 43 },
];

// ---- Product Performance ----
export const productPerformance: ProductPerformance[] = [
  { productId: 'p-001', productName: 'Indomie Goreng', totalSold: 980, revenue: 3920000, profit: 1176000, profitMargin: 30 },
  { productId: 'p-007', productName: 'Teh Botol Sosro', totalSold: 756, revenue: 4536000, profit: 1512000, profitMargin: 33.3 },
  { productId: 'p-004', productName: 'Beras Premium 5kg', totalSold: 123, revenue: 10455000, profit: 2091000, profitMargin: 20 },
  { productId: 'p-003', productName: 'Chitato Sapi Panggang', totalSold: 445, revenue: 5340000, profit: 1602000, profitMargin: 30 },
  { productId: 'p-006', productName: 'Sampoerna Mild 16', totalSold: 312, revenue: 8736000, profit: 1872000, profitMargin: 21.4 },
];

// ---- Hourly Data ----
export const hourlyData: HourlyData[] = [
  { hour: 7, transactions: 12, revenue: 285000 },
  { hour: 8, transactions: 24, revenue: 576000 },
  { hour: 9, transactions: 31, revenue: 744000 },
  { hour: 10, transactions: 38, revenue: 912000 },
  { hour: 11, transactions: 45, revenue: 1080000 },
  { hour: 12, transactions: 67, revenue: 1608000 },
  { hour: 13, transactions: 54, revenue: 1296000 },
  { hour: 14, transactions: 41, revenue: 984000 },
  { hour: 15, transactions: 49, revenue: 1176000 },
  { hour: 16, transactions: 58, revenue: 1392000 },
  { hour: 17, transactions: 72, revenue: 1728000 },
  { hour: 18, transactions: 89, revenue: 2136000 },
  { hour: 19, transactions: 76, revenue: 1824000 },
  { hour: 20, transactions: 63, revenue: 1512000 },
  { hour: 21, transactions: 38, revenue: 912000 },
  { hour: 22, transactions: 21, revenue: 504000 },
];

// ---- Expenses ----
export const expenses: Expense[] = [
  { id: 'exp-1', category: 'rent', description: 'Sewa Ruko April 2026', amount: 8000000, date: '2026-04-01', branchId: 'branch-1', recordedBy: 'usr-2', createdAt: '2026-04-01' },
  { id: 'exp-2', category: 'utilities', description: 'Listrik & Air Maret', amount: 1500000, date: '2026-04-05', branchId: 'branch-1', recordedBy: 'usr-2', createdAt: '2026-04-05' },
  { id: 'exp-3', category: 'salaries', description: 'Gaji Staff April', amount: 18000000, date: '2026-04-05', branchId: 'branch-1', recordedBy: 'usr-1', createdAt: '2026-04-05' },
  { id: 'exp-4', category: 'marketing', description: 'Promosi Instagram April', amount: 2000000, date: '2026-04-10', branchId: 'branch-1', recordedBy: 'usr-2', createdAt: '2026-04-10' },
  { id: 'exp-5', category: 'logistics', description: 'Ongkir Supplier Batch 12', amount: 750000, date: '2026-04-12', branchId: 'branch-1', recordedBy: 'usr-2', createdAt: '2026-04-12' },
];

// ---- Shift Reports ----
export const shiftReports: ShiftReport[] = [
  { id: 'shift-1', branchId: 'branch-1', cashierId: 'usr-3', startTime: '2026-04-15T07:00:00Z', endTime: '2026-04-15T15:00:00Z', openingBalance: 500000, closingBalance: 1850000, totalSales: 5200000, totalTransactions: 105, cashSales: 1350000, nonCashSales: 3850000, status: 'closed' },
  { id: 'shift-2', branchId: 'branch-1', cashierId: 'usr-3', startTime: '2026-04-16T07:00:00Z', openingBalance: 500000, totalSales: 2100000, totalTransactions: 43, cashSales: 650000, nonCashSales: 1450000, status: 'open' },
];

// ---- Stock Transfers ----
export const stockTransfers: StockTransfer[] = [
  { id: 'st-1', fromWarehouseId: 'wh-1', toBranchId: 'branch-1', items: [{ productId: 'p-001', quantity: 50 }, { productId: 'p-002', quantity: 100 }], status: 'received', requestedBy: 'usr-3', approvedBy: 'usr-2', note: 'Restok mingguan', createdAt: '2026-04-14', updatedAt: '2026-04-15' },
  { id: 'st-2', fromWarehouseId: 'wh-1', toWarehouseId: 'wh-2', items: [{ productId: 'p-004', quantity: 20 }], status: 'approved', requestedBy: 'usr-5', approvedBy: 'usr-2', note: 'Transfer beras ke Bandung', createdAt: '2026-04-15', updatedAt: '2026-04-15' },
  { id: 'st-3', fromWarehouseId: 'wh-1', toBranchId: 'branch-2', items: [{ productId: 'p-008', quantity: 30 }], status: 'pending', requestedBy: 'usr-4', note: 'Urgent minyak goreng', createdAt: '2026-04-16', updatedAt: '2026-04-16' },
];

// ---- Purchase Orders ----
export const purchaseOrders: PurchaseOrder[] = [
  { id: 'po-1', supplierId: 'sup-1', warehouseId: 'wh-1', items: [{ productId: 'p-001', quantity: 200, unitCost: 2800 }, { productId: 'p-003', quantity: 100, unitCost: 8500 }], status: 'received', totalAmount: 1410000, requestedBy: 'usr-5', approvedBy: 'usr-2', receivedAt: '2026-04-10', createdAt: '2026-04-08' },
  { id: 'po-2', supplierId: 'sup-2', warehouseId: 'wh-1', items: [{ productId: 'p-005', quantity: 150, unitCost: 6000 }, { productId: 'p-009', quantity: 80, unitCost: 25000 }], status: 'approved', totalAmount: 2900000, requestedBy: 'usr-5', approvedBy: 'usr-2', createdAt: '2026-04-15' },
  { id: 'po-3', supplierId: 'sup-3', warehouseId: 'wh-1', items: [{ productId: 'p-004', quantity: 50, unitCost: 68000 }, { productId: 'p-011', quantity: 100, unitCost: 12500 }], status: 'draft', totalAmount: 4650000, requestedBy: 'usr-5', createdAt: '2026-04-16' },
];

// ---- Recent Transactions ----
export const recentTransactions: Transaction[] = [
  {
    id: 'tx-001', receiptNumber: 'SG-2604-00043', branchId: 'branch-1', cashierId: 'usr-3', customerId: 'cust-1',
    items: [
      { productId: 'p-001', product: products[0], quantity: 3, unitPrice: 4000, discount: 0, discountType: 'fixed', subtotal: 12000 },
      { productId: 'p-002', product: products[1], quantity: 2, unitPrice: 4500, discount: 0, discountType: 'fixed', subtotal: 9000 },
    ],
    subtotal: 21000, discountAmount: 0, taxAmount: 2310, taxRate: 11, totalAmount: 23310,
    paymentMethod: 'qris', amountPaid: 23310, change: 0, status: 'completed',
    profitAmount: 6700, createdAt: '2026-04-16T05:15:00Z'
  },
  {
    id: 'tx-002', receiptNumber: 'SG-2604-00042', branchId: 'branch-1', cashierId: 'usr-3',
    items: [
      { productId: 'p-004', product: products[3], quantity: 1, unitPrice: 85000, discount: 5000, discountType: 'fixed', subtotal: 80000 },
      { productId: 'p-011', product: products[10], quantity: 2, unitPrice: 16000, discount: 0, discountType: 'fixed', subtotal: 32000 },
    ],
    subtotal: 112000, discountAmount: 5000, taxAmount: 11770, taxRate: 11, totalAmount: 118770,
    paymentMethod: 'cash', amountPaid: 120000, change: 1230, status: 'completed',
    profitAmount: 22500, createdAt: '2026-04-16T05:02:00Z'
  },
];

// ---- Utility: format currency ----
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amount);
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('id-ID').format(num);
};
