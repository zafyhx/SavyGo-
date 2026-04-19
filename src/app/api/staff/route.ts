import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { handleError, ApiError, logActivity } from '@/lib/server/auth';
import { checkPermission } from '@/lib/server/rbac';

export async function GET(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'staff', 'read');
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';
    const branchId = searchParams.get('branchId');
    const role = searchParams.get('role');
    const date = searchParams.get('date');

    if (type === 'users') {
      const where: any = { isActive: true };
      if (branchId) where.branchId = branchId;
      if (role) where.role = role;

      const users = await db.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          branchId: true,
          isActive: true,
          createdAt: true,
          lastLoginAt: true,
        },
        orderBy: { name: 'asc' },
      });

      return NextResponse.json(users);
    }

    if (type === 'attendance') {
      const attendanceWhere: any = {};
      if (branchId) attendanceWhere.user = { branchId };
      if (date) {
        const startOfDay = new Date(date);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        attendanceWhere.date = {
          gte: startOfDay,
          lte: endOfDay,
        };
      }

      const attendances = await db.attendance.findMany({
        where: attendanceWhere,
        include: {
          user: true,
        },
        orderBy: { date: 'desc' },
      });

      return NextResponse.json(attendances);
    }

    if (type === 'activity-logs') {
      const userId = searchParams.get('userId');
      const logsWhere: any = {};
      if (userId) logsWhere.userId = userId;

      const logs = await db.activityLog.findMany({
        where: logsWhere,
        include: { user: true },
        orderBy: { createdAt: 'desc' },
        take: 100,
      });

      return NextResponse.json(logs);
    }

    const usersWhere: any = { isActive: true };
    if (branchId) usersWhere.branchId = branchId;
    if (role) usersWhere.role = role;

    const attendanceWhere: any = {};
    if (branchId) attendanceWhere.user = { branchId };
    if (date) {
      const startOfDay = new Date(date);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      attendanceWhere.date = {
        gte: startOfDay,
        lte: endOfDay,
      };
    }

    const [users, attendances] = await Promise.all([
      db.user.findMany({
        where: usersWhere,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          branchId: true,
          isActive: true,
          createdAt: true,
          lastLoginAt: true,
        },
        orderBy: { name: 'asc' },
      }),
      db.attendance.findMany({
        where: attendanceWhere,
        include: {
          user: true,
        },
        orderBy: { date: 'desc' },
      }),
    ]);

    return NextResponse.json({ users, attendances });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'staff', 'create');
    const data = await request.json();
    const { type, ...restData } = data;

    if (type === 'attendance') {
      const { userId, checkInTime, status } = restData;

      if (!userId || !checkInTime) {
        throw new ApiError(400, 'Missing required fields');
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const existing = await db.attendance.findFirst({
        where: {
          userId,
          date: {
            gte: today,
            lt: tomorrow,
          },
        },
      });

      if (existing) {
        const updated = await db.attendance.update({
          where: { id: existing.id },
          data: { checkInTime: new Date(checkInTime) },
          include: { user: true },
        });

        await logActivity(user.id, 'CHECK_IN', 'staff', userId);

        return NextResponse.json(updated, { status: 201 });
      }

      const attendance = await db.attendance.create({
        data: {
          userId,
          date: new Date(),
          checkInTime: new Date(checkInTime),
          status: status || 'PRESENT',
        },
        include: { user: true },
      });

      await logActivity(user.id, 'CREATE', 'staff', attendance.id, {
        type: 'attendance',
      });

      return NextResponse.json(attendance, { status: 201 });
    }

    throw new ApiError(400, 'Invalid staff operation type');
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'staff', 'update');
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const type = searchParams.get('type');

    if (!id || !type) {
      throw new ApiError(400, 'ID and type are required');
    }

    const data = await request.json();

    if (type === 'attendance') {
      const attendance = await db.attendance.update({
        where: { id },
        data,
        include: { user: true },
      });

      await logActivity(user.id, 'UPDATE', 'staff', id, {
        type: 'attendance',
        ...data,
      });

      return NextResponse.json(attendance);
    }

    if (type === 'check-out') {
      const attendance = await db.attendance.update({
        where: { id },
        data: { checkOutTime: new Date() },
        include: { user: true },
      });

      await logActivity(user.id, 'CHECK_OUT', 'staff', id);

      return NextResponse.json(attendance);
    }

    throw new ApiError(400, 'Invalid staff operation type');
  } catch (error) {
    return handleError(error);
  }
}
