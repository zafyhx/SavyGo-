import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/server/db';
import { handleError, ApiError } from '@/lib/server/auth';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, role, branchId } = await request.json();

    if (!email || !password || !name) {
      throw new ApiError(400, 'Email, password, and name are required');
    }

    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ApiError(400, 'User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: role || 'CASHIER',
        branchId,
      },
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleError(error);
  }
}
