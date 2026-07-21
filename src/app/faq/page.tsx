'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { HelpCircle, Search, ChevronDown, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pagination } from '@/components/Pagination';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const LIMIT = 25;
const categories = ['all', 'Security', 'Account Details', 'Selling'];

function FAQInner() {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  const page           = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));
  const activeCategory = searchParams.get('category') ?? 'all';

  const [faqs, setFaqs]             = useState<FAQ[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal]           = useState(0);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(false);
  const [search, setSearch]         = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const listRef  = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchFaqs = useCallback(async (p: number, cat: string) => {
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setLoading(true);
    setError(false);
    try {
      const params = new URLSearchParams({
        page: String(p), limit: String(LIMIT),
        ...(cat !== 'all' && { category: cat }),
      });
      const res  = await fetch(`/api/faqs?${params}`, { signal: abortRef.current.signal });
      const data = await res.json();
      if (data.success) {
        setFaqs(data.data);
        setTotalPages(data.totalPages);
        setTotal(data.total);
      } else setError(true);
    } catch (e: any) {
      if (e.name !== 'AbortError') setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFaqs(page, activeCategory);
    return () => abortRef.current?.abort();
  }, [page, activeCategory, fetchFaqs]);

  const navigate = (overrides: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(overrides).forEach(([k, v]) => {
      if (!v || v === 'all') params.delete(k); else params.set(k, v);
    });
    params.delete('page'); // reset page on filter change
    router.push(`${pathname}?${params}`, { scroll: false });
  };

  const setPage = (p: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (p <= 1) params.delete('page'); else params.set('page', String(p));
    router.push(`${pathname}?${params}`, { scroll: false });
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Client-side search filter on loaded page data
  const displayed = search.trim()
    ? faqs.filter((f) =>
        f.question.toLowerCase().includes(search.toLowerCase()) ||
        f.answer.toLowerCase().includes(search.toLowerCase())
      )
    : faqs;

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 text-left">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-8 h-8 text-purple-neon" />
            Support FAQs
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            {loading ? 'Loading…' : `${total} answers — payment, unlinking credentials &amp; escrow safety`}
          </p>
        </div>
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            type="text"
            placeholder="Search FAQs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-full bg-white/[0.02] border border-white/5 text-xs text-white placeholder-text-muted focus:outline-none focus:border-purple-neon"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((cat) => (
          <button key={cat} onClick={() => navigate({ category: cat })}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all capitalize ${
              activeCategory === cat
                ? 'bg-purple-neon text-white'
                : 'bg-white/5 border border-white/10 text-text-secondary hover:bg-white/10'
            }`}
          >
            {cat === 'all' ? 'All Categories' : cat}
          </button>
        ))}
      </div>

      <div ref={listRef}>
        {loading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 bg-white/[0.02] border border-white/5 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="p-16 text-center rounded-2xl glass-panel border border-white/5 flex flex-col items-center gap-4">
            <span className="text-base font-bold text-white">Failed to load FAQs</span>
            <button onClick={() => fetchFaqs(page, activeCategory)}
              className="px-6 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white text-xs font-bold flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> Retry
            </button>
          </div>
        ) : displayed.length > 0 ? (
          <>
            <div className="flex flex-col gap-3">
              {displayed.map((faq) => (
                <div key={faq.id} className="rounded-xl glass-panel border border-white/5 overflow-hidden">
                  <button
                    onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
                    aria-expanded={expandedId === faq.id}
                    className="w-full text-left p-5 flex items-center justify-between font-bold text-white text-sm md:text-base hover:bg-white/[0.005]"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown className={`w-4 h-4 text-purple-neon transition-transform duration-300 ${expandedId === faq.id ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {expandedId === faq.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="p-5 pt-0 text-xs md:text-sm text-text-secondary leading-relaxed border-t border-white/5 bg-white/[0.005]">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
            {/* Only show pagination when not searching client-side */}
            {!search.trim() && (
              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
                loading={loading}
                scrollRef={listRef as React.RefObject<HTMLElement>}
              />
            )}
          </>
        ) : (
          <div className="p-12 text-center rounded-2xl glass-panel border border-white/5 text-text-muted text-xs">
            No FAQs match your search term. Feel free to contact our live chat coordinator!
          </div>
        )}
      </div>
    </div>
  );
}

export default function FAQPage() {
  return (
    <Suspense fallback={
      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 bg-white/[0.02] border border-white/5 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    }>
      <FAQInner />
    </Suspense>
  );
}
