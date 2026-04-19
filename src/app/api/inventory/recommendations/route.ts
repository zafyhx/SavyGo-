import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { requireAuth } from '@/lib/server/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get('branchId');

    const user = await requireAuth(request);
    if (!['SUPERADMIN', 'ADMIN', 'MANAGER', 'WAREHOUSE'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const whereClause: any = {};
    if (branchId) {
      whereClause.branchId = branchId;
    }

    const inventory = await db.inventory.findMany({
      where: whereClause,
      include: {
        product: { select: { sku: true, name: true, minStock: true } },
        branch: { select: { name: true } }
      }
    });

    const recommendations = [];

    // Simple heuristical AI:
    // IF quantity <= minStock + 10%
    // THEN recommend restocking = minStock * 2 - current quantity
    for (const item of inventory) {
      const q = Number(item.quantity) || 0;
      const minStock = Number(item.product?.minStock) || 0;
      const criticalLevel = minStock * 1.1;

      if (q <= criticalLevel) {
        let suggestedOrder = Math.max((minStock * 2) - q, 10); // order at least 10
        // Round to nearest 5
        suggestedOrder = Math.ceil(suggestedOrder / 5) * 5;

        recommendations.push({
          inventoryId: item.id,
          productId: item.productId,
          productSku: item.product?.sku,
          productName: item.product?.name,
          branchName: item.branch?.name,
          currentStock: q,
          minStockThreshold: minStock,
          suggestedOrderQuantity: suggestedOrder,
          urgency: q <= minStock ? 'CRITICAL' : 'MODERATE',
          reason: `Stock is nearing or below minimum threshold. Optimal bulk order calculated.`
        });
      }
    }

    // Sort by Urgency (CRITICAL first, then ascending by current stock)
    recommendations.sort((a, b) => {
      if (a.urgency === 'CRITICAL' && b.urgency !== 'CRITICAL') return -1;
      if (a.urgency !== 'CRITICAL' && b.urgency === 'CRITICAL') return 1;
      return a.currentStock - b.currentStock;
    });

    return NextResponse.json({
      success: true,
      scannedItems: inventory.length,
      recommendations
    });

  } catch (error: any) {
    console.error('Inventory Recommendations Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
