'use server';

import prisma from '@/lib/prisma';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import type { Prisma } from '@prisma/client';

const MIN_IDENTIFIER_LEN = 2;
const MAX_IDENTIFIER_LEN = 200;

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

/** Match member by email, username, or phone (exact phone string as stored). */
async function findMemberByIdentifier(trimmed: string) {
  const or: Prisma.UserWhereInput[] = [
    { email: { equals: trimmed, mode: 'insensitive' } },
    { username: { equals: trimmed, mode: 'insensitive' } },
    { phone: trimmed },
  ];

  return prisma.user.findFirst({
    where: {
      role: { not: 'admin' },
      OR: or,
    },
    select: { id: true },
  });
}

/**
 * Public: member submits email, username, or phone on file. Generic success message in UI (privacy).
 * One pending row per matched user; if unmatched, one pending per case-insensitive submitted string.
 */
export async function submitMemberPasswordResetRequest(
  identifier: string,
): Promise<{ success: true } | { success: false; error: string }> {
  const trimmed = identifier.trim();
  if (!trimmed) {
    return { success: false, error: 'Please enter your email, username, or phone number.' };
  }
  if (trimmed.length < MIN_IDENTIFIER_LEN) {
    return { success: false, error: 'Please enter at least 2 characters.' };
  }
  if (trimmed.length > MAX_IDENTIFIER_LEN) {
    return { success: false, error: 'Input is too long.' };
  }

  const user = await findMemberByIdentifier(trimmed);

  if (user) {
    const existingPending = await prisma.memberPasswordResetRequest.findFirst({
      where: { userId: user.id, status: 'Pending' },
    });
    if (existingPending) {
      return { success: true };
    }
  } else {
    const existingPending = await prisma.memberPasswordResetRequest.findFirst({
      where: {
        userId: null,
        status: 'Pending',
        submittedIdentifier: { equals: trimmed, mode: 'insensitive' },
      },
    });
    if (existingPending) {
      return { success: true };
    }
  }

  await prisma.memberPasswordResetRequest.create({
    data: {
      submittedIdentifier: trimmed,
      userId: user?.id ?? null,
      status: 'Pending',
    },
  });

  revalidatePath('/admin/password-reset-requests');
  return { success: true };
}

export async function adminResolveMemberPasswordResetRequest(
  requestId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const adminId = await requireAdminId();
    const row = await prisma.memberPasswordResetRequest.findUnique({
      where: { id: requestId },
    });
    if (!row || row.status !== 'Pending') {
      return { success: false, error: 'Request not found or already handled.' };
    }
    await prisma.memberPasswordResetRequest.update({
      where: { id: requestId },
      data: {
        status: 'Resolved',
        resolvedAt: new Date(),
        resolvedById: adminId,
      },
    });
    revalidatePath('/admin/password-reset-requests');
    return { success: true };
  } catch (e) {
    if (e instanceof Error && e.message === 'Unauthorized') {
      return { success: false, error: 'Unauthorized.' };
    }
    return { success: false, error: 'Failed to update request.' };
  }
}

export async function adminDismissMemberPasswordResetRequest(
  requestId: string,
): Promise<{ success: true } | { success: false; error: string }> {
  try {
    const adminId = await requireAdminId();
    const row = await prisma.memberPasswordResetRequest.findUnique({
      where: { id: requestId },
    });
    if (!row || row.status !== 'Pending') {
      return { success: false, error: 'Request not found or already handled.' };
    }
    await prisma.memberPasswordResetRequest.update({
      where: { id: requestId },
      data: {
        status: 'Dismissed',
        resolvedAt: new Date(),
        resolvedById: adminId,
      },
    });
    revalidatePath('/admin/password-reset-requests');
    return { success: true };
  } catch (e) {
    if (e instanceof Error && e.message === 'Unauthorized') {
      return { success: false, error: 'Unauthorized.' };
    }
    return { success: false, error: 'Failed to update request.' };
  }
}
