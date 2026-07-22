'use client';

import { useRef, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import gsap from 'gsap';

import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Autoplay, Pagination, Navigation, Keyboard, Mousewheel } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';

import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

import ProductCard from './ProductCard';
import { AccountListing } from '@/utils/db';

interface FeaturedCoverflowProps {
  accounts: AccountListing[];
  loading?: boolean;
}

export default function FeaturedCoverflow({ accounts, loading }: FeaturedCoverflowProps) {
  const swiperRef = useRef<SwiperType | null>(null);
  const sectionRef = useRef<HTMLDivElement>(null);

  // Smooth fade-up entry animation for section header only
  useEffect(() => {
    if (sectionRef.current) {
      const elements = sectionRef.current.querySelectorAll('.gsap-fade-up');
      if (elements.length > 0) {
        gsap.fromTo(
          elements,
          { opacity: 0, y: 25 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power2.out',
          }
        );
      }
    }
  }, []);

  // Ensure minimum 6-8 slides for smooth infinite coverflow loop
  const displayAccounts = accounts.length > 0
    ? (accounts.length < 5 ? [...accounts, ...accounts, ...accounts].slice(0, 8) : accounts)
    : [];

  return (
    <section ref={sectionRef} className="py-20 relative z-10 px-4 md:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-10 max-w-6xl mx-auto">
        <div className="gsap-fade-up">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-warm-gold/10 border border-warm-gold/30 text-warm-gold text-[11px] font-mono font-bold tracking-widest uppercase mb-3">
            ⚔️ ANCIENT RUINS · FEATURED COVERFLOW
          </div>
          <h2 className="text-3xl md:text-5xl font-display font-bold text-white tracking-tight">
            Featured Luxury Listings
          </h2>
          <p className="text-sm md:text-base text-text-secondary mt-2 max-w-xl leading-relaxed">
            Hand-picked verified premium inventories currently open for bidding.
          </p>
        </div>

        <div className="gsap-fade-up flex items-center gap-4 mt-6 md:mt-0">
          {/* Custom Swiper Navigation Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => swiperRef.current?.slidePrev()}
              className="w-10 h-10 rounded-full glass-panel border border-white/10 flex items-center justify-center text-white hover:border-purple-neon hover:bg-purple-neon/20 transition-all cursor-pointer"
              aria-label="Previous slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => swiperRef.current?.slideNext()}
              className="w-10 h-10 rounded-full glass-panel border border-white/10 flex items-center justify-center text-white hover:border-purple-neon hover:bg-purple-neon/20 transition-all cursor-pointer"
              aria-label="Next slide"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <Link
            href="/accounts"
            className="text-xs font-bold text-purple-neon hover:text-white transition-colors flex items-center gap-1 uppercase tracking-wider px-4 py-2.5 rounded-full bg-white/5 border border-white/10 hover:border-purple-neon/50"
          >
            View All ({accounts.length})
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* COVERFLOW CAROUSEL CONTAINER */}
      {loading ? (
        <div className="flex items-center justify-center gap-6 py-12">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="w-[340px] h-[480px] rounded-3xl bg-white/[0.02] border border-white/5 animate-pulse"
            />
          ))}
        </div>
      ) : displayAccounts.length > 0 ? (
        <div className="relative py-4 px-2 coverflow-swiper-wrapper">
          <Swiper
            onSwiper={(swiper) => { swiperRef.current = swiper; }}
            effect="coverflow"
            speed={700}
            grabCursor={true}
            centeredSlides={true}
            loop={true}
            watchSlidesProgress={true}
            observer={true}
            observeParents={true}
            keyboard={{ enabled: true }}
            mousewheel={{ forceToAxis: true }}
            autoplay={{
              delay: 5000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            coverflowEffect={{
              rotate: 18,
              stretch: 0,
              depth: 140,
              modifier: 1,
              slideShadows: false,
            }}
            pagination={{
              clickable: true,
              el: '.custom-coverflow-pagination',
            }}
            breakpoints={{
              320: {
                slidesPerView: 1.15,
                spaceBetween: 12,
              },
              640: {
                slidesPerView: 1.6,
                spaceBetween: 20,
              },
              1024: {
                slidesPerView: 2.6,
                spaceBetween: 28,
              },
              1280: {
                slidesPerView: 3,
                spaceBetween: 32,
              },
            }}
            modules={[EffectCoverflow, Autoplay, Pagination, Navigation, Keyboard, Mousewheel]}
            className="w-full !pb-14 !pt-2"
          >
            {displayAccounts.map((account, index) => (
              <SwiperSlide key={`${account.id}-${index}`} className="!w-[290px] sm:!w-[340px] md:!w-[370px]">
                {({ isActive }) => (
                  <div
                    className={`product-card-container rounded-3xl transition-all duration-500 ease-out ${
                      isActive
                        ? 'scale-100 opacity-100 shadow-[0_0_35px_rgba(200,155,60,0.4)] border-2 border-warm-gold/60 hover:scale-[1.03] hover:shadow-[0_0_45px_rgba(255,154,47,0.6)]'
                        : 'scale-[0.88] opacity-75 hover:opacity-95'
                    }`}
                  >
                    <ProductCard account={account} />
                  </div>
                )}
              </SwiperSlide>
            ))}
          </Swiper>

          {/* CUSTOM BOTTOM PAGINATION */}
          <div className="custom-coverflow-pagination flex items-center justify-center gap-2 mt-6 z-20" />
        </div>
      ) : null}

      {/* Hardware Acceleration & Custom Pagination CSS */}
      <style jsx global>{`
        .coverflow-swiper-wrapper .swiper-slide {
          will-change: transform, opacity;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          transform-style: preserve-3d;
        }

        .coverflow-swiper-wrapper .product-card-container {
          will-change: transform, opacity;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          transform-style: preserve-3d;
          transform: translate3d(0, 0, 0);
          transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms ease, box-shadow 300ms ease;
        }

        .custom-coverflow-pagination .swiper-pagination-bullet {
          width: 8px;
          height: 8px;
          background: rgba(255, 255, 255, 0.25);
          opacity: 0.6;
          border-radius: 9999px;
          transition: all 300ms cubic-bezier(0.22, 1, 0.36, 1);
          cursor: pointer;
        }

        .custom-coverflow-pagination .swiper-pagination-bullet-active {
          width: 28px;
          background: linear-gradient(90deg, #9b5cff 0%, #00f0ff 100%);
          opacity: 1;
          box-shadow: 0 0 12px rgba(155, 92, 255, 0.6);
        }
      `}</style>
    </section>
  );
}
