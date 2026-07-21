import { NextResponse } from 'next/server';
import { db } from '@/utils/db';

export async function GET() {
  try {
    const disputes = db.getDisputes();
    return NextResponse.json({ success: true, data: disputes });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json(); // expected: orderId, accountName, buyerName, sellerName, reason
    const newDispute = db.createDispute(body);
    return NextResponse.json({ success: true, data: newDispute });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json(); // action = 'message' | 'status'
    const { action, disputeId } = body;

    if (action === 'message') {
      const { sender, content, attachment } = body;
      const msg = db.addDisputeMessage(disputeId, sender, content, attachment);
      return NextResponse.json({ success: true, data: msg });
    } else if (action === 'status') {
      const { status } = body; // 'open' | 'resolved' | 'admin-mediation'
      const updated = db.updateDisputeStatus(disputeId, status);
      return NextResponse.json({ success: true, data: updated });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
