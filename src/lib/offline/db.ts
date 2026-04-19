import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface POSDB extends DBSchema {
  cache: {
    key: string;
    value: {
      key: string;
      data: any;
      expiresAt?: string;
      updatedAt: string;
    };
  };
  syncQueue: {
    key: string;
    value: {
      id: string;
      action: string;
      module: string;
      data: any;
      status: 'pending' | 'processing' | 'failed' | 'completed';
      retries: number;
      errorMessage?: string;
      createdAt: string;
      updatedAt: string;
    };
    indexes: { 'by-status': string };
  };
}

const DB_NAME = 'savygo-pos-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<POSDB>> | null = null;

export const initDB = () => {
  if (typeof window === 'undefined') return null;
  if (!dbPromise) {
    dbPromise = openDB<POSDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('cache')) {
          db.createObjectStore('cache', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('syncQueue')) {
          const syncStore = db.createObjectStore('syncQueue', { keyPath: 'id' });
          syncStore.createIndex('by-status', 'status');
        }
      },
    });
  }
  return dbPromise;
};

// Cache Operations
export async function getCache(key: string) {
  const db = await initDB();
  if (!db) return null;
  const item = await db.get('cache', key);
  
  if (item && item.expiresAt && new Date() > new Date(item.expiresAt)) {
    await db.delete('cache', key);
    return null;
  }
  return item ? item.data : null;
}

export async function setCache(key: string, data: any, expiresAt?: string) {
  const db = await initDB();
  if (!db) return;
  await db.put('cache', {
    key,
    data,
    expiresAt,
    updatedAt: new Date().toISOString()
  });
}

export async function deleteCache(key: string) {
  const db = await initDB();
  if (!db) return;
  await db.delete('cache', key);
}

// Sync Queue Operations
export async function addToSyncQueue(action: string, module: string, data: any) {
  const db = await initDB();
  if (!db) return null;
  
  const id = crypto.randomUUID();
  const queueItem = {
    id,
    action,
    module,
    data,
    status: 'pending' as const,
    retries: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  await db.put('syncQueue', queueItem);
  
  // Optionally trigger sync right away if we know we're online
  if (navigator.onLine) {
    processSyncQueue();
  }
  
  return id;
}

export async function getSyncQueueItems(status?: 'pending' | 'processing' | 'failed') {
  const db = await initDB();
  if (!db) return [];
  
  if (status) {
    return await db.getAllFromIndex('syncQueue', 'by-status', status);
  }
  return await db.getAll('syncQueue');
}

export async function updateSyncQueueStatus(id: string, status: 'pending' | 'processing' | 'failed' | 'completed', errorMessage?: string) {
  const db = await initDB();
  if (!db) return;
  
  const item = await db.get('syncQueue', id);
  if (!item) return;
  
  if (status === 'completed') {
    await db.delete('syncQueue', id);
  } else {
    item.status = status;
    item.updatedAt = new Date().toISOString();
    if (errorMessage) item.errorMessage = errorMessage;
    if (status === 'failed') item.retries += 1;
    await db.put('syncQueue', item);
  }
}

// Basic browser-level syncer (to be expanded with service worker ideally)
export async function processSyncQueue() {
  if (typeof window === 'undefined' || !navigator.onLine) return;
  
  const items = await getSyncQueueItems('pending');
  if (!items || items.length === 0) return;
  
  // Mark as processing
  for (const item of items) {
    if (item.retries >= 3) {
      await updateSyncQueueStatus(item.id, 'failed', 'Max retries reached');
      continue;
    }
    
    await updateSyncQueueStatus(item.id, 'processing');
  }
  
  // Process items (Requires API knowledge)
  // Normally you'd submit these to backend endpoint for processing
  try {
    const processingItems = await getSyncQueueItems('processing');
    if (processingItems.length === 0) return;
    
    // We can do a batched local request to the backend API: `/api/sync/process`
    // Wait, the backend already has `/api/sync/queue` to push standard tasks?
    // We should send the items directly via apiClient to actual modules or a dedicated sync backend
    const { apiClient } = await import('../api-client');
    
    for (const item of processingItems) {
      try {
        // Option 1: Send one by one to a backend queue
        // Option 2: Send using the actual API endpoints
        // Here we can use apiClient's push to server queue
        await apiClient.addToSyncQueue(item.action, item.module, item.data);
        await updateSyncQueueStatus(item.id, 'completed');
      } catch (err: any) {
        await updateSyncQueueStatus(item.id, 'failed', err.message);
      }
    }
  } catch (err) {
    console.error('Offline sync processing failed:', err);
  }
}

// Setup listeners
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    console.log('App is online. Processing sync queue...');
    processSyncQueue();
  });
}
