import { NextResponse, NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'vault-x-jwt-secret-key-production-grade-2026'
);

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get('vaultx_token')?.value;

  let payload: { id?: string; email?: string; name?: string; role?: string } | null = null;

  if (token) {
    try {
      const { payload: verified } = await jwtVerify(token, JWT_SECRET);
      payload = verified as unknown as { id?: string; email?: string; name?: string; role?: string };
    } catch (e) {
      // Invalid/expired token
      payload = null;
    }
  }

  const isAdminRoute = pathname.startsWith('/admin');
  const isCustomerProtectedRoute =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/checkout/payment') ||
    pathname.startsWith('/order/') && pathname.includes('/dispute');
  const isAuthRoute =
    pathname === '/login' ||
    pathname === '/signup' ||
    pathname === '/forgot-password';

  // 1. Protect Admin Routes
  if (isAdminRoute) {
    if (!payload || payload.role !== 'admin') {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 2. Protect Customer Private Routes
  if (isCustomerProtectedRoute) {
    if (!payload) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 3. Redirect logged-in users away from /login & /signup
  if (isAuthRoute && payload) {
    const target = payload.role === 'admin' ? '/admin' : '/';
    return NextResponse.redirect(new URL(target, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin',
    '/admin/:path*',
    '/dashboard',
    '/dashboard/:path*',
    '/checkout/payment',
    '/login',
    '/signup',
    '/forgot-password',
  ],
};
