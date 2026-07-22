'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import Navbar from './Navbar';
import MobileNav from './MobileNav';
import LoadingScreen from './LoadingScreen';
import CompareTray from './CompareTray';
import FloatingWhatsApp from './FloatingWhatsApp';
import GunCursor from './GunCursor';
import QuickViewModal from './QuickViewModal';
import CommandSearchModal from './CommandSearchModal';
import WishlistDrawer from './WishlistDrawer';
import CompareModal from './CompareModal';
import SellAccountModal from './SellAccountModal';
import CheckoutModal from './CheckoutModal';
import { useToastStore } from '@/store/toastStore';
import { useAuthStore } from '@/store/authStore';

export default function Providers({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const toasts = useToastStore((state) => state.toasts);
  const removeToast = useToastStore((state) => state.removeToast);
  const checkAuth = useAuthStore((state) => state.checkAuth);

  useEffect(() => {
    setMounted(true);
    checkAuth();
  }, [checkAuth]);

  if (!mounted) return <div className="min-h-screen bg-bg-void">{children}</div>;

  return (
    <>
      <GunCursor />
      <LoadingScreen />
      <Navbar />
      <main className="min-h-screen pb-28 md:pb-8 pt-0 md:pt-28">
        {children}
      </main>
      <MobileNav />
      <CompareTray />
      <FloatingWhatsApp />

      {/* Global Modals & Drawers */}
      <QuickViewModal />
      <CommandSearchModal />
      <WishlistDrawer />
      <CompareModal />
      <SellAccountModal />
      <CheckoutModal />

      {/* Slide-in Toast Notifications */}
      <div className="fixed top-6 right-6 z-[99] flex flex-col gap-3 w-full max-w-[360px] pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => {
            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: -20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                className="pointer-events-auto flex items-start gap-3 p-4 rounded-xl glass-panel-elevated shadow-lg border border-white/10"
              >
                {toast.type === 'success' && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                )}
                {toast.type === 'warning' && (
                  <AlertTriangle className="w-5 h-5 text-gold-accent flex-shrink-0 mt-0.5" />
                )}
                {toast.type === 'danger' && (
                  <XCircle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
                )}
                {toast.type === 'info' && (
                  <Info className="w-5 h-5 text-blue-glow flex-shrink-0 mt-0.5" />
                )}

                <div className="flex-1 text-xs text-white leading-normal pr-4">
                  {toast.message}
                </div>

                <button
                  onClick={() => removeToast(toast.id)}
                  className="text-text-muted hover:text-white transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </>
  );
}
