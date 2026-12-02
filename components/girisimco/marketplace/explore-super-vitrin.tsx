'use client';

import { useEffect, useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight, MapPin, Zap } from 'lucide-react';
import type { ContentItem } from '@/features/categories/types/category.types';
import type { ListingId } from '@/lib/domain/ids';
import { resolveContextualListingImage } from '@/features/listings/services/contextual-listing-image-resolver';
import { listingHref } from '@/features/listings/services/listing.service';
import { FavoriteButton } from '@/components/girisimco/marketplace/favorite-button';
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
const AUTO_ROTATE_INTERVAL_MS = 10000; // 10 saniye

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

  // If parent already fetched the full unfiltered result set (e.g. 0 listings or <= page size),
  // skip the redundant second Supabase round-trip completely.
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

      // A. Kategoriye özel çekilen süper ilanlar
      for (const item of categorySuperListings) {
        if ((item.isUrgent || item.isShowcase) && !seen.has(item.id)) {
          combined.push(item);
          seen.add(item.id);
        }
      }

      // B. Props items içindeki bu kategoriye/flow'a ait süper ilanlar
      for (const item of items) {
        if ((item.isUrgent || item.isShowcase) && !seen.has(item.id)) {
          // Kariyer akışı doğrulaması: seek sayfasında iş arayan, hire sayfasında iş ilanı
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

    // Genel pazaryeri vitrini (hiçbir kategori seçilmemişse)
    if (globalSuperListings.length > 0) {
      return globalSuperListings.filter((item) => item.isUrgent || item.isShowcase);
    }
    return items.filter((item) => item.isUrgent || item.isShowcase);
  }, [isCategoryScoped, categorySuperListings, items, jobFlow, globalSuperListings]);

  const [pageIndex, setPageIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Kategori veya akış değiştiğinde sayfa numarasını başa sar
  useEffect(() => {
    setPageIndex(0);
  }, [categorySlug, jobFlow]);

  const totalPages = Math.ceil(superItems.length / ITEMS_PER_PAGE);

  // 10 saniyede bir sonraki 4'lüye otomatik geçiş
  useEffect(() => {
    if (isPaused || totalPages <= 1) return;

    const interval = setInterval(() => {
      setPageIndex((prev) => (prev + 1) % totalPages);
    }, AUTO_ROTATE_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [totalPages, isPaused]);

  if (superItems.length === 0) return null;

  const visibleItems = superItems.slice(
    pageIndex * ITEMS_PER_PAGE,
    pageIndex * ITEMS_PER_PAGE + ITEMS_PER_PAGE,
  );

  const handlePrev = () => {
    setPageIndex((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const handleNext = () => {
    setPageIndex((prev) => (prev + 1) % totalPages);
  };

  return (
    <section
      className={cn(
        'relative mb-10 min-w-0 overflow-hidden rounded-[2rem] p-4 sm:p-6 transition-all duration-500 border-2 bg-gradient-to-b from-amber-500/[0.04] via-amber-500/[0.015] to-transparent dark:from-amber-500/[0.08] dark:to-zinc-950/50 gc-super-vitrin-border-pulse',
        className,
      )}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Süper İlanlar Vitrini"
    >
      {/* Arka Plan Vurgu Işığı */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-16 -bottom-16 h-48 w-48 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />

      {/* BAŞLIK VE SAYFALAMA ŞERİDİ */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-slate-950 shadow-xs">
            <Zap className="h-4 w-4 fill-slate-950 stroke-[2.5]" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <span>Süper İlanlar</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Vitrin
            </span>
          </h2>
        </div>

        {/* SAĞ TARAF: OKLAR & TÜMÜNÜ GÖR */}
        <div className="flex items-center gap-2">
          {totalPages > 1 && (
            <div className="flex items-center gap-1 bg-white/80 dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-800 rounded-xl p-1 shadow-xs">
              <button
                type="button"
                onClick={handlePrev}
                className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 transition-colors"
                aria-label="Önceki vitrin ilanları"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs font-bold text-slate-600 dark:text-zinc-400 px-1 tabular-nums">
                {pageIndex + 1}/{totalPages}
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-600 dark:text-zinc-300 transition-colors"
                aria-label="Sonraki vitrin ilanları"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {onViewAllSuper && (
            <button
              type="button"
              onClick={onViewAllSuper}
              className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 hover:underline px-2 py-1"
            >
              Tüm Süper İlanlar ({superItems.length})
            </button>
          )}
        </div>
      </div>

      {/* 4'LÜ VİTRİN KARTLARI IZGARASI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {visibleItems.map((item) => {
          const itemHref = item.href ?? (item.listingId ? listingHref(item.id) : `/ilan/${item.id}`);
          const displayImage = resolveContextualListingImage({
            title: item.title,
            description: item.description || item.detail,
            categorySlug: item.listingGroupLabel || item.tag,
            categoryName: item.listingTypeLabel || 'İlan',
            sector: item.sector,
            imageUrl: item.imageUrl,
            coverUrl: item.coverUrl,
          });

          return (
            <div
              key={item.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl border-2 border-amber-400/80 dark:border-amber-500/70 bg-white dark:bg-zinc-900/90 shadow-[0_4px_20px_rgba(245,158,11,0.12)] dark:shadow-[0_4px_20px_rgba(245,158,11,0.06)] hover:shadow-[0_8px_30px_rgba(245,158,11,0.24)] hover:border-amber-500 transition-all duration-300"
            >
              {/* ÜST GÖRSEL ALANI */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-zinc-800">
                <Link href={itemHref} prefetch={true} className="block h-full w-full">
                  <Image
                    src={displayImage}
                    alt={item.title}
                    fill
                    className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
                    unoptimized
                  />
                  {/* Karartma degrade */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                </Link>

                {/* SÜPER İLAN ROZETİ */}
                <div className="absolute top-2.5 right-2.5 z-10 pointer-events-none">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-md">
                    <Zap className="h-3 w-3 fill-slate-950" />
                    <span>SÜPER İLAN</span>
                  </span>
                </div>

                {/* Favori Butonu */}
                <div className="absolute top-2.5 left-2.5 z-10">
                  <FavoriteButton listingId={(item.listingId ?? item.id) as ListingId} title={item.title} />
                </div>
              </div>

              {/* KART İÇERİK BİLGİSİ */}
              <div className="flex flex-1 flex-col p-4">
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    <Link href={itemHref} prefetch={true} className="hover:underline">
                      {item.title}
                    </Link>
                  </h3>

                  <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400 line-clamp-1">
                    {item.sector || item.listingTypeLabel || item.listingGroupLabel || 'Girişimbee İlanı'}
                  </p>
                </div>

                {/* Konum */}
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 border-t border-slate-100 dark:border-zinc-800/80 pt-2.5">
                  <span className="inline-flex items-center gap-1 line-clamp-1">
                    <MapPin className="h-3 w-3 text-slate-400" />
                    <span>{item.location || 'Türkiye'}</span>
                  </span>
                </div>

                {/* İNCELE BUTONU */}
                <Link
                  href={itemHref}
                  prefetch={true}
                  className="mt-3 flex h-9 w-full items-center justify-center rounded-xl border border-amber-400/80 bg-amber-50/50 hover:bg-amber-500 text-amber-900 hover:text-slate-950 dark:bg-amber-500/10 dark:hover:bg-amber-500 dark:text-amber-300 dark:hover:text-slate-950 text-xs font-bold transition-all duration-200 shadow-2xs"
                >
                  <span>İncele</span>
                  <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
