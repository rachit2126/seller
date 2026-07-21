'use client';

import React, { memo, useMemo } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  loading?: boolean;
  disabled?: boolean;
  /** Scroll target ref — scrolled to on page change */
  scrollRef?: React.RefObject<HTMLElement | null>;
}

/** Build the visible page-number window with ellipsis gaps */
function buildPageWindow(current: number, total: number): (number | '...')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages: (number | '...')[] = [];

  const showLeftDots = current > 4;
  const showRightDots = current < total - 3;

  pages.push(1);

  if (showLeftDots) pages.push('...');

  const start = showLeftDots ? Math.max(2, current - 1) : 2;
  const end = showRightDots ? Math.min(total - 1, current + 1) : total - 1;

  for (let i = start; i <= end; i++) pages.push(i);

  if (showRightDots) pages.push('...');

  pages.push(total);

  return pages;
}

const PaginationButton = memo(function PaginationButton({
  onClick,
  disabled,
  active,
  loading,
  children,
  label,
  icon,
}: {
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  loading?: boolean;
  children?: React.ReactNode;
  label: string;
  icon?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={[
        'flex items-center justify-center transition-all duration-150 select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-neon rounded-lg',
        icon
          ? 'w-8 h-8 text-text-muted hover:text-white hover:bg-white/[0.06] disabled:opacity-25 disabled:cursor-not-allowed'
          : active
          ? 'min-w-[32px] h-8 px-2 text-[11px] font-bold text-white bg-purple-neon/90 border border-purple-neon shadow-[0_0_10px_rgba(155,92,255,0.45)] cursor-default'
          : 'min-w-[32px] h-8 px-2 text-[11px] font-mono text-text-secondary hover:text-white hover:bg-white/[0.06] disabled:opacity-25 disabled:cursor-not-allowed',
      ].join(' ')}
    >
      {children}
    </button>
  );
});

export const Pagination = memo(function Pagination({
  page,
  totalPages,
  onPageChange,
  loading = false,
  disabled = false,
  scrollRef,
}: PaginationProps) {
  const pageWindow = useMemo(() => buildPageWindow(page, totalPages), [page, totalPages]);

  if (totalPages <= 1) return null;

  const go = (next: number) => {
    if (next < 1 || next > totalPages || next === page || loading || disabled) return;
    onPageChange(next);
    // Smooth scroll to list top
    if (scrollRef?.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav
      role="navigation"
      aria-label="Pagination"
      className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      {/* Info — desktop */}
      <span className="hidden sm:block text-[10px] text-text-muted font-mono order-first">
        Page {page} of {totalPages}
      </span>

      {/* Controls */}
      <div className="flex items-center gap-1">
        {/* First — desktop only */}
        <span className="hidden sm:flex">
          <PaginationButton
            label="First page"
            icon
            disabled={page === 1 || disabled}
            loading={loading}
            onClick={() => go(1)}
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </PaginationButton>
        </span>

        {/* Prev */}
        <PaginationButton
          label="Previous page"
          icon
          disabled={page === 1 || disabled}
          loading={loading}
          onClick={() => go(page - 1)}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </PaginationButton>

        {/* Mobile: current/total */}
        <span className="sm:hidden flex items-center px-3 text-[11px] font-mono text-text-secondary min-w-[72px] justify-center">
          {loading ? '…' : `${page} / ${totalPages}`}
        </span>

        {/* Desktop: numbered pages */}
        <div className="hidden sm:flex items-center gap-0.5">
          {pageWindow.map((p, idx) =>
            p === '...' ? (
              <span
                key={`dots-${idx}`}
                className="w-8 h-8 flex items-center justify-center text-[11px] text-text-muted font-mono"
              >
                …
              </span>
            ) : (
              <PaginationButton
                key={p}
                label={`Page ${p}`}
                active={p === page}
                loading={loading}
                disabled={disabled}
                onClick={() => go(p as number)}
              >
                {p}
              </PaginationButton>
            )
          )}
        </div>

        {/* Next */}
        <PaginationButton
          label="Next page"
          icon
          disabled={page === totalPages || disabled}
          loading={loading}
          onClick={() => go(page + 1)}
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </PaginationButton>

        {/* Last — desktop only */}
        <span className="hidden sm:flex">
          <PaginationButton
            label="Last page"
            icon
            disabled={page === totalPages || disabled}
            loading={loading}
            onClick={() => go(totalPages)}
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </PaginationButton>
        </span>
      </div>

      {/* Right label — desktop */}
      <span className="hidden sm:block text-[10px] text-text-muted font-mono">
        {loading ? 'Loading…' : ''}
      </span>
    </nav>
  );
});
