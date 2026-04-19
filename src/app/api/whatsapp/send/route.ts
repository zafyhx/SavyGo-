import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/server/auth';

export async function POST(request: NextRequest) {
  try {
    // Only logged in staff can trigger sending WA messages (e.g. sending ereceipt to customer)
    const user = await requireAuth(request);
    if (!['SUPERADMIN', 'ADMIN', 'MANAGER', 'CASHIER'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const payload = await request.json();
    const { phone, message, templateId } = payload;
    
    if (!phone) {
      return NextResponse.json({ error: 'Phone number is required' }, { status: 400 });
    }

    if (!message && !templateId) {
      return NextResponse.json({ error: 'Message content or template ID is required' }, { status: 400 });
    }

    console.log(`[Mock WhatsApp API] Sending message to ${phone}...`);
    if (templateId) {
      console.log(`[Mock WhatsApp API] Using Template: ${templateId}`);
    } else {
      console.log(`[Mock WhatsApp API] Content: "${message}"`);
    }

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    return NextResponse.json({ 
      success: true, 
      messageId: `wamid.HBgL${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      status: 'sent',
      deliveredAt: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('WhatsApp API Mock Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
