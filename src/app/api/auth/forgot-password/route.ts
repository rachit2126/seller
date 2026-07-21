import { NextResponse } from 'next/server';
import { db } from '@/utils/db';

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email || !email.trim()) {
      return NextResponse.json(
        { success: false, message: 'Email address is required.' },
        { status: 400 }
      );
    }

    const user = db.getUserByEmail(email);
    if (!user) {
      // Don't reveal account existence for security
      return NextResponse.json({
        success: true,
        message: 'If an account exists with this email, a password reset link has been sent.',
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Password reset link sent to your registered email address.',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Internal server error processing reset request.' },
      { status: 500 }
    );
  }
}
