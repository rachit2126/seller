'use client';

import { useState, useRef, MouseEvent } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, ArrowRightLeft, Sparkles, ShieldCheck, Eye, ShoppingBag,
  Play, Pause, Volume2, VolumeX, Share2, Flame, Trophy, Zap, CheckCircle2,
  Maximize2, Crosshair, Star
} from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCompareStore } from '@/store/compareStore';
import { useUIStore } from '@/store/uiStore';
import { useToastStore } from '@/store/toastStore';
import { AccountListing, getMediaUrl } from '@/utils/db';

interface ProductCardProps {
  account: AccountListing;
}

export default function ProductCard({ account }: ProductCardProps) {
  const {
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
    images = [],
    videos = [],
    mythicSetsCount,
    gunSkinsCount,
    xsuitsCount,
    vehiclesCount,
    emotesCount,
    companionsCount,
    inventoryChips = [],
    seller,
    sold,
    views = 120
  } = account;

  // Combine images and videos into a single mixed gallery array
  const mediaList = [
    ...images.map((item) => ({
      type: 'image' as const,
      url: typeof item === 'string' ? item : item.url,
      thumbnail: typeof item === 'string' ? item : (item.thumbnail || item.url),
      alt: typeof item === 'string' ? name : (item.alt || name)
    })),
    ...videos.map((item) => ({
      type: 'video' as const,
      url: typeof item === 'string' ? item : item.url,
      thumbnail: typeof item === 'string' ? item : (item.thumbnail || item.poster || item.url),
      alt: typeof item === 'string' ? name : (item.title || name)
    }))
  ];

  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  // 3D Perspective Tilt state
  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0, mouseX: 50, mouseY: 50 });

  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { addItem, removeItem, isInCompare } = useCompareStore();
  const { setQuickViewAccount, openCheckout } = useUIStore();
  const addToast = useToastStore((state) => state.addToast);

  const isSaved = isInWishlist(id);
  const isCompared = isInCompare(id);

  const discountPercent = oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
  const monthlyEmi = Math.round(price / 3);

  // Handle 3D Mouse Motion
  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -8; // deg
    const rotateY = ((x - centerX) / centerX) * 8; // deg

    const mouseXPercent = (x / rect.width) * 100;
    const mouseYPercent = (y / rect.height) * 100;

    setTilt({ x: rotateX, y: rotateY, mouseX: mouseXPercent, mouseY: mouseYPercent });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setIsPlayingVideo(false);
    setTilt({ x: 0, y: 0, mouseX: 50, mouseY: 50 });
  };

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(id);
    addToast(
      isSaved ? `Removed from wishlist` : `Added ${name.slice(0, 20)}... to wishlist!`,
      isSaved ? 'info' : 'success'
    );
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isCompared) {
      removeItem(id);
      addToast('Removed from compare list', 'info');
    } else {
      addItem({
        id,
        name,
        price,
        slug,
        image: getMediaUrl(images[0]),
        level,
        rank,
        kd,
        uc,
        mythicSetsCount,
        gunSkinsCount,
        xsuitsCount,
        vehiclesCount
      });
      addToast('Added to comparison matrix', 'success');
    }
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/accounts/${slug}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      addToast('Account link copied to clipboard!', 'success');
    }
  };

  const currentMedia = mediaList[activeMediaIdx] || { type: 'image', url: images[0] || '' };

  const hasGlacier = inventoryChips.some((chip) => chip.toLowerCase().includes('glacier'));
  const hasXSuit = xsuitsCount > 0 || inventoryChips.some((chip) => chip.toLowerCase().includes('x-suit'));

  return (
    <div className="relative group perspective-1000">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(${isHovered ? 1.015 : 1}, ${isHovered ? 1.015 : 1}, 1)`,
          transition: isHovered ? 'transform 0.1s ease-out' : 'transform 0.4s ease-out',
        }}
        className="relative flex flex-col h-full rounded-2xl overflow-hidden border border-white/10 hover:border-white/20 bg-[#121212] shadow-xl transition-all duration-300"
      >

        {/* --- 1. MEDIA GALLERY HEADER --- */}
        <div className="relative aspect-[16/10] bg-black/60 overflow-hidden select-none">
          {/* Active Media rendering */}
          {currentMedia.type === 'video' ? (
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                src={currentMedia.url}
                className="w-full h-full object-cover"
                autoPlay={isHovered}
                loop
                muted={isMuted}
                playsInline
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMuted(!isMuted);
                }}
                className="absolute bottom-3 right-3 z-20 p-2 rounded-full bg-black/60 backdrop-blur-md text-white hover:bg-black/90 transition-colors"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          ) : (
            <img
              src={currentMedia.url}
              alt={name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}

          {/* Dark Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-bg-surface via-transparent to-black/50 pointer-events-none z-10" />

          {/* TOP BADGES ROW */}
          <div className="absolute top-3 inset-x-3 flex items-center justify-between z-20 pointer-events-none">
            <div className="flex items-center gap-1.5 flex-wrap">
              {featured && (
                <span className="px-2.5 py-1 rounded-full bg-gold-accent/20 border border-gold-accent/40 backdrop-blur-md text-[10px] font-bold text-gold-accent uppercase tracking-wider flex items-center gap-1">
                  <Star className="w-3 h-3 fill-gold-accent" /> Featured
                </span>
              )}
              {verified && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 backdrop-blur-md text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" /> Verified
                </span>
              )}
              {liveStock && (
                <span className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 backdrop-blur-md text-[10px] font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" /> LIVE
                </span>
              )}
            </div>

            {discountPercent > 0 && (
              <span className="px-2.5 py-0.5 rounded-md bg-gradient-to-r from-warm-gold to-orange-glow text-black font-mono text-[10px] font-extrabold tracking-wider shadow-md">
                -{discountPercent}%
              </span>
            )}
          </div>

          {/* FLOATING ACTION OVERLAY BUTTONS (Wishlist, Compare, Quick View, Share) */}
          <div className="absolute right-3 top-12 flex flex-col gap-2 z-20 opacity-90 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleWishlistClick}
              title={isSaved ? 'Remove Wishlist' : 'Add Wishlist'}
              className={`p-2.5 rounded-full backdrop-blur-xl border transition-all duration-300 ${
                isSaved
                  ? 'bg-rose-500/20 border-rose-500/50 text-rose-400 scale-110'
                  : 'bg-black/40 border-white/10 text-white/80 hover:text-white hover:bg-black/70 hover:scale-105'
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500' : ''}`} />
            </button>

            <button
              onClick={handleCompareClick}
              title={isCompared ? 'Remove Compare' : 'Compare Account'}
              className={`p-2.5 rounded-full backdrop-blur-xl border transition-all duration-300 ${
                isCompared
                  ? 'bg-purple-neon/30 border-purple-neon text-purple-neon scale-110'
                  : 'bg-black/40 border-white/10 text-white/80 hover:text-white hover:bg-black/70 hover:scale-105'
              }`}
            >
              <ArrowRightLeft className="w-4 h-4" />
            </button>

            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickViewAccount(account);
              }}
              title="Quick Preview"
              className="p-2.5 rounded-full bg-black/40 backdrop-blur-xl border border-white/10 text-white/80 hover:text-white hover:bg-black/70 hover:scale-105 transition-all"
            >
              <Eye className="w-4 h-4" />
            </button>

            <button
              onClick={handleShareClick}
              title="Share Account"
              className="p-2.5 rounded-full bg-black/40 backdrop-blur-xl border border-white/10 text-white/80 hover:text-white hover:bg-black/70 hover:scale-105 transition-all"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          {/* THUMBNAIL STRIP AT BOTTOM OF MEDIA HEADER */}
          {mediaList.length > 1 && (
            <div className="absolute bottom-2 inset-x-3 flex items-center justify-center gap-1.5 z-20 overflow-x-auto py-1 scrollbar-none">
              {mediaList.map((item, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveMediaIdx(idx);
                  }}
                  className={`relative w-8 h-8 rounded-md overflow-hidden border transition-all ${
                    activeMediaIdx === idx
                      ? 'border-purple-neon scale-110 shadow-lg shadow-purple-neon/50'
                      : 'border-white/20 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={item.url} alt="" className="w-full h-full object-cover" />
                  {item.type === 'video' && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Play className="w-2.5 h-2.5 text-white fill-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* --- 2. CARD CONTENT SECTION --- */}
        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
          <div>
            {/* RANK & TIER PILL ROW */}
            <div className="flex items-center justify-between text-xs text-text-secondary mb-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-purple-neon font-semibold flex items-center gap-1">
                <Trophy className="w-3 h-3 text-gold-accent" /> {rank} · LVL {level}
              </span>
              <span className="text-[11px] text-text-muted font-mono">{region}</span>
            </div>

            {/* TITLE */}
            <Link href={`/accounts/${slug}`} className="block group/title">
              <h3 className="text-base font-bold text-white line-clamp-1 group-hover/title:text-purple-neon transition-colors font-display tracking-tight">
                {name}
              </h3>
            </Link>

            {/* SPECIAL INVENTORY BADGES (Glacier / X-Suit) */}
            <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
              {hasGlacier && (
                <span className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/30 text-[10px] font-bold text-blue- glow flex items-center gap-1">
                  <Zap className="w-2.5 h-2.5 text-blue-glow" /> M416 Glacier Max
                </span>
              )}
              {hasXSuit && (
                <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-[10px] font-bold text-gold-accent flex items-center gap-1">
                  <Flame className="w-2.5 h-2.5 text-gold-accent" /> {xsuitsCount} X-Suit
                </span>
              )}
              <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-semibold text-text-secondary">
                {mythicSetsCount} Mythics
              </span>
              <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-semibold text-text-secondary">
                {gunSkinsCount} Lab Guns
              </span>
            </div>

            {/* GRID OF COMPREHENSIVE ATTRIBUTES */}
            <div className="grid grid-cols-4 gap-2 my-4 p-3 rounded-2xl bg-white/[0.02] border border-white/5 text-center">
              <div>
                <span className="text-[10px] text-text-muted uppercase font-mono block">K/D</span>
                <span className="text-xs font-bold text-white font-numeric">{kd.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-[10px] text-text-muted uppercase font-mono block">UC</span>
                <span className="text-xs font-bold text-gold-accent font-numeric">{uc.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[10px] text-text-muted uppercase font-mono block">Pop.</span>
                <span className="text-xs font-bold text-purple-neon font-numeric">{(popularity / 1000).toFixed(0)}k</span>
              </div>
              <div>
                <span className="text-[10px] text-text-muted uppercase font-mono block">Skins</span>
                <span className="text-xs font-bold text-blue-glow font-numeric">{gunSkinsCount}</span>
              </div>
            </div>

            {/* SELLER PROFILES & TRUST LINE */}
            <div className="flex items-center justify-between text-xs pt-1 border-t border-white/5 text-text-secondary">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-full bg-purple-neon/20 border border-purple-neon/40 flex items-center justify-center text-[10px] font-bold text-purple-neon">
                  {seller.name[0]}
                </div>
                <span className="text-xs font-medium text-white/90">{seller.name}</span>
                {seller.verified && <CheckCircle2 className="w-3.5 h-3.5 text-blue-glow fill-blue-glow/20" />}
              </div>
              <span className="text-[11px] text-text-muted font-mono flex items-center gap-1">
                <Star className="w-3 h-3 text-gold-accent fill-gold-accent" /> {seller.rating}
              </span>
            </div>
          </div>

          {/* --- 3. PRICE & ACTION BUTTONS --- */}
          <div className="pt-3 border-t border-white/5 space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-display font-extrabold text-white font-numeric tracking-tight">
                    ₹{price.toLocaleString('en-IN')}
                  </span>
                  {oldPrice > price && (
                    <span className="text-xs text-text-muted line-through font-numeric">
                      ₹{oldPrice.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-text-muted block">EMI from ₹{monthlyEmi.toLocaleString('en-IN')}/mo</span>
              </div>

              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Instant Transfer
              </span>
            </div>

            {/* BUTTON ROW: View Details + Buy Now */}
            <div className="grid grid-cols-2 gap-2">
              <Link
                href={`/accounts/${slug}`}
                className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white text-center transition-all duration-200 flex items-center justify-center gap-1.5 group/btn"
              >
                View Details
              </Link>

              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  openCheckout(account);
                }}
                className="py-2.5 px-3 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-xs font-bold text-white text-center shadow-md shadow-[#8B5CF6]/20 transition-all duration-200 flex items-center justify-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5 fill-white text-white" /> Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
