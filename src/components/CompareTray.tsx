'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRightLeft, Sparkles } from 'lucide-react';
import { useCompareStore } from '@/store/compareStore';

export default function CompareTray() {
  const { items, removeItem, clearCompare } = useCompareStore();

  if (items.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-[650px] p-4 rounded-2xl glass-panel-elevated shadow-2xl flex items-center justify-between gap-4 border border-purple-neon/20"
        initial={{ y: 150, opacity: 0, x: '-50%' }}
        animate={{ y: 0, opacity: 1, x: '-50%' }}
        exit={{ y: 150, opacity: 0, x: '-50%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      >
        <div className="flex items-center gap-4 overflow-x-auto py-1 scrollbar-none flex-1">
          {items.map((item) => (
            <div key={item.id} className="relative flex-shrink-0 flex items-center gap-2 bg-white/[0.02] border border-white/5 pl-2 pr-6 py-1.5 rounded-full">
              <div className="relative w-8 h-8 rounded-full overflow-hidden border border-purple-neon/30">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-[10px] font-bold text-white max-w-[90px] truncate">{item.name}</span>
                <span className="text-[9px] text-purple-neon font-mono">₹{item.price.toLocaleString('en-IN')}</span>
              </div>
              <button
                onClick={() => removeItem(item.id)}
                className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-text-muted hover:text-white transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}

          {/* Placeholders up to 4 */}
          {Array.from({ length: Math.max(0, 2 - items.length) }).map((_, idx) => (
            <div key={idx} className="flex-shrink-0 flex items-center gap-2 border border-dashed border-white/10 px-4 py-2 rounded-full text-[10px] text-text-muted">
              <ArrowRightLeft className="w-3 h-3" />
              Add account
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {items.length >= 2 ? (
            <Link
              href="/compare"
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-primary text-white text-xs font-bold hover:brightness-110 shadow-lg hover:shadow-purple-deep/30 transition-all"
            >
              Compare ({items.length})
              <Sparkles className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <span className="text-[10px] text-text-muted px-2">Add 2+ to compare</span>
          )}
          <button
            onClick={clearCompare}
            className="p-2 text-text-muted hover:text-danger hover:bg-danger/10 rounded-full transition-colors"
            title="Clear list"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
