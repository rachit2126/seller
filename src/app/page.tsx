'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, ShieldCheck, DollarSign, Activity, Award, Zap, Lock,
  ShieldAlert, Star, ChevronDown, Send, ArrowRight, Trophy, Play, Pause, Volume2, VolumeX
} from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import VideoSlider from '@/components/VideoSlider';
import HeroSlider from '@/components/HeroSlider';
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
  inventoryChips: string[];
  seller: {
    name: string;
    rating: number;
    responseTime: string;
    verified: boolean;
  };
  sold: boolean;
}

export default function HomePage() {
  const [accounts, setAccounts] = useState<AccountListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const addToast = useToastStore((state) => state.addToast);

  // Live count-up state
  const [accountsSold, setAccountsSold] = useState(12430);
  const [onlineSellers, setOnlineSellers] = useState(482);
  const [avgDelivery, setAvgDelivery] = useState(18.5);

  useEffect(() => {
    // Fetch accounts
    fetch('/api/accounts')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAccounts(data.data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));

    // Gamify home page counters
    const interval = setInterval(() => {
      setAccountsSold((prev) => prev + Math.floor(Math.random() * 2));
      setOnlineSellers((prev) => {
        const diff = Math.floor(Math.random() * 5) - 2;
        return Math.max(450, Math.min(520, prev + diff));
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const featuredAccounts = accounts.filter((a) => a.featured && !a.sold);

  const categories = [
    { name: 'Glacier Specials', count: '12 Accounts', desc: 'M416 & AWM Ice Skins', image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=300', href: '/collections/glacier' },
    { name: 'Conqueror Tier', count: '8 Accounts', desc: 'Rare lobby entrance & frames', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=300', href: '/collections/conqueror' },
    { name: 'X-Suits Lobby', count: '5 Accounts', desc: 'Pharaoh & Poseidon Max level', image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=300', href: '/collections/xsuits' },
    { name: 'Mythic Outfits', count: '19 Accounts', desc: 'Elite cosmetic collections', image: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=300', href: '/collections/mythic' },
  ];

  const trustPillars = [
    { icon: Lock, title: 'Vault Escrow Protected', desc: 'Funds are securely locked in our vault and only released after your full verification and credentials unlinking.' },
    { icon: ShieldCheck, title: 'KYC Verified Sellers', desc: 'Every seller undergoes Aadhaar/PAN identity checks and video validation before listing luxury accounts.' },
    { icon: Zap, title: 'Guaranteed Delivery', desc: 'Our automated middleman handlers ensure details handover and account ownership bindings under 30 minutes.' },
  ];

  const faqs = [
    { q: 'How does the escrow system protect me from recovery scams?', a: 'When you purchase an account, the funds are held by VAULT-X. You are given the login credentials to inspect the inventory and update recovery methods. The payment is only released to the seller after you confirm full secure control. If the account is reclaimed or coordinates are incorrect, we return 100% of your funds.' },
    { q: 'What guarantees do I get with the Vault-Shield Insurance?', a: 'Vault-Shield Insurance is an optional add-on that covers you against any future account reclaim attempts. If a seller recovers the account via original recovery documents within 180 days, our dispute mediation retrieves your funds or replaces the listing.' },
    { q: 'Can I pay in monthly installments/EMIs?', a: 'Yes! During checkout, we support zero-cost EMI plans for 3 months using credit cards and selected UPI partners. The account credentials are delivered instantly upon approval of the first installment payment.' },
    { q: 'How long does the KYC seller validation take?', a: 'Seller document validation takes less than 2 hours. Once verified, sellers gain the "Verified Seller" checkmark and can post unlimited listings with instant payout permissions.' },
  ];

  return (
    <div className="relative overflow-hidden w-full">
      {/* 1. HERO SLIDER */}
      <HeroSlider />

      {/* 2. LIVE STATS TICKER */}
      <section className="py-12 bg-black/40 border-y border-white/5 relative z-10">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-neon/10 border border-purple-neon/20 flex items-center justify-center text-purple-neon">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <span className="text-3xl font-display font-bold text-white block font-numeric">
                {accountsSold.toLocaleString()}
              </span>
              <span className="text-xs text-text-secondary uppercase tracking-widest font-mono">Accounts Delivered</span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4 md:border-x border-white/5 md:px-12">
            <div className="w-12 h-12 rounded-2xl bg-blue-glow/10 border border-blue-glow/20 flex items-center justify-center text-blue-glow">
              <Activity className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-3xl font-display font-bold text-white block font-numeric">
                {onlineSellers}
              </span>
              <span className="text-xs text-text-secondary uppercase tracking-widest font-mono">Live Certified Sellers</span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-success/10 border border-success/20 flex items-center justify-center text-success">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-3xl font-display font-bold text-white block font-numeric">
                {avgDelivery}m
              </span>
              <span className="text-xs text-text-secondary uppercase tracking-widest font-mono">Avg Handover Speed</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED COLLECTION */}
      <section className="py-20 relative z-10 px-6 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10">
          <div>
            <h2 className="text-2xl md:text-4xl font-display font-bold text-white">
              Featured Luxury Listings
            </h2>
            <p className="text-sm text-text-secondary mt-2">
              Hand-picked verified premium inventories currently open for bidding.
            </p>
          </div>
          <Link href="/accounts" className="text-xs font-bold text-purple-neon hover:text-white mt-4 md:mt-0 transition-colors flex items-center gap-1 uppercase tracking-wider">
            View All accounts ({accounts.length})
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="h-[380px] rounded-2xl bg-white/[0.02] border border-white/5 animate-pulse" />
            ))}
          </div>
        ) : featuredAccounts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredAccounts.map((account) => (
              <ProductCard key={account.id} {...account} />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center rounded-2xl bg-white/[0.01] border border-white/5">
            <span className="text-sm text-text-secondary block">No featured accounts available.</span>
          </div>
        )}
      </section>

      {/* 4. ACCOUNT CATEGORIES GRID */}
      <section className="py-20 bg-white/[0.01] border-y border-white/5 relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h2 className="text-2xl md:text-4xl font-display font-bold text-white">
              Skins & Archive Categories
            </h2>
            <p className="text-sm text-text-secondary mt-2">
              Browse accounts filtered by specific mythic collectibles and tier configurations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link key={cat.name} href={cat.href} className="group relative rounded-2xl overflow-hidden glass-panel h-64 flex flex-col justify-end p-5 border border-white/5 hover:border-purple-neon/40 transition-all">
                {/* Background image preview */}
                <div className="absolute inset-0 bg-cover bg-center opacity-30 group-hover:scale-105 group-hover:opacity-40 transition-all duration-500" style={{ backgroundImage: `url(${cat.image})` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-bg-void via-bg-void/40 to-transparent" />

                <div className="relative z-10 text-left">
                  <span className="text-[10px] font-mono text-purple-neon font-bold uppercase tracking-wider block">{cat.count}</span>
                  <h3 className="text-lg font-bold text-white mt-1 group-hover:text-purple-neon transition-colors">{cat.name}</h3>
                  <p className="text-xs text-text-secondary mt-1">{cat.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE US (TRUST PILLARS) */}
      <section className="py-20 relative z-10 px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-16">
          <h2 className="text-2xl md:text-4xl font-display font-bold text-white">
            Uncompromising Safety Layer
          </h2>
          <p className="text-sm text-text-secondary mt-2">
            Direct account trading is full of risks. Here is how VAULT-X establishes bulletproof trading security.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {trustPillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div key={idx} className="p-6 rounded-2xl glass-panel text-left flex flex-col items-start gap-4 border border-white/5 hover-lift">
                <div className="w-10 h-10 rounded-xl bg-purple-neon/10 border border-purple-neon/20 flex items-center justify-center text-purple-neon">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">{pillar.title}</h3>
                <p className="text-sm text-text-secondary leading-relaxed">{pillar.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. VIDEO SHOWCASE SLIDER */}
      <section className="py-20 bg-white/[0.01] border-y border-white/5 relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl md:text-4xl font-display font-bold text-white">
                Cinematic Inventory Showcase
              </h2>
              <p className="text-sm text-text-secondary mt-2">
                Watch verified video previews of luxury account weapon effects and exclusive emotes.
              </p>
            </div>
          </div>

          <VideoSlider />
        </div>
      </section>

      {/* 7. PRICING TRANSPARENCY TEASER */}
      <section className="py-20 relative z-10 px-6 max-w-6xl mx-auto">
        <div className="p-8 md:p-12 rounded-3xl glass-panel-elevated border border-purple-neon/20 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1 text-left">
            <span className="text-xs font-mono text-purple-neon font-bold uppercase tracking-wider block">Zero hidden fees</span>
            <h2 className="text-2xl md:text-4xl font-display font-bold text-white mt-2">
              Fair & Transparent Pricing
            </h2>
            <p className="text-sm text-text-secondary mt-4 leading-relaxed">
              We charge a flat 5% buyer-safety escrow commission. No hidden transaction rates, no inflated platform markups. Compare skins valuation instantly using our dynamic pricing guides.
            </p>
            <div className="flex flex-wrap gap-6 mt-8">
              <div>
                <span className="text-sm text-text-muted block font-mono">STANDARD LISTING</span>
                <span className="text-xl font-bold text-white font-numeric">FREE</span>
              </div>
              <div className="border-l border-white/10 pl-6">
                <span className="text-sm text-text-muted block font-mono">BUYER COMMISSION</span>
                <span className="text-xl font-bold text-success font-numeric">5% Flat</span>
              </div>
              <div className="border-l border-white/10 pl-6">
                <span className="text-sm text-text-muted block font-mono">SELLER WITHDRAWALS</span>
                <span className="text-xl font-bold text-blue-glow font-numeric">Instant UPI</span>
              </div>
            </div>
            <Link
              href="/pricing-guide"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-neon hover:text-white uppercase tracking-wider mt-8 transition-colors"
            >
              Verify UC & Accounts Price Standards
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Graphical Gauge Widget */}
          <div className="w-full max-w-[300px] p-6 rounded-2xl bg-white/[0.02] border border-white/5 text-center flex-shrink-0 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-neon/5 rounded-full blur-2xl pointer-events-none" />
            <span className="text-[10px] text-text-muted font-mono uppercase block">VAULT VALUE BAROMETER</span>
            {/* Speedometer placeholder */}
            <div className="relative w-40 h-20 mx-auto mt-4 overflow-hidden">
              <div className="absolute inset-0 rounded-t-full border-[10px] border-white/10" />
              <div className="absolute inset-0 rounded-t-full border-[10px] border-purple-neon rotate-45 transform origin-bottom" />
              <div className="absolute bottom-0 inset-x-0 text-center font-numeric font-extrabold text-white text-lg">
                84%
              </div>
            </div>
            <span className="text-xs font-bold text-success block mt-3">High Status / Low Risk</span>
            <p className="text-[10px] text-text-secondary mt-1">Valuation rating determined by active lob-skins rarity algorithms.</p>
          </div>
        </div>
      </section>

      {/* 8. TESTIMONIALS */}
      <section className="py-20 bg-white/[0.01] border-t border-white/5 relative z-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center max-w-xl mx-auto mb-16">
            <h2 className="text-2xl md:text-4xl font-display font-bold text-white">
              Vouched by Real Players
            </h2>
            <p className="text-sm text-text-secondary mt-2">
              Over 12,000 gaming trades successfully executed with zero disputes. Here is what they say.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Rohan Sharma', text: 'Bought a Glacier Max account here. The middleman/escrow service took less than 30 minutes to verify. Absolutely clean.', item: 'Mythic Glacier M416 Account' },
              { name: 'Arjun Mehta', text: 'Sold my C1S1 Ace account in 1 day! Payout was processed to my UPI instantly after the buyer verified the details. Seamless KYC.', item: 'Seller Account Payout' },
              { name: 'Deepak Rao', text: 'Excellent UI and great support. The comparison drawer is very handy to pick between Poseidon and Pharaoh X-suits.', item: 'X-Suit Tier Account' }
            ].map((rev, idx) => (
              <div key={idx} className="p-6 rounded-2xl glass-panel border border-white/5 text-left relative flex flex-col justify-between h-48">
                <div>
                  <div className="flex gap-0.5 text-gold-accent">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed mt-3.5 italic">
                    &ldquo;{rev.text}&rdquo;
                  </p>
                </div>
                <div className="mt-4 pt-3.5 border-t border-white/5 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-white block">{rev.name}</span>
                    <span className="text-[10px] text-text-muted">{rev.item}</span>
                  </div>
                  <span className="text-[9px] uppercase font-bold text-success px-2 py-0.5 rounded bg-success/15">Verified Purchase</span>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/reviews" className="inline-flex items-center gap-1 text-xs font-bold text-purple-neon hover:text-white uppercase tracking-wider transition-colors">
              Read All Testimonials
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 9. FAQ ACCORDION */}
      <section className="py-20 relative z-10 px-6 max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-4xl font-display font-bold text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-text-secondary mt-2">
            Got security or payout queries? We have answers.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="rounded-xl glass-panel border border-white/5 overflow-hidden transition-colors">
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full text-left p-5 flex items-center justify-between text-white font-bold text-sm md:text-base hover:bg-white/[0.01]"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-4 h-4 text-purple-neon transition-transform duration-300 ${
                  activeFaq === idx ? 'rotate-180' : ''
                }`} />
              </button>
              <AnimatePresence>
                {activeFaq === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="p-5 pt-0 text-xs md:text-sm text-text-secondary leading-relaxed border-t border-white/5 bg-white/[0.005]">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* 10. NEWSLETTER & COMMUNITY BAND */}
      <section className="py-16 bg-gradient-to-r from-purple-deep/40 to-blue-deep/30 border-t border-white/5 relative z-10 text-center px-6">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-xl md:text-3xl font-display font-bold text-white">Join the VAULT-X Alliance</h2>
          <p className="text-xs md:text-sm text-text-secondary mt-2">
            Get instant restock alerts, participate in weekly UC giveaways, and discuss pricing trends directly on Discord.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email address"
              className="px-5 py-3 rounded-full bg-black/40 border border-white/10 text-xs text-white focus:border-purple-neon focus:outline-none w-full"
            />
            <button
              onClick={() => addToast('Subscribed to notifications!', 'success')}
              className="px-6 py-3 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 hover:brightness-110 transition-all flex-shrink-0"
            >
              Subscribe
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="mt-6 flex justify-center gap-4 text-xs font-semibold text-text-muted">
            <a href="https://discord.gg" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">DISCORD (8.4K members)</a>
            <span>·</span>
            <a href="https://telegram.me" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">TELEGRAM CHANNEL (14.2K members)</a>
          </div>
        </div>
      </section>

      {/* 11. FOOTER */}
      <footer className="py-12 bg-bg-void border-t border-white/5 relative z-10 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-10 text-left">
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full border border-purple-neon flex items-center justify-center bg-bg-surface-2">
                <span className="text-sm font-display font-bold text-white">V</span>
              </div>
              <span className="font-display font-bold text-lg tracking-wider text-white">
                VAULT-<span className="text-purple-neon">X</span>
              </span>
            </Link>
            <p className="text-xs text-text-muted mt-4 max-w-sm leading-relaxed">
              VAULT-X STORE is India&apos;s premier escrow protected peer-to-peer trading catalog for high-status PUBG Mobile & Battlegrounds Mobile India game accounts.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white mb-4">Vault</h4>
            <div className="flex flex-col gap-2.5 text-xs text-text-secondary">
              <Link href="/accounts" className="hover:text-white transition-colors">Browse Accounts</Link>
              <Link href="/collections" className="hover:text-white transition-colors">Collections Catalog</Link>
              <Link href="/sell" className="hover:text-white transition-colors">Sell Listings Portal</Link>
              <Link href="/pricing-guide" className="hover:text-white transition-colors">UC Value Guide</Link>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white mb-4">Legal</h4>
            <div className="flex flex-col gap-2.5 text-xs text-text-secondary">
              <Link href="/legal/terms" className="hover:text-white transition-colors">Terms of Service</Link>
              <Link href="/legal/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/legal/refund-policy" className="hover:text-white transition-colors">Refund & Dispute SLA</Link>
              <Link href="/trust-safety" className="hover:text-white transition-colors">Escrow Policies</Link>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between text-xs text-text-muted font-mono text-center md:text-left gap-4">
          <span>&copy; {new Date().getFullYear()} VAULT-X STORE. All rights reserved.</span>
          <span>Designed & Built for Elite Gamers. BGMI trade middleman handlers.</span>
        </div>
      </footer>
    </div>
  );
}
