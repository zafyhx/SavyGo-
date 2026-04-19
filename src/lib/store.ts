'use client';

import { create } from 'zustand';
import { CartItem, Product, Customer, AppMode, ActiveModule, User, Alert } from './types';
import { alerts as initialAlerts, users } from './data';

interface AppStore {
  // App state
  mode: AppMode;
  activeModule: ActiveModule;
  currentUser: User | null;
  alerts: Alert[];
  sidebarOpen: boolean;
  isAuthenticated: boolean;

  // POS Cart
  cart: CartItem[];
  selectedCustomer: Customer | null;
  taxRate: number;
  globalDiscount: number;
  globalDiscountType: 'percentage' | 'fixed';

  // Actions
  setMode: (mode: AppMode) => void;
  setActiveModule: (module: ActiveModule) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setCurrentUser: (user: User | null) => void;
  logout: () => void;

  // Cart actions
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartItem: (productId: string, quantity: number) => void;
  clearCart: () => void;
  setSelectedCustomer: (customer: Customer | null) => void;
  setTaxRate: (rate: number) => void;
  setGlobalDiscount: (discount: number, type: 'percentage' | 'fixed') => void;

  // Alert actions
  markAlertRead: (alertId: string) => void;
  markAllAlertsRead: () => void;

  // Computed
  cartSubtotal: () => number;
  cartDiscount: () => number;
  cartTax: () => number;
  cartTotal: () => number;
  cartProfit: () => number;
  unreadAlerts: () => number;
}

export const useAppStore = create<AppStore>((set, get) => ({
  mode: 'admin',
  activeModule: 'dashboard',
  currentUser: null,
  isAuthenticated: false,
  alerts: initialAlerts,
  sidebarOpen: true,

  cart: [],
  selectedCustomer: null,
  taxRate: 11,
  globalDiscount: 0,
  globalDiscountType: 'percentage',

  setMode: (mode) => set({ mode }),
  setActiveModule: (activeModule) => set({ activeModule }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setCurrentUser: (currentUser) => set({ 
    currentUser, 
    isAuthenticated: currentUser !== null 
  }),
  logout: () => {
    set({ 
      currentUser: null, 
      isAuthenticated: false,
      cart: [],
      selectedCustomer: null 
    });
    localStorage.removeItem('authToken');
  },

  addToCart: (product) => {
    const cart = get().cart;
    const existing = cart.find((i) => i.productId === product.id);
    if (existing) {
      set({
        cart: cart.map((i) =>
          i.productId === product.id
            ? { ...i, quantity: i.quantity + 1, subtotal: (i.quantity + 1) * i.unitPrice }
            : i
        ),
      });
    } else {
      const newItem: CartItem = {
        productId: product.id,
        product,
        quantity: 1,
        unitPrice: product.price,
        discount: 0,
        discountType: 'fixed',
        subtotal: product.price,
      };
      set({ cart: [...cart, newItem] });
    }
  },

  removeFromCart: (productId) =>
    set({ cart: get().cart.filter((i) => i.productId !== productId) }),

  updateCartItem: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(productId);
      return;
    }
    set({
      cart: get().cart.map((i) =>
        i.productId === productId
          ? { ...i, quantity, subtotal: quantity * i.unitPrice - i.discount }
          : i
      ),
    });
  },

  clearCart: () => set({ cart: [], selectedCustomer: null, globalDiscount: 0 }),
  setSelectedCustomer: (selectedCustomer) => set({ selectedCustomer }),
  setTaxRate: (taxRate) => set({ taxRate }),
  setGlobalDiscount: (discount, type) => set({ globalDiscount: discount, globalDiscountType: type }),

  markAlertRead: (alertId) =>
    set({ alerts: get().alerts.map((a) => (a.id === alertId ? { ...a, isRead: true } : a)) }),
  markAllAlertsRead: () =>
    set({ alerts: get().alerts.map((a) => ({ ...a, isRead: true })) }),

  cartSubtotal: () => get().cart.reduce((sum, i) => sum + i.subtotal, 0),

  cartDiscount: () => {
    const subtotal = get().cartSubtotal();
    const { globalDiscount, globalDiscountType } = get();
    return globalDiscountType === 'percentage'
      ? (subtotal * globalDiscount) / 100
      : globalDiscount;
  },

  cartTax: () => {
    const { cartSubtotal, cartDiscount, taxRate } = get();
    return ((cartSubtotal() - cartDiscount()) * taxRate) / 100;
  },

  cartTotal: () => {
    const { cartSubtotal, cartDiscount, cartTax } = get();
    return cartSubtotal() - cartDiscount() + cartTax();
  },

  cartProfit: () => {
    return get().cart.reduce((sum, i) => sum + (i.unitPrice - i.product.cost) * i.quantity, 0);
  },

  unreadAlerts: () => get().alerts.filter((a) => !a.isRead).length,
}));
