import { NextResponse } from 'next/server';
import { ensureGuestSupportUser, GUEST_SUPPORT_COOKIE_NAME } from '@/lib/supportGuest';

/** bcrypt + Prisma must run on Node (not Edge). */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Reliable entry for "forgot password → live chat": one GET sets the guest cookie
 * and redirects. (Form POST + server action redirect can drop the cookie in some browsers.)
 */

export async function GET(request: Request) {
  try {
    await ensureGuestSupportUser();
  } catch (e) {
    console.error('[open-live-support-password] ensureGuestSupportUser:', e);
    // Still set cookie + redirect; chat page will retry ensureGuestSupportUser.
  }

  const proto = request.headers.get('x-forwarded-proto') || (request.url.startsWith('https') ? 'https' : 'http');
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
  
  const target = new URL(`https://${host}/dashboard/chat`);
  if (proto === 'http' && !host.includes('localhost')) {
     target.protocol = 'https:';
  } else {
     target.protocol = `${proto}:`;
  }
  
  const res = NextResponse.redirect(target);
  const isSecure = target.protocol === 'https:';

  res.cookies.set(GUEST_SUPPORT_COOKIE_NAME, '1', {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecure,
    maxAge: 60 * 60 * 2,
  });
  return res;
}
