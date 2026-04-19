import { NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { verifyApiKey } from '@/lib/server/api-auth';

// e-commerce sync GET handler
export async function GET(request: Request) {
  try {
    const authProcess = await verifyApiKey(request);
    if (authProcess instanceof NextResponse) return authProcess;

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'products';

    if (type === 'products') {
      const products = await db.product.findMany({
        where: { isActive: true },
        select: {
          sku: true,
          name: true,
          price: true,
          stock: true,
          description: true,
          imageUrl: true
        }
      });
      return NextResponse.json({ success: true, data: products });
    }

    if (type === 'inventory') {
      const currentStocks = await db.inventory.findMany({
        include: {
          product: { select: { sku: true } }
        }
      });
      return NextResponse.json({ success: true, data: currentStocks });
    }

    return NextResponse.json({ error: 'Invalid sync type' }, { status: 400 });

  } catch (error: any) {
    console.error('Developer API Sync Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// e-commerce transaction ingestion mock
export async function POST(request: Request) {
  try {
    const authProcess = await verifyApiKey(request);
    if (authProcess instanceof NextResponse) return authProcess;

    const payload = await request.json();
    console.log('[Developer API] Incoming Order Sync:', payload);

    // In a real scenario we'd create a Sales Transaction here
    const transaction = await db.transaction.create({
      data: {
        receiptNumber: payload.orderId || `ECOM-${Date.now()}`,
        branchId: payload.branchId, // Needs valid branch Id
        cashierId: payload.userId,  // Use a system user basically
        totalAmount: payload.total,
        subtotal: payload.subtotal,
        paymentMethod: 'EWALLET', 
        status: 'COMPLETED',
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Order synchronized into POS successfully', 
      savygoTxId: transaction.id 
    });

  } catch (error: any) {
    console.error('Developer API Checkout Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
