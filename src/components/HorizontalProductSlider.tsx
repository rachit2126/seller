'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight, LucideIcon } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, FreeMode, Mousewheel } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';

import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/navigation';

import CompactProductCard from './CompactProductCard';
import { AccountListing } from '@/utils/db';

interface HorizontalProductSliderProps {
  title: string;
  badge?: string;
  icon?: LucideIcon;
  href: string;
  accounts: AccountListing[];
  loading?: boolean;
}

export default function HorizontalProductSlider({
  title,
  badge,
  icon: Icon,
  href,
  accounts,
  loading = false,
}: HorizontalProductSliderProps) {
  const swiperRef = useRef<SwiperType | null>(null);

  if (!loading && accounts.length === 0) return null;

  return (
    <section className="py-6 relative z-10 px-4 md:px-8 max-w-7xl mx-auto">
      {/* 1. SLIDER HEADER ROW */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          {Icon && (
            <div className="w-8 h-8 rounded-xl bg-[#121212] border border-white/10 flex items-center justify-center text-[#D7A54D]">
              <Icon className="w-4 h-4" />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg sm:text-xl font-display font-extrabold text-white tracking-tight">
                {title}
              </h3>
              {badge && (
                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono font-bold text-[#A9A9A9] uppercase">
                  {badge}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* View All & Navigation Controls */}
        <div className="flex items-center gap-3">
          <Link
            href={href}
            className="text-xs font-bold text-[#A9A9A9] hover:text-white transition-colors flex items-center gap-1 uppercase tracking-wider"
          >
            View All ({accounts.length})
            <ArrowRight className="w-3.5 h-3.5 text-[#D7A54D]" />
          </Link>

          {/* Desktop Arrow Controls */}
          <div className="hidden sm:flex items-center gap-1.5 ml-2">
            <button
              onClick={() => swiperRef.current?.slidePrev()}
              className="w-8 h-8 rounded-full bg-[#121212] border border-white/10 flex items-center justify-center text-white hover:border-[#D7A54D] transition-colors cursor-pointer"
              aria-label="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => swiperRef.current?.slideNext()}
              className="w-8 h-8 rounded-full bg-[#121212] border border-white/10 flex items-center justify-center text-white hover:border-[#D7A54D] transition-colors cursor-pointer"
              aria-label="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. SWIPER HORIZONTAL SLIDER */}
      {loading ? (
        <div className="flex gap-3 overflow-x-hidden py-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="w-[175px] sm:w-[200px] h-[340px] rounded-2xl bg-[#121212] border border-white/5 animate-pulse shrink-0"
            />
          ))}
        </div>
      ) : (
        <Swiper
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          modules={[FreeMode, Navigation, Mousewheel]}
          freeMode={{ enabled: true, sticky: true }}
          grabCursor={true}
          mousewheel={{ forceToAxis: true }}
          breakpoints={{
            320: {
              slidesPerView: 2.15,
              spaceBetween: 10,
            },
            480: {
              slidesPerView: 2.5,
              spaceBetween: 12,
            },
            640: {
              slidesPerView: 3.2,
              spaceBetween: 16,
            },
            1024: {
              slidesPerView: 4.5,
              spaceBetween: 18,
            },
            1280: {
              slidesPerView: 5.5,
              spaceBetween: 20,
            },
          }}
          className="w-full !py-2 overflow-visible"
        >
          {accounts.map((account) => (
            <SwiperSlide key={account.id} className="!w-auto">
              <CompactProductCard account={account} />
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </section>
  );
}
