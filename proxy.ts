import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protect admin routes
  if (pathname.startsWith('/admin')) {
    // Allow public admin routes to bypass protection
    if (pathname.startsWith('/admin/forgot-password') || pathname.startsWith('/admin/reset-password')) {
      return NextResponse.next();
    }

    const userRole = request.cookies.get('role')?.value;
    const adminSession = request.cookies.get('admin_session')?.value;

    if (userRole !== 'admin' || adminSession !== 'v2') {
      const login = new URL('/login', request.url);
      const res = NextResponse.redirect(login);
      res.cookies.delete('role');
      res.cookies.delete('session');
      res.cookies.delete('admin_session');
      return res;
    }
  }

  // Protect user dashboard
  if (pathname.startsWith('/dashboard')) {
    const session = request.cookies.get('session')?.value;

    if (!session) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*'],
};
