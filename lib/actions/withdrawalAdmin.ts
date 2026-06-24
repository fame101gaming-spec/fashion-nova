'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';

export async function processWithdrawalRequest(withdrawalId: string, action: 'Approved' | 'Rejected') {
  // Resolve the real admin's user ID from the session cookie
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;
  
  // Look up the admin user record – this must be a real UUID in the users table
  let adminDbId: string | null = null;
  if (sessionId && sessionId !== 'active') {
    const adminUser = await prisma.user.findUnique({ where: { id: sessionId }, select: { id: true, role: true } });
    if (adminUser?.role === 'admin') {
      adminDbId = adminUser.id;
    }
  }

  const withdrawal = await prisma.withdrawal.findUnique({
    where: { id: withdrawalId }
  });

  if (!withdrawal || withdrawal.status !== 'Pending') {
    throw new Error('Invalid or already-processed withdrawal request.');
  }

  await prisma.$transaction(async (tx) => {
    // 1. Update the request status
    await tx.withdrawal.update({
      where: { id: withdrawalId },
      data: {
        status: action,
        adminId: adminDbId,          // null-safe: schema allows String?
        processedAt: new Date(),
        remarks: `Manually ${action.toLowerCase()} by admin.`
      }
    });

    // 2. If rejected, refund the balance back to the user
    if (action === 'Rejected') {
      await tx.user.update({
        where: { id: withdrawal.userId },
        data: { balance: { increment: withdrawal.amount } }
      });
    }

    // 3. Log the action (adminId is nullable in schema, so safe to pass null)
    await tx.auditLog.create({
      data: {
        adminId: adminDbId,
        action: `Withdrawal ${action}`,
        targetId: withdrawal.userId,
        details: `${action} withdrawal of $${withdrawal.amount} (Req ID: ${withdrawalId})`
      }
    });
  });

  revalidatePath('/admin/withdrawals');
}
