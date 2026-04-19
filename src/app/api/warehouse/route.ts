import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { handleError, ApiError, logActivity } from '@/lib/server/auth';
import { checkPermission } from '@/lib/server/rbac';

export async function GET(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'warehouse', 'read');
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';
    const status = searchParams.get('status');
    const warehouseId = searchParams.get('warehouseId');

    if (type === 'po') {
      const poWhere: any = {};
      if (status) poWhere.status = status;
      if (warehouseId) poWhere.warehouseId = warehouseId;

      const purchaseOrders = await db.purchaseOrder.findMany({
        where: poWhere,
        include: {
          supplier: true,
          warehouse: true,
          items: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json(purchaseOrders);
    }

    if (type === 'transfers') {
      const transferWhere: any = {};
      if (status) transferWhere.status = status;
      if (warehouseId) transferWhere.fromWarehouseId = warehouseId;

      const stockTransfers = await db.stockTransfer.findMany({
        where: transferWhere,
        include: {
          fromWarehouse: true,
          items: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json(stockTransfers);
    }

    const poWhere: any = {};
    if (status) poWhere.status = status;
    if (warehouseId) poWhere.warehouseId = warehouseId;

    const transferWhere: any = {};
    if (status) transferWhere.status = status;
    if (warehouseId) transferWhere.fromWarehouseId = warehouseId;

    const [purchaseOrders, stockTransfers] = await Promise.all([
      db.purchaseOrder.findMany({
        where: poWhere,
        include: {
          supplier: true,
          warehouse: true,
          items: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      db.stockTransfer.findMany({
        where: transferWhere,
        include: {
          fromWarehouse: true,
          items: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return NextResponse.json({
      purchaseOrders,
      stockTransfers,
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'warehouse', 'create');
    const data = await request.json();
    const { type, ...restData } = data;

    if (type === 'po') {
      const {
        poNumber,
        supplierId,
        warehouseId,
        items,
        expectedDelivery,
        notes,
      } = restData;

      if (!poNumber || !supplierId || !warehouseId || !items) {
        throw new ApiError(400, 'Missing required fields for PO');
      }

      let totalAmount = 0;
      const poItems = items.map((item: any) => {
        const itemTotal = item.quantity * item.unitPrice;
        totalAmount += itemTotal;
        return {
          sku: item.sku,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: itemTotal,
        };
      });

      const po = await db.purchaseOrder.create({
        data: {
          poNumber,
          supplierId,
          warehouseId,
          expectedDelivery,
          notes,
          totalAmount,
          items: {
            create: poItems,
          },
        },
        include: {
          supplier: true,
          warehouse: true,
          items: true,
        },
      });

      await logActivity(user.id, 'CREATE', 'warehouse', po.id, {
        type: 'po',
        amount: totalAmount,
      });

      return NextResponse.json(po, { status: 201 });
    }

    if (type === 'transfer') {
      const {
        referenceNumber,
        fromWarehouseId,
        toWarehouseId,
        toBranchId,
        items,
        notes,
      } = restData;

      if (!referenceNumber || !fromWarehouseId || !items) {
        throw new ApiError(400, 'Missing required fields for transfer');
      }

      const transfer = await db.stockTransfer.create({
        data: {
          referenceNumber,
          fromWarehouseId,
          toWarehouseId,
          toBranchId,
          notes,
          items: {
            create: items.map((item: any) => ({
              sku: item.sku,
              description: item.description,
              quantity: item.quantity,
            })),
          },
        },
        include: {
          fromWarehouse: true,
          items: true,
        },
      });

      await logActivity(user.id, 'CREATE', 'warehouse', transfer.id, {
        type: 'transfer',
        itemsCount: items.length,
      });

      return NextResponse.json(transfer, { status: 201 });
    }

    throw new ApiError(400, 'Invalid warehouse operation type');
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'warehouse', 'update');
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const type = searchParams.get('type');

    if (!id || !type) {
      throw new ApiError(400, 'ID and type are required');
    }

    const data = await request.json();

    if (type === 'po') {
      const po = await db.purchaseOrder.update({
        where: { id },
        data,
        include: { supplier: true, warehouse: true, items: true },
      });

      await logActivity(user.id, 'UPDATE', 'warehouse', id, {
        type: 'po',
        ...data,
      });

      return NextResponse.json(po);
    }

    if (type === 'transfer') {
      const transfer = await db.stockTransfer.update({
        where: { id },
        data,
        include: { fromWarehouse: true, items: true },
      });

      await logActivity(user.id, 'UPDATE', 'warehouse', id, {
        type: 'transfer',
        ...data,
      });

      return NextResponse.json(transfer);
    }

    throw new ApiError(400, 'Invalid warehouse operation type');
  } catch (error) {
    return handleError(error);
  }
}
