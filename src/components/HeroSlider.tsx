'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import gsap from 'gsap';
import {
  ChevronLeft, ChevronRight, Play, Volume2, VolumeX, Star,
  ShieldCheck, Zap, ArrowRight, Flame
} from 'lucide-react';

/* ─── Slide Data ─── */
interface HeroSlide {
  id: number;
  badge: string;
  rating: string;
  title: string[];           // max 3 lines for dramatic typography
  description: string;
  platforms: string[];
  originalPrice: string;
  discountedPrice: string;
  discount: string;
  tag: string;
  ctaHref: string;
  bg: string;                // 2400px high-res artwork URL
  thumb: string;             // thumbnail URL
  accentColor: string;       // CSS color for glow accent
}

const SLIDES: HeroSlide[] = [
  {
    id: 1,
    badge: 'FEATURED RELEASE',
    rating: '9.4',
    title: ['M416 GLACIER MAX', 'PHARAOH LVL 6', 'MYTHIC TIER'],
    description:
      'End-game luxury account with the iconic Glacier maxed hit effects, Pharaoh X-Suit Level 6, and full Conqueror frames from C1S3 to C2S5. 100% clean, single-linked Twitter account.',
    platforms: ['BGMI', 'Android', 'iOS'],
    originalPrice: '₹65,000',
    discountedPrice: '₹48,999',
    discount: '25% OFF',
    tag: 'Conqueror · KD 6.84',
    ctaHref: '/accounts',
    bg: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2400&auto=format&fit=crop',
    thumb: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=300&auto=format&fit=crop',
    accentColor: 'rgba(155,92,255,0.6)',
  },
  {
    id: 2,
    badge: 'HOT DEAL',
    rating: '9.1',
    title: ['FOOL M416 MAX', 'POSEIDON X-SUIT', '5 LAB GUNS'],
    description:
      'Rare account with M416 Fool Max Level 7 and the unique joker box loot crate. Includes Poseidon X-Suit Level 4, AWM Godzilla, and Glacier Jeep. Fully escrow-verified.',
    platforms: ['BGMI', 'Google Play', 'Apple ID'],
    originalPrice: '₹38,500',
    discountedPrice: '₹29,999',
    discount: '22% OFF',
    tag: 'Ace Dominator · KD 5.12',
    ctaHref: '/accounts',
    bg: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=2400&auto=format&fit=crop',
    thumb: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=300&auto=format&fit=crop',
    accentColor: 'rgba(0,210,255,0.5)',
  },
  {
    id: 3,
    badge: 'LIMITED STOCK',
    rating: '8.8',
    title: ['AVALANCHE X-SUIT', 'MAX + DP-28', 'GILDED JADE MAX'],
    description:
      'Stunning account with Avalanche X-Suit maxed out, DP-28 Gilded Jade Level 5, rare companion dog, and premium emotes. Excellent KD. Instant transfer guaranteed.',
    platforms: ['BGMI', 'Facebook', 'Android'],
    originalPrice: '₹22,000',
    discountedPrice: '₹18,499',
    discount: '16% OFF',
    tag: 'Crown III · KD 4.88',
    ctaHref: '/accounts',
    bg: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=2400&auto=format&fit=crop',
    thumb: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=300&auto=format&fit=crop',
    accentColor: 'rgba(255,165,0,0.5)',
  },
  {
    id: 4,
    badge: 'BUDGET PICK',
    rating: '8.3',
    title: ['CONQUEROR BUDGET', 'ACE FRAMES S12–S19', 'CLEAN ACCOUNT'],
    description:
      "Affordable Conqueror frame lover's account. High level with 3 mythic emotes, weapon skins, and Ace borders S12–S19. Clean background record, safe link.",
    platforms: ['BGMI', 'Email', 'Android'],
    originalPrice: '₹13,000',
    discountedPrice: '₹9,999',
    discount: '23% OFF',
    tag: 'Ace Master · KD 4.22',
    ctaHref: '/accounts',
    bg: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=2400&auto=format&fit=crop',
    thumb: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=300&auto=format&fit=crop',
    accentColor: 'rgba(52,211,153,0.5)',
  },
  {
    id: 5,
    badge: 'NEW ARRIVAL',
    rating: '9.7',
    title: ['GLACIER + PHARAOH', 'TESLA GOLD + FULL', 'INVENTORY BEAST'],
    description:
      'The rarest account on the platform — Tesla Roadster Gold, full Pharaoh collection, M416 Glacier Level 7 Max. Trophy room you can only dream about.',
    platforms: ['BGMI', 'Twitter', 'PC Emulator'],
    originalPrice: '₹90,000',
    discountedPrice: '₹74,999',
    discount: '17% OFF',
    tag: 'Conqueror · KD 7.20',
    ctaHref: '/accounts',
    bg: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=2400&auto=format&fit=crop',
    thumb: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=300&auto=format&fit=crop',
    accentColor: 'rgba(255,215,0,0.55)',
  },
];

const AUTOPLAY_DELAY = 6000;

export default function HeroSlider() {
  const [current, setCurrent]   = useState(0);
  const [isMuted, setIsMuted]   = useState(true);
  const [paused, setPaused]     = useState(false);
  const [progress, setProgress] = useState(0);

  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const containerRef = useRef<HTMLElement>(null);

  // GSAP animation targets
  const bgRef       = useRef<HTMLDivElement>(null);
  const titleRef    = useRef<HTMLHeadingElement>(null);
  const descRef     = useRef<HTMLParagraphElement>(null);
  const priceRef    = useRef<HTMLDivElement>(null);
  const buttonsRef  = useRef<HTMLDivElement>(null);
  const trustRef    = useRef<HTMLDivElement>(null);
  const thumbRef    = useRef<HTMLDivElement>(null);

  const slide = SLIDES[current];

  /* ── GSAP Text & Slide Animation on Slide Change ── */
  const runGSAPAnimations = useCallback(() => {
    // 1. Background Zoom 1.08 -> 1
    if (bgRef.current) {
      gsap.fromTo(
        bgRef.current,
        { scale: 1.08, opacity: 0.3 },
        { scale: 1, opacity: 1, duration: 1.5, ease: 'power4.out' }
      );
    }

    // 2. Title Split Lines: opacity 0 -> 1, y 80 -> 0, duration 1s, stagger 0.08, power4.out
    if (titleRef.current?.children) {
      gsap.fromTo(
        titleRef.current.children,
        { opacity: 0, y: 80 },
        { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: 'power4.out' }
      );
    }

    // 3. Description: Fade Up, delay 0.4s
    if (descRef.current) {
      gsap.fromTo(
        descRef.current,
        { opacity: 0, y: 30 },
        { opacity: 0.85, y: 0, duration: 0.8, delay: 0.4, ease: 'power4.out' }
      );
    }

    // 4. Price: Scale 0.9 -> 1, opacity 0 -> 1
    if (priceRef.current) {
      gsap.fromTo(
        priceRef.current,
        { opacity: 0, scale: 0.9 },
        { opacity: 1, scale: 1, duration: 0.7, delay: 0.5, ease: 'power4.out' }
      );
    }

    // 5. Buttons: Slide Up, opacity 0 -> 1, delay 0.6s
    if (buttonsRef.current) {
      gsap.fromTo(
        buttonsRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, delay: 0.6, ease: 'power4.out' }
      );
    }

    // 6. Trust Bar: Fade & Slide Up, delay 0.8s
    if (trustRef.current) {
      gsap.fromTo(
        trustRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, delay: 0.8, ease: 'power4.out' }
      );
    }

    // 7. Thumbnails: Fade & Scale
    if (thumbRef.current) {
      gsap.fromTo(
        thumbRef.current,
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 0.6, ease: 'power4.out' }
      );
    }
  }, []);

  /* ── Autoplay ── */
  const startProgress = useCallback(() => {
    setProgress(0);
    if (progressRef.current) clearInterval(progressRef.current);
    progressRef.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) { clearInterval(progressRef.current!); return 100; }
        return p + 100 / (AUTOPLAY_DELAY / 50);
      });
    }, 50);
  }, []);

  const goTo = useCallback((idx: number) => {
    setCurrent(idx);
    startProgress();
  }, [startProgress]);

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

  /* ── Keyboard ── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft')  prev_();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [next, prev_]);

  /* ── Touch Swipe ── */
  const touchStartX = useRef(0);
  const onTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd   = (e: React.TouchEvent) => {
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 50) {
      if (dx < 0) next();
      else prev_();
    }
  };

  return (
    <section
      ref={containerRef}
      aria-label="AAA Game Hero Showcase"
      className="relative w-full overflow-hidden h-[100svh] min-h-[100svh] md:h-[85vh] md:min-h-[85vh] lg:h-[88vh] lg:min-h-[88vh] xl:h-[90vh] xl:min-h-[90vh] 2xl:h-[92vh] 2xl:min-h-[92vh] max-h-[960px] flex flex-col justify-between select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* ══════════════════════════════
          1. BACKGROUND & LAYERED OVERLAYS
      ══════════════════════════════ */}
      <div className="absolute inset-0 w-full h-full">
        {/* Background Image Container */}
        <div ref={bgRef} className="relative w-full h-full">
          <Image
            src={slide.bg}
            alt={slide.title.join(' ')}
            fill
            priority={current === 0}
            quality={90}
            className="object-cover object-center"
            sizes="100vw"
          />
        </div>

        {/* Overlay 1: Linear Gradient */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.72) 40%, rgba(0,0,0,0.55) 65%, rgba(0,0,0,0.15) 100%)',
          }}
        />

        {/* Overlay 2: Bottom Fade to Transparent */}
        <div className="absolute bottom-0 left-0 right-0 h-36 bg-gradient-to-t from-black via-black/60 to-transparent pointer-events-none" />

        {/* Overlay 3: Subtle Vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at center, transparent 40%, rgba(0,0,0,0.40) 100%)',
          }}
        />

        {/* Accent Color Edge Glow */}
        <div
          className="absolute left-0 top-0 bottom-0 w-1 opacity-80"
          style={{ background: `linear-gradient(to bottom, transparent, ${slide.accentColor}, transparent)` }}
        />
      </div>

      {/* ══════════════════════════════
          2. HERO CONTENT CONTAINER (Vertically Centered Flexbox, Max-width 520px)
      ══════════════════════════════ */}
      <div className="relative z-10 w-full max-w-[1600px] mx-auto px-6 md:px-14 lg:px-20 h-full flex items-center pt-24 md:pt-28 pb-12">
        <div className="w-full max-w-[520px] flex flex-col justify-center text-left">

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-white/10 backdrop-blur-md border border-white/20 text-white shadow-sm">
              <Flame className="w-3 h-3 text-orange-400 animate-pulse" />
              {slide.badge}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-yellow-400/15 backdrop-blur-md border border-yellow-400/30 text-yellow-300 shadow-sm">
              <Star className="w-3 h-3 fill-current" />
              {slide.rating} Rating
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-emerald-500/15 backdrop-blur-md border border-emerald-500/30 text-emerald-400 shadow-sm">
              <ShieldCheck className="w-3 h-3" />
              Escrow Verified
            </span>
          </div>

          {/* Title (Max 3 lines, Controlled 34px / 48px / 60px / 72px, Line-height 0.92, Letter-spacing -2px) */}
          <h1
            ref={titleRef}
            className="overflow-hidden mb-3"
            aria-label={slide.title.join(' ')}
          >
            {slide.title.slice(0, 3).map((line, i) => (
              <span
                key={`${current}-line-${i}`}
                className="block font-black uppercase text-white leading-[0.92] tracking-[-2px] text-[34px] sm:text-[36px] md:text-[48px] lg:text-[60px] xl:text-[72px]"
                style={{
                  textShadow: '0 4px 30px rgba(0,0,0,0.9)',
                  WebkitTextStroke: i === 0 ? undefined : '1px rgba(255,255,255,0.15)',
                }}
              >
                {line}
              </span>
            ))}
          </h1>

          {/* Tag Line */}
          <div className="flex items-center gap-2 mb-3">
            <span className="h-px w-8 bg-white/40" />
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-white/60">
              {slide.tag}
            </span>
          </div>

          {/* Description (15px mobile, 16px tablet, 18px desktop, Line-height 1.75, Max-width 520px) */}
          <p
            ref={descRef}
            className="text-[15px] md:text-[16px] lg:text-[18px] text-white/85 leading-[1.75] max-w-[520px] mb-4 line-clamp-3 font-sans"
          >
            {slide.description}
          </p>

          {/* Platform Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/40 mr-1 font-mono">
              AVAILABLE ON
            </span>
            {slide.platforms.map((p) => (
              <span key={p} className="px-2.5 py-0.5 rounded-full text-[10px] md:text-[11px] font-bold bg-white/10 border border-white/15 text-white/90 backdrop-blur-md">
                {p}
              </span>
            ))}
          </div>

          {/* Price Section */}
          <div ref={priceRef} className="flex items-baseline gap-3.5 mb-6">
            <span className="text-sm font-mono text-white/40 line-through font-semibold">
              {slide.originalPrice}
            </span>
            <span
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white font-mono leading-none tracking-tight"
              style={{ textShadow: `0 0 35px ${slide.accentColor}` }}
            >
              {slide.discountedPrice}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 shadow-lg animate-pulse">
              {slide.discount}
            </span>
          </div>

          {/* CTA Buttons (24px spacing above Trust Bar, In-Flow layout so buttons NEVER overlap Trust Bar) */}
          <div ref={buttonsRef} className="flex flex-col sm:flex-row gap-3 mb-6">
            {/* Primary Button */}
            <Link href={slide.ctaHref}
              className="group inline-flex items-center justify-center gap-2.5 h-[50px] md:h-[52px] w-full sm:w-auto px-6 rounded-[16px] font-bold text-sm text-white
                bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600
                shadow-[0_0_35px_rgba(99,102,241,0.45)]
                hover:shadow-[0_0_50px_rgba(99,102,241,0.7)]
                hover:-translate-y-1 hover:scale-105
                transition-all duration-300 cursor-pointer">
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
              View Details
            </Link>

            {/* Secondary Glassmorphism Button */}
            <Link href="/reviews"
              className="group inline-flex items-center justify-center gap-2.5 h-[50px] md:h-[52px] w-full sm:w-auto px-6 rounded-[16px] font-bold text-sm text-white
                bg-white/10 border border-white/20 backdrop-blur-md
                hover:bg-white/20 hover:border-white/35
                hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)]
                transition-all duration-300 cursor-pointer">
              <Play className="w-4 h-4 fill-current group-hover:scale-125 transition-transform" />
              Watch Trailer
            </Link>
          </div>

          {/* Trust Bar (Placed IN-FLOW directly below Buttons, height max 64px) */}
          <div ref={trustRef} className="hidden md:flex items-center gap-0 rounded-2xl border border-white/15 bg-black/40 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.6)] overflow-hidden w-fit h-[54px] max-h-[64px]">
            {[
              { value: '50,000+', label: 'ACTIVE GAMERS', icon: <Zap className="w-3.5 h-3.5 text-yellow-400" /> },
              { value: 'Instant', label: 'KEY DELIVERY', icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> },
              { value: '4.9★', label: 'TRUST SCORE', icon: <Star className="w-3.5 h-3.5 fill-current text-yellow-400" /> },
            ].map((item, i) => (
              <div
                key={i}
                className={`px-4 py-2 flex items-center gap-2.5 group hover:bg-white/[0.04] transition-colors cursor-default ${
                  i < 2 ? 'border-r border-white/10' : ''
                }`}
              >
                <div className="group-hover:scale-125 transition-transform duration-300">
                  {item.icon}
                </div>
                <div>
                  <div className="text-xs font-black text-white leading-none font-mono">{item.value}</div>
                  <div className="text-[8px] font-extrabold uppercase tracking-widest text-white/50 mt-0.5 font-sans">{item.label}</div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* ══════════════════════════════
          3. CONTROLS & THUMBNAILS (Anchored to Bottom-Right of Hero, 32px bottom spacing)
      ══════════════════════════════ */}
      <div
        ref={thumbRef}
        className="absolute bottom-6 md:bottom-8 right-6 md:right-12 lg:right-16 z-30 flex flex-col items-end gap-2.5 pointer-events-auto"
      >
        {/* Thumbnails: Desktop 100x60, Laptop 90x55, Mobile 72x44 */}
        <div
          className="flex items-center gap-2.5 overflow-x-auto hide-scrollbar pb-1 max-w-[calc(100vw-48px)] md:max-w-[560px]"
        >
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={[
                'relative flex-shrink-0 rounded-xl overflow-hidden transition-all duration-300 cursor-pointer',
                'w-[72px] h-[44px] md:w-[80px] md:h-[50px] lg:w-[90px] lg:h-[55px] xl:w-[100px] xl:h-[60px]',
                i === current
                  ? 'ring-2 ring-blue-500 scale-105 shadow-[0_0_22px_rgba(59,130,246,0.65)] border-blue-400 opacity-100'
                  : 'opacity-70 hover:opacity-100 hover:scale-105 border border-white/15',
              ].join(' ')}
            >
              <Image
                src={s.thumb}
                alt={s.title.join(' ')}
                fill
                sizes="100px"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-black/25 hover:bg-transparent transition-colors" />

              {/* Live Timeline Progress Bar on Active Thumbnail */}
              {i === current && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-none"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Circular Glass Navigation Controls */}
        <div className="flex items-center gap-2.5">
          {/* Slide counter indicator */}
          <span className="text-xs font-mono font-extrabold text-white/50 mr-1 hidden sm:block">
            {String(current + 1).padStart(2, '0')} / {String(SLIDES.length).padStart(2, '0')}
          </span>

          <button
            onClick={prev_}
            aria-label="Previous slide"
            className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-white/10 border border-white/20 backdrop-blur-md
              flex items-center justify-center text-white cursor-pointer
              hover:bg-white/20 hover:scale-110 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] active:scale-95
              transition-all duration-200"
          >
            <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" />
          </button>

          <button
            onClick={next}
            aria-label="Next slide"
            className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-white/10 border border-white/20 backdrop-blur-md
              flex items-center justify-center text-white cursor-pointer
              hover:bg-white/20 hover:scale-110 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] active:scale-95
              transition-all duration-200"
          >
            <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
          </button>

          <button
            onClick={() => setIsMuted((m) => !m)}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-white/10 border border-white/20 backdrop-blur-md
              flex items-center justify-center text-white cursor-pointer
              hover:bg-white/20 hover:scale-110 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] active:scale-95
              transition-all duration-200"
          >
            {isMuted ? <VolumeX className="w-4 h-4 md:w-5 md:h-5" /> : <Volume2 className="w-4 h-4 md:w-5 md:h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Pagination Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20 md:hidden">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Slide ${i + 1}`}
            className={[
              'rounded-full transition-all duration-300',
              i === current ? 'w-6 h-1.5 bg-blue-500' : 'w-1.5 h-1.5 bg-white/30',
            ].join(' ')}
          />
        ))}
      </div>

      {/* Reduced motion fallback */}
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
      `}</style>
    </section>
  );
}
