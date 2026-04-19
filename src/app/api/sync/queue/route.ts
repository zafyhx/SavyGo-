import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { handleError, ApiError, requireAuth, logAudit } from '@/lib/server/auth';

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const { action, module, data, conflictId } = await request.json();

    if (!action || !module || !data) {
      throw new ApiError(400, 'Missing required fields: action, module, data');
    }

    const queueItem = await db.syncQueue.create({
      data: {
        action,
        module,
        data,
        status: 'PENDING',
        retryCount: 0,
      },
    });

    return NextResponse.json(queueItem, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'PENDING';
    const limit = parseInt(searchParams.get('limit') || '50');

    const queue = await db.syncQueue.findMany({
      where: { status: status as any },
      orderBy: { createdAt: 'asc' },
      take: limit,
    });

    return NextResponse.json(queue);
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const { status, errorMessage } = await request.json();

    if (!id) {
      throw new ApiError(400, 'ID is required');
    }

    const existing = await db.syncQueue.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, 'Queue item not found');
    }

    const nextRetryCount = status === 'FAILED' ? existing.retryCount + 1 : existing.retryCount;

    const item = await db.syncQueue.update({
      where: { id },
      data: {
        status,
        errorMessage,
        processedAt: status === 'COMPLETED' ? new Date() : undefined,
        retryCount: nextRetryCount,
      },
    });

    return NextResponse.json(item);
  } catch (error) {
    return handleError(error);
  }
}
