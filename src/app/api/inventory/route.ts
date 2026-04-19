import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { handleError, ApiError, logActivity } from '@/lib/server/auth';
import { checkPermission, requireBranch } from '@/lib/server/rbac';

export async function GET(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'inventory', 'read');
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get('branchId') || user.branchId;
    const lowStockOnly = searchParams.get('lowStockOnly') === 'true';

    if (!branchId && user.role !== 'SUPERADMIN') {
      throw new ApiError(400, 'Branch ID is required');
    }

    const where: any = {};
    if (branchId) {
      where.branchId = branchId;
    }

    const inventories = await db.inventory.findMany({
      where,
      include: {
        product: { include: { category: true, unit: true } },
        branch: true,
      },
    });

    let filtered = inventories;
    if (lowStockOnly) {
      filtered = inventories.filter(
        (inv) => inv.quantity <= inv.product.minStock
      );
    }

    return NextResponse.json(filtered);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'inventory', 'create');
    const data = await request.json();

    const {
      productId,
      branchId,
      quantity,
      batchNumber,
      expiryDate,
      serialNumbers,
    } = data;

    if (!productId || !branchId || quantity === undefined) {
      throw new ApiError(400, 'Missing required fields');
    }

    await requireBranch(request, branchId);

    const inventory = await db.inventory.create({
      data: {
        productId,
        branchId,
        quantity,
        batchNumber,
        expiryDate,
        serialNumbers,
      },
      include: {
        product: { include: { category: true, unit: true } },
      },
    });

    await logActivity(user.id, 'CREATE', 'inventory', inventory.id, data);

    return NextResponse.json(inventory, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'inventory', 'update');
    const { searchParams } = new URL(request.url);
    const inventoryId = searchParams.get('id');

    if (!inventoryId) {
      throw new ApiError(400, 'Inventory ID is required');
    }

    const data = await request.json();
    const updated = await db.inventory.update({
      where: { id: inventoryId },
      data,
      include: { product: { include: { category: true, unit: true } } },
    });

    await logActivity(user.id, 'UPDATE', 'inventory', inventoryId, data);

    return NextResponse.json(updated);
  } catch (error) {
    return handleError(error);
  }
}
