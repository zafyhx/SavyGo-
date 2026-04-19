import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, handleError } from '@/lib/server/auth';
import { processSyncQueue } from '@/lib/server/sync-processor';

export async function POST(request: NextRequest) {
  try {
    await requireAuth(request);

    const body = await request.json().catch(() => ({}));
    const limit = Number(body.limit || 50);

    const result = await processSyncQueue(limit);

    return NextResponse.json(result);
  } catch (error) {
    return handleError(error);
  }
}
