'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Home, Compass, PlusCircle, Heart, User } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';

import { useAuthStore } from '@/store/authStore';

export default function MobileNav() {
  const pathname = usePathname();
  const wishlistItems = useWishlistStore((state) => state.items);
  const user = useAuthStore((state) => state.user);

  const profileHref = user ? (user.role === 'admin' ? '/admin' : '/dashboard/seller') : '/login';

  const menuItems = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Browse', href: '/accounts', icon: Compass },
    { name: 'Sell', href: '/sell', icon: PlusCircle },
    { name: 'Saved', href: '/wishlist', icon: Heart, badge: wishlistItems.length },
    { name: 'Profile', href: profileHref, icon: User },
  ];

  return (
    <nav className="fixed bottom-6 inset-x-4 z-40 md:hidden flex justify-center">
      <div className="w-full max-w-[450px] glass-panel-elevated rounded-full px-6 py-3 flex items-center justify-between shadow-2xl">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link key={item.name} href={item.href} className="relative flex flex-col items-center justify-center p-2">
              <motion.div
                animate={isActive ? { scale: 1.15, y: -4 } : { scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className={`relative p-1 rounded-full ${isActive ? 'text-purple-neon' : 'text-text-secondary'}`}
              >
                {/* Glow ring under active icon */}
                {isActive && (
                  <motion.div
                    className="absolute inset-0 -m-1 rounded-full bg-purple-neon/20 blur-md -z-10"
                    layoutId="activeGlowRing"
                  />
                )}
                <Icon className="w-5.5 h-5.5" />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-primary rounded-full text-[9px] font-bold flex items-center justify-center text-white">
                    {item.badge}
                  </span>
                ) : null}
              </motion.div>

              <span className={`text-[9px] font-medium tracking-wider mt-1 transition-colors ${
                isActive ? 'text-white font-semibold' : 'text-text-muted'
              }`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
