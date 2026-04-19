import { db } from './db';

type QueueStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

type ProcessResult = {
  processed: number;
  completed: number;
  failed: number;
  skipped: number;
  errors: Array<{ id: string; message: string }>;
};

type ProcessOutcome = {
  state: 'COMPLETED' | 'SKIPPED';
  reason?: string;
};

function toAction(value: string): string {
  return String(value || '').toUpperCase();
}

function toModule(value: string): string {
  return String(value || '').toLowerCase();
}

function incomingTimestamp(payload: Record<string, any>): Date | null {
  const raw = payload.updatedAt || payload.lastModifiedAt || payload.syncedAt;
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function isStale(existingUpdatedAt: Date, payload: Record<string, any>): boolean {
  const incoming = incomingTimestamp(payload);
  if (!incoming) return false;
  return incoming.getTime() < existingUpdatedAt.getTime();
}

function sanitizePayload(payload: Record<string, any>) {
  const { id, createdAt, updatedAt, lastModifiedAt, syncedAt, ...rest } = payload;
  return rest;
}

async function handleProducts(action: string, payload: Record<string, any>): Promise<ProcessOutcome> {
  if (action === 'DELETE') {
    if (!payload.id) throw new Error('Product delete requires id');
    await db.product.delete({ where: { id: payload.id } });
    return { state: 'COMPLETED' };
  }

  if (action === 'CREATE' || action === 'UPSERT' || action === 'UPDATE') {
    if (payload.id) {
      const existingById = await db.product.findUnique({ where: { id: payload.id } });
      if (!existingById) throw new Error('Product not found');
      if (isStale(existingById.updatedAt, payload)) {
        return { state: 'SKIPPED', reason: 'STALE_UPDATE' };
      }

      await db.product.update({
        where: { id: payload.id },
        data: sanitizePayload(payload),
      });
      return { state: 'COMPLETED' };
    }

    if (!payload.sku || !payload.name || !payload.categoryId || !payload.unitId || !payload.branchId) {
      throw new Error('Product upsert requires sku, name, categoryId, unitId, and branchId');
    }

    const existingBySku = await db.product.findUnique({ where: { sku: payload.sku } });
    if (existingBySku && isStale(existingBySku.updatedAt, payload)) {
      return { state: 'SKIPPED', reason: 'STALE_UPDATE' };
    }

    const updateData = sanitizePayload(payload);

    await db.product.upsert({
      where: { sku: payload.sku },
      update: updateData,
      create: {
        sku: payload.sku,
        name: payload.name,
        categoryId: payload.categoryId,
        price: Number(payload.price || 0),
        cost: Number(payload.cost || 0),
        unitId: payload.unitId,
        branchId: payload.branchId,
        minStock: Number(payload.minStock || 0),
        stock: Number(payload.stock || 0),
        hasExpiry: Boolean(payload.hasExpiry),
        hasSerial: Boolean(payload.hasSerial),
        stockMethod: payload.stockMethod || 'FIFO',
      },
    });
    return { state: 'COMPLETED' };
  }

  throw new Error(`Unsupported products action: ${action}`);
}

async function handleInventory(action: string, payload: Record<string, any>): Promise<ProcessOutcome> {
  if (action === 'DELETE') {
    if (!payload.id) throw new Error('Inventory delete requires id');
    await db.inventory.delete({ where: { id: payload.id } });
    return { state: 'COMPLETED' };
  }

  if (action === 'CREATE' || action === 'UPSERT' || action === 'UPDATE') {
    if (!payload.productId || !payload.branchId) {
      throw new Error('Inventory sync requires productId and branchId');
    }

    const existing = await db.inventory.findFirst({
      where: {
        productId: payload.productId,
        branchId: payload.branchId,
        batchNumber: payload.batchNumber || null,
      },
    });

    if (existing) {
      if (isStale(existing.updatedAt, payload)) {
        return { state: 'SKIPPED', reason: 'STALE_UPDATE' };
      }

      await db.inventory.update({
        where: { id: existing.id },
        data: {
          quantity: Number(payload.quantity ?? existing.quantity),
          expiryDate: payload.expiryDate ? new Date(payload.expiryDate) : existing.expiryDate,
          serialNumbers: Array.isArray(payload.serialNumbers) ? payload.serialNumbers : existing.serialNumbers,
        },
      });
      return { state: 'COMPLETED' };
    }

    await db.inventory.create({
      data: {
        productId: payload.productId,
        branchId: payload.branchId,
        quantity: Number(payload.quantity || 0),
        batchNumber: payload.batchNumber || null,
        expiryDate: payload.expiryDate ? new Date(payload.expiryDate) : null,
        serialNumbers: Array.isArray(payload.serialNumbers) ? payload.serialNumbers : [],
      },
    });
    return { state: 'COMPLETED' };
  }

  throw new Error(`Unsupported inventory action: ${action}`);
}

async function handleCrm(action: string, payload: Record<string, any>): Promise<ProcessOutcome> {
  if (action === 'DELETE') {
    if (!payload.id) throw new Error('Customer delete requires id');
    await db.customer.delete({ where: { id: payload.id } });
    return { state: 'COMPLETED' };
  }

  if (action === 'CREATE' || action === 'UPSERT' || action === 'UPDATE') {
    if (payload.id) {
      const existingById = await db.customer.findUnique({ where: { id: payload.id } });
      if (!existingById) throw new Error('Customer not found');
      if (isStale(existingById.updatedAt, payload)) {
        return { state: 'SKIPPED', reason: 'STALE_UPDATE' };
      }

      await db.customer.update({
        where: { id: payload.id },
        data: sanitizePayload(payload),
      });
      return { state: 'COMPLETED' };
    }

    if (!payload.phone || !payload.name) {
      throw new Error('Customer sync requires name and phone');
    }

    const existingByPhone = await db.customer.findUnique({ where: { phone: payload.phone } });
    if (existingByPhone && isStale(existingByPhone.updatedAt, payload)) {
      return { state: 'SKIPPED', reason: 'STALE_UPDATE' };
    }

    await db.customer.upsert({
      where: { phone: payload.phone },
      update: sanitizePayload(payload),
      create: {
        name: payload.name,
        phone: payload.phone,
        email: payload.email || null,
        segment: payload.segment || 'NEW',
        loyaltyPoints: Number(payload.loyaltyPoints || 0),
        totalSpend: Number(payload.totalSpend || 0),
        totalTransactions: Number(payload.totalTransactions || 0),
      },
    });
    return { state: 'COMPLETED' };
  }

  throw new Error(`Unsupported crm action: ${action}`);
}

async function handleTransactions(action: string, payload: Record<string, any>): Promise<ProcessOutcome> {
  if (action === 'CREATE') {
    // Basic conflict handling for transaction creations
    if (payload.id) {
      const existing = await db.transaction.findUnique({ where: { id: payload.id } });
      if (existing) return { state: 'SKIPPED', reason: 'ALREADY_EXISTS' };
    }

    if (!payload.branchId || !payload.userId || !payload.type) {
      throw new Error('Transaction requires branchId, userId, and type');
    }

    const txData: any = {
      id: payload.id || undefined, // Allow client-generated ID
      receipt: payload.receipt || `RCX-${Date.now()}`,
      type: payload.type || 'SALE',
      paymentMethod: payload.paymentMethod || 'CASH',
      status: payload.status || 'COMPLETED',
      subtotal: Number(payload.subtotal || 0),
      discount: Number(payload.discount || 0),
      tax: Number(payload.tax || 0),
      total: Number(payload.total || 0),
      branchId: payload.branchId,
      userId: payload.userId,
      customerId: payload.customerId || null,
      notes: payload.notes || null,
    };

    if (payload.items && Array.isArray(payload.items)) {
      txData.items = {
        create: payload.items.map((i: any) => ({
          productId: i.productId,
          quantity: Number(i.quantity),
          price: Number(i.price),
          subtotal: Number(i.subtotal),
        }))
      };
    }

    await db.transaction.create({ data: txData });
    return { state: 'COMPLETED' };
  }
  
  throw new Error(`Unsupported transactions action: ${action}`);
}

async function executeQueueItem(module: string, action: string, payload: Record<string, any>): Promise<ProcessOutcome> {
  if (module === 'products') return handleProducts(action, payload);
  if (module === 'inventory') return handleInventory(action, payload);
  if (module === 'crm' || module === 'customers') return handleCrm(action, payload);
  if (module === 'transactions' || module === 'pos') return handleTransactions(action, payload);
  throw new Error(`Unsupported module for sync processor: ${module}`);
}

export async function processSyncQueue(limit = 50): Promise<ProcessResult> {
  const queue = await db.syncQueue.findMany({
    where: {
      OR: [{ status: 'PENDING' }, { status: 'FAILED' }],
      retryCount: { lt: 5 },
    },
    orderBy: { createdAt: 'asc' },
    take: limit,
  });

  const result: ProcessResult = {
    processed: queue.length,
    completed: 0,
    failed: 0,
    skipped: 0,
    errors: [],
  };

  for (const item of queue) {
    const action = toAction(item.action);
    const module = toModule(item.module);

    try {
      const outcome = await executeQueueItem(module, action, (item.data || {}) as Record<string, any>);
      await db.syncQueue.update({
        where: { id: item.id },
        data: {
          status: 'COMPLETED' as QueueStatus,
          processedAt: new Date(),
          errorMessage: outcome.state === 'SKIPPED' ? outcome.reason || 'SKIPPED' : null,
        },
      });
      if (outcome.state === 'SKIPPED') {
        result.skipped += 1;
      } else {
        result.completed += 1;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown sync error';
      await db.syncQueue.update({
        where: { id: item.id },
        data: {
          status: 'FAILED' as QueueStatus,
          retryCount: item.retryCount + 1,
          errorMessage: message,
        },
      });
      result.failed += 1;
      result.errors.push({ id: item.id, message });
    }
  }

  return result;
}
