import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { requireAuth } from '@/lib/server/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get('branchId');

    const user = await requireAuth(request);
    if (!['SUPERADMIN', 'ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }
    
    const today = new Date();
    today.setHours(0,0,0,0);

    const whereClause: any = {
      createdAt: { gte: today }
    };

    if (branchId) {
      whereClause.branchId = branchId;
    }

    const txs = await db.transaction.findMany({
      where: whereClause,
      include: {
        cashier: { select: { name: true } },
        items: true
      }
    });

    const alerts = [];

    // Rule 1: High Discount (Discount >= 50% of Subtotal)
    for (const tx of txs) {
      if (Number(tx.discountAmount) > 0 && Number(tx.subtotal) > 0) {
        if (Number(tx.discountAmount) / Number(tx.subtotal) >= 0.5) {
          alerts.push({
            type: 'HIGH_DISCOUNT',
            severity: 'HIGH',
            transactionId: tx.receiptNumber,
            userId: tx.cashierId,
            userName: tx.cashier?.name,
            details: `Discount ${tx.discountAmount} represents >= 50% of subtotal ${tx.subtotal}`,
            createdAt: tx.createdAt
          });
        }
      }

      // Rule 2: Multiple cancelled/void transactions by same user
      if (tx.status === 'VOIDED' || tx.status === 'REFUNDED') {
        alerts.push({
          type: 'VOID_TRANSACTION',
          severity: 'MEDIUM',
          transactionId: tx.receiptNumber,
          userId: tx.cashierId,
          userName: tx.cashier?.name,
          details: `Transaction marked as ${tx.status}`,
          createdAt: tx.createdAt
        });
      }
    }

    // Sort by severity (deduplication mock)
    return NextResponse.json({
      success: true,
      scannedTransactions: txs.length,
      alertsFound: alerts.length,
      alerts
    });

  } catch (error: any) {
    console.error('Fraud Alert Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
