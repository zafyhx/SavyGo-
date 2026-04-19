import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { handleError, ApiError, requireAuth, logActivity } from '@/lib/server/auth';
import { checkPermission } from '@/lib/server/rbac';

export async function GET(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'products', 'read');
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get('branchId') || user.branchId;
    const categoryId = searchParams.get('categoryId');
    const isActive = searchParams.get('isActive');

    if (!branchId && user.role !== 'SUPERADMIN') {
      throw new ApiError(400, 'Branch ID is required');
    }

    const where: any = {};
    if (branchId) where.branchId = branchId;
    if (categoryId) where.categoryId = categoryId;
    if (isActive !== null) where.isActive = isActive === 'true';

    const products = await db.product.findMany({
      where,
      include: {
        category: true,
        unit: true,
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(products);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'products', 'create');
    const data = await request.json();

    const {
      sku,
      name,
      description,
      categoryId,
      price,
      cost,
      unitId,
      barcode,
      minStock,
      hasExpiry,
      expiryDate,
      hasSerial,
      stockMethod,
      branchId,
    } = data;

    if (!sku || !name || !categoryId || !price || !unitId) {
      throw new ApiError(400, 'Missing required fields');
    }

    const finalBranchId = branchId || user.branchId;
    if (!finalBranchId) {
      throw new ApiError(400, 'Branch ID is required');
    }

    const product = await db.product.create({
      data: {
        sku,
        name,
        description,
        categoryId,
        price,
        cost,
        unitId,
        barcode,
        minStock: minStock || 0,
        hasExpiry,
        expiryDate,
        hasSerial,
        stockMethod,
        branchId: finalBranchId,
      },
      include: { category: true, unit: true },
    });

    await logActivity(user.id, 'CREATE', 'products', product.id, data);

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'products', 'update');
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('id');

    if (!productId) {
      throw new ApiError(400, 'Product ID is required');
    }

    const data = await request.json();

    const product = await db.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    const updated = await db.product.update({
      where: { id: productId },
      data: {
        ...data,
        updatedAt: new Date(),
      },
      include: { category: true, unit: true },
    });

    await logActivity(user.id, 'UPDATE', 'products', productId, data);

    return NextResponse.json(updated);
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'products', 'delete');
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('id');

    if (!productId) {
      throw new ApiError(400, 'Product ID is required');
    }

    const product = await db.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    await db.product.delete({
      where: { id: productId },
    });

    await logActivity(user.id, 'DELETE', 'products', productId);

    return NextResponse.json({ message: 'Product deleted' });
  } catch (error) {
    return handleError(error);
  }
}
