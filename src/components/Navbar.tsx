'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, LogIn, Sparkles, Shield, User, MessageCircle, HelpCircle, Layers, Star, MessageSquare } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { useToastStore } from '@/store/toastStore';

export default function Navbar() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [showRoleSwitcher, setShowRoleSwitcher] = useState(false);

  const cartAccount = useCartStore((state) => state.account);
  const cartAddons = useCartStore((state) => state.addons);
  const cartCount = cartAccount ? 1 + cartAddons.length : 0;

  const { user, login, logout } = useAuthStore();
  const addToast = useToastStore((state) => state.addToast);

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
    { name: 'Blog', href: '/blog' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Support', href: '/support' },
  ];

  const categories = [
    { name: 'Glacier Weapons', desc: 'Accounts with up-gradable M416 Ice & AWM Glacier.', href: '/collections/glacier', color: 'text-blue-glow' },
    { name: 'Conqueror Tier', desc: 'Exclusive high-KD competitive frames.', href: '/collections/conqueror', color: 'text-purple-neon' },
    { name: 'Mythic Outfits', desc: 'Skins that command status in the lobby.', href: '/collections/mythic', color: 'text-gold-accent' },
    { name: 'X-Suits Specials', desc: 'Maxed Golden Pharaoh & Poseidon skins.', href: '/collections/xsuits', color: 'text-danger' },
  ];

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.header
          className="fixed top-6 left-0 right-0 z-40 hidden md:flex justify-center px-4"
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="w-full max-w-[1100px] glass-panel rounded-full px-6 py-3 flex items-center justify-between transition-all duration-300 hover:border-white/15">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="relative w-8 h-8 rounded-full border border-purple-neon flex items-center justify-center bg-bg-surface-2 transition-transform group-hover:scale-105">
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
                      <span className={`text-sm font-medium transition-colors flex items-center gap-1 ${
                        isActive ? 'text-purple-neon' : 'text-text-secondary hover:text-white'
                      }`}>
                        {link.name}
                        <span className="text-[10px] opacity-60">▼</span>
                      </span>

                      {/* Mega Menu */}
                      <AnimatePresence>
                        {megaMenuOpen && (
                          <motion.div
                            className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-[450px] p-4 rounded-2xl glass-panel-elevated grid grid-cols-2 gap-3"
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 15 }}
                            transition={{ duration: 0.2 }}
                          >
                            <div className="col-span-2 text-xs font-semibold text-text-muted uppercase tracking-wider px-2 pb-1 border-b border-white/5">
                              Premium Archives
                            </div>
                            {categories.map((cat) => (
                              <Link
                                key={cat.name}
                                href={cat.href}
                                className="p-3 rounded-xl bg-white/[0.01] hover:bg-white/[0.04] border border-transparent hover:border-white/5 transition-all text-left"
                              >
                                <span className={`text-sm font-bold flex items-center gap-1.5 ${cat.color}`}>
                                  <Sparkles className="w-3.5 h-3.5" />
                                  {cat.name}
                                </span>
                                <span className="text-xs text-text-secondary mt-1 block leading-normal">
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
                    className="relative py-1 text-sm font-medium text-text-secondary hover:text-white transition-colors"
                  >
                    {isActive && (
                      <motion.span
                        className="absolute inset-x-0 -bottom-1 h-[2px] bg-gradient-primary rounded-full"
                        layoutId="activeUnderline"
                      />
                    )}
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-4">
              {/* WhatsApp Helper */}
              <a
                href="https://wa.me/919999999999"
                target="_blank"
                rel="noreferrer"
                className="text-text-secondary hover:text-white transition-colors"
                title="Support Helpline"
              >
                <MessageCircle className="w-5 h-5" />
              </a>

              {/* Cart Button */}
              <Link href="/cart" className="relative p-2 text-text-secondary hover:text-white transition-colors">
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-primary rounded-full text-[10px] font-bold flex items-center justify-center text-white shadow-md">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* User Menu / Role Switcher */}
              <div className="relative">
                {user ? (
                  <button
                    onClick={() => setShowRoleSwitcher(!showRoleSwitcher)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/5 hover:border-white/15 transition-all text-left"
                  >
                    <div className="w-6 h-6 rounded-full bg-purple-deep flex items-center justify-center text-xs font-bold text-white border border-purple-neon">
                      {user.name.charAt(0)}
                    </div>
                    <span className="text-xs font-semibold text-white max-w-[80px] truncate hidden lg:inline">
                      {user.name}
                    </span>
                    <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-purple-neon/20 text-purple-neon font-bold">
                      {user.role}
                    </span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      login('buyer');
                      addToast('Welcome back! Logged in as Karan Sharma (Buyer).', 'success');
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-primary text-white text-xs font-bold hover:brightness-110 hover:shadow-lg hover:shadow-purple-deep/30 transition-all cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    Enter Vault
                  </button>
                )}

                {/* Role Switcher Popover */}
                {showRoleSwitcher && user && (
                  <div className="absolute right-0 top-full mt-3 w-56 p-2 rounded-2xl glass-panel-elevated z-50 flex flex-col gap-1">
                    <div className="text-[10px] font-bold text-text-muted uppercase px-3 py-2 border-b border-white/5 flex items-center gap-1">
                      <Shield className="w-3 h-3 text-purple-neon" />
                      Session Simulator
                    </div>
                    <button
                      onClick={() => { login('buyer'); setShowRoleSwitcher(false); }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between ${
                        user.role === 'buyer' ? 'bg-purple-neon/15 text-purple-neon' : 'text-text-secondary hover:bg-white/[0.03]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <User className="w-3.5 h-3.5" />
                        Buyer Mode
                      </span>
                      {user.role === 'buyer' && <span className="text-[9px] font-bold">ACTIVE</span>}
                    </button>
                    <button
                      onClick={() => { login('seller'); setShowRoleSwitcher(false); }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between ${
                        user.role === 'seller' ? 'bg-purple-neon/15 text-purple-neon' : 'text-text-secondary hover:bg-white/[0.03]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5" />
                        Seller Mode
                      </span>
                      {user.role === 'seller' && <span className="text-[9px] font-bold">ACTIVE</span>}
                    </button>
                    <button
                      onClick={() => { login('admin'); setShowRoleSwitcher(false); }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between ${
                        user.role === 'admin' ? 'bg-purple-neon/15 text-purple-neon' : 'text-text-secondary hover:bg-white/[0.03]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Shield className="w-3.5 h-3.5" />
                        Admin Panel
                      </span>
                      {user.role === 'admin' && <span className="text-[9px] font-bold">ACTIVE</span>}
                    </button>

                    <div className="border-t border-white/5 my-1" />

                    {user.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setShowRoleSwitcher(false)}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs text-blue-glow hover:bg-white/[0.03] flex items-center gap-2"
                      >
                        <Shield className="w-3.5 h-3.5" />
                        Go to Admin Dashboard
                      </Link>
                    )}

                    {user.role === 'seller' && (
                      <Link
                        href="/dashboard/seller"
                        onClick={() => setShowRoleSwitcher(false)}
                        className="w-full text-left px-3 py-2 rounded-xl text-xs text-gold-accent hover:bg-white/[0.03] flex items-center gap-2"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Seller Hub
                      </Link>
                    )}

                    <Link
                      href="/dashboard"
                      onClick={() => setShowRoleSwitcher(false)}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs text-text-secondary hover:bg-white/[0.03] flex items-center gap-2"
                    >
                      <User className="w-3.5 h-3.5" />
                      Buyer Profile
                    </Link>

                    <button
                      onClick={() => { logout(); setShowRoleSwitcher(false); }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs text-danger hover:bg-danger/10 hover:text-danger transition-colors flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Exit Simulator
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.header>
      )}
    </AnimatePresence>
  );
}

function LogOut(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
    </svg>
  );
}
