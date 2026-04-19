// SavyGo API Client

export class ApiClient {
  private baseUrl: string = '';
  private token: string = '';

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('authToken', token);
  }

  getToken(): string {
    return this.token || localStorage.getItem('authToken') || '';
  }

  clearToken() {
    this.token = '';
    localStorage.removeItem('authToken');
  }

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  private async request<T>(
    method: string,
    url: string,
    data?: any
  ): Promise<T> {
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

    try {
      if (!isOnline && method === 'GET') {
        const { getCache } = await import('./offline/db');
        const cached = await getCache(url);
        if (cached) return cached as T;
        throw new Error('Offline and no cache available');
      }

      if (!isOnline && ['POST', 'PUT', 'DELETE'].includes(method)) {
        // Don't queue login/register
        if (url.includes('/auth/')) {
          throw new Error('Cannot authenticate offline');
        }
        
        const { addToSyncQueue } = await import('./offline/db');
        await addToSyncQueue(method, url.split('/')[1] || 'general', { url, data });
        return { offline: true, queued: true, message: 'Action queued for offline sync' } as unknown as T;
      }

      const response = await fetch(`${this.baseUrl}${url}`, {
        method,
        headers: this.getHeaders(),
        body: data ? JSON.stringify(data) : undefined,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: response.statusText }));
        throw new Error(error.error || `API Error: ${response.status}`);
      }

      const responseData = await response.json();
      
      if (typeof window !== 'undefined' && method === 'GET') {
        const { setCache } = await import('./offline/db');
        // Cache for 24 hours
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
        await setCache(url, responseData, expiresAt).catch(console.error);
      }

      return responseData;
    } catch (error) {
      console.error(`API ${method} ${url}:`, error);
      
      // Fallback to cache if network fails despite navigator.onLine being true
      if (method === 'GET' && typeof window !== 'undefined') {
        try {
          const { getCache } = await import('./offline/db');
          const cached = await getCache(url);
          if (cached) return cached as T;
        } catch (e) {
          // Ignore cache errors
        }
      }
      
      throw error;
    }
  }

  async get<T>(url: string): Promise<T> {
    return this.request<T>('GET', url);
  }

  async post<T>(url: string, data: any): Promise<T> {
    return this.request<T>('POST', url, data);
  }

  async put<T>(url: string, data: any): Promise<T> {
    return this.request<T>('PUT', url, data);
  }

  async delete<T>(url: string): Promise<T> {
    return this.request<T>('DELETE', url);
  }

  async login(email: string, password: string) {
    const response: any = await this.post('/auth/login', { email, password });
    this.setToken(response.token);
    return response;
  }

  async register(email: string, password: string, name: string, role?: string) {
    return this.post('/auth/register', { email, password, name, role });
  }

  getProducts(branchId?: string, categoryId?: string) {
    let url = '/products';
    const params = new URLSearchParams();
    if (branchId) params.append('branchId', branchId);
    if (categoryId) params.append('categoryId', categoryId);
    if (params.toString()) url += `?${params.toString()}`;
    return this.get<any[]>(url);
  }

  createProduct(data: any) {
    return this.post('/products', data);
  }

  updateProduct(id: string, data: any) {
    return this.put(`/products?id=${id}`, data);
  }

  deleteProduct(id: string) {
    return this.delete(`/products?id=${id}`);
  }

  getTransactions(branchId?: string, limit?: number, offset?: number) {
    let url = '/transactions';
    const params = new URLSearchParams();
    if (branchId) params.append('branchId', branchId);
    if (limit) params.append('limit', limit.toString());
    if (offset) params.append('offset', offset.toString());
    if (params.toString()) url += `?${params.toString()}`;
    return this.get<any>(url);
  }

  createTransaction(data: any) {
    return this.post('/transactions', data);
  }

  getInventory(branchId?: string, lowStockOnly?: boolean) {
    let url = '/inventory';
    const params = new URLSearchParams();
    if (branchId) params.append('branchId', branchId);
    if (lowStockOnly) params.append('lowStockOnly', 'true');
    if (params.toString()) url += `?${params.toString()}`;
    return this.get<any[]>(url);
  }

  updateInventory(id: string, data: any) {
    return this.put(`/inventory?id=${id}`, data);
  }

  getWarehouse(type?: string, status?: string) {
    let url = '/warehouse';
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (status) params.append('status', status);
    if (params.toString()) url += `?${params.toString()}`;
    return this.get<any>(url);
  }

  createWarehouseOperation(data: any) {
    return this.post('/warehouse', data);
  }

  getFinance(type?: string, branchId?: string, startDate?: string, endDate?: string) {
    let url = '/finance';
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (branchId) params.append('branchId', branchId);
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (params.toString()) url += `?${params.toString()}`;
    return this.get<any>(url);
  }

  createFinanceRecord(data: any) {
    return this.post('/finance', data);
  }

  getCustomers(segment?: string, search?: string) {
    let url = '/crm';
    const params = new URLSearchParams();
    if (segment) params.append('segment', segment);
    if (search) params.append('search', search);
    params.append('type', 'customers');
    if (params.toString()) url += `?${params.toString()}`;
    return this.get<any[]>(url);
  }

  createCustomer(data: any) {
    return this.post('/crm', { type: 'customer', ...data });
  }

  updateCustomer(id: string, data: any) {
    return this.put(`/crm?id=${id}&type=customer`, data);
  }

  getStaff(type?: string, branchId?: string) {
    let url = '/staff';
    const params = new URLSearchParams();
    if (type) params.append('type', type);
    if (branchId) params.append('branchId', branchId);
    if (params.toString()) url += `?${params.toString()}`;
    return this.get<any>(url);
  }

  createAttendance(data: any) {
    return this.post('/staff', { type: 'attendance', ...data });
  }

  getSyncQueue(status?: string) {
    let url = '/sync/queue';
    if (status) url += `?status=${status}`;
    return this.get<any[]>(url);
  }

  addToSyncQueue(action: string, module: string, data: any) {
    return this.post('/sync/queue', { action, module, data });
  }

  updateSyncQueueItem(id: string, status: string, errorMessage?: string) {
    return this.put(`/sync/queue?id=${id}`, { status, errorMessage });
  }

  getOfflineCache(key?: string) {
    let url = '/sync/cache';
    if (key) url += `?key=${key}`;
    return this.get<any>(url);
  }

  setOfflineCache(key: string, data: any, expiresAt?: string) {
    return this.post('/sync/cache', { key, data, expiresAt });
  }

  deleteOfflineCache(key: string) {
    return this.delete(`/sync/cache?key=${key}`);
  }

  getBranches() {
    return this.get<any[]>('/branches');
  }

  getAnalytics(branchId?: string) {
    let url = '/analytics';
    if (branchId) url += `?branchId=${branchId}`;
    return this.get<any>(url);
  }

  getSettings(branchId?: string) {
    let url = '/settings';
    if (branchId) url += `?branchId=${branchId}`;
    return this.get<any>(url);
  }
}

export const apiClient = new ApiClient();
