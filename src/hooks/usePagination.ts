'use client';

import { useCallback, useMemo } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';

export interface UsePaginationReturn {
  page: number;
  setPage: (page: number) => void;
  buildUrl: (page: number) => string;
}

export function usePagination(): UsePaginationReturn {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = useMemo(() => {
    const p = parseInt(searchParams.get('page') ?? '1', 10);
    return isNaN(p) || p < 1 ? 1 : p;
  }, [searchParams]);

  const buildUrl = useCallback(
    (nextPage: number): string => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextPage <= 1) {
        params.delete('page');
      } else {
        params.set('page', String(nextPage));
      }
      const qs = params.toString();
      return qs ? `${pathname}?${qs}` : pathname;
    },
    [pathname, searchParams]
  );

  const setPage = useCallback(
    (nextPage: number) => {
      router.push(buildUrl(nextPage), { scroll: false });
    },
    [router, buildUrl]
  );

  return { page, setPage, buildUrl };
}
