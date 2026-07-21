'use client';

import { useState, useEffect, useRef, useCallback, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Compass, Filter, Search, SlidersHorizontal, ArrowUpDown, RefreshCw } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { Pagination } from '@/components/Pagination';

interface AccountListing {
  id: string;
  name: string;
  slug: string;
  level: number;
  rank: string;
  kd: number;
  popularity: number;
  uc: number;
  price: number;
  oldPrice: number;
  verified: boolean;
  featured: boolean;
  liveStock: boolean;
  tier: 'mythic' | 'legendary' | 'standard';
  region: string;
  images: string[];
  mythicSetsCount: number;
  gunSkinsCount: number;
  xsuitsCount: number;
  vehiclesCount: number;
  emotesCount: number;
  companionsCount: number;
  inventoryChips: string[];
  seller: { name: string; rating: number; responseTime: string; verified: boolean };
  sold: boolean;
}

interface PaginatedResponse {
  success: boolean;
  data: AccountListing[];
  page: number;
  totalPages: number;
  total: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

const LIMIT = 20;
const ranks = ['Conqueror', 'Ace Dominator', 'Ace Master', 'Crown III'];
const tiers = ['mythic', 'legendary', 'standard'];

function AccountsInner() {
  const router    = useRouter();
  const pathname  = usePathname();
  const searchParams = useSearchParams();

  // Derive state from URL params
  const page        = useMemo(() => Math.max(1, parseInt(searchParams.get('page') ?? '1', 10)), [searchParams]);
  const search      = useMemo(() => searchParams.get('search') ?? '', [searchParams]);
  const selectedRank = useMemo(() => searchParams.get('rank') ?? 'all', [searchParams]);
  const selectedTier = useMemo(() => searchParams.get('tier') ?? 'all', [searchParams]);
  const maxPrice    = useMemo(() => parseInt(searchParams.get('maxPrice') ?? '60000', 10), [searchParams]);
  const minKd       = useMemo(() => parseFloat(searchParams.get('minKd') ?? '0'), [searchParams]);
  const sortBy      = useMemo(() => searchParams.get('sort') ?? 'newest', [searchParams]);

  const [accounts, setAccounts]       = useState<AccountListing[]>([]);
  const [totalPages, setTotalPages]   = useState(1);
  const [total, setTotal]             = useState(0);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Local filter state (controlled inputs before applying)
  const [localSearch,   setLocalSearch]   = useState(search);
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPrice);
  const [localMinKd,    setLocalMinKd]    = useState(minKd);

  const gridRef  = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Build URL preserving all active params */
  const buildUrl = useCallback((overrides: Record<string, string | number | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(overrides).forEach(([k, v]) => {
      if (v === null || v === '' || v === 'all' || v === 0) params.delete(k);
      else params.set(k, String(v));
    });
    // Always reset page when filter changes (unless explicitly setting page)
    if (!('page' in overrides)) params.delete('page');
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  }, [pathname, searchParams]);

  const navigate = useCallback((overrides: Record<string, string | number | null>) => {
    router.push(buildUrl(overrides), { scroll: false });
  }, [router, buildUrl]);

  const setPage = useCallback((p: number) => {
    navigate({ page: p <= 1 ? null : p });
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [navigate]);

  /** Fetch accounts from paginated API */
  const fetchAccounts = useCallback(async () => {
    // Cancel any in-flight request
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError(false);

    const params = new URLSearchParams({
      page:     String(page),
      limit:    String(LIMIT),
      sort:     sortBy,
      ...(search      && { search }),
      ...(selectedTier !== 'all' && { tier: selectedTier }),
      ...(selectedRank !== 'all' && { rank: selectedRank }),
      ...(maxPrice < 60000 && { maxPrice: String(maxPrice) }),
      ...(minKd > 0        && { minKd:   String(minKd) }),
    });

    try {
      const res  = await fetch(`/api/accounts?${params}`, { signal: abortRef.current.signal });
      const data: PaginatedResponse = await res.json();
      if (data.success) {
        setAccounts(data.data);
        setTotalPages(data.totalPages);
        setTotal(data.total);
      } else {
        setError(true);
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') setError(true);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, search, selectedTier, selectedRank, maxPrice, minKd]);

  useEffect(() => {
    fetchAccounts();
    return () => abortRef.current?.abort();
  }, [fetchAccounts]);

  // Debounce search input → push to URL
  const handleSearchChange = useCallback((value: string) => {
    setLocalSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      navigate({ search: value || null, page: null });
    }, 400);
  }, [navigate]);

  const resetFilters = useCallback(() => {
    setLocalSearch('');
    setLocalMaxPrice(60000);
    setLocalMinKd(0);
    router.push(pathname, { scroll: false });
  }, [router, pathname]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
            <Compass className="w-8 h-8 text-purple-neon" />
            Marketplace
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            {loading ? 'Loading accounts…' : `${total} live verified BGMI accounts`}
          </p>
        </div>

        {/* Search + Sort */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search glacier, x-suit, vehicle..."
              value={localSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white/[0.02] border border-white/5 text-xs text-white placeholder-text-muted focus:border-purple-neon focus:outline-none transition-all"
            />
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-text-muted" />
            <select
              value={sortBy}
              onChange={(e) => navigate({ sort: e.target.value, page: null })}
              className="px-4 py-2.5 rounded-full bg-white/[0.02] border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon cursor-pointer"
            >
              <option value="newest" className="bg-bg-surface-2 text-white">Newest First</option>
              <option value="price-low" className="bg-bg-surface-2 text-white">Price: Low to High</option>
              <option value="price-high" className="bg-bg-surface-2 text-white">Price: High to Low</option>
              <option value="kd-high" className="bg-bg-surface-2 text-white">KD Ratio: Highest</option>
            </select>
          </div>

          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="md:hidden p-2.5 rounded-full border border-white/5 bg-white/[0.02] text-white"
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Sidebar Filters */}
        <aside className="w-full md:w-64 p-5 rounded-2xl glass-panel border border-white/5 text-left sticky top-28 hidden md:block">
          <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-5">
            <h2 className="text-sm font-bold text-white flex items-center gap-1.5 font-display uppercase tracking-wider">
              <SlidersHorizontal className="w-4 h-4 text-purple-neon" />
              Vault Filters
            </h2>
            <button
              onClick={resetFilters}
              className="text-[10px] font-bold text-text-muted hover:text-purple-neon transition-colors uppercase tracking-wider"
            >
              Reset
            </button>
          </div>

          {/* Price Range */}
          <div className="mb-6">
            <label className="text-xs font-bold text-white uppercase tracking-wider block mb-2.5">Max Price (INR)</label>
            <input
              type="range" min="5000" max="60000" step="1000"
              value={localMaxPrice}
              onChange={(e) => setLocalMaxPrice(parseInt(e.target.value))}
              onMouseUp={(e) => navigate({ maxPrice: parseInt((e.target as HTMLInputElement).value), page: null })}
              onTouchEnd={(e) => navigate({ maxPrice: parseInt((e.target as HTMLInputElement).value), page: null })}
              className="w-full accent-purple-neon cursor-pointer h-1 bg-white/10 rounded-full"
            />
            <div className="flex justify-between text-[11px] font-mono text-purple-neon mt-2 font-bold">
              <span>₹5,000</span>
              <span>₹{localMaxPrice.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* KD Ratio */}
          <div className="mb-6">
            <label className="text-xs font-bold text-white uppercase tracking-wider block mb-2.5">Min KD Ratio</label>
            <input
              type="range" min="0" max="8" step="0.5"
              value={localMinKd}
              onChange={(e) => setLocalMinKd(parseFloat(e.target.value))}
              onMouseUp={(e) => navigate({ minKd: parseFloat((e.target as HTMLInputElement).value) || null, page: null })}
              onTouchEnd={(e) => navigate({ minKd: parseFloat((e.target as HTMLInputElement).value) || null, page: null })}
              className="w-full accent-purple-neon cursor-pointer h-1 bg-white/10 rounded-full"
            />
            <div className="flex justify-between text-[11px] font-mono text-purple-neon mt-2 font-bold">
              <span>0.0 KD</span>
              <span>{localMinKd.toFixed(1)}+ KD</span>
            </div>
          </div>

          {/* Rank */}
          <div className="mb-6">
            <label className="text-xs font-bold text-white uppercase tracking-wider block mb-2">Rank</label>
            <select
              value={selectedRank}
              onChange={(e) => navigate({ rank: e.target.value === 'all' ? null : e.target.value, page: null })}
              className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon cursor-pointer"
            >
              <option value="all">All Ranks</option>
              {ranks.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          {/* Tier */}
          <div className="mb-4">
            <label className="text-xs font-bold text-white uppercase tracking-wider block mb-2">Rarity Tier</label>
            <select
              value={selectedTier}
              onChange={(e) => navigate({ tier: e.target.value === 'all' ? null : e.target.value, page: null })}
              className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/5 text-xs text-white focus:outline-none focus:border-purple-neon cursor-pointer"
            >
              <option value="all">All Tiers</option>
              {tiers.map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
            </select>
          </div>
        </aside>

        {/* Mobile Filter Sheet */}
        {showMobileFilters && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md p-6 flex flex-col justify-between md:hidden">
            <div className="text-left">
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                <h3 className="text-base font-bold text-white">Refine Vault Listings</h3>
                <button onClick={() => setShowMobileFilters(false)} className="text-xs text-text-secondary hover:text-white">✕ Close</button>
              </div>
              <div className="mb-6">
                <label className="text-xs font-bold text-text-secondary uppercase block mb-2">Max Price</label>
                <input type="range" min="5000" max="60000" step="1000" value={localMaxPrice}
                  onChange={(e) => setLocalMaxPrice(parseInt(e.target.value))}
                  className="w-full accent-purple-neon h-1 bg-white/10" />
                <div className="text-xs text-purple-neon font-mono mt-1 font-bold">₹{localMaxPrice.toLocaleString('en-IN')}</div>
              </div>
              <div className="mb-6">
                <label className="text-xs font-bold text-text-secondary uppercase block mb-2">Min KD</label>
                <input type="range" min="0" max="8" step="0.5" value={localMinKd}
                  onChange={(e) => setLocalMinKd(parseFloat(e.target.value))}
                  className="w-full accent-purple-neon h-1 bg-white/10" />
                <div className="text-xs text-purple-neon font-mono mt-1 font-bold">{localMinKd.toFixed(1)}+ KD</div>
              </div>
            </div>
            <button
              onClick={() => {
                navigate({ maxPrice: localMaxPrice, minKd: localMinKd || null, page: null });
                setShowMobileFilters(false);
              }}
              className="w-full py-3.5 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider"
            >
              Apply Filters
            </button>
          </div>
        )}

        {/* Product Grid */}
        <div className="flex-1 w-full" ref={gridRef}>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-96 bg-white/[0.02] border border-white/5 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="p-16 text-center rounded-2xl glass-panel border border-white/5 w-full flex flex-col items-center gap-4">
              <span className="text-base font-bold text-white">Failed to load accounts</span>
              <button
                onClick={fetchAccounts}
                className="px-6 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white text-xs font-bold flex items-center gap-2 transition-all"
              >
                <RefreshCw className="w-4 h-4" /> Retry
              </button>
            </div>
          ) : accounts.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {accounts.map((account) => (
                  <ProductCard key={account.id} {...account} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
                loading={loading}
                scrollRef={gridRef as React.RefObject<HTMLElement>}
              />
            </>
          ) : (
            <div className="p-16 text-center rounded-2xl glass-panel border border-white/5 w-full flex flex-col items-center justify-center gap-3">
              <span className="text-base font-bold text-white">No Accounts Found</span>
              <span className="text-xs text-text-secondary max-w-sm leading-normal">
                Try widening your price range slider or clearing the search terms. We audit new accounts constantly!
              </span>
              <button
                onClick={resetFilters}
                className="mt-2 px-6 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white text-xs font-bold transition-all"
              >
                Clear Search &amp; Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AccountsPage() {
  return (
    <Suspense fallback={
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-96 bg-white/[0.02] border border-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    }>
      <AccountsInner />
    </Suspense>
  );
}
