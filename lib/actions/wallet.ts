'use server';

import prisma from '@/lib/prisma';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';

export async function updateWallet(formData: FormData) {
  const cryptoName = formData.get('cryptoName') as string;
  const cryptoWallet = formData.get('cryptoWallet') as string;
  const cryptoCurrency = formData.get('cryptoCurrency') as string;
  const cryptoNetwork = formData.get('cryptoNetwork') as string;

  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;

  if (!sessionId) {
    throw new Error('Unauthorized');
  }

  if (!cryptoName || !cryptoWallet || !cryptoCurrency || !cryptoNetwork) {
    throw new Error('All wallet fields are required.');
  }

  try {
    await prisma.user.update({
      where: { id: sessionId },
      data: {
        cryptoName,
        cryptoWallet,
        cryptoCurrency,
        cryptoNetwork
      }
    });

    revalidatePath('/dashboard');
    return { success: true };
  } catch (error: unknown) {
    console.error(error);
    throw new Error('Failed to update wallet info');
  }
}
