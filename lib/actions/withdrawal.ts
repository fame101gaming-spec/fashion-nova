'use server';

import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';

export async function requestWithdrawal(userId: string, amount: number, paymentPasswordInput: string) {
  if (amount < 100) throw new Error("Minimum withdrawal amount is $100");

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      orders: { where: { status: 'Completed' } }
    }
  });

  if (!user) throw new Error("User not found");
  if (user.status !== 'Active') throw new Error("Account must be active to withdraw");
  
  // Rule: Must have completed at least 1 order to withdraw
  if (user.orders.length < 1) {
    throw new Error("You must complete at least 1 order today to withdraw funds.");
  }

  // Verify balance
  if (Number(user.balance) < amount) {
    throw new Error("Insufficient balance");
  }

  // Security: Verify Payment Password
  const isPasswordValid = await bcrypt.compare(paymentPasswordInput, user.paymentPassword);
  if (!isPasswordValid) {
    throw new Error("Incorrect Payment Password");
  }

  // Create Pending Withdrawal Request
  await prisma.$transaction(async (tx) => {
    // Deduct balance immediately to prevent double spending
    await tx.user.update({
      where: { id: userId },
      data: { balance: { decrement: amount } }
    });

    await tx.withdrawal.create({
      data: {
        userId,
        amount,
        status: 'Pending'
      }
    });
  });

  revalidatePath('/dashboard/withdraw');
  return { success: true };
}
