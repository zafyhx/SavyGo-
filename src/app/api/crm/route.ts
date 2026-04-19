import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { handleError, ApiError, logActivity } from '@/lib/server/auth';
import { checkPermission } from '@/lib/server/rbac';

export async function GET(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'crm', 'read');
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';
    const segment = searchParams.get('segment');
    const search = searchParams.get('search');

    if (type === 'customers') {
      const where: any = {};
      if (segment) where.segment = segment;
      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ];
      }

      const customers = await db.customer.findMany({
        where,
        include: {
          rewards: true,
          transactions: {
            take: 5,
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: { lastVisit: 'desc' },
      });

      return NextResponse.json(customers);
    }

    if (type === 'rewards') {
      const customerId = searchParams.get('customerId');
      if (!customerId) {
        throw new ApiError(400, 'Customer ID is required for rewards');
      }

      const rewards = await db.reward.findMany({
        where: { customerId },
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json(rewards);
    }

    if (type === 'segments') {
      const segments = await Promise.all([
        db.customer.count({ where: { segment: 'NEW' } }),
        db.customer.count({ where: { segment: 'REGULAR' } }),
        db.customer.count({ where: { segment: 'VIP' } }),
        db.customer.count({ where: { segment: 'INACTIVE' } }),
      ]);

      return NextResponse.json({
        new: segments[0],
        regular: segments[1],
        vip: segments[2],
        inactive: segments[3],
      });
    }

    const where: any = {};
    if (segment) where.segment = segment;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [customers, segments] = await Promise.all([
      db.customer.findMany({
        where,
        include: {
          rewards: true,
          transactions: {
            take: 5,
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: { lastVisit: 'desc' },
      }),
      Promise.all([
        db.customer.count({ where: { segment: 'NEW' } }),
        db.customer.count({ where: { segment: 'REGULAR' } }),
        db.customer.count({ where: { segment: 'VIP' } }),
        db.customer.count({ where: { segment: 'INACTIVE' } }),
      ]),
    ]);

    return NextResponse.json({
      customers,
      segments: {
        new: segments[0],
        regular: segments[1],
        vip: segments[2],
        inactive: segments[3],
      },
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'crm', 'create');
    const data = await request.json();
    const { type, ...restData } = data;

    if (type === 'customer') {
      const { name, phone, email, segment } = restData;

      if (!name || !phone) {
        throw new ApiError(400, 'Name and phone are required');
      }

      const existing = await db.customer.findUnique({
        where: { phone },
      });

      if (existing) {
        throw new ApiError(400, 'Customer with this phone already exists');
      }

      const customer = await db.customer.create({
        data: {
          name,
          phone,
          email,
          segment: segment || 'NEW',
        },
      });

      await logActivity(user.id, 'CREATE', 'crm', customer.id, {
        type: 'customer',
        name,
      });

      return NextResponse.json(customer, { status: 201 });
    }

    if (type === 'reward') {
      const { customerId, name, pointsRequired, expiresAt } = restData;

      if (!customerId || !name || !pointsRequired) {
        throw new ApiError(400, 'Missing required fields');
      }

      const reward = await db.reward.create({
        data: {
          customerId,
          name,
          pointsRequired,
          expiresAt: expiresAt ? new Date(expiresAt) : null,
        },
      });

      await logActivity(user.id, 'CREATE', 'crm', reward.id, {
        type: 'reward',
        pointsRequired,
      });

      return NextResponse.json(reward, { status: 201 });
    }

    throw new ApiError(400, 'Invalid CRM operation type');
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'crm', 'update');
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const type = searchParams.get('type');

    if (!id || !type) {
      throw new ApiError(400, 'ID and type are required');
    }

    const data = await request.json();

    if (type === 'customer') {
      const customer = await db.customer.update({
        where: { id },
        data,
        include: { rewards: true },
      });

      await logActivity(user.id, 'UPDATE', 'crm', id, {
        type: 'customer',
        ...data,
      });

      return NextResponse.json(customer);
    }

    if (type === 'reward-redeem') {
      const reward = await db.reward.update({
        where: { id },
        data: {
          isRedeemed: true,
          redeemedAt: new Date(),
        },
      });

      await logActivity(user.id, 'REDEEM', 'crm', id, {
        type: 'reward',
      });

      return NextResponse.json(reward);
    }

    throw new ApiError(400, 'Invalid CRM operation type');
  } catch (error) {
    return handleError(error);
  }
}
