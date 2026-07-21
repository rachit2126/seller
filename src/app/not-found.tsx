'use client';

import Link from 'next/link';
import { ShieldAlert, ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-6">
      <div className="w-16 h-16 rounded-full bg-danger/10 border border-danger/30 flex items-center justify-center text-danger mb-6 animate-bounce">
        <ShieldAlert className="w-8 h-8" />
      </div>

      <h1 className="text-3xl md:text-5xl font-display font-bold text-white tracking-tight">
        404 — Access Denied
      </h1>

      <p className="text-sm text-text-secondary mt-4 max-w-sm leading-relaxed">
        The vault sector coordinates you entered do not exist or have been relocated by secure database protocols.
      </p>

      <div className="mt-8 flex gap-4">
        <Link
          href="/"
          className="px-6 py-2.5 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 shadow transition-all flex items-center gap-1"
        >
          Return Home
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          href="/accounts"
          className="px-6 py-2.5 rounded-full border border-white/10 hover:bg-white/5 text-white text-xs font-bold uppercase tracking-wider transition-all"
        >
          Browse Listings
        </Link>
      </div>
    </div>
  );
}
