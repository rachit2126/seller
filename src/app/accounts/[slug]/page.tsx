'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck, ArrowRightLeft, Heart, Clock, AlertCircle, Sparkles,
  ChevronLeft, ShoppingCart, MessageCircle, Share2, Info, Star, Check
} from 'lucide-react';
import { useCartStore, AVAILABLE_ADDONS } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCompareStore } from '@/store/compareStore';
import { useToastStore } from '@/store/toastStore';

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
  description: string;
  inventoryChips: string[];
  seller: {
    name: string;
    rating: number;
    responseTime: string;
    verified: boolean;
  };
  loginDetails: string;
  sold: boolean;
  views: number;
}

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [account, setAccount] = useState<AccountListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Cart, wishlist, compare integrations
  const { setAccount: setCartAccount, addons, addAddon, removeAddon } = useCartStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { addItem: addCompareItem, removeItem: removeCompareItem, isInCompare } = useCompareStore();
  const addToast = useToastStore((state) => state.addToast);

  // Social proof view count simulator
  const [viewCount, setViewCount] = useState(12);

  useEffect(() => {
    setViewCount(Math.floor(Math.random() * 8) + 9);

    // Fetch accounts
    fetch('/api/accounts')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          const found = data.data.find((a: any) => a.slug === resolvedParams.slug);
          setAccount(found || null);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [resolvedParams.slug]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 animate-pulse text-center">
        <div className="h-96 bg-white/[0.02] border border-white/5 rounded-3xl" />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="max-w-md mx-auto px-6 py-32 text-center flex flex-col items-center gap-4">
        <AlertCircle className="w-12 h-12 text-danger" />
        <h1 className="text-xl font-bold text-white">Vault Record Not Found</h1>
        <p className="text-xs text-text-secondary">This account may have been archived or purchased by another buyer.</p>
        <Link href="/accounts" className="px-6 py-2.5 bg-gradient-primary rounded-full text-xs font-bold text-white mt-4">
          Return to Marketplace
        </Link>
      </div>
    );
  }

  const isSaved = isInWishlist(account.id);
  const isCompared = isInCompare(account.id);

  const discountPercent = account.oldPrice > account.price ? Math.round(((account.oldPrice - account.price) / account.oldPrice) * 100) : 0;
  const emiCost = Math.round(account.price / 3);

  const handleBuyNow = () => {
    setCartAccount({
      id: account.id,
      name: account.name,
      price: account.price,
      slug: account.slug,
      image: account.images[0],
      kd: account.kd,
      rank: account.rank
    });
    addToast('Account added to vault cart!', 'success');
    router.push('/cart');
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    addToast('Product link copied to clipboard!', 'info');
  };

  // Mock inventory skins with rarity color coding
  const inventoryItems = [
    { name: 'M416 Glacier Lvl 7 (Max)', type: 'Weapon Skin', rarity: 'mythic' },
    { name: 'Yellow Pharaoh X-Suit Lvl 6', type: 'Outfit', rarity: 'mythic' },
    { name: 'AWM Glacier Lvl 4 (Kill Banner)', type: 'Weapon Skin', rarity: 'legendary' },
    { name: 'Tesla Roadster Gold edition', type: 'Vehicle Skin', rarity: 'mythic' },
    { name: 'Uzi Romantic Moments (Max)', type: 'Weapon Skin', rarity: 'legendary' },
    { name: 'Glacier UAZ Jeep', type: 'Vehicle Skin', rarity: 'legendary' },
    { name: 'Bape Yellow Hoodie Set', type: 'Outfit', rarity: 'epic' },
    { name: 'Yellow Mummy Outfit Set', type: 'Outfit', rarity: 'mythic' },
    { name: 'Companion Dog Max Level', type: 'Pet', rarity: 'epic' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-6 text-left">
      {/* Back button */}
      <Link href="/accounts" className="inline-flex items-center gap-1 text-xs text-text-secondary hover:text-white mb-6 uppercase tracking-wider font-semibold">
        <ChevronLeft className="w-4 h-4" />
        Back to Listings
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (60%) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Main Showcase Swiper */}
          <div className="rounded-3xl overflow-hidden glass-panel border border-white/5 bg-black/40 relative">
            <div className="aspect-[16/10] overflow-hidden">
              <img
                src={account.images[activeImageIdx]}
                alt={account.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Thumbnail Rails */}
            {account.images.length > 1 && (
              <div className="flex gap-2.5 p-4 bg-black/40 overflow-x-auto border-t border-white/5">
                {account.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-16 h-12 rounded-lg overflow-hidden border flex-shrink-0 transition-all ${
                      idx === activeImageIdx ? 'border-purple-neon scale-105 shadow-md shadow-purple-deep/20' : 'border-white/5 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="Preview" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Interactive Navigation Tabs */}
          <div className="border-b border-white/5 flex gap-6 overflow-x-auto font-display">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'inventory', label: '360° Inventory' },
              { id: 'seller', label: 'Seller & Delivery Details' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-sm font-bold uppercase tracking-wider relative transition-colors ${
                  activeTab === tab.id ? 'text-purple-neon' : 'text-text-secondary hover:text-white'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 inset-x-0 h-[2px] bg-purple-neon rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Tab Contents */}
          <div className="p-1">
            {activeTab === 'overview' && (
              <div className="flex flex-col gap-5">
                <div>
                  <h3 className="text-base font-bold text-white uppercase tracking-wider font-display">Account Description</h3>
                  <p className="text-sm text-text-secondary mt-2 leading-relaxed">{account.description}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mt-2 font-numeric">
                  <div className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl text-center">
                    <span className="text-[10px] text-text-muted uppercase tracking-wider block">Level</span>
                    <span className="text-base font-bold text-white block mt-1">{account.level}</span>
                  </div>
                  <div className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl text-center">
                    <span className="text-[10px] text-text-muted uppercase tracking-wider block">KD Ratio</span>
                    <span className="text-base font-bold text-white block mt-1">{account.kd.toFixed(2)}</span>
                  </div>
                  <div className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl text-center">
                    <span className="text-[10px] text-text-muted uppercase tracking-wider block">Popularity</span>
                    <span className="text-base font-bold text-white block mt-1">{(account.popularity / 1000).toFixed(0)}K</span>
                  </div>
                  <div className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl text-center">
                    <span className="text-[10px] text-text-muted uppercase tracking-wider block">UC Tokens</span>
                    <span className="text-base font-bold text-blue-glow block mt-1">{account.uc}</span>
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white uppercase tracking-wider font-display mb-3">Audited Item Chips</h3>
                  <div className="flex flex-wrap gap-2">
                    {account.inventoryChips.map((chip) => (
                      <span key={chip} className="text-xs px-3.5 py-1.5 rounded-full bg-purple-neon/10 border border-purple-neon/20 text-purple-neon font-semibold flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'inventory' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs text-text-secondary">Categorized by lobby rarity. Click inspect for screenshots.</span>
                  <span className="text-xs font-bold text-gold-accent flex items-center gap-1 uppercase tracking-wider">
                    Vault Certified Inventory
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {inventoryItems.map((item) => {
                    const rarityColor =
                      item.rarity === 'mythic'
                        ? 'border-gold-accent/40 bg-gold-accent/5 text-gold-accent'
                        : item.rarity === 'legendary'
                        ? 'border-purple-neon/40 bg-purple-neon/5 text-purple-neon'
                        : 'border-blue-glow/40 bg-blue-glow/5 text-blue-glow';

                    return (
                      <div key={item.name} className={`p-3.5 rounded-xl border text-left flex flex-col justify-between h-24 relative overflow-hidden ${rarityColor}`}>
                        <div className="absolute top-0 right-0 w-12 h-12 bg-white/[0.02] rounded-full blur-xl pointer-events-none" />
                        <div>
                          <span className="text-[9px] uppercase font-bold tracking-wider opacity-60 block">{item.type}</span>
                          <span className="text-xs font-bold block mt-1 line-clamp-2">{item.name}</span>
                        </div>
                        <span className="text-[8px] uppercase tracking-widest font-mono font-extrabold opacity-80 mt-2 block">
                          {item.rarity} tier
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'seller' && (
              <div className="flex flex-col gap-4 text-xs md:text-sm text-text-secondary leading-relaxed">
                <div>
                  <h4 className="text-white font-bold mb-1">Linkage Specifications</h4>
                  <p>This account is single-linked with a dummy Twitter account created specifically for this sale. Complete Google Play or Facebook linking slots are fully open for binding your personal accounts.</p>
                </div>
                <div className="border-t border-white/5 pt-4">
                  <h4 className="text-white font-bold mb-1">Escrow Delivery Agreement</h4>
                  <p>Upon payment, our administrative staff receives the verification details, changes coordinates, and holds the funds. You are given 24 hours to secure and lock the account. Payout is processed only after your confirmation signal.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (40% sticky) */}
        <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-28">
          {/* Price Card */}
          <div className="p-6 rounded-3xl glass-panel-elevated border border-purple-neon/15 flex flex-col gap-5 text-left relative overflow-hidden">
            {/* View counter badge */}
            <div className="absolute top-4 right-4 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/5 text-[10px] text-text-muted">
              <span className="w-1.5 h-1.5 rounded-full bg-danger animate-pulse" />
              {viewCount} players viewing
            </div>

            <div>
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider font-mono">Guaranteed Value</span>
              <div className="flex items-end gap-2 mt-1">
                <span className="text-2xl md:text-3xl font-bold font-numeric text-white leading-none">
                  ₹{account.price.toLocaleString('en-IN')}
                </span>
                {account.oldPrice > account.price && (
                  <span className="text-sm line-through text-text-muted mb-0.5">
                    ₹{account.oldPrice.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              {discountPercent > 0 && (
                <span className="text-[10px] font-bold text-success uppercase block mt-1">
                  SAVE ₹{(account.oldPrice - account.price).toLocaleString('en-IN')} ({discountPercent}% Discount Applied)
                </span>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-white/[0.01] border border-white/5 text-xs flex flex-col gap-1 text-text-secondary leading-normal">
              <span className="text-white font-bold font-numeric">Zero-Cost installment EMI</span>
              <span>Available for 3-month plans starting at <strong className="text-purple-neon">₹{emiCost.toLocaleString('en-IN')}/mo</strong>. Instant verification, no credit card lock required.</span>
            </div>

            {/* CTAs */}
            <div className="flex flex-col gap-2.5">
              {account.sold ? (
                <button
                  disabled
                  className="w-full py-4 rounded-full bg-white/5 text-text-muted text-xs font-bold uppercase tracking-wider cursor-not-allowed"
                >
                  Account Sold Out
                </button>
              ) : (
                <button
                  onClick={handleBuyNow}
                  className="w-full py-4 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 shadow-lg hover:shadow-purple-deep/30 transition-all hover-lift flex items-center justify-center gap-1.5"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Secure Checkout
                </button>
              )}

              <a
                href={`https://wa.me/919999999999?text=Hello%20VAULT-X%2C%20I%20am%20interested%20in%20inspecting%20listing%20ID%20${account.id}`}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3.5 rounded-full border border-white/10 hover:border-white/20 bg-white/5 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                Chat with Middleman Handler
              </a>
            </div>

            <div className="flex items-center justify-between border-t border-white/5 pt-4 text-xs">
              <button
                onClick={() => toggleWishlist(account.id)}
                className={`flex items-center gap-1 font-semibold transition-colors ${
                  isSaved ? 'text-purple-neon' : 'text-text-secondary hover:text-white'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                {isSaved ? 'Saved in Wishlist' : 'Add to Wishlist'}
              </button>

              <button
                onClick={(e) => {
                  e.preventDefault();
                  if (isCompared) {
                    removeCompareItem(account.id);
                  } else {
                    addCompareItem({
                      id: account.id,
                      name: account.name,
                      price: account.price,
                      slug: account.slug,
                      image: account.images[0],
                      level: account.level,
                      rank: account.rank,
                      kd: account.kd,
                      uc: account.uc,
                      mythicSetsCount: account.mythicSetsCount,
                      gunSkinsCount: account.gunSkinsCount,
                      xsuitsCount: account.xsuitsCount,
                      vehiclesCount: account.vehiclesCount
                    });
                  }
                }}
                className={`flex items-center gap-1 font-semibold transition-colors ${
                  isCompared ? 'text-blue-glow' : 'text-text-secondary hover:text-white'
                }`}
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                {isCompared ? 'Added to Compare' : 'Add to Compare'}
              </button>

              <button onClick={handleShare} className="flex items-center gap-1 font-semibold text-text-secondary hover:text-white transition-colors">
                <Share2 className="w-3.5 h-3.5" />
                Share Link
              </button>
            </div>
          </div>

          {/* Bundle Addons Checkboxes */}
          {!account.sold && (
            <div className="p-5 rounded-2xl glass-panel border border-white/5 text-left">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-display mb-3">Add-on Coverages</h4>
              <div className="flex flex-col gap-3">
                {AVAILABLE_ADDONS.map((addon) => {
                  const isChecked = addons.some((a) => a.id === addon.id);
                  return (
                    <button
                      key={addon.id}
                      onClick={() => (isChecked ? removeAddon(addon.id) : addAddon(addon.id))}
                      className={`p-3 rounded-xl border text-left flex items-start justify-between gap-3 transition-all ${
                        isChecked ? 'border-purple-neon bg-purple-neon/5' : 'border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex-1">
                        <span className="text-xs font-bold text-white block">{addon.name}</span>
                        <span className="text-[10px] text-text-secondary mt-1 block leading-normal">{addon.description}</span>
                      </div>
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <span className="text-xs font-numeric font-bold text-purple-neon">₹{addon.price}</span>
                        <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                          isChecked ? 'bg-purple-neon border-purple-neon text-white' : 'border-white/20'
                        }`}>
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Seller Card */}
          <div className="p-4 rounded-2xl glass-panel border border-white/5 flex items-center justify-between text-left">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-deep border border-purple-neon flex items-center justify-center font-bold text-white text-sm">
                {account.seller.name.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-white">{account.seller.name}</span>
                  {account.seller.verified && (
                    <span className="text-[8px] font-bold text-success uppercase bg-success/15 px-1 rounded">KYC</span>
                  )}
                </div>
                <div className="flex items-center gap-0.5 text-gold-accent mt-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-2.5 h-2.5 fill-current" />
                  ))}
                  <span className="text-[10px] text-text-secondary ml-1 font-mono">{account.seller.rating}</span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-text-muted uppercase tracking-wider block font-mono">Response Speed</span>
              <span className="text-xs font-bold text-success flex items-center gap-0.5 justify-end mt-0.5">
                <Clock className="w-3 h-3" />
                {account.seller.responseTime}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
