'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, ShieldCheck, Zap, Heart, ArrowRightLeft, Share2, Star, CheckCircle2,
  Trophy, Flame, Sparkles, Volume2, VolumeX, Play
} from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCompareStore } from '@/store/compareStore';
import { useToastStore } from '@/store/toastStore';
import { getMediaUrl } from '@/utils/db';

export default function QuickViewModal() {
  const { quickViewAccount, setQuickViewAccount, openCheckout } = useUIStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { addItem, removeItem, isInCompare } = useCompareStore();
  const addToast = useToastStore((state) => state.addToast);

  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  if (!quickViewAccount) return null;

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
    region,
    images = [],
    videos = [],
    mythicSetsCount,
    gunSkinsCount,
    xsuitsCount,
    vehiclesCount,
    emotesCount,
    companionsCount,
    description,
    inventoryChips = [],
    seller
  } = quickViewAccount;

  const mediaList = [
    ...images.map((item) => ({
      type: 'image' as const,
      url: typeof item === 'string' ? item : item.url,
      thumbnail: typeof item === 'string' ? item : (item.thumbnail || item.url)
    })),
    ...videos.map((item) => ({
      type: 'video' as const,
      url: typeof item === 'string' ? item : item.url,
      thumbnail: typeof item === 'string' ? item : (item.thumbnail || item.poster || item.url)
    }))
  ];

  const isSaved = isInWishlist(id);
  const isCompared = isInCompare(id);
  const discountPercent = oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

  const currentMedia = mediaList[activeMediaIdx] || { type: 'image', url: typeof images[0] === 'string' ? images[0] : (images[0]?.url || '') };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setQuickViewAccount(null)}
          className="fixed inset-0 bg-black/80 backdrop-blur-xl"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-4xl glass-panel-elevated rounded-3xl overflow-hidden border border-white/10 shadow-2xl z-10 my-8 bg-bg-surface/95"
        >
          {/* Close button */}
          <button
            onClick={() => setQuickViewAccount(null)}
            className="absolute top-4 right-4 z-30 p-2.5 rounded-full bg-black/60 backdrop-blur-md text-white/80 hover:text-white hover:bg-black/90 transition-all border border-white/10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* LEFT: GALLERY PREVIEW */}
            <div className="relative bg-black/50 p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-white/5">
              <div className="relative aspect-square rounded-2xl overflow-hidden bg-bg-surface-2 border border-white/10">
                {currentMedia.type === 'video' ? (
                  <div className="relative w-full h-full">
                    <video
                      src={currentMedia.url}
                      className="w-full h-full object-cover"
                      autoPlay
                      loop
                      muted={isMuted}
                      playsInline
                    />
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="absolute bottom-3 right-3 p-2 rounded-full bg-black/60 backdrop-blur-md text-white"
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>
                ) : (
                  <img src={currentMedia.url} alt={name} className="w-full h-full object-cover" />
                )}
              </div>

              {/* Thumbnails row */}
              {mediaList.length > 1 && (
                <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-2 scrollbar-none">
                  {mediaList.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveMediaIdx(idx)}
                      className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                        activeMediaIdx === idx ? 'border-purple-neon scale-105' : 'border-white/10 opacity-60'
                      }`}
                    >
                      <img src={item.url} alt="" className="w-full h-full object-cover" />
                      {item.type === 'video' && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <Play className="w-3 h-3 text-white fill-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT: ACCOUNT SPECIFICATIONS & QUICK CHECKOUT */}
            <div className="p-6 md:p-8 flex flex-col justify-between space-y-6">
              <div>
                {/* Header Tags */}
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-3 py-1 rounded-full bg-purple-neon/10 border border-purple-neon/30 text-xs font-bold text-purple-neon uppercase tracking-wider">
                    {rank} · Level {level}
                  </span>
                  {verified && (
                    <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Escrow Verified
                    </span>
                  )}
                </div>

                <h2 className="text-xl md:text-2xl font-bold text-white font-display tracking-tight leading-tight">
                  {name}
                </h2>

                <p className="text-xs text-text-secondary mt-2 line-clamp-3 leading-relaxed">
                  {description}
                </p>

                {/* Inventory Chips */}
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {inventoryChips.map((chip, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-white/90 font-medium">
                      ✨ {chip}
                    </span>
                  ))}
                </div>

                {/* Specs Grid */}
                <div className="grid grid-cols-3 gap-3 my-6 p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-center">
                  <div>
                    <span className="text-[10px] text-text-muted uppercase font-mono block">K/D Ratio</span>
                    <span className="text-sm font-bold text-white font-numeric">{kd.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-text-muted uppercase font-mono block">UC Balance</span>
                    <span className="text-sm font-bold text-gold-accent font-numeric">{uc.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-text-muted uppercase font-mono block">Mythic Outfits</span>
                    <span className="text-sm font-bold text-purple-neon font-numeric">{mythicSetsCount} Sets</span>
                  </div>
                </div>

                {/* Seller info */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-purple-neon/20 border border-purple-neon/40 flex items-center justify-center font-bold text-purple-neon text-xs">
                      {seller.name[0]}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">{seller.name}</span>
                      <span className="text-[10px] text-text-muted">Response time: {seller.responseTime}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gold-accent font-bold">
                    <Star className="w-3.5 h-3.5 fill-gold-accent" /> {seller.rating}
                  </div>
                </div>
              </div>

              {/* Price & Actions */}
              <div className="pt-4 border-t border-white/5 space-y-4">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-xs text-text-muted uppercase font-mono block">Price</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-display font-extrabold text-white font-numeric">
                        ₹{price.toLocaleString('en-IN')}
                      </span>
                      {oldPrice > price && (
                        <span className="text-sm text-text-muted line-through font-numeric">
                          ₹{oldPrice.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleWishlist(id)}
                      className={`p-3 rounded-xl border transition-all ${
                        isSaved ? 'bg-rose-500/20 border-rose-500/50 text-rose-400' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${isSaved ? 'fill-rose-500' : ''}`} />
                    </button>
                    <button
                      onClick={() => {
                        if (isCompared) removeItem(id);
                        else addItem({ id, name, price, slug, image: getMediaUrl(images[0]), level, rank, kd, uc, mythicSetsCount, gunSkinsCount, xsuitsCount, vehiclesCount });
                      }}
                      className={`p-3 rounded-xl border transition-all ${
                        isCompared ? 'bg-purple-neon/20 border-purple-neon text-purple-neon' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                      }`}
                    >
                      <ArrowRightLeft className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={`/accounts/${slug}`}
                    className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-bold text-white text-center transition-all"
                  >
                    Full Page Specs
                  </a>
                  <button
                    onClick={() => {
                      setQuickViewAccount(null);
                      openCheckout(quickViewAccount);
                    }}
                    className="py-3 px-4 rounded-xl bg-gradient-to-r from-purple-neon to-purple-deep hover:from-purple-deep hover:to-purple-neon text-sm font-bold text-white text-center shadow-lg shadow-purple-neon/20 transition-all flex items-center justify-center gap-2"
                  >
                    <Zap className="w-4 h-4 fill-white" /> Buy Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
