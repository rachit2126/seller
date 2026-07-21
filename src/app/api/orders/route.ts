import { NextResponse } from 'next/server';
import { db } from '@/utils/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page   = Math.max(1, parseInt(searchParams.get('page')  ?? '1',  10));
    const limit  = Math.max(1, parseInt(searchParams.get('limit') ?? '20', 10));
    const status = searchParams.get('status') ?? 'all';

    let all = db.getOrders();
    if (status !== 'all') all = all.filter((o) => o.status === status);

    const total      = all.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage   = Math.min(page, totalPages);
    const data       = all.slice((safePage - 1) * limit, safePage * limit);

    return NextResponse.json({
      success: true,
      data,
      page: safePage,
      limit,
      total,
      totalPages,
      hasNext:     safePage < totalPages,
      hasPrevious: safePage > 1,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body     = await request.json();
    const newOrder = db.createOrder(body);
    return NextResponse.json({ success: true, data: newOrder });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body    = await request.json();
    const updated = db.updateOrder(body.id, { status: body.status });
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
