'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import {
  ShoppingCart, Heart, ArrowRightLeft, Search, Sparkles, Shield, User,
  MessageCircle, Flame, PlusCircle, HelpCircle, Star
} from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCompareStore } from '@/store/compareStore';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';

export default function Navbar() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const cartAccount = useCartStore((state) => state.account);
  const cartAddons = useCartStore((state) => state.addons);
  const cartCount = cartAccount ? 1 + cartAddons.length : 0;

  const wishlist = useWishlistStore((state) => state.wishlist);
  const wishlistCount = wishlist.length;

  const compareItems = useCompareStore((state) => state.items);
  const compareCount = compareItems.length;

  const { user } = useAuthStore();
  const { openSearch, openWishlist, openCompare, openSellModal, openCheckout } = useUIStore();

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY > lastScrollY && currentScrollY > 80) {
        setIsVisible(false); // scrolling down
      } else {
        setIsVisible(true); // scrolling up
      }
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Accounts', href: '/accounts' },
    { name: 'Collections', href: '/collections', hasMega: true },
    { name: 'Reviews', href: '/reviews' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Support', href: '/support' },
  ];

  const categories = [
    { name: 'Glacier Specials', desc: 'M416 & AWM Ice hit effects.', href: '/collections/glacier', color: 'text-blue-glow' },
    { name: 'Conqueror Tier', desc: 'Exclusive high K/D frames.', href: '/collections/conqueror', color: 'text-purple-neon' },
    { name: 'Mythic Outfits', desc: 'Status fashion lobby items.', href: '/collections/mythic', color: 'text-gold-accent' },
    { name: 'X-Suits Specials', desc: 'Pharaoh & Poseidon Max level.', href: '/collections/xsuits', color: 'text-rose-400' },
  ];

  return (
    <>
      {/* 1. SCROLL PROGRESS BAR AT VERY TOP */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-purple-neon via-blue-glow to-purple-deep z-50 origin-left"
        style={{ scaleX }}
      />

      {/* 2. FLOATING DESKTOP NAVBAR */}
      <AnimatePresence>
        {isVisible && (
          <motion.header
            className="fixed top-6 left-0 right-0 z-40 hidden md:flex justify-center px-4"
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="w-full max-w-[1240px] glass-panel-elevated rounded-full px-6 py-2.5 flex items-center justify-between transition-all duration-300 border border-white/10 hover:border-white/20 shadow-2xl bg-bg-surface/80 backdrop-blur-2xl">
              {/* Logo */}
              <Link href="/" className="flex items-center gap-2 group">
                <div className="relative w-8 h-8 rounded-full border border-purple-neon/60 flex items-center justify-center bg-bg-surface-2 transition-transform group-hover:scale-105 shadow-md shadow-purple-neon/20">
                  <span className="text-sm font-display font-bold text-white tracking-wider">V</span>
                  <span className="absolute text-[10px] text-blue-glow scale-90 opacity-60">X</span>
                </div>
                <span className="font-display font-bold text-lg tracking-wider text-white">
                  VAULT-<span className="text-purple-neon">X</span>
                </span>
              </Link>

              {/* Navigation links */}
              <nav className="flex items-center gap-6">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  if (link.hasMega) {
                    return (
                      <div
                        key={link.name}
                        className="relative py-1 cursor-pointer"
                        onMouseEnter={() => setMegaMenuOpen(true)}
                        onMouseLeave={() => setMegaMenuOpen(false)}
                      >
                        <span className={`text-xs font-semibold transition-colors flex items-center gap-1 uppercase tracking-wider ${
                          isActive ? 'text-purple-neon' : 'text-text-secondary hover:text-white'
                        }`}>
                          {link.name}
                          <span className="text-[9px] opacity-60">▼</span>
                        </span>

                        {/* Mega Menu */}
                        <AnimatePresence>
                          {megaMenuOpen && (
                            <motion.div
                              className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-[450px] p-4 rounded-2xl glass-panel-elevated grid grid-cols-2 gap-3 border border-white/10 shadow-2xl bg-bg-surface/95 backdrop-blur-2xl"
                              initial={{ opacity: 0, y: 15 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 15 }}
                              transition={{ duration: 0.2 }}
                            >
                              <div className="col-span-2 text-[10px] font-semibold text-text-muted uppercase tracking-wider px-2 pb-1 border-b border-white/5 font-mono">
                                Premium Archives & Collections
                              </div>
                              {categories.map((cat) => (
                                <Link
                                  key={cat.name}
                                  href={cat.href}
                                  className="p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-transparent hover:border-white/10 transition-all text-left"
                                >
                                  <span className={`text-xs font-bold flex items-center gap-1.5 ${cat.color}`}>
                                    <Sparkles className="w-3.5 h-3.5" />
                                    {cat.name}
                                  </span>
                                  <span className="text-[11px] text-text-secondary mt-1 block leading-normal">
                                    {cat.desc}
                                  </span>
                                </Link>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      className={`relative py-1 text-xs font-semibold uppercase tracking-wider transition-colors ${
                        isActive ? 'text-purple-neon' : 'text-text-secondary hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          className="absolute inset-x-0 -bottom-1 h-[2px] bg-gradient-to-r from-purple-neon to-blue-glow rounded-full"
                          layoutId="activeUnderline"
                        />
                      )}
                      {link.name}
                    </Link>
                  );
                })}
              </nav>

              {/* Action Buttons: Search, Wishlist, Compare, Sell CTA, Profile */}
              <div className="flex items-center gap-3">
                {/* Command Search Trigger */}
                <button
                  onClick={openSearch}
                  className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-text-secondary hover:text-white flex items-center gap-2 transition-all"
                  title="Search (Cmd + K)"
                >
                  <Search className="w-3.5 h-3.5 text-purple-neon" />
                  <span className="text-[11px] font-mono hidden lg:inline-block">Cmd + K</span>
                </button>

                {/* Compare Icon */}
                <button
                  onClick={openCompare}
                  className="relative p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-text-secondary hover:text-white transition-all"
                  title="Compare Matrix"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                  {compareCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-purple-neon text-white font-mono text-[9px] font-bold flex items-center justify-center">
                      {compareCount}
                    </span>
                  )}
                </button>

                {/* Wishlist Icon */}
                <button
                  onClick={openWishlist}
                  className="relative p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-text-secondary hover:text-white transition-all"
                  title="Wishlist"
                >
                  <Heart className="w-4 h-4" />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white font-mono text-[9px] font-bold flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </button>

                {/* Sell Account CTA */}
                <button
                  onClick={openSellModal}
                  className="px-4 py-1.5 rounded-full bg-[#8B5CF6] hover:bg-[#7C3AED] text-xs font-bold text-white shadow-md shadow-[#8B5CF6]/20 transition-all flex items-center gap-1.5"
                >
                  <PlusCircle className="w-3.5 h-3.5 fill-white text-white" /> Sell Account
                </button>

                {/* Account / Login / Sign Up / Admin Buttons */}
                {user ? (
                  <div className="flex items-center gap-2">
                    <Link
                      href={user.role === 'admin' ? '/admin' : '/dashboard'}
                      className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      <User className="w-3.5 h-3.5 text-purple-neon" />
                      <span>{user.role === 'admin' ? 'Admin Panel' : 'Dashboard'}</span>
                    </Link>
                    <button
                      onClick={async () => {
                        await fetch('/api/auth/logout', { method: 'POST' });
                        useAuthStore.getState().setUser(null);
                      }}
                      className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/40 text-[11px] font-bold text-text-secondary hover:text-rose-300 transition-all"
                      title="Log Out"
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Link
                      href="/login"
                      className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      <User className="w-3.5 h-3.5 text-purple-neon" />
                      <span>Login</span>
                    </Link>
                    <Link
                      href="/signup"
                      className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-purple-neon to-purple-deep hover:from-purple-deep hover:to-purple-neon border border-purple-neon/50 text-xs font-bold text-white shadow-md shadow-purple-neon/20 transition-all flex items-center gap-1"
                    >
                      <span>Sign Up</span>
                    </Link>
                    <Link
                      href="/api/auth/quick-admin"
                      className="px-3 py-1.5 rounded-full bg-purple-neon/20 hover:bg-purple-neon/30 border border-purple-neon/40 text-[11px] font-bold text-purple-neon flex items-center gap-1 transition-all"
                      title="Quick Admin Access"
                    >
                      <Shield className="w-3 h-3" /> Admin
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.header>
        )}
      </AnimatePresence>
    </>
  );
}
