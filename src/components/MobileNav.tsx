'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, Compass, PlusCircle, Heart, Search, User } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';

export default function MobileNav() {
  const pathname = usePathname();
  const wishlist = useWishlistStore((state) => state.wishlist);
  const wishlistCount = wishlist.length;
  const user = useAuthStore((state) => state.user);
  const { openSearch, openWishlist, openSellModal } = useUIStore();

  const profileHref = user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/login';

  return (
    <>
      {/* 1. TOP MOBILE HEADER BAR */}
      <header className="fixed top-0 inset-x-0 z-40 md:hidden glass-panel px-4 py-3 border-b border-white/10 flex items-center justify-between bg-bg-surface/90 backdrop-blur-2xl shadow-lg">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full border border-warm-gold/60 flex items-center justify-center bg-bg-surface-2 shadow-md">
            <span className="text-xs font-display font-extrabold text-white">V</span>
          </div>
          <span className="font-display font-bold text-sm tracking-wider text-white">
            VAULT-<span className="text-warm-gold">X</span>
          </span>
        </Link>

        {/* Top Quick Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={openSearch}
            className="p-2 rounded-full bg-white/5 border border-white/10 text-warm-gold hover:text-white"
            title="Search"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            onClick={openSellModal}
            className="px-3 py-1 rounded-full bg-gradient-to-r from-warm-gold to-orange-glow text-black font-extrabold text-[10px] uppercase tracking-wider shadow-sm"
          >
            Sell
          </button>

          <Link
            href={profileHref}
            className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold text-white uppercase tracking-wider"
          >
            {user ? (user.role === 'admin' ? 'Admin' : 'Vault') : 'Login'}
          </Link>
        </div>
      </header>

      {/* 2. BOTTOM FLOATING MOBILE NAV BAR */}
      <nav className="fixed bottom-4 inset-x-4 z-40 md:hidden flex justify-center">
      <div className="w-full max-w-[420px] glass-panel-elevated rounded-full px-5 py-2.5 flex items-center justify-between shadow-2xl bg-bg-surface/90 backdrop-blur-2xl border border-white/10">
        {/* Home */}
        <Link href="/" className="relative flex flex-col items-center justify-center p-1.5">
          <motion.div
            whileTap={{ scale: 0.9 }}
            className={`p-1 ${pathname === '/' ? 'text-purple-neon' : 'text-text-secondary'}`}
          >
            <Home className="w-5 h-5" />
          </motion.div>
          <span className={`text-[9px] font-medium tracking-wider mt-0.5 ${pathname === '/' ? 'text-white font-bold' : 'text-text-muted'}`}>
            Home
          </span>
        </Link>

        {/* Browse */}
        <Link href="/accounts" className="relative flex flex-col items-center justify-center p-1.5">
          <motion.div
            whileTap={{ scale: 0.9 }}
            className={`p-1 ${pathname.startsWith('/accounts') ? 'text-purple-neon' : 'text-text-secondary'}`}
          >
            <Compass className="w-5 h-5" />
          </motion.div>
          <span className={`text-[9px] font-medium tracking-wider mt-0.5 ${pathname.startsWith('/accounts') ? 'text-white font-bold' : 'text-text-muted'}`}>
            Accounts
          </span>
        </Link>

        {/* Search */}
        <button onClick={openSearch} className="relative flex flex-col items-center justify-center p-1.5">
          <motion.div whileTap={{ scale: 0.9 }} className="p-1 text-text-secondary hover:text-white">
            <Search className="w-5 h-5 text-purple-neon" />
          </motion.div>
          <span className="text-[9px] font-medium tracking-wider mt-0.5 text-text-muted">
            Search
          </span>
        </button>

        {/* Sell CTA (Highlighted middle button) */}
        <button
          onClick={openSellModal}
          className="relative flex flex-col items-center justify-center -top-3"
        >
          <motion.div
            whileTap={{ scale: 0.9 }}
            className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-neon to-blue-glow flex items-center justify-center text-white shadow-lg shadow-purple-neon/50 border border-white/20"
          >
            <PlusCircle className="w-6 h-6" />
          </motion.div>
          <span className="text-[9px] font-bold tracking-wider mt-0.5 text-purple-neon">
            Sell
          </span>
        </button>

        {/* Saved Wishlist */}
        <button onClick={openWishlist} className="relative flex flex-col items-center justify-center p-1.5">
          <motion.div whileTap={{ scale: 0.9 }} className="relative p-1 text-text-secondary">
            <Heart className="w-5 h-5" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-rose-500 rounded-full text-[8px] font-bold flex items-center justify-center text-white">
                {wishlistCount}
              </span>
            )}
          </motion.div>
          <span className="text-[9px] font-medium tracking-wider mt-0.5 text-text-muted">
            Saved
          </span>
        </button>

        {/* Login / Admin / Dashboard */}
        <Link href={profileHref} className="relative flex flex-col items-center justify-center p-1.5">
          <motion.div whileTap={{ scale: 0.9 }} className="p-1 text-text-secondary">
            <User className="w-5 h-5" />
          </motion.div>
          <span className="text-[9px] font-medium tracking-wider mt-0.5 text-purple-neon font-bold">
            {user ? (user.role === 'admin' ? 'Admin' : 'Dashboard') : 'Login'}
          </span>
        </Link>
      </div>
    </nav>
    </>
  );
}
