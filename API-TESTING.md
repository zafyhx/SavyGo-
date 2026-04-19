# 🧪 SavyGo POS - Complete API Testing Guide

## Prerequisites

1. PostgreSQL running locally
2. Node.js installed  
3. Project dependencies installed (`npm install`)
4. Database set up (`npm run db:push && npm run db:seed`)
5. Development server running (`npm run dev`)

---

## ✅ Step 1: Start Everything

### Terminal 1: Start Development Server
```powershell
cd d:\SavyGo!\savygo-pos
npm run dev
```

Open: http://localhost:3000

### Terminal 2: Database Studio (Optional)
```powershell
npx prisma studio
```

Open: http://localhost:5555

---

## 🔐 Step 2: Authentication (Start Here!)

### 2.1 - Login to Get Token

**Request:**
```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "ahmad@savygo.id",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user-id",
    "email": "ahmad@savygo.id",
    "name": "Ahmad Rizky",
    "role": "SUPERADMIN",
    "branchId": null
  }
}
```

**📌 Save the token - you'll use it for all other requests in Authorization header:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2.2 - Test Other Demo Accounts

**Manager (Bandung Branch):**
```json
{
  "email": "dewi@savygo.id",
  "password": "password123"
}
```

**Cashier (Jakarta Branch):**
```json
{
  "email": "budi@savygo.id",
  "password": "password123"
}
```

**Warehouse Staff:**
```json
{
  "email": "rafi@savygo.id",
  "password": "password123"
}
```

---

## 📦 Step 3: Test Products API

### 3.1 - Get All Products

**Request:**
```
GET http://localhost:3000/api/products?branchId=branch-1
Authorization: Bearer YOUR_TOKEN
```

**Expected Response (200 OK):**
```json
[
  {
    "id": "p-001",
    "sku": "SKU001",
    "name": "Indomie Goreng",
    "categoryId": "cat-1",
    "category": { "id": "cat-1", "name": "Makanan", ... },
    "price": 4000,
    "cost": 2800,
    "stock": 150,
    "minStock": 20,
    "unitId": "unit-1",
    "unit": { "id": "unit-1", "name": "pcs", ... },
    "barcode": "8992388101006",
    "hasExpiry": true,
    "expiryDate": "2026-12-31T00:00:00.000Z",
    "stockMethod": "FIFO",
    "branchId": "branch-1",
    "isActive": true,
    "createdAt": "2026-04-16T00:00:00.000Z",
    "updatedAt": "2026-04-16T00:00:00.000Z"
  },
  ...
]
```

### 3.2 - Create New Product

**Request:**
```
POST http://localhost:3000/api/products
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "sku": "SKU999",
  "name": "Test Product",
  "categoryId": "cat-1",
  "price": 25000,
  "cost": 15000,
  "unitId": "unit-1",
  "branchId": "branch-1",
  "minStock": 5,
  "hasExpiry": false
}
```

**Expected Response (201 Created):**
```json
{
  "id": "p-new",
  "sku": "SKU999",
  "name": "Test Product",
  ... (full product object)
}
```

### 3.3 - Filter by Category

**Request:**
```
GET http://localhost:3000/api/products?branchId=branch-1&categoryId=cat-1
Authorization: Bearer YOUR_TOKEN
```

---

## 🛒 Step 4: Test POSTransaction API (Critical!)

### 4.1 - Create Transaction

**Request:**
```
POST http://localhost:3000/api/transactions
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "branchId": "branch-1",
  "items": [
    {
      "productId": "p-001",
      "quantity": 2,
      "discount": 0,
      "discountType": "fixed"
    },
    {
      "productId": "p-002",
      "quantity": 1,
      "discount": 2000,
      "discountType": "fixed"
    }
  ],
  "customerId": "cust-1",
  "paymentMethod": "CASH",
  "taxRate": 11,
  "globalDiscount": 0,
  "notes": "Test transaction"
}
```

**Expected Response (201 Created):**
```json
{
  "id": "txn-123",
  "receiptNumber": "RCP-1713267600000",
  "branchId": "branch-1",
  "cashierId": "usr-3",
  "customerId": "cust-1",
  "items": [
    {
      "productId": "p-001",
      "quantity": 2,
      "unitPrice": 4000,
      "discount": 0,
      "subtotal": 8000,
      "cost": 5600,
      "profitPerItem": 2400
    },
    ...
  ],
  "subtotal": 12500,
  "discountAmount": 0,
  "taxAmount": 1375,
  "totalAmount": 13875,
  "paymentMethod": "CASH",
  "profitAmount": 4275,
  "createdAt": "2026-04-16T10:30:00.000Z"
}
```

### 4.2 - Get Transactions

**Request:**
```
GET http://localhost:3000/api/transactions?branchId=branch-1&limit=20&offset=0
Authorization: Bearer YOUR_TOKEN
```

---

## 📊 Step 5: Test Inventory API

### 5.1 - Get Low Stock Items

**Request:**
```
GET http://localhost:3000/api/inventory?branchId=branch-1&lowStockOnly=true
Authorization: Bearer YOUR_TOKEN
```

**Expected Response:**
Shows only products below minimum stock:
```json
[
  {
    "id": "inv-5",
    "productId": "p-006",
    "product": {
      "sku": "SKU006",
      "name": "Sampoerna Mild 16",
      "minStock": 10,
      ...
    },
    "quantity": 8,
    "status": "LOW"
  },
  ...
]
```

### 5.2 - Update Inventory

**Request:**
```
PUT http://localhost:3000/api/inventory?id=inv-1
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "quantity": 250
}
```

---

## 🏭 Step 6: Test Warehouse API

### 6.1 - Get Purchase Orders

**Request:**
```
GET http://localhost:3000/api/warehouse?type=po&status=PENDING
Authorization: Bearer YOUR_TOKEN
```

### 6.2 - Create Purchase Order

**Request:**
```
POST http://localhost:3000/api/warehouse
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "type": "po",
  "poNumber": "PO-2026-001",
  "supplierId": "sup-1",
  "warehouseId": "wh-1",
  "items": [
    {
      "sku": "SKU001",
      "description": "Indomie Goreng",
      "quantity": 100,
      "unitPrice": 2800
    }
  ],
  "expectedDelivery": "2026-05-01",
  "notes": "Urgent order"
}
```

**Expected Response:**
```json
{
  "id": "po-new",
  "poNumber": "PO-2026-001",
  "status": "DRAFT",
  "totalAmount": 280000,
  "items": [...],
  "createdAt": "2026-04-16T10:30:00.000Z"
}
```

### 6.3 - Create Stock Transfer

**Request:**
```
POST http://localhost:3000/api/warehouse
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "type": "transfer",
  "referenceNumber": "ST-2026-001",
  "fromWarehouseId": "wh-1",
  "toWarehouseId": "wh-2",
  "items": [
    {
      "sku": "SKU001",
      "description": "Indomie Goreng",
      "quantity": 50
    }
  ],
  "notes": "Stock redistribution"
}
```

---

## 💰 Step 7: Test Finance API

### 7.1 - Get P&L Report

**Request:**
```
GET http://localhost:3000/api/finance?type=pl&branchId=branch-1&startDate=2026-04-01&endDate=2026-04-30
Authorization: Bearer YOUR_TOKEN
```

**Expected Response:**
```json
{
  "period": {
    "startDate": "2026-04-01",
    "endDate": "2026-04-30"
  },
  "revenue": 1500000,
  "profit": 450000,
  "expenses": 125000,
  "netProfit": 325000,
  "transactions": 45,
  "metrics": [...]
}
```

### 7.2 - Create Expense

**Request:**
```
POST http://localhost:3000/api/finance
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "type": "expense",
  "branchId": "branch-1",
  "category": "UTILITIES",
  "description": "Electricity bill",
  "amount": 500000,
  "paymentMethod": "BANK_TRANSFER",
  "status": "PAID"
}
```

### 7.3 - Create Daily Closing

**Request:**
```
POST http://localhost:3000/api/finance
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "type": "daily-closing",
  "branchId": "branch-1",
  "date": "2026-04-16",
  "openingCash": 1000000,
  "closingCash": 2500000,
  "expectedCash": 2450000,
  "notes": "Normal day"
}
```

---

## 👥 Step 8: Test CRM API

### 8.1 - Get All Customers

**Request:**
```
GET http://localhost:3000/api/crm
Authorization: Bearer YOUR_TOKEN
```

### 8.2 - Filter by Segment

**Request:**
```
GET http://localhost:3000/api/crm?type=customers&segment=VIP
Authorization: Bearer YOUR_TOKEN
```

### 8.3 - Create Customer

**Request:**
```
POST http://localhost:3000/api/crm
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "type": "customer",
  "name": "Toko Baru",
  "phone": "08999999999",
  "email": "toko@example.com",
  "segment": "REGULAR"
}
```

### 8.4 - Add Loyalty Points

**Request:**
```
PUT http://localhost:3000/api/crm?id=cust-1&type=customer
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "loyaltyPoints": 5500
}
```

---

## 👨‍💼 Step 9: Test Staff API

### 9.1 - Get All Staff

**Request:**
```
GET http://localhost:3000/api/staff?type=users
Authorization: Bearer YOUR_TOKEN
```

### 9.2 - Record Attendance

**Request:**
```
POST http://localhost:3000/api/staff
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "type": "attendance",
  "userId": "usr-3",
  "checkInTime": "2026-04-16T08:00:00",
  "status": "PRESENT"
}
```

### 9.3 - Check Out

**Request:**
```
PUT http://localhost:3000/api/staff?id=attend-1&type=check-out
Authorization: Bearer YOUR_TOKEN
```

---

## 🔄 Step 10: Test Offline Sync API

### 10.1 - Add to Sync Queue

**Request:**
```
POST http://localhost:3000/api/sync/queue
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "action": "CREATE",
  "module": "transactions",
  "data": {
    "items": [...],
    "totalAmount": 50000
  }
}
```

### 10.2 - Get Pending Sync Items

**Request:**
```
GET http://localhost:3000/api/sync/queue?status=PENDING
Authorization: Bearer YOUR_TOKEN
```

### 10.3 - Mark as Completed

**Request:**
```
PUT http://localhost:3000/api/sync/queue?id=sync-item-1
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "status": "COMPLETED"
}
```

### 10.4 - Store Offline Cache

**Request:**
```
POST http://localhost:3000/api/sync/cache
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "key": "products_branch1",
  "data": [...],
  "expiresAt": "2026-04-17T00:00:00"
}
```

---

## 🧪 Postman Collection Template

Save as `SavyGo-POS-APIs.json`:

```json
{
  "info": {
    "name": "SavyGo POS APIs",
    "version": "1.0.0"
  },
  "auth": {
    "type": "bearer",
    "bearer": [
      {
        "key": "token",
        "value": "{{token}}",
        "type": "string"
      }
    ]
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "url": "{{base_url}}/auth/login",
            "body": {
              "raw": "{\"email\": \"ahmad@savygo.id\", \"password\": \"password123\"}"
            }
          }
        }
      ]
    },
    {
      "name": "Products",
      "item": [
        {
          "name": "Get Products",
          "request": {
            "method": "GET",
            "url": "{{base_url}}/products?branchId=branch-1"
          }
        }
      ]
    }
  ]
}
```

**Setup in Postman:**
1. Create Environment with variables:
   - `base_url` = `http://localhost:3000/api`
   - `token` = (leave empty, fill after login)

2. After login, copy token and paste into `token` variable

3. Run other requests

---

## ✅ Validation Checklist

- [ ] All 10 modules respond with data
- [ ] Authentication works (login returns token)
- [ ] Authorization works (permission denied without token)
- [ ] CRUD operations work (Create, Read, Update, Delete)
- [ ] Calculation works (profit, tax, discount)
- [ ] Stock decrements on transaction
- [ ] Customer loyalty points increase
- [ ] Audit logs are created
- [ ] List endpoints support pagination
- [ ] Sync queue accepts offline requests

---

## 🐛 Troubleshooting

### Error: "No authorization token provided"
- Make sure token is in Authorization header  
- Format: `Bearer your-token-here` (don't forget "Bearer ")

### Error: "Access denied"
- Check user role has permission for that operation
- SUPERADMIN can do everything
- CASHIER can only do POS & view CRM
- MANAGER can read most things, write limited

### Error: "Database connection failed"
- PostgreSQL might not be running
- Check DATABASE_URL in .env.local
- Verify credentials

### 404 Not Found
- Check URL is correct
- Make sure query parameters are correct

---

## 🎉 Success Indicators

✅ All endpoints return proper responses
✅ Calculations are correct
✅ Data persists in database
✅ Permissions are enforced
✅ Errors are handled gracefully
✅ Logs show activity trails

**Congrats! Backend is fully functional!** 🚀
