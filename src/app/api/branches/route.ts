import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { checkPermission } from '@/lib/server/rbac';
import { handleError, ApiError, logActivity } from '@/lib/server/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'branches', 'read');

    const branches = await db.branch.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        _count: {
          select: {
            users: true,
            products: true,
            transactions: true,
            inventories: true,
          },
        },
      },
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const branchMetrics = await Promise.all(
      branches.map(async (branch) => {
        const todayTransactions = await db.transaction.findMany({
          where: {
            branchId: branch.id,
            createdAt: { gte: today },
          },
          select: {
            totalAmount: true,
          },
        });

        const revenueToday = todayTransactions.reduce((sum, tx) => sum + tx.totalAmount, 0);

        return {
          ...branch,
          metrics: {
            revenueToday,
            transactionsToday: todayTransactions.length,
          },
        };
      })
    );

    return NextResponse.json(branchMetrics);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'branches', 'create');
    const { name, address, phone, isActive } = await request.json();

    if (!name || !address || !phone) {
      throw new ApiError(400, 'Name, address, and phone are required');
    }

    const branch = await db.branch.create({
      data: {
        name,
        address,
        phone,
        isActive: isActive ?? true,
      },
    });

    await logActivity(user.id, 'CREATE', 'branches', branch.id, { name, address, phone });

    return NextResponse.json(branch, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'branches', 'update');
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      throw new ApiError(400, 'Branch ID is required');
    }

    const data = await request.json();
    const updated = await db.branch.update({
      where: { id },
      data,
    });

    await logActivity(user.id, 'UPDATE', 'branches', id, data);

    return NextResponse.json(updated);
  } catch (error) {
    return handleError(error);
  }
}
