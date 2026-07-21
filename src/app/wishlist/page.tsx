'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, Bell, ShoppingBag, ArrowRight } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';
import ProductCard from '@/components/ProductCard';

interface AccountListing {
  id: string;
  name: string;
  slug: string;
  level: number;
  rank: string;
  kd: number;
  popularity: number;
  uc: number;
  price: number;
  oldPrice: number;
  verified: boolean;
  featured: boolean;
  liveStock: boolean;
  tier: 'mythic' | 'legendary' | 'standard';
  region: string;
  images: string[];
  mythicSetsCount: number;
  gunSkinsCount: number;
  xsuitsCount: number;
  vehiclesCount: number;
  emotesCount: number;
  companionsCount: number;
  inventoryChips: string[];
  seller: {
    name: string;
    rating: number;
    responseTime: string;
    verified: boolean;
  };
  sold: boolean;
}

export default function WishlistPage() {
  const { items } = useWishlistStore();
  const [accounts, setAccounts] = useState<AccountListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/accounts')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAccounts(data.data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const savedAccounts = accounts.filter((a) => items.includes(a.id));

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 text-left">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
            <Heart className="w-8 h-8 text-purple-neon fill-current" />
            Saved Accounts
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            Track prices and inventory states for your favorited vault entries.
          </p>
        </div>

        {savedAccounts.length > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-purple-neon/20 bg-purple-neon/5 text-xs text-purple-neon font-bold uppercase tracking-wider">
            <Bell className="w-4 h-4 animate-bounce" />
            Price Drop Alerts Active
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-96 bg-white/[0.02] border border-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : savedAccounts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedAccounts.map((account) => (
            <ProductCard key={account.id} {...account} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center rounded-3xl glass-panel border border-white/5 max-w-lg mx-auto flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center text-text-muted">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-white font-display">Your Wishlist is Empty</h2>
          <p className="text-xs text-text-secondary max-w-xs leading-normal mx-auto">
            Explore the active marketplace, compare Glacier and X-Suit accounts, and tap the heart icon to save listings.
          </p>
          <Link
            href="/accounts"
            className="px-6 py-2.5 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 hover:brightness-110 transition-all mt-2"
          >
            Explore Listings
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
