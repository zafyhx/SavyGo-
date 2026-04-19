// ============================================================
// SavyGo POS - Core Type Definitions
// ============================================================

// ---- Auth & Users ----
export type UserRole = 'superadmin' | 'admin' | 'manager' | 'cashier' | 'warehouse';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  branchId?: string;
  isActive: boolean;
  createdAt: string;
}

// ---- Branch / Outlet ----
export interface Branch {
  id: string;
  name: string;
  address: string;
  phone: string;
  isActive: boolean;
  managerId?: string;
  createdAt: string;
}

// ---- Products & Inventory ----
export type StockMethod = 'FIFO' | 'LIFO';

export interface Unit {
  id: string;
  name: string; // pcs, box, ml, kg
  conversionRate: number; // relative to base unit
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  categoryId: string;
  category?: Category;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  unit: string;
  barcode?: string;
  imageUrl?: string;
  isActive: boolean;
  hasExpiry: boolean;
  expiryDate?: string;
  hasSerial: boolean;
  serialNumbers?: string[];
  stockMethod: StockMethod;
  branchId: string;
  createdAt: string;
  updatedAt: string;
}

// ---- POS / Transactions ----
export type PaymentMethod = 'cash' | 'qris' | 'debit' | 'credit' | 'ewallet' | 'split';
export type TransactionStatus = 'pending' | 'completed' | 'voided' | 'refunded';
export type DiscountType = 'percentage' | 'fixed';

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  discount: number;
  discountType: DiscountType;
  subtotal: number;
  note?: string;
}

export interface Transaction {
  id: string;
  receiptNumber: string;
  branchId: string;
  cashierId: string;
  cashier?: User;
  customerId?: string;
  customer?: Customer;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  taxRate: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  amountPaid: number;
  change: number;
  note?: string;
  status: TransactionStatus;
  profitAmount: number;
  createdAt: string;
}

// ---- Customers / CRM ----
export type CustomerSegment = 'regular' | 'vip' | 'new' | 'inactive';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  segment: CustomerSegment;
  loyaltyPoints: number;
  totalSpend: number;
  totalTransactions: number;
  lastVisit?: string;
  createdAt: string;
}

// ---- Warehouse & WMS ----
export type StockTransferStatus = 'draft' | 'pending' | 'approved' | 'in_transit' | 'received' | 'cancelled';
export type POStatus = 'draft' | 'submitted' | 'approved' | 'received' | 'cancelled';

export interface Warehouse {
  id: string;
  name: string;
  address: string;
  manager?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  paymentTerms: string;
  isActive: boolean;
  createdAt: string;
}

export interface StockTransfer {
  id: string;
  fromWarehouseId: string;
  toWarehouseId?: string;
  toBranchId?: string;
  items: { productId: string; quantity: number; product?: Product }[];
  status: StockTransferStatus;
  requestedBy: string;
  approvedBy?: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  supplier?: Supplier;
  warehouseId: string;
  items: { productId: string; quantity: number; unitCost: number; product?: Product }[];
  status: POStatus;
  totalAmount: number;
  requestedBy: string;
  approvedBy?: string;
  receivedAt?: string;
  note?: string;
  createdAt: string;
}

// ---- Finance ----
export type ExpenseCategory = 'rent' | 'utilities' | 'salaries' | 'marketing' | 'logistics' | 'other';
export type FinanceType = 'income' | 'expense';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  date: string;
  branchId: string;
  recordedBy: string;
  createdAt: string;
}

export interface ShiftReport {
  id: string;
  branchId: string;
  cashierId: string;
  startTime: string;
  endTime?: string;
  openingBalance: number;
  closingBalance?: number;
  totalSales: number;
  totalTransactions: number;
  cashSales: number;
  nonCashSales: number;
  status: 'open' | 'closed';
}

// ---- Analytics ----
export interface SalesDataPoint {
  date: string;
  revenue: number;
  profit: number;
  transactions: number;
}

export interface ProductPerformance {
  productId: string;
  productName: string;
  totalSold: number;
  revenue: number;
  profit: number;
  profitMargin: number;
}

export interface HourlyData {
  hour: number;
  transactions: number;
  revenue: number;
}

// ---- Notifications / Alerts ----
export type AlertType = 'low_stock' | 'expiry' | 'sync' | 'payment' | 'system';
export type AlertSeverity = 'info' | 'warning' | 'error' | 'success';

export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

// ---- App State ----
export type AppMode = 'cashier' | 'admin';
export type ActiveModule =
  | 'dashboard'
  | 'pos'
  | 'inventory'
  | 'warehouse'
  | 'finance'
  | 'crm'
  | 'staff'
  | 'analytics'
  | 'branches'
  | 'settings';
