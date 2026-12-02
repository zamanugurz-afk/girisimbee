'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MONTHLY_TREND_IDEAS } from '@/lib/data/monthly-trend-ideas';
import { cn } from '@/lib/utils';
import { TrendIdeaCard } from './TrendIdeaCard';

const ITEMS_PER_PAGE = 4;
const PAGE_TURN_MS = 680;

type TurnState = {
  fromPage: number;
  toPage: number;
  direction: 'next' | 'prev';
  turnId: number;
};

function getPageItems(pageIndex: number) {
  const start = pageIndex * ITEMS_PER_PAGE;
  return {
    start,
    items: MONTHLY_TREND_IDEAS.slice(start, start + ITEMS_PER_PAGE),
  };
}

export function TrendIdeaCatalogView() {
  const [page, setPage] = useState(0);
  const [turn, setTurn] = useState<TurnState | null>(null);
  const turnTimerRef = useRef<number | null>(null);
  const turnCounterRef = useRef(0);

  const totalPages = Math.max(1, Math.ceil(MONTHLY_TREND_IDEAS.length / ITEMS_PER_PAGE));

  const goToPage = useCallback(
    (targetPage: number) => {
      if (targetPage < 0 || targetPage >= totalPages) return;
      if (targetPage === page) return;

      if (turnTimerRef.current !== null) {
        window.clearTimeout(turnTimerRef.current);
      }

      const direction: 'next' | 'prev' = targetPage > page ? 'next' : 'prev';
      turnCounterRef.current += 1;

      setTurn({
        fromPage: page,
        toPage: targetPage,
        direction,
        turnId: turnCounterRef.current,
      });
      setPage(targetPage);

      turnTimerRef.current = window.setTimeout(() => {
        setTurn(null);
        turnTimerRef.current = null;
      }, PAGE_TURN_MS);
    },
    [page, totalPages],
  );

  useEffect(() => {
    return () => {
      if (turnTimerRef.current !== null) {
        window.clearTimeout(turnTimerRef.current);
      }
    };
  }, []);

  const hasPrev = page > 0;
  const hasNext = page < totalPages - 1;

  const goPrev = useCallback(() => {
    if (page > 0) goToPage(page - 1);
  }, [page, goToPage]);

  const goNext = useCallback(() => {
    if (page < totalPages - 1) goToPage(page + 1);
  }, [page, totalPages, goToPage]);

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

  const navBtnClass = (enabled: boolean) =>
    cn(
      'flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-all duration-200',
      enabled
        ? 'gc-trend-nav-nudge bg-white dark:bg-zinc-900 border border-slate-200/95 dark:border-zinc-800 text-slate-700 dark:text-zinc-200 shadow-[0_2px_8px_rgba(15,23,42,0.06),0_10px_22px_-8px_rgba(15,23,42,0.12)] hover:border-amber-400 hover:bg-amber-50 hover:text-amber-950 dark:hover:border-amber-500/70 dark:hover:bg-amber-500/15 dark:hover:text-amber-300 hover:scale-105 active:scale-95 cursor-pointer'
        : 'bg-white/60 dark:bg-zinc-900/50 border border-slate-200/70 dark:border-zinc-800/70 text-slate-300 dark:text-zinc-700 cursor-not-allowed',
    );

  // Kitap sayfası katmanları:
  // - İleri ('next'): Altta yeni sayfa açılırken üstte eski sayfa sola doğru çevrilir.
  // - Geri ('prev'): Altta eski sayfa dururken üstte önceki sayfa soldan sağa kapanarak gelir.
  const basePageIndex = turn
    ? turn.direction === 'next'
      ? turn.toPage
      : turn.fromPage
    : page;

  const leafPageIndex = turn
    ? turn.direction === 'next'
      ? turn.fromPage
      : turn.toPage
    : null;

  const baseSpread = getPageItems(basePageIndex);
  const leafSpread = leafPageIndex !== null ? getPageItems(leafPageIndex) : null;

  return (
    <div className="gc-header-offset min-h-[100svh] flex flex-col justify-center min-w-0 overflow-x-clip [overflow-anchor:none] bg-slate-100/45 dark:bg-background">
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

          {/* Ortalanmış 4'lü (2×2) Kitap Sayfası Geçişli Vitrin */}
          <div className="gc-book-stage relative w-full max-w-[1280px] min-w-0 [overflow-anchor:none]">
            {/* Alt Sabit Sayfa Katmanı (Stable DOM node — scroll zıplamasını önler) */}
            <div
              className={cn(
                'grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7',
                turn && (turn.direction === 'next' ? 'gc-book-under-reveal' : 'gc-book-under-cover'),
              )}
            >
              {baseSpread.items.map((item, idx) => (
                <TrendIdeaCard key={item.id} item={item} index={baseSpread.start + idx} />
              ))}
            </div>

            {/* Üst Çevrilen Kitap Yaprağı Katmanı */}
            {turn && leafSpread && (
              <div
                key={`leaf-${turn.turnId}`}
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute -inset-3 z-20 rounded-3xl p-3',
                  'bg-[#f4f6f9] dark:bg-zinc-950',
                  'shadow-[0_24px_56px_-18px_rgba(15,23,42,0.28)] ring-1 ring-slate-200/80 dark:ring-zinc-800/80',
                  turn.direction === 'next' ? 'gc-book-leaf-next' : 'gc-book-leaf-prev',
                )}
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7">
                  {leafSpread.items.map((item, idx) => (
                    <TrendIdeaCard key={item.id} item={item} index={leafSpread.start + idx} />
                  ))}
                </div>
                {/* Gerçekçi Kağıt Kıvrım Işık/Gölge Yansıması */}
                <div className="gc-book-crease-shadow pointer-events-none absolute inset-0 rounded-3xl" />
              </div>
            )}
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
                    onClick={() => goToPage(i)}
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
