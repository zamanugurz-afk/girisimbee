'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { resolveCategorySlug } from '@/features/listings/config/marketplace.config';
import { useMarketplaceBrowse } from '@/features/listings/hooks/use-marketplace-browse';
import type { MarketplaceFilterState } from '@/features/listings/types/marketplace.types';
import {
  JOB_HIRE_CARD_COLOR,
  JOB_SEEKER_CARD_COLOR,
} from '@/features/listings/utils/listing-card-display';
import { ListingFilters } from '@/components/girisimco/marketplace/listing-filters';
import { ListingFeed } from '@/components/girisimco/marketplace/listing-feed';
import { ListingFeedSkeleton } from '@/components/girisimco/ui/listing-card-skeleton';
import { MarketplaceSearchBar } from '@/components/girisimco/marketplace/marketplace-search-bar';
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
  title,
  accent,
  backHref,
  backLabel,
  hideCategoryFilter,
  showJobFlowFilters = false,
  showVentureFlowFilters,
  emptyTitle,
  emptyDescription,
  emptyCta,
  resultNoun = 'ilan',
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

  const hasLocalFilters = Boolean(
    filters.sector
    || filters.position
    || filters.careerLevel
    || filters.stage
    || filters.partnerType
    || filters.businessType
    || filters.conceptType
    || filters.solutionType
    || filters.targetAudience
    || filters.city,
  );
  const countToDisplay = hasLocalFilters ? displayedItems.length : total;

  // Kategoride Süper İlanlar varsa her sayfada üst sırada 4 Süper İlan sabit görünür,
  // alt sırada ise sayfa başına 4 ilan (toplam 8 kart/sayfa) listelenir.
  // Süper İlan yoksa her sayfada 2 sıra × 4 (toplam 8 ilan/sayfa) gösterilir.
  const hasSuperVitrin = useMemo(() => {
    if (filters.isUrgent) return false;
    return displayedItems.some((item) => item.isUrgent || item.isShowcase);
  }, [displayedItems, filters.isUrgent]);

  const feedPool = useMemo(() => {
    if (!hasSuperVitrin) return displayedItems;
    const supers = displayedItems.filter((item) => item.isUrgent || item.isShowcase);
    const firstRowSuperIds = new Set(supers.slice(0, FIRST_PAGE_FEED_WITH_SUPER).map((item) => item.id));
    const regularItems = displayedItems.filter((item) => !item.isUrgent && !item.isShowcase);
    const extraSupers = supers.filter((item) => !firstRowSuperIds.has(item.id));
    return [...regularItems, ...extraSupers];
  }, [displayedItems, hasSuperVitrin]);

  const pageSize = hasSuperVitrin ? FIRST_PAGE_FEED_WITH_SUPER : STANDARD_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(feedPool.length / pageSize));

  const safePage = Math.min(currentPage, totalPages - 1);
  const showSuperVitrinOnCurrentPage = hasSuperVitrin;

  useEffect(() => {
    if (isLoading || isLoadingMore || !hasMore) return;
    if (safePage >= totalPages - 1) {
      void loadMore();
    }
  }, [isLoading, isLoadingMore, hasMore, safePage, totalPages, loadMore]);

  const paginatedItems = useMemo(() => {
    const start = safePage * pageSize;
    return feedPool.slice(start, start + pageSize);
  }, [feedPool, pageSize, safePage]);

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
      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-200',
      enabled
        ? 'gc-trend-nav-nudge bg-white dark:bg-zinc-900 border border-slate-200/95 dark:border-zinc-800 text-slate-700 dark:text-zinc-200 shadow-[0_2px_8px_rgba(15,23,42,0.06),0_10px_22px_-8px_rgba(15,23,42,0.12)] hover:border-amber-400 hover:bg-amber-50 hover:text-amber-950 dark:hover:border-amber-500/70 dark:hover:bg-amber-500/15 dark:hover:text-amber-300 hover:scale-105 active:scale-95 cursor-pointer'
        : 'bg-white/60 dark:bg-zinc-900/50 border border-slate-200/70 dark:border-zinc-800/70 text-slate-300 dark:text-zinc-700 cursor-not-allowed',
    );

  const showSideArrows = !isLoading && displayedItems.length > 0 && totalPages > 1;
  const showSidebarFilter = categorySlug === 'ortak-bul';
  const resolvedTitle =
    title ?? categoryMeta?.label ?? (initialQuery ? `"${initialQuery}" araması` : 'İlanları Keşfet');

  return (
    <div className="gc-header-offset min-h-[100svh] flex flex-col justify-center min-w-0 overflow-x-clip [overflow-anchor:none] bg-slate-100/45 dark:bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-3 pb-6 sm:px-5 lg:px-6">
        {error && (
          <div className="mb-4 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-center">
            <p className="text-sm text-destructive">{error}</p>
            <Button variant="outline" size="sm" className="mt-3 rounded-lg" onClick={refresh}>
              Tekrar Dene
            </Button>
          </div>
        )}

        <div
          className={cn(
            'flex flex-col lg:flex-row lg:items-start gap-4 xl:gap-5',
            !showSidebarFilter && 'justify-center',
          )}
        >
          {/* SOL FİLTRE KARTI — Şimdilik yalnızca Ortak Arıyorum (/partners) sayfasında aktif */}
          {showSidebarFilter && (
            <aside className="w-full lg:w-[244px] shrink-0 font-display lg:sticky lg:top-[calc(var(--gc-header-height)+12px)]">
              <div
                className={cn(
                  'flex flex-col overflow-hidden rounded-2xl',
                  'bg-white dark:bg-zinc-900',
                  'border border-slate-200/95 dark:border-zinc-800',
                  'ring-1 ring-slate-900/[0.03] dark:ring-white/[0.04]',
                  'shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_20px_-6px_rgba(15,23,42,0.09),0_18px_34px_-16px_rgba(15,23,42,0.08)]',
                  'dark:shadow-[0_2px_6px_rgba(0,0,0,0.35),0_14px_28px_-10px_rgba(0,0,0,0.5)]',
                )}
              >
                {/* Üst Başlık Bloğu */}
                <div className="px-4 pt-3.5 pb-3 bg-gradient-to-b from-amber-50/40 via-white to-white dark:from-amber-500/[0.06] dark:via-zinc-900 dark:to-zinc-900">
                  {backHref && (
                    <Link
                      href={backHref}
                      className="mb-1.5 inline-flex items-center gap-1 font-display text-[10.5px] font-semibold text-slate-500 hover:text-amber-700 dark:text-zinc-400 dark:hover:text-amber-400 transition-colors"
                    >
                      <ArrowLeft className="h-3 w-3" />
                      <span>{backLabel ?? 'Geri Dön'}</span>
                    </Link>
                  )}
                  <h1 className="font-display text-[15px] font-semibold tracking-[-0.015em] leading-[1.3] text-[#0F172A] dark:text-zinc-100">
                    {resolvedTitle}
                  </h1>
                </div>

                {/* Girişimbee Ayrım Çizgisi */}
                <div className="h-px mx-3.5 bg-slate-200/90 dark:bg-zinc-700/80 shrink-0" aria-hidden="true" />

                {/* Filtre Kontrolleri */}
                <div id="tum-filtreler-alani" className="p-3.5">
                  <ListingFilters
                    layout="sidebar"
                    items={items}
                    filters={filters}
                    onChange={updateFilters}
                    hideCategory={hideCategoryFilter ?? Boolean(categorySlug)}
                    showJobFlowFilters={showJobFlowFilters}
                    showVentureFlowFilters={
                      showVentureFlowFilters
                      ?? (categorySlug === 'ortak-bul' || categorySlug === 'isletme-devri')
                    }
                    searchSlot={
                      <MarketplaceSearchBar
                        defaultQuery={initialQuery ?? filters.query}
                        className="w-full"
                        inputClassName="h-9 min-h-[36px] bg-slate-50/60 focus:bg-white focus:border-amber-400 focus:ring-amber-400/20 font-display text-[12.5px] font-medium tracking-[-0.01em] text-[#0F172A] dark:text-zinc-100 placeholder:font-normal placeholder:text-slate-400"
                      />
                    }
                  />
                </div>

                {/* Girişimbee Ayrım Çizgisi */}
                <div className="h-px mx-3.5 bg-slate-200/90 dark:bg-zinc-700/80 shrink-0" aria-hidden="true" />

                {/* Alt Kehribar Aksiyon Şeridi (İlan Kartlarındaki İncele Şeridiyle Aynı Stil) */}
                <div className="p-3.5 pt-3">
                  <Link
                    href={resolvedEmptyCta.href}
                    className="group block w-full"
                  >
                    <div className="gc-incele-hover-pulse w-full rounded-xl bg-amber-50/95 group-hover:bg-amber-500 dark:bg-amber-500/15 dark:group-hover:bg-amber-500 border border-amber-200/80 group-hover:border-amber-500 dark:border-amber-500/25 py-2.5 px-3 flex items-center justify-center gap-1.5 transition-colors duration-200">
                      <Plus className="h-3.5 w-3.5 text-amber-950 group-hover:text-slate-950 dark:text-amber-300 dark:group-hover:text-slate-950 transition-colors" />
                      <span className="font-display text-[12.5px] font-semibold tracking-[0.02em] text-amber-950 group-hover:text-slate-950 dark:text-amber-300 dark:group-hover:text-slate-950 transition-colors duration-200">
                        İlan Ver
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            </aside>
          )}

          {/* FİLTRE İLE İLANLAR ARASI DİKEY GİRİŞİMBEE AYRIM ÇİZGİSİ */}
          {showSidebarFilter && (
            <div
              className="hidden lg:block w-px self-stretch my-3 bg-slate-200/90 dark:bg-zinc-800 shrink-0"
              aria-hidden="true"
            />
          )}

          {/* SAĞ ANA VİTRİN ALANI — Süper İlanlar ve Alttaki İlanlar Birebir Aynı Sütun Çizgisinde */}
          <div className={cn('min-w-0', showSidebarFilter ? 'flex-1' : 'w-full')}>
            <div
              className={cn(
                'flex items-center justify-center gap-2.5 xl:gap-3.5',
                showSideArrows && showSuperVitrinOnCurrentPage && 'xl:px-[54px]',
              )}
            >
              {/* Sol Sayfa Geçiş Oku (Yalnızca Süper Vitrin yoksa klasik dikey orta konumda) */}
              {showSideArrows && !showSuperVitrinOnCurrentPage && (
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={!hasPrev}
                  aria-label="Önceki sayfa"
                  title="Önceki sayfa"
                  className={cn('hidden xl:flex', navBtnClass(hasPrev))}
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>
              )}

              {/* Ortalanmış 2 Sıra × 4'lü (Toplam 8 İlan/Sayfa) Vitrin Alanı */}
              <div id="tum-ilanlar-akisi" className={cn('min-w-0', showSidebarFilter ? 'flex-1' : 'w-full max-w-[1280px]')}>
                {/* 1. ÜSTTE: 4 SÜPER İLAN */}
                {showSuperVitrinOnCurrentPage && (
                  <ExploreSuperVitrin
                    className="mb-0"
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

                {/* SÜPER İLANLAR İLE ALTTAKİ İLANLAR ARASI BOŞLUK VE TAM ORTAYA HİZALI SAĞ/SOL OKLAR */}
                {showSuperVitrinOnCurrentPage && (
                  <div className="relative h-7" aria-hidden={!showSideArrows}>
                    {showSideArrows && (
                      <>
                        <div className="hidden xl:block absolute -left-[54px] top-1/2 -translate-y-1/2 z-10">
                          <button
                            type="button"
                            onClick={goPrev}
                            disabled={!hasPrev}
                            aria-label="Önceki sayfa"
                            title="Önceki sayfa"
                            className={navBtnClass(hasPrev)}
                          >
                            <ChevronLeft className="h-4.5 w-4.5" />
                          </button>
                        </div>
                        <div className="hidden xl:block absolute -right-[54px] top-1/2 -translate-y-1/2 z-10">
                          <button
                            type="button"
                            onClick={goNext}
                            disabled={!hasNext}
                            aria-label="Sonraki sayfa"
                            title="Sonraki sayfa"
                            className={navBtnClass(hasNext)}
                          >
                            <ChevronRight className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* ALTTA 4 İLAN (Süper Vitrin yoksa 8 İlan — Süper Vitrin ile birebir eşit yatay hizalama) */}
                <div className="px-3 sm:px-3.5 border-x-2 border-transparent">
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
              </div>

              {/* Sağ Sayfa Geçiş Oku (Yalnızca Süper Vitrin yoksa klasik dikey orta konumda) */}
              {showSideArrows && !showSuperVitrinOnCurrentPage && (
                <button
                  type="button"
                  onClick={goNext}
                  disabled={!hasNext}
                  aria-label="Sonraki sayfa"
                  title="Sonraki sayfa"
                  className={cn('hidden xl:flex', navBtnClass(hasNext))}
                >
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Alt Minimal Sayfa Göstergesi — Flex satırının dışında yer aldığı için sol sticky filtre tam 2. sıranın alt kenarında durur */}
        {!isLoading && totalPages > 1 && (
          <div
            className={cn(
              'mt-4 flex items-center justify-center gap-3',
              showSidebarFilter && 'lg:pl-[277px] xl:pl-[285px]',
            )}
          >
            <button
              type="button"
              onClick={goPrev}
              disabled={!hasPrev}
              aria-label="Önceki sayfa"
              className={cn('xl:hidden h-9 w-9', navBtnClass(hasPrev))}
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
                    onClick={() => {
                      setCurrentPage(i);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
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
              className={cn('xl:hidden h-9 w-9', navBtnClass(hasNext))}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
