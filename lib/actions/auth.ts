'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import crypto from 'crypto';
import { Prisma } from '@prisma/client';
import { GUEST_SUPPORT_COOKIE_NAME } from '@/lib/supportGuest';

function cookieOptions() {
  return {
    path: '/',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7,
  };
}

export async function loginAction(
  prevState: { error: string } | null,
  formData?: FormData
) {
  const data = prevState instanceof FormData ? prevState : formData;
  if (!(data instanceof FormData)) {
    return { error: "Phone and Password are required" };
  }

  const identifier = String(data.get('phone') ?? '').trim();
  const password = String(data.get('password') ?? '').trim();
  
  if (!identifier || !password) {
    return { error: "Phone and Password are required" };
  }

  let loggedInRole: string | null = null;

  try {
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: identifier },
          { username: { equals: identifier, mode: 'insensitive' } },
          { email: { equals: identifier, mode: 'insensitive' } },
        ]
      }
    });

    if (!user) {
      return { error: "Invalid credentials" };
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return { error: "Invalid credentials" };
    }

    if (user.role !== 'admin') {
      if (user.status === 'Inactive') {
        return { error: "Your account is pending admin approval. Please contact support." };
      }
      if (user.status === 'Blocked') {
        return { error: "Your account has been suspended. Please contact support." };
      }
    }

    const cookieStore = await cookies();
    const opts = cookieOptions();
    
    cookieStore.set('session', user.id, opts);
    cookieStore.set('role', user.role === 'admin' ? 'admin' : 'user', opts);
    cookieStore.delete(GUEST_SUPPORT_COOKIE_NAME);

    loggedInRole = user.role;

    try {
      const reqHeaders = await headers();
      const ipAddress = reqHeaders.get('x-forwarded-for') || reqHeaders.get('x-real-ip') || '127.0.0.1';
      const userAgent = reqHeaders.get('user-agent') || 'Unknown';
      
      const type = user.role === 'admin' ? 'System' : 'Login';
      
      const browser = userAgent.includes('Chrome') ? 'Chrome' : userAgent.includes('Firefox') ? 'Firefox' : userAgent.includes('Safari') ? 'Safari' : userAgent.includes('Edge') ? 'Edge' : 'Unknown';
      const os = userAgent.includes('Windows') ? 'Windows' : userAgent.includes('Mac') ? 'Mac OS' : userAgent.includes('Linux') ? 'Linux' : userAgent.includes('Android') ? 'Android' : userAgent.includes('iOS') || userAgent.includes('iPhone') ? 'iOS' : 'Unknown';
      const device = userAgent.includes('Mobile') ? 'Mobile' : 'Desktop';
      const domain = reqHeaders.get('host') || 'Unknown';

      await prisma.loginLog.create({
        data: {
          userId: user.id,
          username: user.username,
          phone: user.phone,
          ipAddress,
          country: 'Unknown',
          city: 'Unknown', 
          regionName: 'Unknown',
          device,
          os,
          browser,
          domain,
          type
        }
      });
    } catch (logErr) {
      console.error("Failed to create login log:", logErr);
    }

  } catch (err) {
    console.error("Login error:", err);
    return { error: "An unexpected error occurred" };
  }

  if (loggedInRole === 'admin') {
    redirect('/admin');
  }
  redirect('/dashboard');
}

export async function registerAction(formData: FormData) {
  const username = formData.get('username') as string;
  const phone = formData.get('phone') as string;
  const password = formData.get('password') as string;
  const paymentPassword = formData.get('paymentPassword') as string;
  const invitationCode = formData.get('invitationCode') as string;

  if (!username || !phone || !password || !paymentPassword) {
    return { error: "All fields are required" };
  }

  if (!invitationCode || invitationCode.trim() === '') {
    return { error: "Invitation code is required to register." };
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const hashedPaymentPassword = await bcrypt.hash(paymentPassword, 10);
    
    const newInvitationCode = crypto.randomBytes(3).toString('hex').toUpperCase();

    const codeInput = invitationCode.trim();
    const config = await prisma.systemConfig.findUnique({ where: { id: 'main' } });
    const globalCode = config?.globalInviteCode?.trim() ?? '';
    const matchesGlobal =
      globalCode.length > 0 && codeInput.toUpperCase() === globalCode.toUpperCase();

    let referredById: string | null = null;
    if (matchesGlobal) {
      referredById = null;
    } else {
      const parent = await prisma.user.findFirst({
        where: { invitationCode: { equals: codeInput, mode: 'insensitive' } },
      });
      if (!parent) {
        return { error: "Invalid invitation code. Use the admin platform code or a valid member code." };
      }
      referredById = parent.id;
    }

    const referralBonus = config?.referralBonus ?? new Prisma.Decimal(10);
    const bonusRemark = matchesGlobal
      ? 'Welcome bonus — platform invitation code'
      : 'Welcome bonus — referred by member';

    const user = await prisma.user.create({
      data: {
        username,
        phone,
        password: hashedPassword,
        paymentPassword: hashedPaymentPassword,
        invitationCode: newInvitationCode,
        referredById,
        status: 'Inactive',      // Requires admin approval
        membershipLevel: 'New Comer',
        balance: referralBonus,  // auto-applied referral bonus
        negativeTriggerIndex: 10,
      }
    });

    await prisma.transaction.create({
      data: {
        userId: user.id,
        type: 'Referral Bonus',
        amount: referralBonus,
        remark: bonusRemark,
      }
    });

    const cookieStore = await cookies();
    cookieStore.set('session', user.id, { path: '/' });
    cookieStore.set('role', 'user', { path: '/' });
  } catch (error) {
    console.error("Registration error:", error);
    return { error: "Phone or Username already exists" };
  }
  
  redirect('/');
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete('role');
  cookieStore.delete('session');
  cookieStore.delete(GUEST_SUPPORT_COOKIE_NAME);
  redirect('/login');
}
