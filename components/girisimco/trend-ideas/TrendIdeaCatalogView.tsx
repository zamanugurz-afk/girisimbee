'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTHLY_TREND_IDEAS } from '@/lib/data/monthly-trend-ideas';
import { cn } from '@/lib/utils';
import { TrendIdeaCard } from './TrendIdeaCard';

const ITEMS_PER_PAGE = 4;

export function TrendIdeaCatalogView() {
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(MONTHLY_TREND_IDEAS.length / ITEMS_PER_PAGE));

  const hasPrev = page > 0;
  const hasNext = page < totalPages - 1;

  const goPrev = useCallback(() => {
    setPage((current) => (current > 0 ? current - 1 : current));
  }, []);

  const goNext = useCallback(() => {
    setPage((current) => (current < totalPages - 1 ? current + 1 : current));
  }, [totalPages]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (event.key === 'ArrowLeft') {
        goPrev();
      } else if (event.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goPrev, goNext]);

  const startIndex = page * ITEMS_PER_PAGE;
  const visibleItems = MONTHLY_TREND_IDEAS.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const navBtnClass = (enabled: boolean) =>
    cn(
      'flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-all duration-200',
      enabled
        ? 'gc-trend-nav-nudge bg-white dark:bg-zinc-900 border border-slate-200/95 dark:border-zinc-800 text-slate-700 dark:text-zinc-200 shadow-[0_2px_8px_rgba(15,23,42,0.06),0_10px_22px_-8px_rgba(15,23,42,0.12)] hover:border-amber-400 hover:bg-amber-50 hover:text-amber-950 dark:hover:border-amber-500/70 dark:hover:bg-amber-500/15 dark:hover:text-amber-300 hover:scale-105 active:scale-95 cursor-pointer'
        : 'bg-white/60 dark:bg-zinc-900/50 border border-slate-200/70 dark:border-zinc-800/70 text-slate-300 dark:text-zinc-700 cursor-not-allowed',
    );

  return (
    <div className="gc-header-offset min-h-[100svh] flex flex-col justify-center min-w-0 overflow-x-hidden bg-slate-100/45 dark:bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-4 xl:gap-6">
          {/* Sol Sayfa Geçiş Oku (Masaüstü) */}
          <button
            type="button"
            onClick={goPrev}
            disabled={!hasPrev}
            aria-label="Önceki sayfa"
            title="Önceki sayfa"
            className={cn('hidden lg:flex', navBtnClass(hasPrev))}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {/* Ortalanmış 4'lü (2×2) Editoryal Kart Izgarası */}
          <div className="w-full max-w-[1280px] min-w-0">
            <div
              key={page}
              className="gc-trend-page-enter relative grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-x-10 lg:gap-y-7"
            >
              {/* İki Sütun Arası Dikey Girişimbee Ayrım Çizgisi */}
              {visibleItems.length > 1 && (
                <div
                  className="hidden lg:block pointer-events-none absolute left-1/2 -translate-x-1/2 top-3 bottom-3 w-[1px] bg-slate-200/90 dark:bg-zinc-800"
                  aria-hidden="true"
                />
              )}

              {visibleItems.map((item, idx) => (
                <TrendIdeaCard key={item.id} item={item} index={startIndex + idx} />
              ))}
            </div>
          </div>

          {/* Sağ Sayfa Geçiş Oku (Masaüstü) */}
          <button
            type="button"
            onClick={goNext}
            disabled={!hasNext}
            aria-label="Sonraki sayfa"
            title="Sonraki sayfa"
            className={cn('hidden lg:flex', navBtnClass(hasNext))}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Minimal Sayfa Göstergesi ve Mobil Geçiş Okları */}
        {totalPages > 1 && (
          <div className="mt-7 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={goPrev}
              disabled={!hasPrev}
              aria-label="Önceki sayfa"
              className={cn('lg:hidden h-10 w-10', navBtnClass(hasPrev))}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 rounded-full bg-white/85 dark:bg-zinc-900/85 border border-slate-200/80 dark:border-zinc-800 px-3.5 py-2 shadow-sm">
              {Array.from({ length: totalPages }).map((_, i) => {
                const active = i === page;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPage(i)}
                    aria-label={`${i + 1}. sayfa`}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'h-2 rounded-full transition-all duration-300 cursor-pointer',
                      active
                        ? 'w-7 bg-amber-500'
                        : 'w-2 bg-slate-300 hover:bg-amber-400/75 dark:bg-zinc-700 dark:hover:bg-amber-400/75',
                    )}
                  />
                );
              })}
              <span className="ml-1.5 text-[11px] font-semibold tabular-nums text-slate-500 dark:text-zinc-400">
                {page + 1} / {totalPages}
              </span>
            </div>

            <button
              type="button"
              onClick={goNext}
              disabled={!hasNext}
              aria-label="Sonraki sayfa"
              className={cn('lg:hidden h-10 w-10', navBtnClass(hasNext))}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default TrendIdeaCatalogView;
