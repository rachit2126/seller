'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Search, X, Sparkles, Trophy, ArrowRight, ShieldCheck, Flame } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { AccountListing, getMediaUrl } from '@/utils/db';

export default function CommandSearchModal() {
  const { isSearchOpen, closeSearch } = useUIStore();
  const [query, setQuery] = useState('');
  const [accounts, setAccounts] = useState<AccountListing[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        useUIStore.getState().toggleSearch();
      }
      if (e.key === 'Escape' && isSearchOpen) {
        closeSearch();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, closeSearch]);

  useEffect(() => {
    if (isSearchOpen && accounts.length === 0) {
      setLoading(true);
      fetch('/api/accounts')
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setAccounts(data.data);
          }
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [isSearchOpen, accounts.length]);

  const trendingTags = [
    'M416 Glacier Max',
    'Pharaoh X-Suit Lvl 6',
    'Conqueror C1S3',
    'Poseidon X-Suit',
    'Tesla Gold Roadster',
    'Fool M416'
  ];

  const filteredAccounts = useMemo(() => {
    if (!query.trim()) return accounts.slice(0, 4); // show featured/top 4
    const q = query.toLowerCase().trim();
    return accounts.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.rank.toLowerCase().includes(q) ||
        a.inventoryChips.some((c) => c.toLowerCase().includes(q))
    );
  }, [query, accounts]);

  if (!isSearchOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 md:pt-24 px-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeSearch}
          className="fixed inset-0 bg-black/80 backdrop-blur-xl"
        />

        {/* Search Modal Box */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-2xl glass-panel-elevated rounded-3xl overflow-hidden border border-white/10 shadow-2xl z-10 bg-bg-surface/95"
        >
          {/* SEARCH INPUT BAR */}
          <div className="relative flex items-center px-6 py-4 border-b border-white/10">
            <Search className="w-5 h-5 text-purple-neon mr-3" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search BGMI Accounts by skin, weapon, rank (e.g. Glacier Max, Pharaoh)..."
              className="w-full bg-transparent text-white placeholder-text-muted focus:outline-none text-sm md:text-base font-medium"
            />
            {query && (
              <button onClick={() => setQuery('')} className="p-1 text-text-muted hover:text-white mr-2">
                <X className="w-4 h-4" />
              </button>
            )}
            <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono text-text-muted bg-white/5 border border-white/10 rounded-md">
              ESC
            </kbd>
          </div>

          {/* TRENDING SEARCH CHIPS */}
          <div className="px-6 py-3 bg-white/[0.01] border-b border-white/5 flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[10px] uppercase font-mono text-text-muted font-bold flex items-center gap-1 flex-shrink-0">
              <Flame className="w-3 h-3 text-gold-accent" /> Trending:
            </span>
            {trendingTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setQuery(tag)}
                className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-text-secondary hover:text-white font-medium whitespace-nowrap transition-all"
              >
                {tag}
              </button>
            ))}
          </div>

          {/* LIVE RESULTS LIST */}
          <div className="p-4 max-h-[60vh] overflow-y-auto space-y-2">
            {loading ? (
              <div className="p-8 text-center text-text-muted text-xs animate-pulse">
                Searching Vault-X database...
              </div>
            ) : filteredAccounts.length > 0 ? (
              filteredAccounts.map((account) => (
                <Link
                  key={account.id}
                  href={`/accounts/${account.slug}`}
                  onClick={closeSearch}
                  className="flex items-center gap-4 p-3 rounded-2xl bg-white/[0.01] hover:bg-white/[0.05] border border-transparent hover:border-purple-neon/30 transition-all group"
                >
                  <div className="w-16 h-12 rounded-xl overflow-hidden bg-bg-surface-2 flex-shrink-0 border border-white/10">
                    <img src={getMediaUrl(account.images[0])} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] font-mono font-bold text-purple-neon uppercase">
                        {account.rank} · LVL {account.level}
                      </span>
                      {account.verified && (
                        <ShieldCheck className="w-3 h-3 text-emerald-400" />
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-white truncate group-hover:text-purple-neon transition-colors">
                      {account.name}
                    </h4>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span className="text-sm font-bold text-white font-numeric block">
                      ₹{account.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] text-text-muted font-mono">{account.uc} UC</span>
                  </div>

                  <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-purple-neon group-hover:translate-x-1 transition-all" />
                </Link>
              ))
            ) : (
              <div className="p-8 text-center text-text-muted text-xs">
                No accounts match "{query}". Try searching "Glacier" or "Conqueror".
              </div>
            )}
          </div>

          {/* FOOTER BAR */}
          <div className="px-6 py-3 bg-black/40 border-t border-white/5 flex items-center justify-between text-xs text-text-muted">
            <span>Showing {filteredAccounts.length} result(s)</span>
            <Link href="/accounts" onClick={closeSearch} className="text-purple-neon hover:underline font-bold flex items-center gap-1">
              View All Marketplace Accounts <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
