'use server';

import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { headers } from 'next/headers';
import prisma from '@/lib/prisma';

function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function getAppBaseUrl(): Promise<string> {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  const h = await headers();
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000';
  const proto = h.get('x-forwarded-proto') || (process.env.NODE_ENV === 'production' ? 'https' : 'http');
  return `${proto}://${host}`;
}

export type AdminResetRequestResult =
  | { success: true; resetUrl: string }
  | { success: false; error: string };

export async function requestAdminPasswordReset(email: string): Promise<AdminResetRequestResult> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) {
    return { success: false, error: 'Email is required' };
  }

  const admin = await prisma.user.findFirst({
    where: {
      role: 'admin',
      email: { equals: normalized, mode: 'insensitive' },
    },
  });

  if (!admin || !admin.email) {
    return { success: false, error: 'No administrator account is registered with this email.' };
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expires = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.user.update({
    where: { id: admin.id },
    data: {
      passwordResetToken: tokenHash,
      passwordResetExpires: expires,
    },
  });

  const base = await getAppBaseUrl();
  const resetUrl = `${base}/admin/reset-password?token=${encodeURIComponent(rawToken)}`;

  return { success: true, resetUrl };
}

export type AdminPasswordResetCompleteResult =
  | { success: true }
  | { success: false; error: string };

export async function completeAdminPasswordReset(
  token: string,
  newPassword: string,
  confirmPassword: string
): Promise<AdminPasswordResetCompleteResult> {
  if (!token || !newPassword) {
    return { success: false, error: 'Token and new password are required' };
  }
  if (newPassword.length < 8) {
    return { success: false, error: 'Password must be at least 8 characters' };
  }
  if (newPassword !== confirmPassword) {
    return { success: false, error: 'Passwords do not match' };
  }

  const tokenHash = hashToken(token);
  const admin = await prisma.user.findFirst({
    where: {
      role: 'admin',
      passwordResetToken: tokenHash,
      passwordResetExpires: { gt: new Date() },
    },
  });

  if (!admin) {
    return { success: false, error: 'This reset link is invalid or has expired. Request a new one.' };
  }

  const hashed = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: admin.id },
    data: {
      password: hashed,
      paymentPassword: hashed,
      passwordResetToken: null,
      passwordResetExpires: null,
    },
  });

  return { success: true };
}
