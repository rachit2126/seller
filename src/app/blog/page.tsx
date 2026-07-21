'use client';

import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, Calendar, Clock, ArrowRight, RefreshCw } from 'lucide-react';
import { Pagination } from '@/components/Pagination';

interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  image: string;
  date: string;
  readTime: string;
  category: string;
}

const LIMIT = 12;

function BlogInner() {
  const router       = useRouter();
  const pathname     = usePathname();
  const searchParams = useSearchParams();

  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10));

  const [blogs, setBlogs]           = useState<BlogArticle[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal]           = useState(0);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(false);
  const gridRef  = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchBlogs = useCallback(async (p: number) => {
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setLoading(true);
    setError(false);
    try {
      const res  = await fetch(`/api/blogs?page=${p}&limit=${LIMIT}`, { signal: abortRef.current.signal });
      const data = await res.json();
      if (data.success) {
        setBlogs(data.data);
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
    fetchBlogs(page);
    return () => abortRef.current?.abort();
  }, [page, fetchBlogs]);

  const setPage = (p: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (p <= 1) params.delete('page'); else params.set('page', String(p));
    router.push(`${pathname}?${params}`, { scroll: false });
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 text-left">
      <div className="border-b border-white/5 pb-6 mb-8">
        <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
          <BookOpen className="w-8 h-8 text-purple-neon" />
          Market Intel &amp; Guides
        </h1>
        <p className="text-xs text-text-secondary mt-1">
          {loading ? 'Loading articles…' : `${total} articles — patch audits, pricing barometer updates &amp; security guides`}
        </p>
      </div>

      <div ref={gridRef}>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-64 bg-white/[0.02] border border-white/5 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="p-16 text-center rounded-2xl glass-panel border border-white/5 flex flex-col items-center gap-4">
            <span className="text-base font-bold text-white">Failed to load articles</span>
            <button onClick={() => fetchBlogs(page)}
              className="px-6 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-white text-xs font-bold flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> Retry
            </button>
          </div>
        ) : blogs.length === 0 ? (
          <div className="p-16 text-center rounded-2xl glass-panel border border-white/5">
            <span className="text-base font-bold text-white">No articles found.</span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {blogs.map((blog) => (
                <Link key={blog.id} href={`/blog/${blog.slug}`}
                  className="group rounded-3xl overflow-hidden glass-panel border border-white/5 flex flex-col justify-between h-[360px] hover:border-purple-neon/30 transition-all">
                  <div className="aspect-[21/9] overflow-hidden bg-black/40">
                    <img src={blog.image} alt={blog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="p-6 text-left flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-purple-neon tracking-widest">{blog.category}</span>
                      <h3 className="text-base font-bold text-white mt-1 group-hover:text-purple-neon transition-colors line-clamp-2">{blog.title}</h3>
                      <p className="text-xs text-text-secondary mt-2 line-clamp-2 leading-relaxed">{blog.summary}</p>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-text-muted mt-4 font-mono font-bold">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{blog.date}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{blog.readTime}</span>
                      </div>
                      <span className="flex items-center gap-1 text-purple-neon group-hover:text-white transition-colors">
                        Read article <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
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

export default function BlogPage() {
  return (
    <Suspense fallback={
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-64 bg-white/[0.02] border border-white/5 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    }>
      <BlogInner />
    </Suspense>
  );
}
