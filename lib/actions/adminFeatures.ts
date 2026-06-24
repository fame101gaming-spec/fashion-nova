'use server';

import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { resolveOrderQueueSlot } from '@/lib/orderQueueResolve';
import { invalidateBalanceTierCache } from '@/lib/loadBalanceTierConfig';

async function requireAdminId(): Promise<string> {
  const cookieStore = await cookies();
  const session = cookieStore.get('session')?.value;
  const role = cookieStore.get('role')?.value;
  if (!session || role !== 'admin') {
    throw new Error('Unauthorized');
  }
  const admin = await prisma.user.findUnique({
    where: { id: session },
    select: { id: true, role: true },
  });
  if (!admin || admin.role !== 'admin') {
    throw new Error('Unauthorized');
  }
  return admin.id;
}

/** Resolve admin "Superior" field: full user id, id prefix (if unique), or username (case-insensitive). */
async function resolveReferredByIdFromAdminInput(raw: string): Promise<string | null> {
  const s = raw.trim();
  if (!s) return null;

  const byId = await prisma.user.findUnique({ where: { id: s }, select: { id: true } });
  if (byId) return byId.id;

  const byUsername = await prisma.user.findFirst({
    where: { username: { equals: s, mode: 'insensitive' } },
    select: { id: true },
  });
  if (byUsername) return byUsername.id;

  const byInvitationCode = await prisma.user.findUnique({
    where: { invitationCode: s.toUpperCase() },
    select: { id: true },
  });
  if (byInvitationCode) return byInvitationCode.id;

  if (s.length >= 8) {
    const candidates = await prisma.user.findMany({
      where: { id: { startsWith: s } },
      take: 2,
      select: { id: true },
    });
    if (candidates.length === 1) return candidates[0].id;
    if (candidates.length > 1) {
      throw new Error('Multiple users match this ID prefix. Use the full user ID (from the ID column) or the superior username.');
    }
  }

  return null;
}

export async function adminAddUser(formData: FormData) {
  const username = formData.get('username') as string;
  const phone = formData.get('phone') as string;
  const password = formData.get('password') as string;
  const paymentPassword = formData.get('paymentPassword') as string;
  const level = formData.get('level') as string;
  const parentRaw = ((formData.get('parent') as string) ?? '').trim();
  const balance = parseFloat(formData.get('balance') as string) || 0;
  const withdrawalMin = parseFloat(formData.get('withdrawalMin') as string) || 10;
  const withdrawalMax = parseFloat(formData.get('withdrawalMax') as string) || 10000;

  // Advanced Practice Account fields
  const withdrawalOrderReq = parseInt(formData.get('withdrawalOrderReq') as string) || 0;
  const matchingRangeMin = parseInt(formData.get('matchingRangeMin') as string) || 30;
  const matchingRangeMax = parseInt(formData.get('matchingRangeMax') as string) || 70;
  const allowRobOrder = formData.get('allowRobOrder') === 'true';
  const allowWithdrawal = formData.get('allowWithdrawal') === 'true';
  const draws = parseInt(formData.get('draws') as string) || 0;
  const winningPercentage = parseFloat(formData.get('winningPercentage') as string) || 0;
  const availableDailyOrders = parseInt(formData.get('availableDailyOrders') as string) || 30;
  const negativeTriggerIndex = formData.get('negativeTriggerIndex') ? parseInt(formData.get('negativeTriggerIndex') as string) : null;

  if (!username || !phone || !password || !paymentPassword) {
    throw new Error('Required fields missing.');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const hashedPaymentPassword = await bcrypt.hash(paymentPassword, 10);
  const newInvitationCode = crypto.randomBytes(3).toString('hex').toUpperCase();

  let referredById: string | null = null;
  if (parentRaw) {
    referredById = await resolveReferredByIdFromAdminInput(parentRaw);
    if (!referredById) {
      throw new Error(`Superior not found: no user with username or ID matching "${parentRaw}".`);
    }
    const superior = await prisma.user.findUnique({ where: { id: referredById }, select: { username: true } });
    if (superior && superior.username.toLowerCase() === username.trim().toLowerCase()) {
      throw new Error('A user cannot be their own superior.');
    }
  }

  const isTrainingAccount = formData.get('isTrainingAccount') === 'true';

  try {
    await prisma.user.create({
      data: {
        username,
        phone,
        password: hashedPassword,
        paymentPassword: hashedPaymentPassword,
        invitationCode: newInvitationCode,
        referredById,
        status: 'Active',
        membershipLevel: level || 'New Comer',
        balance,
        withdrawalMin,
        withdrawalMax,
        role: 'user',
        isTrainingAccount,
        // Advanced Practice Account fields
        withdrawalOrderReq,
        matchingRangeMin,
        matchingRangeMax,
        allowRobOrder,
        allowWithdrawal,
        draws,
        winningPercentage,
        availableDailyOrders,
        // Default: 10th evaluation is always Premium (minus) — admin can override
        negativeTriggerIndex: negativeTriggerIndex ?? 10,
      }
    });

    revalidatePath('/admin/users');
    return { success: true };
  } catch (error) {
    console.error(error);
    throw new Error('Failed to create user. Phone or Username may already exist.');
  }
}

export async function adminAddDebit(formData: FormData) {
  const userId = formData.get('userId') as string;
  const type = formData.get('type') as string;       // deposit | rewards | rebate
  const operation = formData.get('operation') as string; // credit | debit
  const rawAmount = parseFloat(formData.get('amount') as string);
  const remarks = formData.get('remarks') as string;

  if (!userId || !type || !rawAmount || rawAmount <= 0) {
    throw new Error('Invalid input: userId, type, and a positive amount are required.');
  }

  const amount = new Prisma.Decimal(rawAmount);
  const isDebit = operation === 'debit';

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');

  // Admin can force-debit even below zero (balance may go negative intentionally)

  const signedAmount = isDebit ? amount.negated() : amount;
  const transactionType = type === 'deposit' ? 'Deposit' : type === 'rewards' ? 'Reward' : 'Credit';

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { balance: { increment: signedAmount } },
    }),
    prisma.transaction.create({
      data: {
        userId,
        type: isDebit ? 'Deduction' : transactionType,
        amount: signedAmount,
        remark: remarks || `Admin ${isDebit ? 'deducted' : 'credited'} $${amount.toFixed(2)} (${type})`,
      },
    }),
  ]);

  revalidatePath('/admin/users');
  revalidatePath('/dashboard');
  return { success: true };
}

export async function adminResetDailyEvals(userId: string) {
  if (!userId) throw new Error('User ID is required');

  const { adminResetEvaluationBatch } = await import('@/lib/evaluationBatch');
  await adminResetEvaluationBatch(userId);

  revalidatePath('/admin/users');
  revalidatePath('/dashboard/products');
  revalidatePath('/dashboard/orders');
  return { success: true };
}

export async function adminUpdateUser(formData: FormData) {
  const userId = formData.get('userId') as string;
  if (!userId) throw new Error('User ID is required');

  const username = formData.get('username') as string;
  const phone = formData.get('phone') as string;
  const password = formData.get('password') as string;
  const paymentPassword = formData.get('paymentPassword') as string;
  const level = formData.get('level') as string;
  const parentRaw = ((formData.get('parent') as string) ?? '').trim();
  const balance = formData.get('balance') ? parseFloat(formData.get('balance') as string) : undefined;
  const withdrawalMin = formData.get('withdrawalMin') ? parseFloat(formData.get('withdrawalMin') as string) : undefined;
  const withdrawalMax = formData.get('withdrawalMax') ? parseFloat(formData.get('withdrawalMax') as string) : undefined;
  const credibility = formData.get('credibility') ? parseFloat(formData.get('credibility') as string) : undefined;

  // Advanced fields
  const withdrawalOrderReq = formData.get('withdrawalOrderReq') ? parseInt(formData.get('withdrawalOrderReq') as string) : undefined;
  const matchingRangeMin = formData.get('matchingRangeMin') ? parseInt(formData.get('matchingRangeMin') as string) : undefined;
  const matchingRangeMax = formData.get('matchingRangeMax') ? parseInt(formData.get('matchingRangeMax') as string) : undefined;
  const allowRobOrder = formData.get('allowRobOrder') === 'true';
  const allowWithdrawal = formData.get('allowWithdrawal') === 'true';
  const draws = formData.get('draws') ? parseInt(formData.get('draws') as string) : undefined;
  const winningPercentage = formData.get('winningPercentage') ? parseFloat(formData.get('winningPercentage') as string) : undefined;
  const availableDailyOrders = formData.get('availableDailyOrders') ? parseInt(formData.get('availableDailyOrders') as string) : undefined;
  const negativeTriggerIndex = formData.get('negativeTriggerIndex') !== null && formData.get('negativeTriggerIndex') !== '' 
    ? parseInt(formData.get('negativeTriggerIndex') as string) 
    : null;

  const status = formData.get('status') as string | null;
  const isTrainingAccount = formData.get('isTrainingAccount') === 'true';

  const updateData: any = {
    username,
    phone,
    membershipLevel: level,
    isTrainingAccount,
    balance,
    withdrawalMin,
    withdrawalMax,
    credibility,
    withdrawalOrderReq,
    matchingRangeMin,
    matchingRangeMax,
    allowRobOrder,
    allowWithdrawal,
    draws,
    winningPercentage,
    availableDailyOrders,
    negativeTriggerIndex,
    ...(status ? { status } : {}),
  };

  // Remove undefined fields
  Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

  if (password) {
    updateData.password = await bcrypt.hash(password, 10);
  }
  if (paymentPassword) {
    updateData.paymentPassword = await bcrypt.hash(paymentPassword, 10);
  }

  if (!parentRaw) {
    updateData.referredById = null;
  } else {
    const resolved = await resolveReferredByIdFromAdminInput(parentRaw);
    if (!resolved) {
      throw new Error(`Superior not found: no user with username or ID matching "${parentRaw}".`);
    }
    if (resolved === userId) {
      throw new Error('A user cannot be their own superior.');
    }
    updateData.referredById = resolved;
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: updateData
    });
    revalidatePath('/admin/users');
    return { success: true };
  } catch (error) {
    console.error(error);
    throw new Error('Failed to update user.');
  }
}

export async function adminUpdateWallet(formData: FormData) {
  const userId = formData.get('userId') as string;
  if (!userId) throw new Error('User ID is required');

  const cryptoName = formData.get('cryptoName') as string;
  const cryptoWallet = formData.get('cryptoWallet') as string;
  const cryptoCurrency = formData.get('cryptoCurrency') as string;
  const cryptoNetwork = formData.get('cryptoNetwork') as string;

  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        cryptoName,
        cryptoWallet,
        cryptoCurrency,
        cryptoNetwork,
      }
    });
    revalidatePath('/admin/users');
    return { success: true };
  } catch (error) {
    console.error(error);
    throw new Error('Failed to update wallet info.');
  }
}

export async function adminGetAccountChanges(userId?: string, query?: string, dateFrom?: string, dateTo?: string) {
  try {
    const where: any = {};
    if (userId) where.userId = userId;
    
    if (query || dateFrom || dateTo) {
      if (query) {
        where.user = {
          OR: [
            { username: { contains: query, mode: 'insensitive' } },
            { phone: { contains: query } }
          ]
        };
      }
      if (dateFrom || dateTo) {
        where.timestamp = {};
        if (dateFrom) where.timestamp.gte = new Date(dateFrom);
        if (dateTo) {
          const end = new Date(dateTo);
          end.setHours(23, 59, 59, 999);
          where.timestamp.lte = end;
        }
      }
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        user: {
          select: {
            username: true,
            phone: true,
          }
        }
      },
      orderBy: {
        timestamp: 'desc'
      }
    });

    // To calculate "Amount After Operation" without a DB field, 
    // we would need the balance at the start of the query period or all history.
    // For now, we'll return the transactions and the UI will handle the display.
    // In a real system, we'd add 'balanceAfter' to the model.
    return transactions.map(tx => ({
      ...tx,
      amount: Number(tx.amount),
      timestamp: tx.timestamp.toISOString(),
      balanceAfter: 0, // Placeholder
    }));
  } catch (error) {
    console.error(error);
    throw new Error('Failed to fetch account changes.');
  }
}

export async function adminGetDealingHistory(userId: string) {
  try {
    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        product: {
          select: {
            name: true,
            price: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return orders.map(order => ({
      id: order.id,
      productName: order.product.name,
      price: Number(order.product.price),
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      ticket: order.id.slice(0, 8).toUpperCase(), // Mock ticket as short ID
    }));
  } catch (error) {
    console.error(error);
    throw new Error('Failed to fetch dealing history.');
  }
}

export async function adminGetUserDetails(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        referredBy: {
          select: {
            id: true,
            username: true,
          }
        },
        _count: {
          select: {
            orders: {
              where: {
                createdAt: {
                  gte: new Date(new Date().setHours(0, 0, 0, 0)) // Orders today
                }
              }
            }
          }
        }
      }
    });

    if (!user) throw new Error('User not found.');

    // Calculate total commission for today
    const ordersToday = await prisma.order.findMany({
      where: {
        userId,
        createdAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0))
        },
        status: 'Completed'
      }
    });

    const commissionToday = ordersToday.reduce((sum, order) => sum + Number(order.commission), 0);

    const {
      password: _pw,
      paymentPassword: _ppw,
      ...rest
    } = user;

    return {
      ...rest,
      balance: Number(user.balance),
      frozenBalance: Number((user as any).frozenBalance || 0),
      commissionToday,
      ordersCountToday: user._count.orders,
      loginPasswordSet: Boolean(user.password),
      paymentPasswordSet: Boolean(user.paymentPassword),
    };

  } catch (error) {
    console.error(error);
    throw new Error('Failed to fetch user details.');
  }
}

export async function adminResetUserLoginPassword(
  userId: string,
  newPassword: string,
  confirmPassword: string
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const adminId = await requireAdminId();
    if (!userId) {
      return { success: false, error: 'User ID is required.' };
    }
    if (!newPassword || newPassword.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }
    if (newPassword !== confirmPassword) {
      return { success: false, error: 'Passwords do not match.' };
    }

    const target = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, role: true },
    });
    if (!target) {
      return { success: false, error: 'User not found.' };
    }
    if (target.role === 'admin') {
      return { success: false, error: 'Use a separate admin password workflow for admin accounts.' };
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashed },
    });

    await prisma.auditLog.create({
      data: {
        adminId,
        action: 'RESET_USER_LOGIN_PASSWORD',
        targetId: userId,
        details: `Admin reset login password for user ${target.username} (${userId.slice(0, 8)}…)`,
      },
    });

    revalidatePath('/admin/users');
    return { success: true };
  } catch (e) {
    console.error(e);
    if (e instanceof Error && e.message === 'Unauthorized') {
      return { success: false, error: 'Unauthorized.' };
    }
    return { success: false, error: 'Failed to reset password.' };
  }
}

export async function adminGetProductsForSetup(query?: string, minPrice?: number, maxPrice?: number) {
  try {
    const where: any = { status: 'Active' };
    if (query) {
      where.name = { contains: query, mode: 'insensitive' };
    }
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = minPrice;
      if (maxPrice) where.price.lte = maxPrice;
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { price: 'asc' },
      select: {
        id: true,
        name: true,
        price: true,
      }
    });

    return products.map(p => ({
      ...p,
      price: Number(p.price)
    }));
  } catch (error) {
    console.error(error);
    throw new Error('Failed to fetch products for setup.');
  }
}

export async function adminUpdateJourney(userId: string, data: { 
  negativeTriggerIndex?: number | null, 
  negativeTriggerProductId?: string | null,
  nextOrderProductId?: string | null
}) {
  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data
    });

    revalidatePath('/admin/users');
    return user;
  } catch (error) {
    console.error(error);
    throw new Error('Failed to update journey settings.');
  }
}

export async function adminResetOrderQuantity(userId: string) {
  try {
    const { adminResetEvaluationBatch } = await import('@/lib/evaluationBatch');
    await adminResetEvaluationBatch(userId);

    revalidatePath('/admin/users');
    revalidatePath('/dashboard/products');
    revalidatePath('/dashboard/orders');
    return { success: true };
  } catch (error) {
    console.error(error);
    throw new Error(
      error instanceof Error ? error.message : 'Failed to reset order quantity.',
    );
  }
}

export async function adminGetMembershipLevels() {
  try {
    const levels = await (prisma as any).membershipLevel.findMany({
      orderBy: { commissionRate: 'asc' },
    });
    return (levels as any[]).map(l => ({

      ...l,
      commissionRate: Number(l.commissionRate),
      minimumBalance: Number(l.minimumBalance),
      minWithdrawalAmount: Number(l.minWithdrawalAmount),
      maxWithdrawalAmount: Number(l.maxWithdrawalAmount),
    }));
  } catch (error) {
    console.error(error);
    throw new Error('Failed to fetch membership levels.');
  }
}

export async function adminUpsertMembershipLevel(data: any) {
  try {
    const { id, ...rest } = data;
    
    // If setting as default, unset other defaults
    if (rest.isDefault) {
      await (prisma as any).membershipLevel.updateMany({
        where: { isDefault: true },
        data: { isDefault: false }
      });
    }

    if (id) {
      return await (prisma as any).membershipLevel.update({
        where: { id },
        data: rest
      });
    } else {
      return await (prisma as any).membershipLevel.create({
        data: rest
      });
    }

  } catch (error) {
    console.error(error);
    throw new Error('Failed to save membership level.');
  }
}

export async function adminDeleteMembershipLevel(id: string) {
  try {
    return await (prisma as any).membershipLevel.delete({
      where: { id }
    });
  } catch (error) {

    console.error(error);
    throw new Error('Failed to delete membership level.');
  }
}

export async function adminGetAgents() {
  try {
    const agents = await prisma.user.findMany({
      where: { role: 'user' },
      orderBy: { createdAt: 'desc' },
      include: {
        referredBy: { select: { username: true, id: true } },
        _count: { select: { referrals: true } }
      }
    });

    return agents.map(user => ({
      ...user,
      balance: Number(user.balance),
      credibility: Number(user.credibility),
    }));
  } catch (error) {
    console.error(error);
    throw new Error('Failed to fetch agents.');
  }
}

export async function adminGetLoginHistory(filters: any) {
  try {
    const { username, phone, ipAddress } = filters;
    const where: any = { type: 'Login' };
    
    if (username) where.username = { contains: username, mode: 'insensitive' };
    if (phone) where.phone = { contains: phone };
    if (ipAddress) where.ipAddress = { contains: ipAddress };

    return await (prisma as any).loginLog.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      take: 100
    });
  } catch (error) {
    console.error(error);
    throw new Error('Failed to fetch login history.');
  }
}

export async function adminGetSystemHistory(filters: any) {
  try {
    const { username, phone, ipAddress } = filters;
    const where: any = { type: 'System' };
    
    if (username) where.username = { contains: username, mode: 'insensitive' };
    if (phone) where.phone = { contains: phone };
    if (ipAddress) where.ipAddress = { contains: ipAddress };

    return await (prisma as any).loginLog.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      take: 100
    });
  } catch (error) {
    console.error(error);
    throw new Error('Failed to fetch system history.');
  }
}

/**
 * Quickly change a user's account status (Active | Inactive | Blocked).
 * Called from UserTableClient quick-action buttons.
 */
export async function adminChangeUserStatus(userId: string, status: 'Active' | 'Inactive' | 'Blocked') {
  if (!userId) throw new Error('User ID required');
  await prisma.user.update({
    where: { id: userId },
    data: { status },
  });
  revalidatePath('/admin/users');
  return { success: true };
}

export async function getSystemConfig() {
  const config = await prisma.systemConfig.findUnique({ where: { id: 'main' } });
  return {
    referralBonus: config?.referralBonus?.toString() ?? '10',
  };
}

export async function updateSystemConfig(referralBonus: number) {
  await prisma.systemConfig.upsert({
    where: { id: 'main' },
    create: { id: 'main', referralBonus },
    update: { referralBonus },
  });
  invalidateBalanceTierCache();
  revalidatePath('/admin');
  return { success: true };
}

// ── Order Queue (Continuous Order) ──────────────────────────────────────────

export async function adminGetOrderQueue(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { membershipLevelRef: true },
  });
  const dailyLimit = user?.membershipLevelRef?.dailyOrderLimit ?? user?.availableDailyOrders ?? 30;

  const items = await prisma.orderQueueItem.findMany({
    where: { userId },
    include: {
      product: {
        select: { id: true, name: true, price: true, productType: true, imageUrl: true },
      },
    },
  });

  const mapped = items.map((i) => {
    const resolvedSlot = resolveOrderQueueSlot(i.position, dailyLimit);
    return {
      id: i.id,
      position: i.position,
      productId: i.productId,
      productName: i.product.name,
      productPrice: Number(i.product.price),
      productType: i.product.productType,
      commissionPercent: i.commissionPercent != null ? Number(i.commissionPercent) : null,
      queueKind: i.position > 0 ? ('start' as const) : ('end' as const),
      resolvedSlot,
      resolvedHint:
        resolvedSlot != null
          ? `→ batch task #${resolvedSlot} of ${dailyLimit}`
          : `Out of range for limit ${dailyLimit}`,
    };
  });

  mapped.sort((a, b) => {
    if (a.queueKind !== b.queueKind) return a.queueKind === 'start' ? -1 : 1;
    return a.position - b.position;
  });

  return mapped;
}

export async function adminAddToOrderQueue(
  userId: string,
  productId: string,
  position: number,
  commissionPercent?: number | null
) {
  if (!userId || !productId) {
    throw new Error('Invalid parameters');
  }
  if (!Number.isFinite(position) || !Number.isInteger(position)) {
    throw new Error('Position must be a whole number.');
  }
  if (!(position >= 1 || position <= -1)) {
    throw new Error('Use position ≥1 (from first task) or ≤-1 (-1 = last task of the day).');
  }

  let comm: Prisma.Decimal | null = null;
  if (commissionPercent != null && !Number.isNaN(commissionPercent) && commissionPercent >= 0) {
    comm = new Prisma.Decimal(commissionPercent);
  }

  await prisma.orderQueueItem.upsert({
    where: { userId_position: { userId, position } },
    create: { userId, productId, position, commissionPercent: comm },
    update: { productId, commissionPercent: comm },
  });
  revalidatePath('/admin/users');
  return { success: true };
}

export async function adminRemoveFromOrderQueue(itemId: string) {
  await prisma.orderQueueItem.delete({ where: { id: itemId } });
  revalidatePath('/admin/users');
  return { success: true };
}

export async function adminClearOrderQueue(userId: string) {
  await prisma.orderQueueItem.deleteMany({ where: { userId } });
  revalidatePath('/admin/users');
  return { success: true };
}

/** Clear only positive (from-day-start) slots, only negative (from-day-end), or everything. */
export async function adminClearOrderQueuePartial(
  userId: string,
  which: 'positive' | 'negative' | 'all'
) {
  if (!userId) throw new Error('User ID required');
  if (which === 'all') {
    await prisma.orderQueueItem.deleteMany({ where: { userId } });
  } else if (which === 'positive') {
    await prisma.orderQueueItem.deleteMany({ where: { userId, position: { gt: 0 } } });
  } else {
    await prisma.orderQueueItem.deleteMany({ where: { userId, position: { lt: 0 } } });
  }
  revalidatePath('/admin/users');
  return { success: true };
}

// ── Platform-wide invitation code (Member Management) ───────────────────────

async function generateUniqueGlobalInviteCode(): Promise<string> {
  for (let attempt = 0; attempt < 25; attempt++) {
    const code = crypto.randomBytes(5).toString('hex').toUpperCase();
    const userHit = await prisma.user.findFirst({
      where: { invitationCode: { equals: code, mode: 'insensitive' } },
    });
    if (userHit) continue;
    const cfg = await prisma.systemConfig.findUnique({
      where: { id: 'main' },
      select: { globalInviteCode: true },
    });
    if (
      cfg?.globalInviteCode &&
      code.toUpperCase() === cfg.globalInviteCode.trim().toUpperCase()
    ) {
      continue;
    }
    return code;
  }
  return crypto.randomBytes(8).toString('hex').toUpperCase();
}

/** Ensures a code exists; safe to call from admin users page. */
export async function adminGetGlobalInviteCode() {
  let row = await prisma.systemConfig.findUnique({ where: { id: 'main' } });
  if (!row) {
    const code = await generateUniqueGlobalInviteCode();
    row = await prisma.systemConfig.create({
      data: {
        id: 'main',
        referralBonus: 10,
        globalInviteCode: code,
      },
    });
  } else if (!row.globalInviteCode || row.globalInviteCode.trim() === '') {
    const code = await generateUniqueGlobalInviteCode();
    row = await prisma.systemConfig.update({
      where: { id: 'main' },
      data: { globalInviteCode: code },
    });
  }
  return { code: row.globalInviteCode };
}

export async function adminRegenerateGlobalInviteCode() {
  const code = await generateUniqueGlobalInviteCode();
  await prisma.systemConfig.upsert({
    where: { id: 'main' },
    create: {
      id: 'main',
      referralBonus: 10,
      globalInviteCode: code,
    },
    update: { globalInviteCode: code },
  });
  invalidateBalanceTierCache();
  revalidatePath('/admin/users');
  return { code };
}

