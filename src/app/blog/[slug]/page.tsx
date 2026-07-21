'use client';

import { use, useState, useEffect } from 'react';
import Link from 'next/link';
import { Calendar, Clock, ChevronLeft, BookOpen, Share2 } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  image: string;
  date: string;
  readTime: string;
  category: string;
}

export default function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  const [blog, setBlog] = useState<BlogArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const addToast = useToastStore((state) => state.addToast);

  useEffect(() => {
    fetch('/api/blogs')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          const found = data.data.find((b: any) => b.slug === resolvedParams.slug);
          setBlog(found || null);
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [resolvedParams.slug]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    addToast('Article link copied!', 'info');
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 animate-pulse text-center">
        <div className="h-96 bg-white/[0.02] border border-white/5 rounded-3xl" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="max-w-md mx-auto px-6 py-32 text-center flex flex-col items-center gap-4">
        <BookOpen className="w-12 h-12 text-text-muted" />
        <h1 className="text-xl font-bold text-white">Article Not Found</h1>
        <Link href="/blog" className="px-6 py-2 bg-gradient-primary rounded-full text-xs font-bold text-white">
          Return to Blog Hub
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-3xl mx-auto px-6 py-10 text-left">
      <Link href="/blog" className="inline-flex items-center gap-1 text-xs text-text-secondary hover:text-white mb-6 uppercase tracking-wider font-semibold">
        <ChevronLeft className="w-4 h-4" />
        Back to Blog Hub
      </Link>

      <div className="flex items-center justify-between gap-4 mb-4">
        <span className="text-xs font-bold text-purple-neon uppercase tracking-widest font-mono">
          {blog.category}
        </span>
        <button onClick={handleShare} className="p-2 rounded-full border border-white/5 bg-white/[0.02] hover:bg-white/5 text-text-muted hover:text-white transition-colors">
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      <h1 className="text-2xl md:text-4xl font-display font-bold text-white leading-tight">
        {blog.title}
      </h1>

      <div className="flex items-center gap-4 text-xs text-text-muted mt-4 font-mono font-bold border-b border-white/5 pb-6">
        <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{blog.date}</span>
        <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{blog.readTime}</span>
      </div>

      <div className="aspect-[21/9] rounded-2xl overflow-hidden bg-black/40 border border-white/5 my-8">
        <img src={blog.image} alt={blog.title} className="w-full h-full object-cover" />
      </div>

      <div
        className="prose prose-invert max-w-none text-sm text-text-secondary leading-relaxed space-y-4"
        dangerouslySetInnerHTML={{ __html: blog.content }}
      />
    </article>
  );
}
