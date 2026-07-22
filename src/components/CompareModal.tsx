'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, ShieldCheck, Zap, Trash2, ArrowRight } from 'lucide-react';
import { useCompareStore } from '@/store/compareStore';
import { useUIStore } from '@/store/uiStore';
import Link from 'next/link';

export default function CompareModal() {
  const { items, removeItem, clearAll } = useCompareStore();
  const { isCompareOpen, closeCompare, openCheckout } = useUIStore();

  if (!isCompareOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeCompare}
          className="fixed inset-0 bg-black/80 backdrop-blur-xl"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-5xl glass-panel-elevated rounded-3xl overflow-hidden border border-white/10 shadow-2xl z-10 bg-bg-surface/95 my-8 p-6 md:p-8"
        >
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white font-display flex items-center gap-2">
                <Trophy className="w-6 h-6 text-purple-neon" /> Account Comparison Matrix
              </h2>
              <p className="text-xs text-text-secondary mt-1">
                Comparing {items.length} accounts side by side to help you choose the best value.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {items.length > 0 && (
                <button
                  onClick={clearAll}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-text-muted hover:text-white transition-all flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear All
                </button>
              )}
              <button
                onClick={closeCompare}
                className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/80 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="py-16 text-center text-text-muted space-y-3">
              <Trophy className="w-12 h-12 text-white/20 mx-auto" />
              <p className="text-sm font-medium">No accounts in compare matrix yet.</p>
              <p className="text-xs">Click the compare button on any product card to add accounts here!</p>
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="p-3 text-xs text-text-muted font-mono uppercase w-1/4">Spec / Attribute</th>
                    {items.map((item) => (
                      <th key={item.id} className="p-3 w-1/4 text-center">
                        <div className="relative group inline-block">
                          <img src={item.image} alt={item.name} className="w-20 h-16 object-cover rounded-xl border border-white/10 mx-auto" />
                          <button
                            onClick={() => removeItem(item.id)}
                            className="absolute -top-2 -right-2 p-1 rounded-full bg-rose-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                        <h4 className="text-xs font-bold text-white mt-2 line-clamp-1">{item.name}</h4>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  <tr>
                    <td className="p-3 text-text-secondary font-semibold">Price</td>
                    {items.map((item) => (
                      <td key={item.id} className="p-3 text-center font-bold text-white font-numeric text-sm">
                        ₹{item.price.toLocaleString('en-IN')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-text-secondary font-semibold">Level & Rank</td>
                    {items.map((item) => (
                      <td key={item.id} className="p-3 text-center text-purple-neon font-bold">
                        {item.rank} (Lvl {item.level})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-text-secondary font-semibold">K/D Ratio</td>
                    {items.map((item) => (
                      <td key={item.id} className="p-3 text-center font-bold text-emerald-400 font-numeric">
                        {item.kd.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-text-secondary font-semibold">UC Balance</td>
                    {items.map((item) => (
                      <td key={item.id} className="p-3 text-center font-bold text-gold-accent font-numeric">
                        {item.uc.toLocaleString()} UC
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-text-secondary font-semibold">Mythic Outfits</td>
                    {items.map((item) => (
                      <td key={item.id} className="p-3 text-center font-bold text-white">
                        {item.mythicSetsCount} Sets
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-text-secondary font-semibold">Gun Skins</td>
                    {items.map((item) => (
                      <td key={item.id} className="p-3 text-center font-bold text-blue-glow">
                        {item.gunSkinsCount} Skins
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 text-text-secondary font-semibold">Action</td>
                    {items.map((item) => (
                      <td key={item.id} className="p-3 text-center">
                        <Link
                          href={`/accounts/${item.slug}`}
                          onClick={closeCompare}
                          className="px-3 py-2 rounded-xl bg-purple-neon/20 hover:bg-purple-neon/40 border border-purple-neon/50 text-[11px] font-bold text-purple-neon hover:text-white transition-all inline-block"
                        >
                          View Listing
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
