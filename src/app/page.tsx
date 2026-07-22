'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, ShieldCheck, Activity, Zap, Lock, Star, ChevronDown,
  ArrowRight, Trophy, Flame, Award,
  Clock, TrendingUp, Shield, Crown, Car, Crosshair, Layers, DollarSign, Target, Eye
} from 'lucide-react';
import VideoSlider from '@/components/VideoSlider';
import HeroSlider from '@/components/HeroSlider';
import FeaturedCoverflow from '@/components/FeaturedCoverflow';
import SandstormCanvas from '@/components/SandstormCanvas';
import HorizontalProductSlider from '@/components/HorizontalProductSlider';
import CompactProductCard from '@/components/CompactProductCard';
import CinematicBanner from '@/components/CinematicBanner';
import { useToastStore } from '@/store/toastStore';
import { useUIStore } from '@/store/uiStore';
import { AccountListing, getMediaUrl } from '@/utils/db';

export default function HomePage() {
  const [accounts, setAccounts] = useState<AccountListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const addToast = useToastStore((state) => state.addToast);
  const { openSellModal, openSearch, setQuickViewAccount, openCheckout } = useUIStore();

  // Live count-up state
  const [accountsSold, setAccountsSold] = useState(12430);
  const [onlineSellers, setOnlineSellers] = useState(482);
  const [avgDelivery, setAvgDelivery] = useState(18.5);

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

    const interval = setInterval(() => {
      setAccountsSold((prev) => prev + Math.floor(Math.random() * 2));
      setOnlineSellers((prev) => {
        const diff = Math.floor(Math.random() * 5) - 2;
        return Math.max(450, Math.min(520, prev + diff));
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // DATA ARRAYS FOR VARYING LAYOUTS
  const featuredAccounts = accounts.filter((a) => a.featured && !a.sold);
  const trendingAccounts = [...accounts].sort((a, b) => b.popularity - a.popularity).slice(0, 6);
  const glacierCollection = accounts.filter((a) =>
    a.inventoryChips.some((c) => c.toLowerCase().includes('glacier'))
  );
  const bestSellers = accounts.filter((a) => a.popularity > 250000);
  const spotlightHeroAccount = bestSellers[0] || accounts[0];
  const spotlightSubAccounts = bestSellers.slice(1, 4);

  const xsuitCollection = accounts.filter(
    (a) => a.xsuitsCount > 0 || a.inventoryChips.some((c) => c.toLowerCase().includes('x-suit'))
  );
  const gunCollection = accounts.filter(
    (a) =>
      a.gunSkinsCount >= 20 ||
      a.inventoryChips.some(
        (c) =>
          c.toLowerCase().includes('m416') ||
          c.toLowerCase().includes('akm') ||
          c.toLowerCase().includes('awm') ||
          c.toLowerCase().includes('lab')
      )
  );
  const conquerorAccounts = accounts.filter((a) => a.rank.toLowerCase().includes('conqueror'));

  const categoryTiles = [
    { title: 'Glacier Vault', count: '14 Items', href: '/collections/glacier', icon: Sparkles, color: 'text-cyan-400', bg: 'from-cyan-950/40 to-[#0C0C0C]' },
    { title: 'X-Suits Lobby', count: '8 Items', href: '/collections/xsuits', icon: Shield, color: 'text-amber-400', bg: 'from-amber-950/40 to-[#0C0C0C]' },
    { title: 'Conqueror Frames', count: '12 Items', href: '/collections/conqueror', icon: Award, color: 'text-[#D7A54D]', bg: 'from-[#D7A54D]/10 to-[#0C0C0C]' },
    { title: 'Level 70+ Max', count: '19 Items', href: '/collections/highlevel', icon: Target, color: 'text-purple-400', bg: 'from-purple-950/40 to-[#0C0C0C]' },
    { title: 'Budget Under ₹25k', count: '24 Items', href: '/accounts?maxPrice=25000', icon: DollarSign, color: 'text-emerald-400', bg: 'from-emerald-950/40 to-[#0C0C0C]' },
    { title: 'Mythic Fashion', count: '16 Items', href: '/collections/mythic', icon: Layers, color: 'text-rose-400', bg: 'from-rose-950/40 to-[#0C0C0C]' },
  ];

  const bentoCollections = [
    {
      title: 'Glacier Weapons Vault',
      count: '14 Listings',
      desc: 'M416 & AWM Ice hit effects and custom loot crates.',
      image: '/assets/bgmi-battlefield-explosion.png',
      href: '/collections/glacier',
      span: 'col-span-1 md:col-span-2',
    },
    {
      title: 'Conqueror Season Frames',
      count: '9 Listings',
      desc: 'High KD competitive frames from C1S3 to C2S5.',
      image: '/assets/bgmi-tactical-squad.png',
      href: '/collections/conqueror',
      span: 'col-span-1',
    },
    {
      title: 'Golden Pharaoh & BRDM Skins',
      count: '6 Listings',
      desc: 'Max level lobby entry animations & armored vehicle skins.',
      image: '/assets/bgmi-vehicle-brdm.png',
      href: '/collections/xsuits',
      span: 'col-span-1',
    },
    {
      title: 'Mythic Cosmetic Fashion',
      count: '21 Listings',
      desc: 'Full outfit collections and vehicle lab skins.',
      image: '/assets/bgmi-battlefield-explosion.png',
      href: '/collections/mythic',
      span: 'col-span-1 md:col-span-2',
    },
  ];

  const trustPillars = [
    {
      icon: Lock,
      title: 'Vault Escrow Protection',
      desc: 'Funds are securely locked in our vault and only released after your full verification and credentials unlinking.',
    },
    {
      icon: ShieldCheck,
      title: 'KYC Verified Sellers',
      desc: 'Every seller undergoes Aadhaar/PAN identity checks and video validation before listing luxury accounts.',
    },
    {
      icon: Zap,
      title: 'Instant Middleman Handover',
      desc: 'Automated middleman handlers ensure details handover and account ownership bindings under 15 minutes.',
    },
  ];

  const faqs = [
    {
      q: 'How does the escrow system protect me from recovery scams?',
      a: 'When you purchase an account, the funds are held safely by VAULT-X. You are given login credentials to inspect the inventory and update recovery methods. Payment is only released to the seller after you confirm full secure control.',
    },
    {
      q: 'What guarantees do I get with Vault-Shield Insurance?',
      a: 'Vault-Shield Insurance is an optional add-on that covers you against any future account reclaim attempts within 180 days. If a seller recovers the account, our dispute mediation retrieves 100% of your funds or replaces the listing.',
    },
    {
      q: 'Can I pay in monthly installments/EMIs?',
      a: 'Yes! During checkout, we support zero-cost EMI plans for 3 months using credit cards and selected UPI partners. Credentials are delivered instantly upon approval.',
    },
    {
      q: 'How long does the seller verification take?',
      a: 'Seller document validation takes less than 2 hours. Once verified, sellers gain the "Verified Seller" checkmark and instant payout permissions.',
    },
  ];

  return (
    <div className="relative overflow-hidden w-full bg-[#050505] text-white">
      <SandstormCanvas />

      {/* 1. HERO BANNER */}
      <HeroSlider />

      {/* 2. LIVE STATS TICKER */}
      <section className="py-8 bg-[#0C0C0C]/80 border-y border-white/10 relative z-10 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#121212] border border-white/10 flex items-center justify-center text-[#D7A54D]">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-display font-extrabold text-white block font-numeric">
                {accountsSold.toLocaleString()}
              </span>
              <span className="text-xs text-[#A9A9A9] uppercase tracking-widest font-mono">Accounts Delivered</span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4 md:border-x border-white/10 md:px-12">
            <div className="w-12 h-12 rounded-xl bg-[#121212] border border-white/10 flex items-center justify-center text-[#F28C28]">
              <Activity className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-2xl font-display font-extrabold text-white block font-numeric">
                {onlineSellers}
              </span>
              <span className="text-xs text-[#A9A9A9] uppercase tracking-widest font-mono">Live Certified Sellers</span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#121212] border border-white/10 flex items-center justify-center text-emerald-400">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-display font-extrabold text-white block font-numeric">
                {avgDelivery}m
              </span>
              <span className="text-xs text-[#A9A9A9] uppercase tracking-widest font-mono">Avg Handover Speed</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED ACCOUNTS (HORIZONTAL SLIDER) */}
      <HorizontalProductSlider
        title="Featured Accounts"
        badge="PRO SELLER"
        icon={Flame}
        href="/collections/featured"
        accounts={featuredAccounts}
        loading={loading}
      />

      {/* 7. PREMIUM VIDEO SHOWCASE BANNER */}
      <VideoSlider />

      {/* 8. RECENTLY ADDED (3D COVERFLOW CAROUSEL) */}
      <FeaturedCoverflow accounts={featuredAccounts} loading={loading} />

      {/* 9. WEAPON & SKIN VAULT (BENTO GRID) */}
      <section className="py-16 relative z-10 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <span className="text-xs font-mono font-bold text-[#D7A54D] uppercase tracking-widest">
            Curated Collectibles
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-extrabold text-white tracking-tight">
            Curated Bento Collections
          </h2>
          <p className="text-xs sm:text-sm text-[#A9A9A9]">
            Filter accounts by ultra-rare skins, X-Suits, Conqueror ranks, and inventory tiers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {bentoCollections.map((item, idx) => (
            <Link
              key={idx}
              href={item.href}
              className={`group relative rounded-3xl overflow-hidden glass-panel h-64 p-6 flex flex-col justify-end border border-white/10 hover:border-white/20 transition-all duration-500 ${item.span}`}
            >
              <div
                className="absolute inset-0 bg-cover bg-center opacity-30 group-hover:scale-108 group-hover:opacity-50 transition-all duration-700"
                style={{ backgroundImage: `url(${item.image})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/50 to-transparent" />

              <div className="relative z-10 text-left space-y-2">
                <span className="text-[10px] font-mono text-[#D7A54D] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#121212] border border-white/10 backdrop-blur-md inline-block">
                  {item.count}
                </span>
                <h3 className="text-xl font-bold text-white group-hover:text-[#D7A54D] transition-colors font-display">
                  {item.title}
                </h3>
                <p className="text-xs text-[#A9A9A9] leading-relaxed max-w-md">
                  {item.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 10. CATEGORY TILES (DISCOVERY CARDS) */}
      <section className="py-12 relative z-10 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="mb-6">
          <h3 className="text-lg sm:text-xl font-display font-extrabold text-white tracking-tight">
            Browse By Category
          </h3>
          <p className="text-xs text-[#A9A9A9]">Jump directly to your favorite BGMI inventory theme</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categoryTiles.map((cat, idx) => (
            <Link
              key={idx}
              href={cat.href}
              className={`p-4 rounded-2xl bg-gradient-to-b ${cat.bg} border border-white/10 hover:border-white/20 transition-all group flex flex-col justify-between h-28`}
            >
              <div className="flex items-center justify-between">
                <cat.icon className={`w-5 h-5 ${cat.color}`} />
                <span className="text-[10px] font-mono text-[#A9A9A9]">{cat.count}</span>
              </div>
              <div>
                <h4 className="text-xs font-bold text-white group-hover:text-[#D7A54D] transition-colors">
                  {cat.title}
                </h4>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* NEW SLIDER 1: X-SUIT COLLECTION */}
      <HorizontalProductSlider
        title="X-Suit Collection"
        badge="MAX LEVEL"
        icon={Shield}
        href="/collections/xsuits"
        accounts={xsuitCollection}
        loading={loading}
      />

      {/* 11. BEST SELLERS SPOTLIGHT SECTION (1 HERO CARD + 3 SIDE CARDS) */}
      {spotlightHeroAccount && (
        <section className="py-16 relative z-10 px-4 md:px-8 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs font-mono font-bold text-[#D7A54D] uppercase tracking-widest">
                Marketplace Spotlight
              </span>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight">
                Best Sellers Spotlight
              </h2>
            </div>
            <Link
              href="/accounts?sort=popularity"
              className="text-xs font-bold text-[#A9A9A9] hover:text-white transition-colors flex items-center gap-1 uppercase tracking-wider"
            >
              View Best Sellers →
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Spotlight Hero Large Card */}
            <div className="lg:col-span-2 relative rounded-3xl overflow-hidden bg-[#121212] border border-white/10 p-6 sm:p-8 flex flex-col justify-between group min-h-[380px]">
              <div
                className="absolute inset-0 bg-cover bg-center opacity-40 group-hover:scale-105 transition-transform duration-700"
                style={{
                  backgroundImage: `url(${
                    spotlightHeroAccount.images && spotlightHeroAccount.images.length > 0
                      ? getMediaUrl(spotlightHeroAccount.images[0])
                      : '/assets/bgmi-tactical-squad.png'
                  })`,
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent" />

              <div className="relative z-10 flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-[#D7A54D] text-black text-xs font-extrabold uppercase">
                  #1 Best Seller
                </span>
                <span className="px-3 py-1 rounded-full bg-black/60 border border-white/10 backdrop-blur-md text-xs font-bold text-white">
                  Lvl {spotlightHeroAccount.level} • {spotlightHeroAccount.uc} UC
                </span>
              </div>

              <div className="relative z-10 space-y-3 max-w-xl">
                <h3 className="text-2xl sm:text-3xl font-display font-extrabold text-white">
                  {spotlightHeroAccount.name}
                </h3>
                <p className="text-xs sm:text-sm text-[#A9A9A9] line-clamp-2">
                  {spotlightHeroAccount.description}
                </p>

                <div className="flex items-center gap-4 pt-2">
                  <div>
                    <span className="text-2xl font-bold text-white font-numeric">
                      ₹{spotlightHeroAccount.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <button
                    onClick={() => openCheckout(spotlightHeroAccount)}
                    className="px-6 py-3 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-xs font-bold text-white shadow-lg shadow-[#8B5CF6]/30 transition-all flex items-center gap-2"
                  >
                    <Zap className="w-4 h-4 fill-white" /> Buy Now
                  </button>
                  <button
                    onClick={() => setQuickViewAccount(spotlightHeroAccount)}
                    className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-white transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Side 3 Small Cards */}
            <div className="flex flex-col gap-4">
              {spotlightSubAccounts.map((subAcc) => (
                <div
                  key={subAcc.id}
                  className="p-4 rounded-2xl bg-[#121212] border border-white/10 hover:border-white/20 transition-all flex items-center gap-4 group"
                >
                  <img
                    src={
                      subAcc.images && subAcc.images.length > 0
                        ? getMediaUrl(subAcc.images[0])
                        : '/assets/bgmi-tactical-squad.png'
                    }
                    alt={subAcc.name}
                    className="w-20 h-20 rounded-xl object-cover shrink-0 border border-white/10"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-mono text-[#D7A54D] font-bold uppercase">{subAcc.rank}</span>
                    <h4 className="text-xs font-bold text-white truncate group-hover:text-[#D7A54D] transition-colors">
                      {subAcc.name}
                    </h4>
                    <span className="text-xs font-bold text-white block mt-1 font-numeric">
                      ₹{subAcc.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <button
                    onClick={() => openCheckout(subAcc)}
                    className="p-2.5 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors shrink-0"
                  >
                    <Zap className="w-4 h-4 fill-white" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* NEW SLIDER 2: GUN & WEAPON LAB COLLECTION */}
      <HorizontalProductSlider
        title="Gun & Weapon Lab Vault"
        badge="LAB SKINS"
        icon={Crosshair}
        href="/collections/guns"
        accounts={gunCollection}
        loading={loading}
      />

      {/* 12. PROMOTIONAL BANNER (VEHICLES & ARMORED BRDM) */}
      <CinematicBanner
        badge="Armored BRDM & Vehicle Skins"
        title="Dominate Combat with Rare UAZ & Sports Car Skins"
        subtitle="Exclusive inventory featuring Poseidon X-Suit, Glacier Jeep, and Armored BRDM drops."
        ctaText="View Vehicle Skins"
        ctaHref="/collections/vehicles"
        image="/assets/bgmi-vehicle-brdm.png"
      />

      {/* NEW SLIDER 3: CONQUEROR ACCOUNTS */}
      <HorizontalProductSlider
        title="Conqueror & High KD Accounts"
        badge="SEASON FRAMES"
        icon={Award}
        href="/collections/conqueror"
        accounts={conquerorAccounts}
        loading={loading}
      />

      {/* 13. TRUST PILLARS SECTION */}
      <section className="py-16 bg-[#0C0C0C] border-y border-white/10 relative z-10 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-mono font-bold text-[#D7A54D] uppercase tracking-widest">
              Unmatched Security
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-white tracking-tight">
              Why Gamers Trust VAULT-X
            </h2>
            <p className="text-xs sm:text-sm text-[#A9A9A9]">
              We eliminate peer-to-peer trading scams with automated middleman handlers and escrow locking.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {trustPillars.map((pillar, idx) => (
              <div
                key={idx}
                className="p-8 rounded-3xl bg-[#121212] border border-white/10 hover:border-white/20 transition-all duration-300 space-y-4 text-left"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-[#D7A54D]">
                  <pillar.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white font-display">{pillar.title}</h3>
                <p className="text-xs text-[#A9A9A9] leading-relaxed font-body">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 14. FAQ ACCORDION SECTION */}
      <section className="py-16 relative z-10 px-6 max-w-4xl mx-auto">
        <div className="text-center mb-12 space-y-2">
          <span className="text-xs font-mono font-bold text-[#D7A54D] uppercase tracking-widest">
            Common Questions
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-extrabold text-white tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-[#121212] border border-white/10 overflow-hidden transition-colors"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full p-6 text-left flex items-center justify-between gap-4 font-bold text-sm text-white"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#D7A54D] transition-transform duration-300 shrink-0 ${
                    activeFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <AnimatePresence>
                {activeFaq === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="p-6 pt-0 text-xs text-[#A9A9A9] leading-relaxed border-t border-white/5 font-body">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* 15. LUXURY FOOTER WITH BGMI ARTWORK OVERLAY */}
      <footer className="relative py-16 bg-[#050505] border-t border-white/10 overflow-hidden px-6">
        <div className="absolute inset-0 pointer-events-none z-0">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-15 filter blur-sm brightness-75 contrast-125"
            style={{ backgroundImage: 'url(/assets/bgmi-battlefield-explosion.png)' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/90 to-[#050505]/80" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-12 text-left">
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full border border-[#D7A54D] flex items-center justify-center bg-[#121212]">
                <span className="text-base font-display font-bold text-white">V</span>
              </div>
              <span className="font-display font-bold text-xl tracking-wider text-white">
                VAULT-<span className="text-[#D7A54D]">X</span> STORE
              </span>
            </Link>
            <p className="text-xs text-[#A9A9A9] max-w-md leading-relaxed">
              VAULT-X STORE is India&apos;s premier escrow protected gaming marketplace for buying and selling high-status BGMI accounts, Glacier weapon skins, and X-Suits.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={openSearch}
                className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-[#A9A9A9] hover:text-white font-semibold"
              >
                Search Catalog (Cmd+K)
              </button>
              <button
                onClick={openSellModal}
                className="px-4 py-2 rounded-full bg-[#8B5CF6] hover:bg-[#7C3AED] text-xs text-white font-bold shadow-md shadow-[#8B5CF6]/20 transition-all"
              >
                Sell Account
              </button>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white mb-4">Marketplace</h4>
            <div className="flex flex-col gap-2.5 text-xs text-[#A9A9A9]">
              <Link href="/accounts" className="hover:text-white transition-colors">
                Browse Accounts
              </Link>
              <Link href="/collections" className="hover:text-white transition-colors">
                Bento Collections
              </Link>
              <Link href="/collections/glacier" className="hover:text-white transition-colors">
                Glacier Specials
              </Link>
              <Link href="/collections/xsuits" className="hover:text-white transition-colors">
                X-Suits Lobby
              </Link>
              <Link href="/reviews" className="hover:text-white transition-colors">
                Customer Reviews
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white mb-4">Support & Security</h4>
            <div className="flex flex-col gap-2.5 text-xs text-[#A9A9A9]">
              <Link href="/faq" className="hover:text-white transition-colors">
                FAQ & Escrow Help
              </Link>
              <Link href="/support" className="hover:text-white transition-colors">
                24/7 Support Desk
              </Link>
              <Link href="/legal/terms" className="hover:text-white transition-colors">
                Terms of Service
              </Link>
              <Link href="/legal/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link href="/trust-safety" className="hover:text-white transition-colors">
                Trust & Guarantee
              </Link>
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between text-xs text-[#6B7280] font-mono text-center md:text-left gap-4">
          <span>&copy; {new Date().getFullYear()} VAULT-X STORE. All rights reserved.</span>
          <span>India&apos;s #1 Escrow Protected Gaming Marketplace.</span>
        </div>
      </footer>
    </div>
  );
}
