import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const db = new PrismaClient();

async function seed() {
  try {
    console.log('🌱 Seeding database...');

    await db.auditLog.deleteMany();
    await db.activityLog.deleteMany();
    await db.attendance.deleteMany();
    await db.shiftReport.deleteMany();
    await db.dailyClosing.deleteMany();
    await db.salesMetric.deleteMany();
    await db.offlineCache.deleteMany();
    await db.syncQueue.deleteMany();
    await db.reward.deleteMany();
    await db.cartItem.deleteMany();
    await db.transaction.deleteMany();
    await db.transferItem.deleteMany();
    await db.stockTransfer.deleteMany();
    await db.pOItem.deleteMany();
    await db.purchaseOrder.deleteMany();
    await db.inventory.deleteMany();
    await db.stock.deleteMany();
    await db.product.deleteMany();
    await db.category.deleteMany();
    await db.unit.deleteMany();
    await db.supplier.deleteMany();
    await db.branch.deleteMany();
    await db.warehouse.deleteMany();
    await db.user.deleteMany();
    await db.customer.deleteMany();

    const categories = await db.category.createMany({
      data: [
        { name: 'Makanan', icon: '🍔', color: '#f97316' },
        { name: 'Minuman', icon: '🥤', color: '#3b82f6' },
        { name: 'Snack', icon: '🍿', color: '#eab308' },
        { name: 'Elektronik', icon: '📱', color: '#8b5cf6' },
        { name: 'Sembako', icon: '🛒', color: '#10b981' },
        { name: 'Kebersihan', icon: '🧽', color: '#06b6d4' },
        { name: 'Rokok', icon: '🚬', color: '#6b7280' },
        { name: 'Kecantikan', icon: '💄', color: '#ec4899' },
      ],
    });

    const createdCategories = await db.category.findMany();
    const categoryMap = new Map(createdCategories.map((item) => [item.name, item]));

    const units = await db.unit.createMany({
      data: [
        { name: 'pcs', conversionRate: 1, baseUnit: 'piece' },
        { name: 'box', conversionRate: 12, baseUnit: 'box' },
        { name: 'kg', conversionRate: 1000, baseUnit: 'gram' },
        { name: 'ltr', conversionRate: 1000, baseUnit: 'ml' },
        { name: 'bks', conversionRate: 1, baseUnit: 'pack' },
        { name: 'sck', conversionRate: 1, baseUnit: 'sachet' },
        { name: 'dll', conversionRate: 12, baseUnit: 'dozen' },
      ],
    });

    const createdUnits = await db.unit.findMany();
    const unitMap = new Map(createdUnits.map((item) => [item.name, item]));

    const branches = await db.branch.createMany({
      data: [
        {
          name: 'SavyGo Pusat - Jakarta',
          address: 'Jl. Sudirman No. 1, Jakarta',
          phone: '021-5551234',
          isActive: true,
        },
        {
          name: 'SavyGo Bandung',
          address: 'Jl. Asia Afrika No. 5, Bandung',
          phone: '022-4445678',
          isActive: true,
        },
        {
          name: 'SavyGo Surabaya',
          address: 'Jl. Pemuda No. 10, Surabaya',
          phone: '031-7778901',
          isActive: true,
        },
      ],
    });

    const createdBranches = await db.branch.findMany();
    const branchMap = new Map(createdBranches.map((item) => [item.name, item]));

    const warehouses = await db.warehouse.createMany({
      data: [
        {
          name: 'Gudang Utama Jakarta',
          address: 'Kawasan Industri Pulogadung, Jakarta',
          manager: 'Budi Santoso',
          isActive: true,
        },
        {
          name: 'Gudang Bandung',
          address: 'Jl. Raya Dayeuhkolot, Bandung',
          manager: 'Siti Rahayu',
          isActive: true,
        },
      ],
    });

    const suppliers = await db.supplier.createMany({
      data: [
        {
          name: 'PT Indofood Sukses Makmur',
          phone: '021-5781111',
          email: 'purchase@indofood.com',
          address: 'Jl. Jend. Sudirman, Jakarta',
          paymentTerms: 'Net 30',
          isActive: true,
        },
        {
          name: 'PT Unilever Indonesia',
          phone: '021-7884000',
          email: 'trade@unilever.com',
          address: 'Jl. Jababeka, Bekasi',
          paymentTerms: 'Net 14',
          isActive: true,
        },
        {
          name: 'CV Bumi Jaya Trading',
          phone: '021-8882222',
          email: 'order@bumijaya.co.id',
          address: 'Jl. Kramat Jaya, Jakarta',
          paymentTerms: 'COD',
          isActive: true,
        },
      ],
    });

    const hashedPassword = await bcrypt.hash('password123', 10);

    const users = await db.user.createMany({
      data: [
        {
          email: 'ahmad@savygo.id',
          password: hashedPassword,
          name: 'Ahmad Rizky',
          role: 'SUPERADMIN',
          isActive: true,
        },
        {
          email: 'sarah@savygo.id',
          password: hashedPassword,
          name: 'Sarah Putri',
          role: 'MANAGER',
          branchId: branchMap.get('SavyGo Pusat - Jakarta')?.id,
          isActive: true,
        },
        {
          email: 'budi@savygo.id',
          password: hashedPassword,
          name: 'Budi Kasir',
          role: 'CASHIER',
          branchId: branchMap.get('SavyGo Pusat - Jakarta')?.id,
          isActive: true,
        },
        {
          email: 'dewi@savygo.id',
          password: hashedPassword,
          name: 'Dewi Admin',
          role: 'ADMIN',
          branchId: branchMap.get('SavyGo Bandung')?.id,
          isActive: true,
        },
        {
          email: 'rafi@savygo.id',
          password: hashedPassword,
          name: 'Rafi Gudang',
          role: 'WAREHOUSE',
          isActive: true,
        },
      ],
    });

    const products = await db.product.createMany({
      data: [
        {
          sku: 'SKU001',
          name: 'Indomie Goreng',
          categoryId: categoryMap.get('Makanan')!.id,
          price: 4000,
          cost: 2800,
          stock: 120,
          minStock: 20,
          unitId: unitMap.get('pcs')!.id,
          branchId: branchMap.get('SavyGo Pusat - Jakarta')!.id,
          barcode: '8992388101006',
          hasExpiry: true,
          expiryDate: new Date('2026-12-31'),
          stockMethod: 'FIFO',
          isActive: true,
        },
        {
          sku: 'SKU002',
          name: 'Aqua 600ml',
          categoryId: categoryMap.get('Minuman')!.id,
          price: 4500,
          cost: 3000,
          stock: 200,
          minStock: 30,
          unitId: unitMap.get('pcs')!.id,
          branchId: branchMap.get('SavyGo Pusat - Jakarta')!.id,
          barcode: '8992388102003',
          hasExpiry: true,
          expiryDate: new Date('2027-06-30'),
          stockMethod: 'FIFO',
          isActive: true,
        },
        {
          sku: 'SKU003',
          name: 'Chitato Sapi Panggang',
          categoryId: categoryMap.get('Snack')!.id,
          price: 12000,
          cost: 8500,
          stock: 80,
          minStock: 15,
          unitId: unitMap.get('pcs')!.id,
          branchId: branchMap.get('SavyGo Pusat - Jakarta')!.id,
          barcode: '8992388103000',
          hasExpiry: true,
          expiryDate: new Date('2026-09-30'),
          stockMethod: 'FIFO',
          isActive: true,
        },
        {
          sku: 'SKU004',
          name: 'Beras Premium 5kg',
          categoryId: categoryMap.get('Sembako')!.id,
          price: 85000,
          cost: 68000,
          stock: 50,
          minStock: 10,
          unitId: unitMap.get('kg')!.id,
          branchId: branchMap.get('SavyGo Pusat - Jakarta')!.id,
          barcode: '8992388104007',
          hasExpiry: false,
          stockMethod: 'FIFO',
          isActive: true,
        },
        {
          sku: 'SKU005',
          name: 'Sabun Lifebuoy',
          categoryId: categoryMap.get('Kebersihan')!.id,
          price: 8500,
          cost: 6000,
          stock: 95,
          minStock: 20,
          unitId: unitMap.get('pcs')!.id,
          branchId: branchMap.get('SavyGo Pusat - Jakarta')!.id,
          barcode: '8992388105004',
          hasExpiry: false,
          stockMethod: 'FIFO',
          isActive: true,
        },
      ],
    });

    const createdProducts = await db.product.findMany();
    const productMap = new Map(createdProducts.map((item) => [item.sku, item]));

    await db.inventory.createMany({
      data: [
        {
          productId: productMap.get('SKU001')!.id,
          branchId: branchMap.get('SavyGo Pusat - Jakarta')!.id,
          quantity: 120,
          batchNumber: 'BATCH-SKU001-A',
          expiryDate: new Date('2026-12-31'),
        },
        {
          productId: productMap.get('SKU002')!.id,
          branchId: branchMap.get('SavyGo Pusat - Jakarta')!.id,
          quantity: 200,
          batchNumber: 'BATCH-SKU002-A',
          expiryDate: new Date('2027-06-30'),
        },
        {
          productId: productMap.get('SKU003')!.id,
          branchId: branchMap.get('SavyGo Pusat - Jakarta')!.id,
          quantity: 80,
          batchNumber: 'BATCH-SKU003-A',
          expiryDate: new Date('2026-09-30'),
        },
        {
          productId: productMap.get('SKU004')!.id,
          branchId: branchMap.get('SavyGo Pusat - Jakarta')!.id,
          quantity: 50,
          batchNumber: 'BATCH-SKU004-A',
        },
        {
          productId: productMap.get('SKU005')!.id,
          branchId: branchMap.get('SavyGo Pusat - Jakarta')!.id,
          quantity: 95,
          batchNumber: 'BATCH-SKU005-A',
        },
      ],
    });

    const customers = await db.customer.createMany({
      data: [
        {
          name: 'Ibu Sari',
          phone: '08123456789',
          email: 'sari@gmail.com',
          segment: 'VIP',
          loyaltyPoints: 4500,
          totalSpend: 4500000,
          totalTransactions: 87,
          lastVisit: new Date(),
        },
        {
          name: 'Pak Hendra',
          phone: '08234567890',
          email: '',
          segment: 'REGULAR',
          loyaltyPoints: 1200,
          totalSpend: 1200000,
          totalTransactions: 34,
          lastVisit: new Date(),
        },
        {
          name: 'Rina Melati',
          phone: '08345678901',
          email: 'rina@email.com',
          segment: 'NEW',
          loyaltyPoints: 150,
          totalSpend: 150000,
          totalTransactions: 3,
          lastVisit: new Date(),
        },
      ],
    });

    console.log('✅ Seed completed successfully!');
    console.log(`📊 Created:
      - ${categories.count} categories
      - ${units.count} units
      - ${branches.count} branches
      - ${warehouses.count} warehouses
      - ${suppliers.count} suppliers
      - ${users.count} users
      - ${products.count} products
      - ${customers.count} customers
    `);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

seed();
