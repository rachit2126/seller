'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { Layers, ChevronLeft, ArrowRight } from 'lucide-react';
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

export default function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const resolvedParams = use(params);
  const [accounts, setAccounts] = useState<AccountListing[]>([]);
  const [filteredAccounts, setFilteredAccounts] = useState<AccountListing[]>([]);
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

  useEffect(() => {
    const category = resolvedParams.category.toLowerCase();
    let matches = accounts.filter((a) => !a.sold);

    if (category === 'glacier') {
      matches = matches.filter(
        (a) =>
          a.name.toLowerCase().includes('glacier') ||
          a.inventoryChips.some((chip) => chip.toLowerCase().includes('glacier'))
      );
    } else if (category === 'conqueror') {
      matches = matches.filter((a) => a.rank === 'Conqueror');
    } else if (category === 'mythic') {
      matches = matches.filter((a) => a.tier === 'mythic');
    } else if (category === 'xsuits') {
      matches = matches.filter(
        (a) =>
          a.name.toLowerCase().includes('x-suit') ||
          a.inventoryChips.some((chip) => chip.toLowerCase().includes('x-suit'))
      );
    }

    setFilteredAccounts(matches);
  }, [accounts, resolvedParams.category]);

  const categoryTitles: Record<string, string> = {
    glacier: 'Glacier specials',
    conqueror: 'Conqueror Tier archives',
    mythic: 'Mythic Wardrobe collections',
    xsuits: 'X-Suits Specials',
  };

  const title = categoryTitles[resolvedParams.category.toLowerCase()] || `${resolvedParams.category} listings`;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 text-left">
      <Link href="/collections" className="inline-flex items-center gap-1 text-xs text-text-secondary hover:text-white mb-6 uppercase tracking-wider font-semibold">
        <ChevronLeft className="w-4 h-4" />
        Back to Collections
      </Link>

      <div className="border-b border-white/5 pb-6 mb-8">
        <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2 capitalize">
          <Layers className="w-8 h-8 text-purple-neon" />
          {title}
        </h1>
        <p className="text-xs text-text-secondary mt-1">
          Showing {filteredAccounts.length} live verified match listings.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-96 bg-white/[0.02] border border-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : filteredAccounts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAccounts.map((account) => (
            <ProductCard key={account.id} {...account} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center rounded-3xl glass-panel border border-white/5 max-w-lg mx-auto flex flex-col items-center justify-center gap-4">
          <h2 className="text-lg font-bold text-white font-display">Sector Empty</h2>
          <p className="text-xs text-text-secondary max-w-xs leading-normal">
            No live verified listings match this collection currently. Visit the general browse catalog to check new updates.
          </p>
          <Link
            href="/accounts"
            className="px-6 py-2.5 bg-gradient-primary rounded-full text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1"
          >
            Explore marketplace
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
