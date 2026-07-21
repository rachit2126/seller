import { NextResponse } from 'next/server';
import { db } from '@/utils/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page    = Math.max(1, parseInt(searchParams.get('page')  ?? '1',  10));
    const limit   = Math.max(1, parseInt(searchParams.get('limit') ?? '20', 10));
    const search  = (searchParams.get('search')  ?? '').toLowerCase().trim();
    const sort    = searchParams.get('sort')  ?? 'newest';
    const tier    = searchParams.get('tier')  ?? 'all';
    const rank    = searchParams.get('rank')  ?? 'all';
    const maxPrice = parseInt(searchParams.get('maxPrice') ?? '999999', 10);
    const minKd   = parseFloat(searchParams.get('minKd')  ?? '0');

    let accounts = db.getAccounts().filter((a) => !a.sold);

    // Search
    if (search) {
      accounts = accounts.filter(
        (a) =>
          a.name.toLowerCase().includes(search) ||
          a.inventoryChips.some((c) => c.toLowerCase().includes(search))
      );
    }

    // Filters
    if (tier !== 'all') accounts = accounts.filter((a) => a.tier === tier);
    if (rank !== 'all') accounts = accounts.filter((a) => a.rank === rank);
    accounts = accounts.filter((a) => a.price <= maxPrice && a.kd >= minKd);

    // Sort
    if (sort === 'price-low')  accounts.sort((a, b) => a.price - b.price);
    else if (sort === 'price-high') accounts.sort((a, b) => b.price - a.price);
    else if (sort === 'kd-high')    accounts.sort((a, b) => b.kd - a.kd);
    else accounts.sort((a, b) => b.id.localeCompare(a.id)); // newest

    const total      = accounts.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage   = Math.min(page, totalPages);
    const skip       = (safePage - 1) * limit;
    const data       = accounts.slice(skip, skip + limit);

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
    const body = await request.json();
    const newAccount = db.createAccount(body);
    return NextResponse.json({ success: true, data: newAccount });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body    = await request.json();
    const updated = db.updateAccount(body.id, { price: body.price, name: body.name });
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Listing not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const body    = await request.json();
    const success = db.deleteAccount(body.id);
    if (!success) {
      return NextResponse.json({ success: false, error: 'Listing not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
