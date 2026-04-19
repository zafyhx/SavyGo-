import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    
    // Validate Midtrans signature key here in production
    // const { signature_key, order_id, status_code, gross_amount, server_key } = payload;
    
    console.log('[Mock Webhook] Received Midtrans Payment Notification:', payload);

    const transactionStatus = payload.transaction_status;
    const orderId = payload.order_id;
    
    // Typical midtrans statuses: capture, settlement, pending, deny, cancel, expire, failure
    if (transactionStatus === 'settlement' || transactionStatus === 'capture') {
      // In a real app we would:
      // await db.transaction.update({ where: { receipt: orderId }, data: { status: 'COMPLETED' } })
      console.log(`[Mock Webhook] Order ${orderId} marked as SETTLED.`);
    } else if (transactionStatus === 'cancel' || transactionStatus === 'deny' || transactionStatus === 'expire') {
      console.log(`[Mock Webhook] Order ${orderId} marked as FAILED/CANCELLED.`);
    }

    return NextResponse.json({ status: 'OK', message: 'Webhook processed successfully' });
  } catch (error: any) {
    console.error('Midtrans Webhook Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
