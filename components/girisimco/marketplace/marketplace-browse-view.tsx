'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { resolveCategorySlug } from '@/features/listings/config/marketplace.config';
import { useMarketplaceBrowse } from '@/features/listings/hooks/use-marketplace-browse';
import type { MarketplaceFilterState } from '@/features/listings/types/marketplace.types';
import {
  JOB_HIRE_CARD_COLOR,
  JOB_SEEKER_CARD_COLOR,
} from '@/features/listings/utils/listing-card-display';
import { ListingFeed } from '@/components/girisimco/marketplace/listing-feed';
import { ListingFeedSkeleton } from '@/components/girisimco/ui/listing-card-skeleton';
import { ExploreSuperVitrin } from '@/components/girisimco/marketplace/explore-super-vitrin';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const FIRST_PAGE_FEED_WITH_SUPER = 4;
const STANDARD_PAGE_SIZE = 8;

interface MarketplaceBrowsePageProps {
  categorySlug?: string;
  initialQuery?: string;
  initialFilters?: Partial<MarketplaceFilterState>;
  title?: string;
  description?: string;
  eyebrow?: string;
  accent?: string;
  backHref?: string;
  backLabel?: string;
  hideCategoryFilter?: boolean;
  showJobFlowFilters?: boolean;
  showVentureFlowFilters?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyCta?: { label: string; href: string };
  relatedCategorySlugs?: string[];
  resultNoun?: string;
}

export function MarketplaceBrowseView({
  categorySlug,
  initialQuery,
  initialFilters,
  accent,
  emptyTitle,
  emptyDescription,
  emptyCta,
}: MarketplaceBrowsePageProps) {
  const categoryMeta = categorySlug ? resolveCategorySlug(categorySlug) : null;
  const headerAccent = accent ?? categoryMeta?.accent;

  const {
    items,
    total,
    hasMore,
    isLoading,
    isLoadingMore,
    error,
    filters,
    updateFilters,
    loadMore,
    refresh,
  } = useMarketplaceBrowse({
    initialCategorySlug: categorySlug,
    initialQuery,
    initialFilters,
  });

  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    setCurrentPage(0);
  }, [filters, initialQuery]);

  const feedAccent =
    filters.jobFlow === 'seek'
      ? JOB_SEEKER_CARD_COLOR
      : filters.jobFlow === 'hire'
        ? JOB_HIRE_CARD_COLOR
        : headerAccent;

  const hasExtraFilters = Boolean(
    filters.query
    || filters.city
    || filters.isFeatured
    || filters.isUrgent
    || filters.publishedAfter,
  );

  const fallbackCategoryCta = useMemo(() => {
    if (filters.jobFlow === 'seek' || categorySlug === 'is-ariyorum' || categorySlug === 'is-bul') {
      return { label: 'İlk İlanı Oluştur', href: '/ilan/olustur?category=is-bul' };
    }
    if (filters.jobFlow === 'hire' || categorySlug === 'ise-al') {
      return { label: 'İlk İlanı Oluştur', href: '/ilan/olustur?category=ise-al' };
    }
    if (categorySlug === 'bayilik-al' || categorySlug === 'franchise') {
      return { label: 'İlk İlanı Oluştur', href: '/ilan/olustur?category=franchise' };
    }
    if (categorySlug === 'hizmetler') {
      return { label: 'İlk İlanı Oluştur', href: '/ilan/olustur?category=hizmetler' };
    }
    if (categorySlug === 'isletme-devri') {
      return { label: 'İlk İlanı Oluştur', href: '/ilan/olustur?category=isletme-devri&intent=sell' };
    }
    if (categorySlug === 'ortak-bul') {
      const intent = filters.partnershipIntent || 'seeking';
      return { label: 'İlk İlanı Oluştur', href: `/ilan/olustur?category=ortak-bul&intent=${intent}` };
    }
    if (categorySlug === 'dijital-ai') {
      return { label: 'İlk İlanı Oluştur', href: '/ilan/olustur?category=dijital-ai' };
    }
    if (categorySlug) {
      return { label: 'İlk İlanı Oluştur', href: `/ilan/olustur?category=${categorySlug}` };
    }
    return { label: 'İlk İlanı Oluştur', href: '/ilan/olustur' };
  }, [categorySlug, filters.jobFlow, filters.partnershipIntent]);

  const resolvedEmptyCta = emptyCta ?? fallbackCategoryCta;

  const displayedItems = useMemo(() => {
    return items.filter((item) => {
      if (filters.sector) {
        const itemSector = item.sector?.toLowerCase() ?? '';
        const targetSector = filters.sector.toLowerCase();
        if (!itemSector.includes(targetSector) && !targetSector.includes(itemSector)) {
          return false;
        }
      }
      if (filters.position) {
        const pos = (item.position || item.title || '').toLowerCase();
        const targetPos = filters.position.toLowerCase();
        if (!pos.includes(targetPos) && !targetPos.includes(pos)) {
          return false;
        }
      }
      if (filters.careerLevel) {
        const lvl = (item.experienceLevel || '').toLowerCase();
        const targetLvl = filters.careerLevel.toLowerCase();
        if (!lvl.includes(targetLvl) && !targetLvl.includes(lvl)) {
          return false;
        }
      }
      if (filters.stage) {
        const st = (item.stage || '').toLowerCase();
        const targetSt = filters.stage.toLowerCase();
        if (!st.includes(targetSt) && !targetSt.includes(st)) {
          return false;
        }
      }
      if (filters.partnerType) {
        const pt = (item.partnerType || '').toLowerCase();
        const targetPt = filters.partnerType.toLowerCase();
        if (!pt.includes(targetPt) && !targetPt.includes(pt)) {
          return false;
        }
      }
      if (filters.businessType) {
        const bt = (item.businessType || '').toLowerCase();
        const targetBt = filters.businessType.toLowerCase();
        if (!bt.includes(targetBt) && !targetBt.includes(bt)) {
          return false;
        }
      }
      if (filters.conceptType) {
        const ct = (item.conceptType || '').toLowerCase();
        const targetCt = filters.conceptType.toLowerCase();
        if (!ct.includes(targetCt) && !targetCt.includes(ct)) {
          return false;
        }
      }
      if (filters.solutionType) {
        const st = (item.solutionType || item.sector || '').toLowerCase();
        const targetSt = filters.solutionType.toLowerCase();
        if (!st.includes(targetSt) && !targetSt.includes(st)) {
          return false;
        }
      }
      if (filters.targetAudience) {
        const ta = (item.targetAudience || '').toLowerCase();
        const targetTa = filters.targetAudience.toLowerCase();
        if (!ta.includes(targetTa) && !targetTa.includes(ta)) {
          return false;
        }
      }
      if (filters.city) {
        const loc = (item.city || item.location || '').toLowerCase();
        const targetCity = filters.city.toLowerCase();
        if (!loc.includes(targetCity)) {
          return false;
        }
      }
      return true;
    });
  }, [
    items,
    filters.sector,
    filters.position,
    filters.careerLevel,
    filters.stage,
    filters.partnerType,
    filters.businessType,
    filters.conceptType,
    filters.solutionType,
    filters.targetAudience,
    filters.city,
  ]);

  // 1. sayfada bu kategoride Süper İlanlar varsa:
  //    Üst sıra = 4 Süper İlan, Alt sıra = 4 normal ilan (toplam 8 benzersiz ilan)
  // 2. sayfadan itibaren:
  //    Süper Vitrin gizlenir ve toplam 8 ilan (2 sıra × 4) gösterilir.
  const hasSuperVitrin = useMemo(() => {
    if (filters.isUrgent) return false;
    return displayedItems.some((item) => item.isUrgent || item.isShowcase);
  }, [displayedItems, filters.isUrgent]);

  const feedPool = useMemo(() => {
    if (!hasSuperVitrin) return displayedItems;
    // 1. sayfadaki Süper Vitrin'in ilk 4 ilanını alt sırada tekrar etmemek için ayır;
    // varsa kalan normal ilanları öne, 4'ten fazla süper ilanı sonraya al.
    const supers = displayedItems.filter((item) => item.isUrgent || item.isShowcase);
    const firstRowSuperIds = new Set(supers.slice(0, FIRST_PAGE_FEED_WITH_SUPER).map((item) => item.id));
    const regularItems = displayedItems.filter((item) => !item.isUrgent && !item.isShowcase);
    const extraSupers = supers.filter((item) => !firstRowSuperIds.has(item.id));
    return [...regularItems, ...extraSupers];
  }, [displayedItems, hasSuperVitrin]);

  const totalPages = useMemo(() => {
    if (hasSuperVitrin) {
      if (feedPool.length <= FIRST_PAGE_FEED_WITH_SUPER) return 1;
      return 1 + Math.ceil((feedPool.length - FIRST_PAGE_FEED_WITH_SUPER) / STANDARD_PAGE_SIZE);
    }
    return Math.max(1, Math.ceil(feedPool.length / STANDARD_PAGE_SIZE));
  }, [feedPool.length, hasSuperVitrin]);

  const safePage = Math.min(currentPage, totalPages - 1);
  const showSuperVitrinOnCurrentPage = hasSuperVitrin && safePage === 0;

  // Daha fazla ilan varsa ve kullanıcı son yüklü sayfaya yaklaştığında otomatik sonraki partiyi yükle
  useEffect(() => {
    if (isLoading || isLoadingMore || !hasMore) return;
    if (safePage >= totalPages - 1) {
      void loadMore();
    }
  }, [isLoading, isLoadingMore, hasMore, safePage, totalPages, loadMore]);

  const paginatedItems = useMemo(() => {
    if (hasSuperVitrin) {
      if (safePage === 0) {
        return feedPool.slice(0, FIRST_PAGE_FEED_WITH_SUPER);
      }
      const start = FIRST_PAGE_FEED_WITH_SUPER + (safePage - 1) * STANDARD_PAGE_SIZE;
      return feedPool.slice(start, start + STANDARD_PAGE_SIZE);
    }
    const start = safePage * STANDARD_PAGE_SIZE;
    return feedPool.slice(start, start + STANDARD_PAGE_SIZE);
  }, [feedPool, hasSuperVitrin, safePage]);

  const hasPrev = safePage > 0;
  const hasNext = safePage < totalPages - 1;

  const goPrev = useCallback(() => {
    setCurrentPage((prev) => (prev > 0 ? prev - 1 : prev));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goNext = useCallback(() => {
    setCurrentPage((prev) => (prev < totalPages - 1 ? prev + 1 : prev));
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const scrollToFeed = () => {
    const el = document.getElementById('tum-ilanlar-akisi');
    if (el) {
      const topOffset = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: topOffset, behavior: 'smooth' });
    }
  };

  const navBtnClass = (enabled: boolean) =>
    cn(
      'flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-all duration-200',
      enabled
        ? 'gc-trend-nav-nudge bg-white dark:bg-zinc-900 border border-slate-200/95 dark:border-zinc-800 text-slate-700 dark:text-zinc-200 shadow-[0_2px_8px_rgba(15,23,42,0.06),0_10px_22px_-8px_rgba(15,23,42,0.12)] hover:border-amber-400 hover:bg-amber-50 hover:text-amber-950 dark:hover:border-amber-500/70 dark:hover:bg-amber-500/15 dark:hover:text-amber-300 hover:scale-105 active:scale-95 cursor-pointer'
        : 'bg-white/60 dark:bg-zinc-900/50 border border-slate-200/70 dark:border-zinc-800/70 text-slate-300 dark:text-zinc-700 cursor-not-allowed',
    );

  const showSideArrows = !isLoading && displayedItems.length > 0 && totalPages > 1;

  return (
    <div className="gc-header-offset min-h-[100svh] flex flex-col justify-center min-w-0 overflow-x-clip [overflow-anchor:none] bg-slate-100/45 dark:bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-3 pb-6 sm:px-6 lg:px-8">
        {error && (
          <div className="mx-auto mb-4 max-w-[1280px] rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-center">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" size="sm" className="mt-3 rounded-lg" onClick={refresh}>
              Tekrar Dene
            </Button>
          </div>
        )}

        <div className="flex items-center justify-center gap-4 xl:gap-6">
          {/* Sol Sayfa Geçiş Oku (Masaüstü) */}
          {showSideArrows && (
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
          )}

          {/* Ortalanmış 2 Sıra × 4'lü (Toplam 8 İlan/Sayfa) Vitrin Alanı */}
          <div id="tum-ilanlar-akisi" className="w-full max-w-[1280px] min-w-0">
            {/* 1. SAYFADA EN ÜSTTE: 4 SÜPER İLAN */}
            {showSuperVitrinOnCurrentPage && (
              <ExploreSuperVitrin
                items={items}
                totalCount={total}
                parentLoading={isLoading}
                hasExtraFilters={hasExtraFilters}
                categorySlug={filters.categorySlug ?? categorySlug}
                jobFlow={filters.jobFlow}
                partnershipIntent={filters.partnershipIntent}
                onViewAllSuper={() => {
                  updateFilters({
                    isUrgent: true,
                    categorySlug: (filters.categorySlug ?? categorySlug) ?? undefined,
                    jobFlow: filters.jobFlow,
                    partnershipIntent: filters.partnershipIntent,
                    sector: undefined,
                    city: undefined,
                  });
                  scrollToFeed();
                }}
              />
            )}

            {/* 1. SAYFADA ALTTA 4 İLAN | 2. SAYFADAN İTİBAREN TOPLAM 8 İLAN (2×4) */}
            {isLoading ? (
              <ListingFeedSkeleton count={8} />
            ) : (paginatedItems.length > 0 || !showSuperVitrinOnCurrentPage) ? (
              <div key={safePage} className="gc-trend-page-enter">
                <ListingFeed
                  items={paginatedItems}
                  accent={feedAccent}
                  emptyMessage={
                    emptyTitle
                      ? (
                        filters.query
                        || filters.city
                        || filters.isFeatured
                        || filters.isUrgent
                        || filters.publishedAfter
                          ? 'Bu filtrelere uygun sonuç bulunmuyor.'
                          : emptyTitle
                      )
                      : (
                        filters.query
                        || filters.categorySlug
                        || filters.city
                        || filters.jobFlow
                        || filters.isFeatured
                        || filters.isUrgent
                        || filters.publishedAfter
                          ? 'Bu filtrelere uygun ilan bulunmuyor.'
                          : undefined
                      )
                  }
                  emptyDescription={
                    emptyTitle && !hasExtraFilters
                      ? emptyDescription
                      : 'Yayınlanan ilanlar burada listelenecek.'
                  }
                  emptyCta={resolvedEmptyCta}
                />
              </div>
            ) : null}
          </div>

          {/* Sağ Sayfa Geçiş Oku (Masaüstü) */}
          {showSideArrows && (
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
          )}
        </div>

        {/* Alt Minimal Sayfa Göstergesi ve Mobil Geçiş Okları */}
        {!isLoading && totalPages > 1 && (
          <div className="mt-4 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={goPrev}
              disabled={!hasPrev}
              aria-label="Önceki sayfa"
              className={cn('lg:hidden h-10 w-10', navBtnClass(hasPrev))}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 rounded-full bg-white/85 dark:bg-zinc-900/85 border border-slate-200/80 dark:border-zinc-800 px-3.5 py-1.5 shadow-sm">
              {Array.from({ length: totalPages }).map((_, i) => {
                const active = i === safePage;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrentPage(i)}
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
                {safePage + 1} / {totalPages}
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
