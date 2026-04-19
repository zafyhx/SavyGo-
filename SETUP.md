# 🚀 SavyGo POS - Setup Guide

## Prerequisites

- Node.js 18+ (with npm)
- PostgreSQL 14+
- Git

## 1️⃣ Database Setup

### Windows (PostgreSQL)

#### Option A: Using PostgreSQL Installer
1. Download PostgreSQL: https://www.postgresql.org/download/windows/
2. Install with default settings
3. Remember the password you set for `postgres` user
4. Default port: `5432`

#### Option B: Using Docker (Recommended)
```powershell
docker run --name savygo-postgres `
  -e POSTGRES_PASSWORD=mysecurepassword `
  -e POSTGRES_DB=savygo_pos `
  -p 5432:5432 `
  -d postgres:15
```

### Verify PostgreSQL Connection
```powershell
psql -U postgres -h localhost
```

## 2️⃣ Environment Configuration

Create `.env.local` file in project root (already created, update the values):

```env
DATABASE_URL="postgresql://postgres:yourpassword@localhost:5432/savygo_pos"
NEXTAUTH_SECRET="your-random-secret-key-min-32-chars"
NEXTAUTH_URL="http://localhost:3000"
JWT_SECRET="your-jwt-secret-key-min-32-chars"
NEXT_PUBLIC_API_URL="http://localhost:3000/api"
```

**Replace:**
- `yourpassword` - PostgreSQL password you set
- `your-random-secret-key-min-32-chars` - Generate random string (openssl rand -base64 32)
- `your-jwt-secret-key-min-32-chars` - Different random string

### Generate Secrets (PowerShell)
```powershell
$randomString = -join ((0x30..0x39) + (0x41..0x5A) + (0x61..0x7A) | Get-Random -Count 32 | % {[char]$_})
Write-Host $randomString
```

## 3️⃣ Install Dependencies

```powershell
cd d:\SavyGo!\savygo-pos
npm install
```

## 4️⃣ Setup Database Schema

### Push Schema to PostgreSQL
```powershell
npm run db:push
```

Or use migration:
```powershell
npm run db:migrate
```

### Seed Sample Data
```powershell
npm install -D ts-node
npm run db:seed
```

This creates:
- 5 users (admin, managers, cashiers, warehouse staff)
- 3 branches
- 2 warehouses
- Sample products, categories, units, suppliers

**Default Login Credentials:**
- Email: `ahmad@savygo.id`
- Password: `password123`

## 5️⃣ Start Development Server

```powershell
npm run dev
```

Open browser: http://localhost:3000

## 📊 Database Admins

### View Database with DBeaver
1. Download: https://dbeaver.io
2. New Connection → PostgreSQL
3. Settings:
   - Host: `localhost`
   - Port: `5432`
   - Database: `savygo_pos`
   - User: `postgres`
   - Password: (your password set earlier)

### Using Prisma Studio
```powershell
npx prisma studio
```
Opens: http://localhost:5555

## 🧪 Testing APIs with Postman

### 1. Login First
```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "ahmad@savygo.id",
  "password": "password123"
}
```

Response:
```json
{
  "token": "eyJhbGc...",
  "user": {...}
}
```

### 2. Copy Token
Use the `token` in Authorization header for all requests:
```
Authorization: Bearer eyJhbGc...
```

### 3. Test Products API
```
GET http://localhost:3000/api/products?branchId=branch-1
Authorization: Bearer <your-token>
```

## 📁 Project Structure After Setup

```
savygo-pos/
├── prisma/
│   ├── schema.prisma         (Database models)
│   └── seed.ts               (Sample data)
├── src/
│   ├── app/
│   │   ├── api/              (All API routes)
│   │   │   ├── auth/
│   │   │   ├── products/
│   │   │   ├── transactions/
│   │   │   ├── inventory/
│   │   │   ├── warehouse/
│   │   │   ├── finance/
│   │   │   ├── crm/
│   │   │   ├── staff/
│   │   │   └── sync/
│   │   └── (frontend components)
│   └── lib/
│       ├── server/
│       │   ├── db.ts         (Database client)
│       │   ├── auth.ts       (Auth utilities)
│       │   └── rbac.ts       (Access control)
│       ├── api-client.ts     (Frontend API client)
│       └── use-api.ts        (React hooks)
├── .env.local               (Local environment)
└── package.json
```

## 🔄 Common Commands

```powershell
npm run dev              # Start dev server
npm run build            # Build for production
npm start                # Run production server
npm run db:push          # Apply schema changes
npm run db:migrate       # Run migrations
npm run db:seed          # Seed sample data
npx prisma studio       # Database GUI
npm run lint             # Lint code
```

## 🚨 Troubleshooting

### PostgreSQL Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution:**
- Make sure PostgreSQL is running: Services > PostgreSQL
- Check DATABASE_URL in .env.local
- Verify password is correct

### Port 5432 Already in Use
```powershell
netstat -ano | findstr :5432
taskkill /PID <PID> /F
```

### Migration Failed
```powershell
npx prisma migrate reset
```
⚠️ WARNING: This deletes all data

### Missing `ts-node`
```powershell
npm install -D ts-node @types/node
```

## 📚 API Documentation

### Module: Products
| Method | Endpoint | Permission |
|--------|----------|-----------|
| GET | `/api/products` | read |
| POST | `/api/products` | create |
| PUT | `/api/products?id=xxx` | update |
| DELETE | `/api/products?id=xxx` | delete |

### Module: Transactions (POS)
| Method | Endpoint | Permission |
|--------|----------|-----------|
| GET | `/api/transactions` | read |
| POST | `/api/transactions` | create |

### Module: Inventory
| Method | Endpoint | Permission |
|--------|----------|-----------|
| GET | `/api/inventory` | read |
| POST | `/api/inventory` | create |
| PUT | `/api/inventory?id=xxx` | update |

### Module: Warehouse
| Method | Endpoint | Permission |
|--------|----------|-----------|
| GET | `/api/warehouse` | read |
| POST | `/api/warehouse` | create |
| PUT | `/api/warehouse?id=xxx` | update |

### Module: Finance
| Method | Endpoint | Permission |
|--------|----------|-----------|
| GET | `/api/finance` | read |
| POST | `/api/finance` | create |

### Module: CRM
| Method | Endpoint | Permission |
|--------|----------|-----------|
| GET | `/api/crm` | read |
| POST | `/api/crm` | create |
| PUT | `/api/crm?id=xxx` | update |

### Module: Staff
| Method | Endpoint | Permission |
|--------|----------|-----------|
| GET | `/api/staff` | read |
| POST | `/api/staff` | create |
| PUT | `/api/staff?id=xxx` | update |

### Module: Sync (Offline)
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/sync/queue` | Get pending sync items |
| POST | `/api/sync/queue` | Add to sync queue |
| PUT | `/api/sync/queue?id=xxx` | Update sync item |
| GET | `/api/sync/cache` | Get offline cache |
| POST | `/api/sync/cache` | Store offline cache |
| DELETE | `/api/sync/cache?key=xxx` | Delete cache |

## ✅ Ready to Go!

Backend API is now fully functional. Next step: Connect frontend modules to these APIs.

