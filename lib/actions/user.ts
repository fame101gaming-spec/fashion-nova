'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function activateUser(userId: string) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { status: 'Active' },
  });

  await prisma.auditLog.create({
    data: {
      adminId: null,
      action: 'ACTIVATE_USER',
      targetId: userId,
      details: `Activated user ${user.username}`,
    },
  });

  revalidatePath('/admin/users');
  return user;
}

export async function deactivateUser(userId: string) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { status: 'Inactive' },
  });

  await prisma.auditLog.create({
    data: {
      adminId: null,
      action: 'DEACTIVATE_USER',
      targetId: userId,
      details: `Deactivated user ${user.username}`,
    },
  });

  revalidatePath('/admin/users');
  return user;
}

export async function adjustBalance(userId: string, amount: number, remark: string) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      balance: { increment: amount },
    },
  });

  await prisma.transaction.create({
    data: {
      userId,
      type: amount >= 0 ? 'Credit' : 'Debit',
      amount,
      remark,
    },
  });

  await prisma.auditLog.create({
    data: {
      adminId: null,
      action: 'ADJUST_BALANCE',
      targetId: userId,
      details: `Adjusted balance for ${user.username} by ${amount}. Remark: ${remark}`,
    },
  });

  revalidatePath('/admin/users');
  return user;
}

export async function updateMembershipLevel(userId: string, level: string) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { membershipLevel: level },
  });

  await prisma.auditLog.create({
    data: {
      adminId: null,
      action: 'UPDATE_LEVEL',
      targetId: userId,
      details: `Updated membership level for ${user.username} to ${level}`,
    },
  });

  revalidatePath('/admin/users');
  return user;
}
export async function updateNegativeTrigger(userId: string, triggerIndex: number | null) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: { negativeTriggerIndex: triggerIndex },
  });

  await prisma.auditLog.create({
    data: {
      adminId: null,
      action: 'UPDATE_NEGATIVE_TRIGGER',
      targetId: userId,
      details: `Updated negative trigger index for ${user.username} to ${triggerIndex || 'NONE'}`,
    },
  });

  revalidatePath('/admin/users');
  return user;
}
