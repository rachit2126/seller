'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Compass, ShoppingBag, Heart, User, Clock, ShieldCheck, Ticket } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useWishlistStore } from '@/store/wishlistStore';

interface Order {
  id: string;
  accountId: string;
  accountName: string;
  price: number;
  buyerName: string;
  sellerName: string;
  status: string;
  date: string;
}

export default function BuyerDashboard() {
  const { user, login } = useAuthStore();
  const wishlistItems = useWishlistStore((state) => state.items);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/orders')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          // Filter orders belonging to current buyer name
          const buyerName = user ? user.name : 'Karan Sharma';
          setOrders(data.data.filter((o: any) => o.buyerName === buyerName));
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-6 py-32 text-center flex flex-col items-center gap-4">
        <User className="w-12 h-12 text-text-muted" />
        <h1 className="text-xl font-bold text-white">Access Denied</h1>
        <p className="text-xs text-text-secondary">Please enter the session simulator credentials to view your dashboard.</p>
        <button
          onClick={() => login('buyer')}
          className="px-6 py-2.5 bg-gradient-primary rounded-full text-xs font-bold text-white mt-2"
        >
          Initialize Buyer Mode
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
            <User className="w-8 h-8 text-purple-neon" />
            Buyer Dashboard
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Manage your purchases, rewards, and support tickets in one vault dashboard.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/seller"
            className="px-4 py-2 border border-white/10 hover:border-purple-neon/40 hover:bg-purple-neon/5 rounded-full text-xs font-bold transition-all text-text-secondary"
          >
            Switch to Seller Hub
          </Link>
        </div>
      </div>

      {/* Grid of stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="p-5 rounded-2xl glass-panel border border-white/5 text-left">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-mono">Vault Shield Balance</span>
          <span className="text-2xl font-bold text-white block mt-1 font-numeric">₹{(user.balance || 0).toLocaleString('en-IN')}</span>
          <span className="text-[9px] text-success font-semibold mt-1 block">● SECURE GATEWAY ENABLED</span>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-white/5 text-left">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-mono">Vault Reward Points (XP)</span>
          <span className="text-2xl font-bold text-purple-neon block mt-1 font-numeric">{user.points || 0} XP</span>
          <span className="text-[9px] text-text-secondary mt-1 block">Redeemable for discount coupons</span>
        </div>

        <div className="p-5 rounded-2xl glass-panel border border-white/5 text-left">
          <span className="text-[10px] text-text-muted uppercase tracking-wider font-mono">Wishlist Folders</span>
          <span className="text-2xl font-bold text-white block mt-1 font-numeric">{wishlistItems.length} Accounts</span>
          <span className="text-[9px] text-text-secondary mt-1 block">
            <Link href="/wishlist" className="underline hover:text-white">View Saved Accounts</Link>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Orders (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="p-6 rounded-3xl glass-panel border border-white/5">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-3.5 mb-4">
              Active Escrow Transactions
            </h2>

            {loading ? (
              <div className="flex flex-col gap-3">
                {Array.from({ length: 2 }).map((_, idx) => (
                  <div key={idx} className="h-16 bg-white/[0.02] border border-white/5 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : orders.length > 0 ? (
              <div className="flex flex-col gap-3">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-4 rounded-2xl bg-white/[0.01] hover:bg-white/[0.02] border border-white/5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="text-left">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{ord.accountName.substring(0, 30)}...</span>
                        <span className="text-[9px] uppercase font-bold text-purple-neon bg-purple-neon/15 px-2 py-0.5 rounded">
                          {ord.status}
                        </span>
                      </div>
                      <span className="text-[10px] text-text-muted block mt-1">
                        Order ID: {ord.id} · Date: {new Date(ord.date).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 justify-between sm:justify-end">
                      <span className="text-sm font-numeric font-bold text-white">
                        ₹{ord.price.toLocaleString('en-IN')}
                      </span>
                      <Link
                        href={`/order/${ord.id}`}
                        className="px-4 py-2 bg-gradient-primary rounded-xl text-[10px] font-bold uppercase tracking-wider hover:brightness-110 shadow transition-all"
                      >
                        Track Handover
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-text-muted text-xs flex flex-col items-center gap-3">
                <span>No active transaction orders found.</span>
                <Link
                  href="/accounts"
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-white font-bold text-[10px] uppercase tracking-wider border border-white/15"
                >
                  Browse Catalog
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Support Tickets (4 cols) */}
        <aside className="lg:col-span-4 p-6 rounded-3xl glass-panel-elevated border border-white/10 flex flex-col gap-4 text-left">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2">
            Support Ticketing Desk
          </h3>

          <div className="flex flex-col gap-3.5">
            <div className="p-3.5 rounded-xl border border-white/5 bg-white/[0.01]">
              <div className="flex justify-between items-center text-[10px] font-bold">
                <span className="text-white uppercase">OTP Issue / Link Change</span>
                <span className="text-success font-mono uppercase bg-success/15 px-1.5 py-0.5 rounded">RESOLVED</span>
              </div>
              <p className="text-[10px] text-text-secondary mt-1.5 leading-normal">Our middleman handler secured the recovery codes for Viper account. Completed S13 unbinds.</p>
              <span className="text-[8px] text-text-muted mt-2 block font-mono">July 18, 2026</span>
            </div>

            <div className="p-3.5 rounded-xl border border-white/5 bg-white/[0.01] opacity-60">
              <div className="flex justify-between items-center text-[10px] font-bold">
                <span className="text-white uppercase">Pre-Sales Valuation Enquiry</span>
                <span className="text-text-muted font-mono uppercase bg-white/5 px-1.5 py-0.5 rounded">CLOSED</span>
              </div>
              <p className="text-[10px] text-text-secondary mt-1.5 leading-normal">Resolved account parameters check for Gilded Jade valuation estimate.</p>
              <span className="text-[8px] text-text-muted mt-2 block font-mono">July 15, 2026</span>
            </div>
          </div>

          <Link
            href="/support"
            className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-center text-xs font-bold text-white rounded-xl border border-white/10 transition-colors flex items-center justify-center gap-1"
          >
            <Ticket className="w-3.5 h-3.5" />
            File Support Ticket
          </Link>
        </aside>
      </div>
    </div>
  );
}
