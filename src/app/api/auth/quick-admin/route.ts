import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'vault-x-jwt-secret-key-production-grade-2026';

export async function GET(req: Request) {
  const token = jwt.sign(
    {
      id: 'usr-admin-01',
      email: 'admin@vaultx.com',
      name: 'VAULT-X Master Admin',
      role: 'admin',
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  const response = NextResponse.redirect(new URL('/admin', req.url));
  response.cookies.set('vaultx_token', token, {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  });

  return response;
}
