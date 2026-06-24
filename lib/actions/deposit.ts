'use server'

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
export async function createDepositRequest(userId: string, amount: number) {
  try {
    const deposit = await prisma.depositRequest.create({
      data: {
        userId,
        amount,
        status: 'Pending'
      }
    });

    revalidatePath('/dashboard/deposit');
    return { success: true, id: deposit.id };
  } catch (error) {
    console.error('Error creating deposit:', error);
    return { success: false, error: 'Failed to request deposit' };
  }
}
