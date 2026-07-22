'use client';

import Link from 'next/link';
import { ArrowRight, Flame } from 'lucide-react';

interface CinematicBannerProps {
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  image: string;
}

export default function CinematicBanner({
  badge,
  title,
  subtitle,
  ctaText,
  ctaHref,
  image,
}: CinematicBannerProps) {
  return (
    <section className="my-8 px-4 md:px-8 max-w-7xl mx-auto">
      <div className="relative rounded-3xl overflow-hidden min-h-[220px] sm:min-h-[260px] flex items-center p-6 sm:p-10 border border-white/10 shadow-2xl">
        {/* Background Image with Dark Overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 filter brightness-90 contrast-110 group-hover:scale-105 transition-transform duration-700"
          style={{ backgroundImage: `url(${image})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />

        {/* Content */}
        <div className="relative z-10 max-w-xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121212] border border-white/10 text-[10px] sm:text-xs font-mono font-bold text-[#D7A54D] uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-[#F28C28]" />
            {badge}
          </div>

          <h3 className="text-2xl sm:text-4xl font-display font-extrabold text-white tracking-tight leading-tight">
            {title}
          </h3>

          <p className="text-xs sm:text-sm text-[#A9A9A9] max-w-md font-body">
            {subtitle}
          </p>

          <div className="pt-2">
            <Link
              href={ctaHref}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-xs sm:text-sm font-bold text-white shadow-lg shadow-[#8B5CF6]/20 transition-colors"
            >
              {ctaText} <ArrowRight className="w-4 h-4 text-white" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
