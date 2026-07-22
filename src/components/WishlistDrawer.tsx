'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Trash2, Zap, ArrowRight, ShieldCheck } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';
import { useUIStore } from '@/store/uiStore';
import { AccountListing, getMediaUrl } from '@/utils/db';
import Link from 'next/link';

export default function WishlistDrawer() {
  const { wishlist, removeItem, clearWishlist } = useWishlistStore();
  const { isWishlistOpen, closeWishlist, openCheckout } = useUIStore();
  const [savedAccounts, setSavedAccounts] = useState<AccountListing[]>([]);

  useEffect(() => {
    if (isWishlistOpen && wishlist.length > 0) {
      fetch('/api/accounts')
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            const filtered = data.data.filter((a: AccountListing) => wishlist.includes(a.id));
            setSavedAccounts(filtered);
          }
        });
    } else {
      setSavedAccounts([]);
    }
  }, [isWishlistOpen, wishlist]);

  if (!isWishlistOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeWishlist}
          className="fixed inset-0 bg-black/70 backdrop-blur-md"
        />

        <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-screen max-w-md bg-bg-surface/95 border-l border-white/10 backdrop-blur-2xl p-6 flex flex-col justify-between shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 font-display">
                  <Heart className="w-5 h-5 text-rose-500 fill-rose-500" /> Saved Wishlist ({wishlist.length})
                </h3>
                <button onClick={closeWishlist} className="p-2 text-text-muted hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-6 space-y-4 max-h-[70vh] overflow-y-auto pr-1">
                {savedAccounts.length > 0 ? (
                  savedAccounts.map((account) => (
                    <div key={account.id} className="flex gap-3 p-3 rounded-2xl bg-white/[0.02] border border-white/5 relative group">
                      <img src={getMediaUrl(account.images[0])} alt="" className="w-20 h-16 rounded-xl object-cover border border-white/10" />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] text-purple-neon font-mono font-bold">{account.rank}</span>
                        <h4 className="text-xs font-bold text-white truncate">{account.name}</h4>
                        <span className="text-xs font-bold text-white font-numeric block mt-1">
                          ₹{account.price.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="flex flex-col justify-between items-end">
                        <button onClick={() => removeItem(account.id)} className="text-text-muted hover:text-rose-400 p-1">
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => {
                            closeWishlist();
                            openCheckout(account);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-gradient-primary text-[10px] font-bold text-white flex items-center gap-1"
                        >
                          <Zap className="w-3 h-3 fill-white" /> Buy
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-text-muted text-xs">
                    Your wishlist is empty. Save your favorite BGMI listings!
                  </div>
                )}
              </div>
            </div>

            {savedAccounts.length > 0 && (
              <div className="pt-4 border-t border-white/10 space-y-3">
                <button
                  onClick={clearWishlist}
                  className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-text-muted hover:text-white transition-all"
                >
                  Clear Wishlist
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}
