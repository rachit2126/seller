'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart, ArrowRightLeft, Sparkles, ShieldCheck, Eye, EyeOff, ShoppingBag } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCompareStore } from '@/store/compareStore';
import { useCartStore } from '@/store/cartStore';

interface Seller {
  name: string;
  rating: number;
  responseTime: string;
  verified: boolean;
}

interface ProductCardProps {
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
  seller: Seller;
  sold: boolean;
}

export default function ProductCard({
  id,
  name,
  slug,
  level,
  rank,
  kd,
  popularity,
  uc,
  price,
  oldPrice,
  verified,
  featured,
  liveStock,
  tier,
  region,
  images,
  mythicSetsCount,
  gunSkinsCount,
  xsuitsCount,
  vehiclesCount,
  emotesCount,
  companionsCount,
  inventoryChips,
  seller,
  sold
}: ProductCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { addItem, removeItem, isInCompare } = useCompareStore();
  const { setAccount } = useCartStore();

  const isSaved = isInWishlist(id);
  const isCompared = isInCompare(id);

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const discountPercent = oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const monthlyEmi = Math.round(price / 3);

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isCompared) {
      removeItem(id);
    } else {
      addItem({
        id,
        name,
        price,
        slug,
        image: images[0],
        level,
        rank,
        kd,
        uc,
        mythicSetsCount,
        gunSkinsCount,
        xsuitsCount,
        vehiclesCount
      });
    }
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(id);
  };

  return (
    <div className="relative group">
      {/* Glow aura behind card */}
      <div className={`absolute -inset-0.5 rounded-2xl bg-gradient-primary opacity-0 transition-opacity duration-500 blur-lg -z-10 ${
        isHovered ? 'opacity-25' : ''
      }`} />

      <div
        ref={cardRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        className="relative flex flex-col h-full rounded-2xl glass-panel overflow-hidden transition-all duration-300 hover:border-white/15"
      >
        {/* Media Gallery / Autoplay Muted Image slider */}
        <div className="relative aspect-[16/10] bg-black/40 overflow-hidden select-none">
          {images.length > 0 ? (
            <img
              src={images[currentImageIndex]}
              alt={name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-bg-surface-2 flex items-center justify-center text-text-muted">
              No Preview Media
            </div>
          )}

          {/* Quick-dot image slider indicator */}
          {images.length > 1 && (
            <div className="absolute bottom-3 inset-x-0 flex justify-center gap-1.5 z-10">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setCurrentImageIndex(idx);
                  }}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    idx === currentImageIndex ? 'w-4 bg-purple-neon' : 'bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Top Badges */}
          <div className="absolute top-3 inset-x-3 flex items-start justify-between z-10 pointer-events-none">
            <div className="flex flex-col gap-1.5 items-start">
              {featured && (
                <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-neon text-white text-[9px] font-bold uppercase tracking-widest shadow-md">
                  <Sparkles className="w-2.5 h-2.5" />
                  Featured
                </span>
              )}
              {verified && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-success/20 text-success border border-success/30 text-[9px] font-bold uppercase tracking-widest backdrop-blur-md">
                  <ShieldCheck className="w-2.5 h-2.5" />
                  Verified
                </span>
              )}
              {liveStock && !sold ? (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-success text-black text-[9px] font-bold uppercase tracking-widest">
                  Live
                </span>
              ) : sold ? (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-danger text-white text-[9px] font-bold uppercase tracking-widest">
                  Sold Out
                </span>
              ) : null}
            </div>

            {/* Rarity Tier Label */}
            {tier === 'mythic' && (
              <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-gold-accent to-yellow-500 text-black text-[9px] font-extrabold uppercase tracking-widest shadow-md flex items-center gap-1">
                Mythic Tier
              </span>
            )}
          </div>

          {/* Compare & Wishlist Quick Buttons */}
          <div className="absolute right-3 bottom-3 flex flex-col gap-2 z-10">
            <button
              onClick={handleWishlistClick}
              className={`p-2 rounded-full backdrop-blur-md border transition-all ${
                isSaved
                  ? 'bg-purple-neon text-white border-purple-neon shadow-lg shadow-purple-deep/30'
                  : 'bg-black/50 text-white border-white/10 hover:border-white/30'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={handleCompareClick}
              className={`p-2 rounded-full backdrop-blur-md border transition-all ${
                isCompared
                  ? 'bg-blue-glow text-white border-blue-glow shadow-lg shadow-blue-deep/30'
                  : 'bg-black/50 text-white border-white/10 hover:border-white/30'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Content Section */}
        <Link href={`/accounts/${slug}`} className="flex-1 p-4 flex flex-col justify-between">
          <div>
            {/* Header / ID */}
            <div className="flex items-center justify-between text-[11px] text-text-muted font-semibold tracking-wider uppercase">
              <span>{region}</span>
              <span>LVL {level}</span>
            </div>

            <h3 className="text-sm font-bold text-white mt-1.5 line-clamp-1 group-hover:text-purple-neon transition-colors duration-200">
              {name}
            </h3>

            {/* HUD-style Stats Grid */}
            <div className="grid grid-cols-3 gap-2 mt-3 p-2 bg-white/[0.02] border border-white/5 rounded-xl font-numeric text-center">
              <div>
                <span className="text-[9px] text-text-muted uppercase tracking-wider block">Rank</span>
                <span className="text-xs font-bold text-white truncate block">{rank}</span>
              </div>
              <div className="border-x border-white/5">
                <span className="text-[9px] text-text-muted uppercase tracking-wider block">K/D</span>
                <span className="text-xs font-bold text-white block">{kd.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-[9px] text-text-muted uppercase tracking-wider block">UC Bal.</span>
                <span className="text-xs font-bold text-blue-glow block">{uc}</span>
              </div>
            </div>

            {/* Inventory Preview Row */}
            <div className="flex flex-wrap gap-1.5 mt-3.5">
              {mythicSetsCount > 0 && (
                <span className="text-[9px] px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold">
                  {mythicSetsCount} Mythic
                </span>
              )}
              {xsuitsCount > 0 && (
                <span className="text-[9px] px-2 py-0.5 rounded bg-purple-neon/10 border border-purple-neon/20 text-purple-neon font-bold">
                  {xsuitsCount} X-Suit
                </span>
              )}
              {gunSkinsCount > 0 && (
                <span className="text-[9px] px-2 py-0.5 rounded bg-blue-glow/10 border border-blue-glow/20 text-blue-glow font-bold">
                  {gunSkinsCount} Lab Guns
                </span>
              )}
              {vehiclesCount > 0 && (
                <span className="text-[9px] px-2 py-0.5 rounded bg-success/10 border border-success/20 text-success font-bold">
                  {vehiclesCount} Cars
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-white/5 flex items-end justify-between">
            {/* Price Block */}
            <div className="text-left">
              {oldPrice > price && (
                <span className="text-xs line-through text-text-muted block">
                  ₹{oldPrice.toLocaleString('en-IN')}
                </span>
              )}
              <div className="flex items-center gap-1.5">
                <span className="text-base font-numeric font-bold text-white">
                  ₹{price.toLocaleString('en-IN')}
                </span>
                {discountPercent > 0 && (
                  <span className="text-[10px] font-extrabold text-success uppercase">
                    {discountPercent}% OFF
                  </span>
                )}
              </div>
              <span className="text-[9px] text-text-muted block">
                or EMI from ₹{monthlyEmi.toLocaleString('en-IN')}/mo
              </span>
            </div>

            {/* CTA action */}
            {sold ? (
              <button
                disabled
                className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-text-muted text-[11px] font-bold uppercase tracking-wider cursor-not-allowed"
              >
                Sold Out
              </button>
            ) : (
              <span
                className="px-3.5 py-2 rounded-lg bg-white/[0.04] group-hover:bg-gradient-primary group-hover:text-white border border-white/5 group-hover:border-transparent text-xs font-bold text-text-secondary transition-all flex items-center gap-1.5 shadow"
              >
                Inspect
                <ShoppingBag className="w-3.5 h-3.5" />
              </span>
            )}
          </div>
        </Link>
      </div>
    </div>
  );
}
