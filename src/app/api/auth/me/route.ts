import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';
import { db } from '@/utils/db';

const JWT_SECRET = process.env.JWT_SECRET || 'vault-x-jwt-secret-key-production-grade-2026';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('vaultx_token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, user: null, message: 'Not authenticated.' },
        { status: 401 }
      );
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
    const user = db.getUserById(decoded.id);

    if (!user || user.status === 'suspended') {
      return NextResponse.json(
        { success: false, user: null, message: 'User not found or suspended.' },
        { status: 401 }
      );
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      status: user.status,
      avatar: user.avatar,
    };

    return NextResponse.json({
      success: true,
      user: safeUser,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, user: null, message: 'Invalid token or session expired.' },
      { status: 401 }
    );
  }
}
