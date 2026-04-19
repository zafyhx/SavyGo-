import { NextRequest } from 'next/server';
import { requireAuth, ApiError, UserPayload } from './auth';

export type Permission = 'read' | 'create' | 'update' | 'delete';

const RBAC_RULES: Record<string, Record<string, Permission[]>> = {
  SUPERADMIN: {
    users: ['read', 'create', 'update', 'delete'],
    branches: ['read', 'create', 'update', 'delete'],
    products: ['read', 'create', 'update', 'delete'],
    transactions: ['read', 'create', 'update', 'delete'],
    inventory: ['read', 'create', 'update', 'delete'],
    warehouse: ['read', 'create', 'update', 'delete'],
    finance: ['read', 'create', 'update', 'delete'],
    crm: ['read', 'create', 'update', 'delete'],
    staff: ['read', 'create', 'update', 'delete'],
    settings: ['read', 'create', 'update', 'delete'],
  },
  ADMIN: {
    products: ['read', 'create', 'update', 'delete'],
    transactions: ['read', 'create', 'update', 'delete'],
    inventory: ['read', 'create', 'update'],
    warehouse: ['read', 'create', 'update', 'delete'],
    finance: ['read', 'create', 'update'],
    crm: ['read', 'create', 'update'],
    staff: ['read', 'create', 'update'],
  },
  MANAGER: {
    products: ['read', 'update'],
    transactions: ['read', 'create'],
    inventory: ['read', 'update'],
    warehouse: ['read', 'update'],
    finance: ['read'],
    crm: ['read', 'update'],
    staff: ['read'],
  },
  CASHIER: {
    products: ['read'],
    transactions: ['read', 'create'],
    crm: ['read', 'create', 'update'],
  },
  WAREHOUSE: {
    products: ['read'],
    inventory: ['read', 'update'],
    warehouse: ['read', 'create', 'update'],
  },
};

export async function checkPermission(
  request: NextRequest,
  module: string,
  permission: Permission
): Promise<UserPayload> {
  const user = await requireAuth(request);
  const rolePerms = RBAC_RULES[user.role] || {};
  const modulePerms = rolePerms[module] || [];

  if (!modulePerms.includes(permission)) {
    throw new ApiError(
      403,
      `Access denied: ${user.role} cannot ${permission} ${module}`
    );
  }

  return user;
}

export async function requireBranch(
  request: NextRequest,
  requiredBranchId: string
): Promise<UserPayload> {
  const user = await requireAuth(request);

  if (user.role === 'SUPERADMIN') {
    return user;
  }

  if (user.branchId && user.branchId !== requiredBranchId) {
    throw new ApiError(403, 'Cannot access different branch');
  }

  return user;
}
