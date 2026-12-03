'use client';

import { useEffect, useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import type { ContentItem } from '@/features/categories/types/category.types';
import { ContentCard } from '@/components/girisimco/content-card';
import { cn } from '@/lib/utils';
import type { JobFlowFilter } from '@/features/listings/types/marketplace.types';
import type { PartnershipIntent } from '@/features/founders/partnership-intent';

interface ExploreSuperVitrinProps {
  items: ContentItem[];
  totalCount?: number;
  parentLoading?: boolean;
  hasExtraFilters?: boolean;
  categorySlug?: string;
  jobFlow?: JobFlowFilter;
  partnershipIntent?: PartnershipIntent;
  onViewAllSuper?: () => void;
  className?: string;
}

const ITEMS_PER_PAGE = 4;
const AUTO_ROTATE_INTERVAL_MS = 10000;

export function ExploreSuperVitrin({
  items,
  totalCount,
  parentLoading = false,
  hasExtraFilters = false,
  categorySlug,
  jobFlow,
  partnershipIntent,
  onViewAllSuper,
  className,
}: ExploreSuperVitrinProps) {
  const isCategoryScoped = Boolean(categorySlug || jobFlow);

  const [categorySuperListings, setCategorySuperListings] = useState<ContentItem[]>([]);
  const [globalSuperListings, setGlobalSuperListings] = useState<ContentItem[]>([]);

  const parentHasFullScope =
    !parentLoading
    && !hasExtraFilters
    && totalCount !== undefined
    && totalCount <= items.length;

  // 1. Kategori / Flow bazlı süper ilanları yalnızca eksik sayfa varsa çek
  useEffect(() => {
    if (!isCategoryScoped || parentLoading || parentHasFullScope) {
      setCategorySuperListings([]);
      return;
    }

    let cancelled = false;
    async function loadCategorySupers() {
      try {
        const { getClientContainer } = await import('@/lib/persistence/container');
        const { listingBrowseService } = getClientContainer();
        const res = await listingBrowseService.browse({
          categorySlug,
          jobFlow,
          partnershipIntent,
          limit: 40,
        });
        if (!cancelled && res.data) {
          const supers = res.data.filter((item) => item.isUrgent || item.isShowcase);
          setCategorySuperListings(supers);
        }
      } catch {
        // Hata durumunda items prop'undaki süper ilanlar kullanılacak
      }
    }

    void loadCategorySupers();
    return () => {
      cancelled = true;
    };
  }, [categorySlug, jobFlow, partnershipIntent, isCategoryScoped, parentLoading, parentHasFullScope]);

  // 2. Yalnızca genel pazaryerinde ve eksik sayfa varsa global süper ilanları çek
  useEffect(() => {
    if (isCategoryScoped || parentLoading || parentHasFullScope) {
      setGlobalSuperListings([]);
      return;
    }

    let cancelled = false;
    async function loadGlobalSupers() {
      try {
        const { getClientContainer } = await import('@/lib/persistence/container');
        const { listingBrowseService } = getClientContainer();
        const res = await listingBrowseService.browse({ isUrgent: true, limit: 30 });
        if (!cancelled && res.data && res.data.length > 0) {
          setGlobalSuperListings(res.data);
        }
      } catch {
        // fall back to props
      }
    }

    void loadGlobalSupers();
    return () => {
      cancelled = true;
    };
  }, [isCategoryScoped, parentLoading, parentHasFullScope]);

  // 3. Süper ilanlar havuzu (Kategori bazında KESİNLİKLE sadece o kategorinin süper ilanları)
  const superItems = useMemo(() => {
    if (isCategoryScoped) {
      const combined: ContentItem[] = [];
      const seen = new Set<string>();

      for (const item of categorySuperListings) {
        if ((item.isUrgent || item.isShowcase) && !seen.has(item.id)) {
          combined.push(item);
          seen.add(item.id);
        }
      }

      for (const item of items) {
        if ((item.isUrgent || item.isShowcase) && !seen.has(item.id)) {
          if (jobFlow === 'seek' && item.listingTypeSlug && item.listingTypeSlug !== 'is-ariyorum') {
            continue;
          }
          if (jobFlow === 'hire' && item.listingTypeSlug && item.listingTypeSlug !== 'ise-aliyorum') {
            continue;
          }
          combined.push(item);
          seen.add(item.id);
        }
      }

      // KESİN KURAL: Bu kategoride süper ilan yoksa boş döner (asla diğer kategorilerden ilan çekilmez)
      return combined;
    }

    if (globalSuperListings.length > 0) {
      return globalSuperListings.filter((item) => item.isUrgent || item.isShowcase);
    }
    return items.filter((item) => item.isUrgent || item.isShowcase);
  }, [isCategoryScoped, categorySuperListings, items, jobFlow, globalSuperListings]);

  const [pageIndex, setPageIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    setPageIndex(0);
  }, [categorySlug, jobFlow]);

  const totalPages = Math.ceil(superItems.length / ITEMS_PER_PAGE);

  // 4'ten fazla süper ilan varsa 10 sn aralıklarla diğer süper ilanlara otomatik geçiş (hover'da duraklar, manuel geçişte sayaç sıfırlanır)
  useEffect(() => {
    if (isPaused || totalPages <= 1) return;

    const timer = window.setTimeout(() => {
      setPageIndex((prev) => (prev + 1) % totalPages);
    }, AUTO_ROTATE_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [totalPages, isPaused, pageIndex]);

  if (superItems.length === 0) return null;

  // 4'ten fazla süper ilan varsa her geçişte 4'lü vitrin daima dolu kalır
  const visibleItems: ContentItem[] = [];
  const start = pageIndex * ITEMS_PER_PAGE;
  const slotCount = Math.min(ITEMS_PER_PAGE, superItems.length);
  for (let i = 0; i < slotCount; i += 1) {
    visibleItems.push(superItems[(start + i) % superItems.length]);
  }

  const handlePrev = () => {
    setPageIndex((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const handleNext = () => {
    setPageIndex((prev) => (prev + 1) % totalPages);
  };

  const navBtnClass =
    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 bg-white dark:bg-zinc-900 border border-amber-300/90 dark:border-amber-500/40 text-amber-950 dark:text-amber-300 shadow-[0_2px_8px_rgba(15,23,42,0.06)] hover:border-amber-500 hover:bg-amber-50 hover:scale-105 active:scale-95 cursor-pointer';

  return (
    <section
      className={cn(
        'relative mb-7 w-full min-w-0 overflow-hidden rounded-[1.5rem] px-3 py-3.5 sm:px-3.5 sm:py-4 transition-all duration-500 border-2 bg-gradient-to-b from-amber-500/[0.04] via-amber-500/[0.015] to-white/70 dark:from-amber-500/[0.08] dark:to-zinc-950/60 gc-super-vitrin-border-pulse',
        className,
      )}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Süper İlanlar Vitrini"
    >
      {/* 4'ten fazla süper ilan varsa üst kenarda ince 10 sn geçiş ilerleme çizgisi */}
      {totalPages > 1 && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-amber-500/15 overflow-hidden"
          aria-hidden="true"
        >
          <div
            key={`vitrin-progress-${pageIndex}`}
            className="h-full w-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-400 gc-super-vitrin-progress"
            style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
          />
        </div>
      )}

      {/* Arka Plan Vurgu Işığı */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-16 -bottom-16 h-40 w-40 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />

      {/* BAŞLIK ŞERİDİ */}
      <div className="relative z-10 flex items-center justify-between gap-4 mb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-slate-950 shadow-xs">
            <Zap className="h-4 w-4 fill-slate-950 stroke-[2.5]" />
          </div>
          <h2 className="font-display text-[17px] sm:text-[18.5px] font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Süper İlanlar</span>
            <span className="text-[11.5px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20">
              Vitrin
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                className={navBtnClass}
                aria-label="Önceki süper ilanlar"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-semibold text-slate-600 dark:text-zinc-400 px-1.5 tabular-nums">
                {pageIndex + 1} / {totalPages}
              </span>
              <button
                type="button"
                onClick={handleNext}
                className={navBtnClass}
                aria-label="Sonraki süper ilanlar"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {onViewAllSuper && (
            <button
              type="button"
              onClick={onViewAllSuper}
              className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:text-amber-800 hover:underline px-2 py-0.5"
            >
              Tüm Süper İlanlar ({superItems.length})
            </button>
          )}
        </div>
      </div>

      {/* 4'LÜ YAN YANA SÜPER İLANLAR EDİTORYAL IZGARASI */}
      <div key={pageIndex} className="relative z-10 gc-trend-page-enter grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {visibleItems.map((item) => (
          <ContentCard key={`${pageIndex}-${item.id}`} item={item} superHighlight />
        ))}
      </div>
    </section>
  );
}
