import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { handleError, ApiError, requireAuth } from '@/lib/server/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    if (key) {
      const cache = await db.offlineCache.findUnique({
        where: { key },
      });

      if (!cache) {
        throw new ApiError(404, 'Cache not found');
      }

      if (cache.expiresAt && cache.expiresAt < new Date()) {
        await db.offlineCache.delete({
          where: { key },
        });
        throw new ApiError(404, 'Cache expired');
      }

      return NextResponse.json(cache);
    }

    const allCache = await db.offlineCache.findMany({
      where: {
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    return NextResponse.json(allCache);
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const { key, data, expiresAt } = await request.json();

    if (!key || !data) {
      throw new ApiError(400, 'Key and data are required');
    }

    const cache = await db.offlineCache.upsert({
      where: { key },
      create: {
        key,
        data,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
      update: {
        data,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json(cache, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');

    if (!key) {
      throw new ApiError(400, 'Key is required');
    }

    await db.offlineCache.delete({
      where: { key },
    });

    return NextResponse.json({ message: 'Cache deleted' });
  } catch (error) {
    return handleError(error);
  }
}
