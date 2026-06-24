import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';

export const GUEST_PASSWORD_SUPPORT_USER_ID = 'guest-password-support';
export const GUEST_SUPPORT_COOKIE_NAME = 'guest_support';

const GUEST_PHONE = 'guest-password-support-line';

/** Placeholder user so logged-out visitors can message admin for password help. */
export async function ensureGuestSupportUser() {
  const dummyHash = await bcrypt.hash(`guest-no-login-${GUEST_PASSWORD_SUPPORT_USER_ID}`, 10);
  await prisma.user.upsert({
    where: { id: GUEST_PASSWORD_SUPPORT_USER_ID },
    update: {},
    create: {
      id: GUEST_PASSWORD_SUPPORT_USER_ID,
      username: 'Guest — Password help',
      phone: GUEST_PHONE,
      password: dummyHash,
      paymentPassword: dummyHash,
      role: 'user',
      status: 'Active',
    },
  });
}
