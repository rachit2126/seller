'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import {
  ChevronLeft, ChevronRight, Play, Star, ShieldCheck, Zap, ArrowRight, Flame, Trophy, PlusCircle, CheckCircle2
} from 'lucide-react';
import { useUIStore } from '@/store/uiStore';

interface HeroSlide {
  id: number;
  badge: string;
  rating: string;
  title: string[];
  description: string;
  platforms: string[];
  originalPrice: string;
  discountedPrice: string;
  discount: string;
  tag: string;
  ctaHref: string;
  bg: string;
  thumb: string;
  accentColor: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: 1,
    badge: 'TACTICAL SQUAD · LUXURY EDITION',
    rating: '9.9',
    title: ['M416 GLACIER MAX', 'GOLDEN PHARAOH LVL 6', 'MYTHIC CONQUEROR'],
    description:
      'Acquire verified BGMI accounts with Golden Pharaoh X-Suit, Glacier hit effects, and instant escrow transfer.',
    platforms: ['BGMI', 'Android', 'iOS'],
    originalPrice: '₹65,000',
    discountedPrice: '₹48,999',
    discount: '25% OFF',
    tag: 'Conqueror · KD 6.84',
    ctaHref: '/accounts',
    bg: '/assets/bgmi-tactical-squad.png',
    thumb: '/assets/bgmi-tactical-squad.png',
    accentColor: '#D7A54D',
  },
  {
    id: 2,
    badge: 'URBAN COMBAT · BRDM EDITION',
    rating: '9.6',
    title: ['FOOL M416 MAX', 'POSEIDON X-SUIT', '5 LAB GUNS'],
    description:
      'Rare account featuring M416 Fool Level 7 with loot crate, Poseidon X-Suit, and armored jeep skins. Escrow verified.',
    platforms: ['BGMI', 'Google Play', 'Apple ID'],
    originalPrice: '₹38,500',
    discountedPrice: '₹29,999',
    discount: '22% OFF',
    tag: 'Ace Dominator · KD 5.12',
    ctaHref: '/accounts',
    bg: '/assets/bgmi-vehicle-brdm.png',
    thumb: '/assets/bgmi-vehicle-brdm.png',
    accentColor: '#F28C28',
  },
  {
    id: 3,
    badge: 'BATTLEFIELD EXPLOSION · MYTHIC TIER',
    rating: '9.4',
    title: ['AVALANCHE X-SUIT', 'DP-28 GILDED JADE', 'CONQUEROR TITLE'],
    description:
      'Avalanche X-Suit maxed, DP-28 Gilded Jade Level 5, rare companion, and season frames with instant handover.',
    platforms: ['BGMI', 'Facebook', 'Android'],
    originalPrice: '₹22,000',
    discountedPrice: '₹18,499',
    discount: '16% OFF',
    tag: 'Crown III · KD 4.88',
    ctaHref: '/accounts',
    bg: '/assets/bgmi-battlefield-explosion.png',
    thumb: '/assets/bgmi-battlefield-explosion.png',
    accentColor: '#6EC6FF',
  },
];

const AUTOPLAY_DELAY = 6000;

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const bgRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const priceRef = useRef<HTMLDivElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const trustRef = useRef<HTMLDivElement>(null);

  const { openSellModal } = useUIStore();

  const slide = SLIDES[current];

  const runGSAPAnimations = useCallback(() => {
    if (bgRef.current) {
      gsap.fromTo(
        bgRef.current,
        { scale: 1.08, opacity: 0.3 },
        { scale: 1, opacity: 1, duration: 1.5, ease: 'power4.out' }
      );
    }

    if (titleRef.current?.children) {
      gsap.fromTo(
        titleRef.current.children,
        { opacity: 0, y: 60 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: 'power4.out' }
      );
    }

    if (descRef.current) {
      gsap.fromTo(
        descRef.current,
        { opacity: 0, y: 30 },
        { opacity: 0.9, y: 0, duration: 0.8, delay: 0.3, ease: 'power4.out' }
      );
    }

    if (priceRef.current) {
      gsap.fromTo(
        priceRef.current,
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.7, delay: 0.4, ease: 'power4.out' }
      );
    }

    if (buttonsRef.current) {
      gsap.fromTo(
        buttonsRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, delay: 0.5, ease: 'power4.out' }
      );
    }

    if (trustRef.current) {
      gsap.fromTo(
        trustRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, delay: 0.6, ease: 'power4.out' }
      );
    }
  }, []);

  const startProgress = useCallback(() => {
    setProgress(0);
    if (progressRef.current) clearInterval(progressRef.current);
    progressRef.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(progressRef.current!);
          return 100;
        }
        return p + 100 / (AUTOPLAY_DELAY / 50);
      });
    }, 50);
  }, []);

  const goTo = useCallback(
    (idx: number) => {
      setCurrent(idx);
      startProgress();
    },
    [startProgress]
  );

  const next = useCallback(() => goTo((current + 1) % SLIDES.length), [current, goTo]);
  const prev_ = useCallback(() => goTo((current - 1 + SLIDES.length) % SLIDES.length), [current, goTo]);

  useEffect(() => {
    runGSAPAnimations();
  }, [current, runGSAPAnimations]);

  useEffect(() => {
    if (!paused) {
      timerRef.current = setInterval(next, AUTOPLAY_DELAY);
      startProgress();
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [paused, current, next, startProgress]);

  const scrollToShowcase = () => {
    const el = document.getElementById('video-showcase-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      className="relative min-h-[90vh] md:min-h-screen w-full flex items-center justify-center overflow-hidden bg-bg-void pt-24 md:pt-16 pb-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* 1. CINEMATIC BGMI ARTWORK BACKGROUND WITH OVERLAY TREATMENT */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <div
          ref={bgRef}
          className="absolute inset-0 bg-cover bg-center transition-all duration-1000 opacity-25 scale-105 filter brightness-90 contrast-110"
          style={{ backgroundImage: `url(${slide.bg})` }}
        />
        {/* Dark Overlay + Gradient Overlay + Vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/90 via-[#050505]/60 to-[#050505]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#050505]/50 to-[#050505]" />
      </div>

      {/* 2. MAIN HERO CONTENT CONTAINER */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* LEFT COLUMN: HEADLINE, SUBHEADLINE & CTAS */}
        <div className="lg:col-span-7 text-left space-y-6">
          {/* Main Top Tag */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#121212] border border-white/10 backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-[#D7A54D]" />
            <span className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-widest text-[#D7A54D]">
              KRAFTON Verified BGMI Marketplace
            </span>
          </div>

          {/* MAIN DRAMATIC HEADLINE */}
          <h1 ref={titleRef} className="text-3xl sm:text-5xl lg:text-6xl font-display font-extrabold text-white tracking-tight leading-[1.1]">
            <span className="block">{slide.title[0]}</span>
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#D7A54D] via-[#F28C28] to-white">
              {slide.title[1]}
            </span>
            <span className="block text-xl sm:text-4xl text-[#A9A9A9] font-semibold mt-1">
              {slide.title[2]}
            </span>
          </h1>

          {/* SUBHEADLINE */}
          <p ref={descRef} className="text-xs sm:text-base text-[#A9A9A9] max-w-xl leading-relaxed font-body">
            Buy verified BGMI accounts with mythic outfits, glacier weapons, X-Suits and secure instant delivery. Handcrafted escrow security with 100% money-back guarantee.
          </p>

          {/* PRICE & DISCOUNT DISPLAY */}
          <div ref={priceRef} className="flex items-center gap-4 py-2">
            <div>
              <span className="text-[10px] sm:text-xs text-[#6B7280] font-mono uppercase block">Starting Escrow Price</span>
              <div className="flex items-baseline gap-3">
                <span className="text-2xl sm:text-4xl font-display font-extrabold text-white font-numeric tracking-tight">
                  {slide.discountedPrice}
                </span>
                <span className="text-xs sm:text-sm text-[#6B7280] line-through font-numeric">
                  {slide.originalPrice}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#D7A54D]/15 border border-[#D7A54D]/30 text-xs font-bold text-[#D7A54D]">
                  {slide.discount}
                </span>
              </div>
            </div>
          </div>

          {/* CTA BUTTONS ROW */}
          <div ref={buttonsRef} className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
            <Link
              href="/accounts"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] border border-[#8B5CF6]/50 text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#8B5CF6]/25 transition-all duration-300 flex items-center justify-center gap-2"
            >
              Explore Accounts <ArrowRight className="w-4 h-4 text-white" />
            </Link>

            <button
              onClick={openSellModal}
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/15 backdrop-blur-xl text-xs sm:text-sm font-bold text-white hover:border-warm-gold/50 transition-all duration-300 flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-4 h-4 text-warm-gold" /> Sell Account
            </button>

            <button
              onClick={scrollToShowcase}
              className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-black/40 hover:bg-black/60 border border-white/10 text-xs sm:text-sm font-bold text-text-secondary hover:text-white transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current text-orange-glow" /> Watch Showcase
            </button>
          </div>

          {/* 3. ANIMATED STATS BAR */}
          <div ref={trustRef} className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-white/10 text-left">
            <div>
              <span className="text-xl sm:text-2xl font-display font-extrabold text-white font-numeric block">10,000+</span>
              <span className="text-[11px] text-text-secondary uppercase tracking-wider font-mono">Verified Accounts</span>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-display font-extrabold text-purple-neon font-numeric block">25,000+</span>
              <span className="text-[11px] text-text-secondary uppercase tracking-wider font-mono">Happy Customers</span>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-display font-extrabold text-blue-glow font-numeric block">99.9%</span>
              <span className="text-[11px] text-text-secondary uppercase tracking-wider font-mono">Secure Orders</span>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-display font-extrabold text-gold-accent font-numeric block">5+ Years</span>
              <span className="text-[11px] text-text-secondary uppercase tracking-wider font-mono">Market Experience</span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: 3D HERO CARD PREVIEW SLIDER */}
        <div className="lg:col-span-5 relative">
          <div className="relative aspect-[4/5] rounded-3xl overflow-hidden glass-panel-elevated border border-white/15 p-4 shadow-2xl bg-bg-surface/80 backdrop-blur-2xl">
            <div className="relative w-full h-full rounded-2xl overflow-hidden bg-black/60 border border-white/10">
              <img src={slide.thumb} alt={slide.title.join(' ')} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-bg-surface via-transparent to-black/40" />

              {/* Floating Top Tag */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
                <span className="px-3 py-1 rounded-full bg-black/60 border border-white/10 backdrop-blur-md text-[11px] font-bold text-white">
                  {slide.tag}
                </span>
                <span className="px-3 py-1 rounded-full bg-gold-accent/20 border border-gold-accent/40 backdrop-blur-md text-[11px] font-bold text-gold-accent flex items-center gap-1">
                  <Star className="w-3 h-3 fill-gold-accent" /> {slide.rating} Rating
                </span>
              </div>

              {/* Bottom Card Summary */}
              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl glass-panel border border-white/10 bg-bg-surface/90 backdrop-blur-xl z-10">
                <span className="text-[10px] font-mono text-purple-neon font-bold uppercase">{slide.badge}</span>
                <h4 className="text-sm font-bold text-white line-clamp-1 mt-0.5">{slide.title.join(' ')}</h4>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/10">
                  <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Escrow Ready
                  </span>
                  <Link href="/accounts" className="text-xs text-purple-neon font-bold flex items-center gap-1 hover:underline">
                    Inspect Listing <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Slider controls below 3D Card */}
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-2">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => goTo(idx)}
                  className={`h-2 rounded-full transition-all ${
                    current === idx ? 'w-8 bg-purple-neon' : 'w-2 bg-white/20 hover:bg-white/40'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={prev_}
                className="p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={next}
                className="p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
