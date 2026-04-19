import { useCallback, useState } from 'react';
import { apiClient } from './api-client';

export function useApi<T>() {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(
    async (fn: () => Promise<T>) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fn();
        setData(result);
        return result;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { data, loading, error, execute };
}

export function useLogin() {
  return useApi<any>();
}

export function useProducts(branchId?: string) {
  const [data, setData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.getProducts(branchId);
      setData(result);
      return result;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  return { data, loading, error, fetch };
}

export function useTransactions(branchId?: string) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.getTransactions(branchId);
      setData(result);
      return result;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  const create = useCallback(
    async (transactionData: any) => {
      setLoading(true);
      setError(null);
      try {
        const result = await apiClient.createTransaction(transactionData);
        return result;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { data, loading, error, fetch, create };
}

export function useInventory(branchId?: string) {
  const [data, setData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async (lowStock?: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.getInventory(branchId, lowStock);
      setData(result);
      return result;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  return { data, loading, error, fetch };
}

export function useWarehouse() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async (type?: string, status?: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.getWarehouse(type, status);
      setData(result);
      return result;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, fetch };
}

export function useFinance(branchId?: string) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(
    async (type?: string, startDate?: string, endDate?: string) => {
      setLoading(true);
      setError(null);
      try {
        const result = await apiClient.getFinance(type, branchId, startDate, endDate);
        setData(result);
        return result;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [branchId]
  );

  return { data, loading, error, fetch };
}

export function useCustomers() {
  const [data, setData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async (segment?: string, search?: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient.getCustomers(segment, search);
      setData(result);
      return result;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, fetch };
}

export function useStaff(branchId?: string) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(
    async (type?: string) => {
      setLoading(true);
      setError(null);
      try {
        const result = await apiClient.getStaff(type, branchId);
        setData(result);
        return result;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        setError(errorMsg);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [branchId]
  );

  return { data, loading, error, fetch };
}

export function useBranches() {
  const [data, setData] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try { const res = await apiClient.getBranches(); setData(res); return res; } catch(err) { setError(String(err)); throw err; } finally { setLoading(false); }
  }, []);

  return { data, loading, error, fetch };
}

export function useAnalytics(branchId?: string) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try { const res = await apiClient.getAnalytics(branchId); setData(res); return res; } catch(err) { setError(String(err)); throw err; } finally { setLoading(false); }
  }, [branchId]);

  return { data, loading, error, fetch };
}

export function useSettings(branchId?: string) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try { const res = await apiClient.getSettings(branchId); setData(res); return res; } catch(err) { setError(String(err)); throw err; } finally { setLoading(false); }
  }, [branchId]);

  return { data, loading, error, fetch };
}
