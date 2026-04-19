import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { checkPermission } from '@/lib/server/rbac';
import { handleError } from '@/lib/server/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'finance', 'read');
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get('branchId') || user.branchId;
    const days = parseInt(searchParams.get('days') || '30', 10);

    const now = new Date();
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - days);

    const txWhere: any = {
      createdAt: { gte: startDate },
    };
    if (branchId) txWhere.branchId = branchId;

    const transactions = await db.transaction.findMany({
      where: txWhere,
      include: {
        items: {
          include: {
            product: true
          }
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    const byDate = new Map<string, { revenue: number; profit: number; transactions: number }>();
    const byHour = new Map<number, { transactions: number; revenue: number }>();
    const byProduct = new Map<string, { productId: string; productName: string; totalSold: number; revenue: number; profit: number }>();

    let totalRevenue = 0;
    let totalProfit = 0;

    for (const tx of transactions) {
      const dateKey = tx.createdAt.toISOString().slice(0, 10);
      const hourKey = tx.createdAt.getHours();

      totalRevenue += tx.totalAmount;
      totalProfit += tx.profitAmount;

      const dateStat = byDate.get(dateKey) || { revenue: 0, profit: 0, transactions: 0 };
      dateStat.revenue += tx.totalAmount;
      dateStat.profit += tx.profitAmount;
      dateStat.transactions += 1;
      byDate.set(dateKey, dateStat);

      const hourStat = byHour.get(hourKey) || { transactions: 0, revenue: 0 };
      hourStat.transactions += 1;
      hourStat.revenue += tx.totalAmount;
      byHour.set(hourKey, hourStat);

      for (const item of tx.items) {
        const productStat = byProduct.get(item.productId) || {
          productId: item.productId,
          productName: (item as any).product?.name || "Unknown Product",
          totalSold: 0,
          revenue: 0,
          profit: 0,
        };

        productStat.totalSold += item.quantity;
        productStat.revenue += item.subtotal;
        productStat.profit += item.profitPerItem;
        byProduct.set(item.productId, productStat);
      }
    }

    const salesTrend = Array.from(byDate.entries()).map(([date, value]) => ({
      date,
      revenue: value.revenue,
      profit: value.profit,
      transactions: value.transactions,
    }));

    const hourly = Array.from({ length: 24 }, (_, hour) => {
      const stat = byHour.get(hour) || { transactions: 0, revenue: 0 };
      return {
        hour,
        transactions: stat.transactions,
        revenue: stat.revenue,
      };
    });

    const topProducts = Array.from(byProduct.values())
      .map((p) => ({
        ...p,
        profitMargin: p.revenue > 0 ? Number(((p.profit / p.revenue) * 100).toFixed(2)) : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    return NextResponse.json({
      overview: {
        totalRevenue,
        totalProfit,
        totalTransactions: transactions.length,
        avgTransactionValue: transactions.length > 0 ? totalRevenue / transactions.length : 0,
      },
      salesTrend,
      hourly,
      topProducts,
      period: {
        startDate,
        endDate: now,
        days,
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
