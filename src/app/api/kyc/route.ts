import { NextResponse } from 'next/server';
import { db } from '@/utils/db';

export async function GET() {
  try {
    const kycs = db.getKYCs();
    return NextResponse.json({ success: true, data: kycs });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json(); // expected: sellerName, documentType, image
    const newKyc = db.createKYC(body);
    return NextResponse.json({ success: true, data: newKyc });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json(); // expected: id, status ('approved' | 'rejected')
    const updatedKyc = db.updateKYC(body.id, body.status);
    return NextResponse.json({ success: true, data: updatedKyc });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
