'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Star, ShieldCheck, Heart, Eye, Zap } from 'lucide-react';
import { AccountListing, getMediaUrl } from '@/utils/db';
import { useWishlistStore } from '@/store/wishlistStore';
import { useUIStore } from '@/store/uiStore';
import { useToastStore } from '@/store/toastStore';

interface CompactProductCardProps {
  account: AccountListing;
}

export default function CompactProductCard({ account }: CompactProductCardProps) {
  const {
    id,
    name,
    price,
    oldPrice,
    images,
    level,
    uc,
    seller,
    rank,
    featured,
    verified,
    slug,
  } = account;

  const [isHovered, setIsHovered] = useState(false);
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const isWishlisted = useWishlistStore((state) => state.isInWishlist(id));
  const { setQuickViewAccount, openCheckout } = useUIStore();
  const addToast = useToastStore((state) => state.addToast);

  const mainImage = images && images.length > 0 ? getMediaUrl(images[0]) : '/assets/bgmi-tactical-squad.png';
  const discount = oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(id);
    addToast(
      isWishlisted ? 'Removed from saved wishlist' : 'Added to saved wishlist',
      isWishlisted ? 'info' : 'success'
    );
  };

  return (
    <div
      className="group relative w-[175px] sm:w-[200px] h-[340px] flex flex-col rounded-2xl overflow-hidden bg-[#121212] border border-white/10 hover:border-white/20 transition-all duration-300 shadow-md select-none shrink-0"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 1. MEDIA CONTAINER */}
      <div className="relative h-[130px] w-full bg-black/60 overflow-hidden">
        <img
          src={mainImage}
          alt={name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-transparent to-black/40 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-2 inset-x-2 flex items-center justify-between z-10 pointer-events-none">
          <div className="flex items-center gap-1">
            {featured && (
              <span className="px-1.5 py-0.5 rounded bg-[#D7A54D]/90 text-black text-[9px] font-extrabold uppercase tracking-wider">
                PRO
              </span>
            )}
            {verified && (
              <span className="p-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 backdrop-blur-md text-emerald-400">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
              </span>
            )}
          </div>

          {discount > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-[#F28C28] text-black text-[9px] font-extrabold">
              -{discount}%
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistClick}
          className={`absolute bottom-2 right-2 p-1.5 rounded-full backdrop-blur-md border transition-all z-10 ${
            isWishlisted
              ? 'bg-rose-500/90 border-rose-500 text-white'
              : 'bg-black/50 border-white/10 text-white/70 hover:text-white'
          }`}
          title="Save to Wishlist"
        >
          <Heart className={`w-3 h-3 ${isWishlisted ? 'fill-white' : ''}`} />
        </button>
      </div>

      {/* 2. CARD CONTENT AREA */}
      <div className="p-3 flex-1 flex flex-col justify-between space-y-2">
        <div>
          {/* Rank & Rating Row */}
          <div className="flex items-center justify-between text-[10px] text-[#A9A9A9] font-mono mb-1">
            <span className="truncate max-w-[100px] uppercase font-semibold text-[#D7A54D]">{rank}</span>
            <span className="flex items-center gap-0.5 text-white font-bold">
              <Star className="w-2.5 h-2.5 text-[#D7A54D] fill-[#D7A54D]" /> {seller?.rating || 4.9}
            </span>
          </div>

          {/* Title */}
          <Link
            href={`/accounts/${slug}`}
            className="text-xs font-bold text-white hover:text-[#D7A54D] line-clamp-1 transition-colors block"
            title={name}
          >
            {name}
          </Link>

          {/* Key Specs Row */}
          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-white/5 text-[10px] text-[#A9A9A9] font-mono">
            <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/5">
              Lvl {level}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/5 text-[#F28C28]">
              {uc} UC
            </span>
          </div>
        </div>

        {/* 3. PRICE & BUTTONS */}
        <div className="pt-2 border-t border-white/5">
          <div className="flex items-baseline justify-between mb-2">
            <div>
              <span className="text-sm font-bold text-white font-numeric tracking-tight">
                ₹{price.toLocaleString('en-IN')}
              </span>
              {oldPrice > price && (
                <span className="text-[10px] text-[#6B7280] line-through font-numeric block">
                  ₹{oldPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1">
            <button
              onClick={() => setQuickViewAccount(account)}
              className="col-span-1 p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white flex items-center justify-center transition-colors"
              title="Quick View"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => openCheckout(account)}
              className="col-span-3 py-2 px-2 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-[11px] font-bold shadow-sm transition-colors flex items-center justify-center gap-1"
            >
              <Zap className="w-3 h-3 fill-white" /> Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
