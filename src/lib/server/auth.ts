import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { db } from './db';

export type UserPayload = {
  id: string;
  email: string;
  role: string;
  branchId?: string;
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function getToken(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

export function verifyToken(token: string): UserPayload {
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    if (typeof payload === 'object' && 'id' in payload) {
      return payload as UserPayload;
    }
    throw new ApiError(401, 'Invalid token');
  } catch (error) {
    throw new ApiError(401, 'Invalid or expired token');
  }
}

export async function requireAuth(request: NextRequest): Promise<UserPayload> {
  const token = getToken(request);
  if (!token) {
    throw new ApiError(401, 'No authorization token provided');
  }
  return verifyToken(token);
}

export function handleError(error: unknown): NextResponse {
  console.error('API Error:', error);

  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status }
    );
  }

  if (error instanceof Error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { error: 'Internal server error' },
    { status: 500 }
  );
}

export async function logActivity(
  userId: string,
  action: string,
  module: string,
  entityId?: string,
  changes?: Record<string, any>
) {
  try {
    await db.activityLog.create({
      data: {
        userId,
        action,
        module,
        entityId,
        changes,
      },
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
}

export async function logAudit(
  action: string,
  module: string,
  entityId: string,
  userId?: string,
  oldData?: Record<string, any>,
  newData?: Record<string, any>
) {
  try {
    await db.auditLog.create({
      data: {
        userId,
        action,
        module,
        entityId,
        oldData,
        newData,
        changes: JSON.stringify({
          old: oldData,
          new: newData,
        }),
      },
    });
  } catch (error) {
    console.error('Failed to log audit:', error);
  }
}
