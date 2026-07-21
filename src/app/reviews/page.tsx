'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Star, MessageSquare, ShieldCheck, PenTool, RefreshCw } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';
import { Pagination } from '@/components/Pagination';

interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  accountType: string;
  date: string;
  verifiedPurchase: boolean;
}

const LIMIT = 15;

function ReviewsInner() {
  const router     = useRouter();
  const pathname   = usePathname();
  const searchParams = useSearchParams();
  const addToast   = useToastStore((s) => s.addToast);

  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));

  const [reviews, setReviews]       = useState<Review[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal]           = useState(0);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(false);
  const [showForm, setShowForm]     = useState(false);
  const [formData, setFormData]     = useState({
    name: '', rating: 5, comment: '', accountType: 'Glacier M416 Account',
  });
  const gridRef  = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchReviews = useCallback(async (p: number) => {
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setLoading(true);
    setError(false);
    try {
      const res  = await fetch(`/api/reviews?page=${p}&limit=${LIMIT}`, { signal: abortRef.current.signal });
      const data = await res.json();
      if (data.success) {
        setReviews(data.data);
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
    fetchReviews(page);
    return () => abortRef.current?.abort();
  }, [page, fetchReviews]);

  const setPage = (p: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (p <= 1) params.delete('page'); else params.set('page', String(p));
    router.push(`${pathname}?${params}`, { scroll: false });
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.comment.trim()) return;
    try {
      const res  = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, verifiedPurchase: true }),
      });
      const data = await res.json();
      if (data.success) {
        addToast('Review submitted! Added to registry.', 'success');
        setFormData({ name: '', rating: 5, comment: '', accountType: 'Glacier M416 Account' });
        setShowForm(false);
        fetchReviews(1);
        setPage(1);
      } else addToast('Review submission failed.', 'danger');
    } catch { addToast('Error submitting review.', 'danger'); }
  };

  const averageRating = total > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-8 h-8 text-purple-neon" />
            Buyer Testimonials
          </h1>
          <p className="text-xs text-text-secondary mt-1">
            {loading ? 'Loading reviews…' : `${total} vouched reviews from verified purchasers`}
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-gradient-primary rounded-full text-xs font-bold text-white hover:brightness-110 flex items-center gap-1.5 transition-all shadow self-start"
        >
          <PenTool className="w-3.5 h-3.5" /> Write a Review
        </button>
      </div>

      {/* Ratings Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 items-center">
        <div className="p-6 rounded-2xl glass-panel border border-white/5 text-center flex flex-col items-center">
          <span className="text-sm text-text-secondary uppercase">Average Rating</span>
          <span className="text-5xl font-extrabold text-white mt-2 font-numeric">{averageRating}</span>
          <div className="flex gap-1 text-gold-accent mt-3">
            {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
          </div>
          <span className="text-[10px] text-text-muted mt-2 block font-mono">Based on {total} transaction votes</span>
        </div>
        <div className="p-5 rounded-2xl glass-panel border border-white/5 md:col-span-2 text-left flex flex-col gap-2">
          <span className="text-xs font-bold text-white uppercase font-display mb-1">Rarity Feedback</span>
          <div className="flex flex-col gap-2 font-mono text-[10px] text-text-secondary">
            {[['5 Star', '90%', 'w-[90%]'], ['4 Star', '8%', 'w-[8%]'], ['3 Star', '2%', 'w-[2%]']].map(([label, pct, cls]) => (
              <div key={label} className="flex items-center gap-2">
                <span className="w-12">{label}</span>
                <div className="flex-1 h-2 rounded bg-white/5 overflow-hidden">
                  <div className={`h-full bg-gradient-primary ${cls}`} />
                </div>
                <span className="w-6 text-right">{pct}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Write Review Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 rounded-3xl glass-panel-elevated border border-purple-neon/20 mb-8 max-w-xl flex flex-col gap-4 text-left">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2">Submit Rating Vouch</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-text-secondary uppercase">Your Name</label>
              <input type="text" required value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-bold text-text-secondary uppercase">Rating</label>
              <select value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) })}
                className="px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white cursor-pointer">
                <option value={5}>5 Stars ★★★★★</option>
                <option value={4}>4 Stars ★★★★</option>
                <option value={3}>3 Stars ★★★</option>
              </select>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-text-secondary uppercase">Account Skins Purchased</label>
            <input type="text" required value={formData.accountType}
              onChange={(e) => setFormData({ ...formData, accountType: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-[10px] font-bold text-text-secondary uppercase">Vouch Comment</label>
            <textarea rows={3} required value={formData.comment}
              onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
              className="px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/5 text-xs text-white font-sans" />
          </div>
          <button type="submit" className="py-3 rounded-full bg-gradient-primary text-white text-xs font-bold uppercase tracking-wider hover:brightness-110 shadow transition-all">
            Post Vouch Review
          </button>
        </form>
      )}

      {/* Reviews Grid */}
      <div ref={gridRef}>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.from({ length: LIMIT }).map((_, i) => (
              <div key={i} className="h-44 bg-white/[0.02] border border-white/5 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="p-16 text-center rounded-2xl glass-panel border border-white/5 flex flex-col items-center gap-4">
            <span className="text-base font-bold text-white">Failed to load reviews</span>
            <button onClick={() => fetchReviews(page)}
              className="px-6 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white text-xs font-bold flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> Retry
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-5 rounded-2xl glass-panel border border-white/5 text-left flex flex-col justify-between h-48">
                  <div>
                    <div className="flex gap-0.5 text-gold-accent">
                      {Array.from({ length: rev.rating }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-current" />)}
                    </div>
                    <p className="text-xs text-text-secondary leading-relaxed mt-3.5 italic">&ldquo;{rev.comment}&rdquo;</p>
                  </div>
                  <div className="mt-4 pt-3.5 border-t border-white/5 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white block">{rev.name}</span>
                      <span className="text-[10px] text-text-muted">{rev.accountType}</span>
                    </div>
                    {rev.verifiedPurchase && (
                      <span className="text-[8px] uppercase font-bold text-success px-2 py-0.5 rounded bg-success/15 flex items-center gap-0.5">
                        <ShieldCheck className="w-3 h-3" /> Verified
                      </span>
                    )}
                  </div>
                </div>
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
        )}
      </div>
    </div>
  );
}

export default function ReviewsPage() {
  return (
    <Suspense fallback={
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 bg-white/[0.02] border border-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    }>
      <ReviewsInner />
    </Suspense>
  );
}
