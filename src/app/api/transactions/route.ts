import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/server/db';
import { handleError, ApiError, requireAuth, logActivity, logAudit } from '@/lib/server/auth';
import { checkPermission, requireBranch } from '@/lib/server/rbac';

export async function POST(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'transactions', 'create');
    const data = await request.json();

    const {
      branchId,
      items: cartItems,
      customerId,
      paymentMethod,
      taxRate = 11,
      globalDiscount = 0,
      globalDiscountType = 'FIXED',
      notes,
    } = data;

    if (!branchId || !cartItems || cartItems.length === 0) {
      throw new ApiError(400, 'Branch and items are required');
    }

    await requireBranch(request, branchId);

    const normalizedPaymentMethod = String(paymentMethod || '').toUpperCase();
    const normalizedGlobalDiscountType = String(globalDiscountType || 'FIXED').toUpperCase();

    const validPaymentMethods = ['CASH', 'QRIS', 'DEBIT', 'CREDIT', 'EWALLET', 'SPLIT'];
    if (!validPaymentMethods.includes(normalizedPaymentMethod)) {
      throw new ApiError(400, 'Invalid payment method');
    }

    const validDiscountTypes = ['FIXED', 'PERCENTAGE'];
    if (!validDiscountTypes.includes(normalizedGlobalDiscountType)) {
      throw new ApiError(400, 'Invalid global discount type');
    }

    let subtotal = 0;
    let totalCost = 0;
    const itemsData: any[] = [];

    for (const item of cartItems) {
      const product = await db.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        throw new ApiError(404, `Product ${item.productId} not found`);
      }

      if (product.stock < item.quantity) {
        throw new ApiError(400, `Insufficient stock for ${product.name}`);
      }

      const itemSubtotal = product.price * item.quantity;
      const itemDiscount = item.discount || 0;
      const itemFinal = itemSubtotal - itemDiscount;
      const itemCost = product.cost * item.quantity;
      const itemProfit = itemFinal - itemCost;

      subtotal += itemFinal;
      totalCost += itemCost;

      itemsData.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: product.price,
        discount: item.discount || 0,
        discountType: String(item.discountType || 'FIXED').toUpperCase(),
        subtotal: itemFinal,
        cost: itemCost,
        profitPerItem: itemProfit,
        note: item.note,
      });

      await db.inventory.updateMany({
        where: { productId: product.id, branchId },
        data: { quantity: { decrement: item.quantity } },
      });
    }

    let discountAmount = 0;
    if (normalizedGlobalDiscountType === 'PERCENTAGE') {
      discountAmount = (subtotal * globalDiscount) / 100;
    } else {
      discountAmount = globalDiscount;
    }

    const afterDiscount = subtotal - discountAmount;
    const taxAmount = (afterDiscount * taxRate) / 100;
    const totalAmount = afterDiscount + taxAmount;
    const profitAmount = totalAmount - totalCost;

    const receiptNumber = `RCP-${Date.now()}`;

    const transaction = await db.transaction.create({
      data: {
        receiptNumber,
        branchId,
        cashierId: user.id,
        customerId,
        subtotal,
        discountAmount,
        discountType: normalizedGlobalDiscountType as any,
        taxRate,
        taxAmount,
        totalAmount,
        paymentMethod: normalizedPaymentMethod as any,
        profitAmount,
        notes,
        items: {
          create: itemsData,
        },
      },
      include: {
        items: { include: { product: true } },
        customer: true,
        cashier: true,
      },
    });

    if (customerId) {
      const pointsEarned = Math.floor(totalAmount / 1000);
      await db.customer.update({
        where: { id: customerId },
        data: {
          loyaltyPoints: { increment: pointsEarned },
          totalSpend: { increment: totalAmount },
          totalTransactions: { increment: 1 },
          lastVisit: new Date(),
        },
      });
    }

    await logActivity(user.id, 'CREATE', 'transactions', transaction.id, {
      amount: totalAmount,
      itemCount: cartItems.length,
    });

    await logAudit(
      'CREATE_TRANSACTION',
      'transactions',
      transaction.id,
      user.id,
      undefined,
      { totalAmount, itemsCount: cartItems.length }
    );

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await checkPermission(request, 'transactions', 'read');
    const { searchParams } = new URL(request.url);
    const branchId = searchParams.get('branchId') || user.branchId;
    const customerId = searchParams.get('customerId');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    const where: any = {};
    if (branchId) where.branchId = branchId;
    if (customerId) where.customerId = customerId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [transactions, total] = await Promise.all([
      db.transaction.findMany({
        where,
        include: { items: { include: { product: true } }, customer: true },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      db.transaction.count({ where }),
    ]);

    return NextResponse.json({
      data: transactions,
      total,
      limit,
      offset,
    });
  } catch (error) {
    return handleError(error);
  }
}
