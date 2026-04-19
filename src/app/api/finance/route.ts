import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { handleError, ApiError, logActivity } from '@/lib/server/auth';
import { checkPermission, requireBranch } from '@/lib/server/rbac';

export async function GET(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'finance', 'read');
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';
    const branchId = searchParams.get('branchId') || user.branchId;
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    if (!branchId && user.role !== 'SUPERADMIN') {
      throw new ApiError(400, 'Branch ID is required');
    }

    if (type === 'expenses') {
      const expenseWhere: any = {};
      if (branchId) expenseWhere.branchId = branchId;

      const expenses = await db.expense.findMany({
        where: expenseWhere,
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json(expenses);
    }

    if (type === 'daily-closing') {
      const closingWhere: any = {};
      if (branchId) closingWhere.branchId = branchId;
      if (startDate || endDate) {
        closingWhere.date = {};
        if (startDate) closingWhere.date.gte = new Date(startDate);
        if (endDate) closingWhere.date.lte = new Date(endDate);
      }

      const dailyClosing = await db.dailyClosing.findMany({
        where: closingWhere,
        orderBy: { date: 'desc' },
      });

      return NextResponse.json(dailyClosing);
    }

    if (type === 'shift-reports') {
      const shiftWhere: any = {};
      if (branchId) shiftWhere.branchId = branchId;

      const shiftReports = await db.shiftReport.findMany({
        where: shiftWhere,
        orderBy: { startTime: 'desc' },
      });

      return NextResponse.json(shiftReports);
    }

    if (type === 'pl') {
      const plWhere: any = {};
      if (branchId) plWhere.branchId = branchId;
      if (startDate || endDate) {
        plWhere.date = {};
        if (startDate) plWhere.date.gte = new Date(startDate);
        if (endDate) plWhere.date.lte = new Date(endDate);
      }

      const metrics = await db.salesMetric.findMany({
        where: plWhere,
        orderBy: { date: 'asc' },
      });

      const totalRevenue = metrics.reduce((sum, m) => sum + m.totalRevenue, 0);
      const totalProfit = metrics.reduce((sum, m) => sum + m.totalProfit, 0);
      const totalTransactions = metrics.reduce(
        (sum, m) => sum + m.totalTransactions,
        0
      );

      const expenseWhere: any = { status: 'PAID' };
      if (branchId) expenseWhere.branchId = branchId;

      const expenses = await db.expense.findMany({ where: expenseWhere });

      const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
      const netProfit = totalProfit - totalExpenses;

      return NextResponse.json({
        period: { startDate, endDate },
        revenue: totalRevenue,
        profit: totalProfit,
        expenses: totalExpenses,
        netProfit,
        transactions: totalTransactions,
        metrics,
      });
    }

    const expenseWhere: any = {};
    if (branchId) expenseWhere.branchId = branchId;

    const closingWhere: any = {};
    if (branchId) closingWhere.branchId = branchId;
    if (startDate || endDate) {
      closingWhere.date = {};
      if (startDate) closingWhere.date.gte = new Date(startDate);
      if (endDate) closingWhere.date.lte = new Date(endDate);
    }

    const shiftWhere: any = {};
    if (branchId) shiftWhere.branchId = branchId;

    const [expenses, dailyClosing, shiftReports] = await Promise.all([
      db.expense.findMany({ where: expenseWhere, orderBy: { createdAt: 'desc' } }),
      db.dailyClosing.findMany({ where: closingWhere, orderBy: { date: 'desc' } }),
      db.shiftReport.findMany({ where: shiftWhere, orderBy: { startTime: 'desc' } }),
    ]);

    return NextResponse.json({
      expenses,
      dailyClosing,
      shiftReports,
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'finance', 'create');
    const data = await request.json();
    const { type, ...restData } = data;

    if (type === 'expense') {
      const { branchId, category, description, amount, paymentMethod, status } =
        restData;

      if (!category || !description || !amount) {
        throw new ApiError(400, 'Missing required fields');
      }

      const expense = await db.expense.create({
        data: {
          branchId,
          category,
          description,
          amount,
          paymentMethod,
          status: status || 'PENDING',
        },
      });

      await logActivity(user.id, 'CREATE', 'finance', expense.id, {
        type: 'expense',
        amount,
      });

      return NextResponse.json(expense, { status: 201 });
    }

    if (type === 'daily-closing') {
      const {
        branchId,
        date,
        openingCash,
        closingCash,
        expectedCash,
        notes,
      } = restData;

      if (!branchId || !date || closingCash === undefined) {
        throw new ApiError(400, 'Missing required fields');
      }

      const variance = closingCash - expectedCash;

      const closing = await db.dailyClosing.create({
        data: {
          branchId,
          date: new Date(date),
          openingCash,
          closingCash,
          expectedCash,
          variance,
          notes,
        },
      });

      await logActivity(user.id, 'CREATE', 'finance', closing.id, {
        type: 'daily-closing',
        variance,
      });

      return NextResponse.json(closing, { status: 201 });
    }

    if (type === 'shift-report') {
      const {
        branchId,
        cashierId,
        startTime,
        endTime,
        openingBalance,
        closingBalance,
        totalSales,
        totalCash,
        totalCard,
        notes,
      } = restData;

      if (!branchId || !cashierId || !startTime) {
        throw new ApiError(400, 'Missing required fields');
      }

      const discrepancy = closingBalance - (openingBalance + totalSales);

      const report = await db.shiftReport.create({
        data: {
          branchId,
          cashierId,
          startTime: new Date(startTime),
          endTime: endTime ? new Date(endTime) : null,
          openingBalance,
          closingBalance,
          totalSales,
          totalCash,
          totalCard,
          discrepancy,
          notes,
        },
      });

      await logActivity(user.id, 'CREATE', 'finance', report.id, {
        type: 'shift-report',
        totalSales,
      });

      return NextResponse.json(report, { status: 201 });
    }

    throw new ApiError(400, 'Invalid finance operation type');
  } catch (error) {
    return handleError(error);
  }
}
