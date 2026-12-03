'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Megaphone, RotateCcw, Search, Store, X } from 'lucide-react';
import type { MarketItem } from '@/features/admin/market/types/market.types';
import { toPublicMarketItem } from '@/features/admin/market/lib/public-market-item';
import {
  MARKET_EMPTY_BACK_CTA,
  MARKET_EMPTY_DESCRIPTION,
  MARKET_EMPTY_TITLE,
} from '@/features/admin/market/presentation/market-copy';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const ITEMS_PER_PAGE = 4;
const ALL_VALUE = '__all__';

type MarketSortOption = 'featured' | 'newest' | 'az';

function inferMarketCategory(item: MarketItem): string {
  const haystack = `${item.title} ${item.description}`.toLocaleLowerCase('tr-TR');
  if (/(muhasebe|e-fatura|e-ticaret|erp|pos|qr|yapay zek|bot|yazılım|saas|bulut)/.test(haystack)) {
    return 'Yazılım ve Dijital Çözüm';
  }
  if (/(kahve|kafe|ekipman|mutfak|soğuk hava|endüstriyel|makine|kurulum)/.test(haystack)) {
    return 'Ekipman ve Kurulum';
  }
  if (/(kosgeb|tübitak|hibe|danışmanlık|şirket kuruluş|sanal ofis|yasal)/.test(haystack)) {
    return 'Kuruluş ve Danışmanlık';
  }
  if (/(marka|logo|tasarım|web|stüdyo|pazarlama|reklam|sosyal medya)/.test(haystack)) {
    return 'Marka ve Tasarım';
  }
  return 'Stratejik Fırsatlar';
}

function MarketEditorialCard({ item }: { item: MarketItem }) {
  const detailHref = `/market/${item.id}`;
  const externalHref = item.linkUrl && item.linkUrl.trim() ? item.linkUrl.trim() : null;
  const href = externalHref ?? detailHref;
  const isExternal = Boolean(externalHref && /^https?:\/\//i.test(externalHref));
  const categoryLabel = inferMarketCategory(item);
  const ctaText = item.ctaLabel?.trim() || 'Fırsatı İncele';

  const cardBody = (
    <article
      className={cn(
        'group flex h-full flex-col sm:flex-row sm:h-[322px] overflow-hidden rounded-2xl',
        'border border-slate-200/95 dark:border-zinc-800 bg-white dark:bg-zinc-900',
        'ring-1 ring-slate-900/[0.03] dark:ring-white/[0.04]',
        'shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_20px_-6px_rgba(15,23,42,0.09),0_18px_34px_-16px_rgba(15,23,42,0.08)]',
        'dark:shadow-[0_2px_6px_rgba(0,0,0,0.35),0_14px_28px_-10px_rgba(0,0,0,0.5)]',
        'transition-all duration-300 ease-out',
        'hover:border-amber-400/80 dark:hover:border-amber-500/60 hover:-translate-y-1',
        'hover:shadow-[0_4px_10px_rgba(15,23,42,0.06),0_18px_36px_-8px_rgba(15,23,42,0.14),0_24px_46px_-14px_rgba(245,158,11,0.22)]',
        'cursor-pointer',
      )}
    >
      {/* 1. SOL SAF GÖRSEL ALANI (Trend İş Fikirleri İle Birebir Aynı Paspartulu Yapı) */}
      <div className="sm:w-[45%] sm:h-full shrink-0 p-3.5 sm:p-4 bg-white dark:bg-zinc-900">
        <div className="relative aspect-[16/10] sm:aspect-auto h-full w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-zinc-800 ring-1 ring-slate-900/[0.04] dark:ring-white/[0.06]">
          {item.imageUrl ? (
            <Image
              src={item.imageUrl}
              alt={item.title}
              fill
              loading="lazy"
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.045]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 45vw, 320px"
              unoptimized
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <Store className="h-9 w-9 opacity-30" />
            </div>
          )}
        </div>
      </div>

      {/* GİRİŞİMBEE AYRIM ÇİZGİSİ (Görsel ile Metin Arasında) */}
      <div
        className="h-px mx-4 sm:mx-0 sm:h-auto sm:w-px sm:my-5 bg-slate-200/90 dark:bg-zinc-700/80 shrink-0"
        aria-hidden="true"
      />

      {/* 2. SAĞ EDİTORYAL İÇERİK VE AKSİYON BLOĞU */}
      <div className="flex flex-1 min-w-0 flex-col justify-between p-5 bg-gradient-to-br from-amber-50/30 via-white to-white dark:from-amber-500/[0.04] dark:via-zinc-900 dark:to-zinc-900">
        <div className="min-w-0">
          <span className="block text-[11px] font-semibold tracking-[0.04em] text-amber-700/90 dark:text-amber-400/90 truncate">
            {categoryLabel}
          </span>

          <h3 className="mt-1.5 font-display text-[17.5px] font-semibold tracking-[-0.02em] leading-[1.28] text-[#0F172A] dark:text-zinc-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors line-clamp-3 [text-wrap:balance]">
            {item.title}
          </h3>

          {item.description ? (
            <p className="mt-2 text-[13.5px] leading-[1.55] text-slate-600 dark:text-zinc-400 line-clamp-3">
              {item.description}
            </p>
          ) : null}
        </div>

        {/* 3. ALT KEHRİBAR İNCELE ÇUBUĞU (Hover'da Yanıp Söner) */}
        <div className="gc-incele-hover-pulse mt-3 w-full rounded-xl bg-amber-50/95 group-hover:bg-amber-500 dark:bg-amber-500/15 dark:group-hover:bg-amber-500 border border-amber-200/80 group-hover:border-amber-500 dark:border-amber-500/25 py-2.5 px-4 flex items-center justify-center transition-colors duration-200">
          <span className="font-display text-[13.5px] font-semibold tracking-[0.02em] text-amber-950 group-hover:text-slate-950 dark:text-amber-300 dark:group-hover:text-slate-950 transition-colors duration-200">
            {ctaText}
          </span>
        </div>
      </div>
    </article>
  );

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="block h-full"
      >
        {cardBody}
      </a>
    );
  }

  return (
    <Link href={href} prefetch={true} className="block h-full">
      {cardBody}
    </Link>
  );
}

export function MarketCatalogView() {
  const [items, setItems] = useState<MarketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_VALUE);
  const [sortBy, setSortBy] = useState<MarketSortOption>('featured');
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/market');
        if (!res.ok) throw new Error('load failed');
        const json = (await res.json()) as { data?: { items?: MarketItem[] } };
        const live = json.data?.items ?? [];
        if (!cancelled) {
          setItems(live.map(toPublicMarketItem));
        }
      } catch {
        if (!cancelled) {
          setItems([]);
          setError(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const availableCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const cat = inferMarketCategory(item);
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr-TR'))
      .map(([name]) => name);
  }, [items]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('tr-TR');
    const filtered = items.filter((item) => {
      if (selectedCategory !== ALL_VALUE && inferMarketCategory(item) !== selectedCategory) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = `${item.title} ${item.description} ${inferMarketCategory(item)}`.toLocaleLowerCase('tr-TR');
        if (!haystack.includes(normalizedQuery)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'newest') {
      sorted.sort((a, b) => (b.publishedAt ?? b.createdAt).localeCompare(a.publishedAt ?? a.createdAt));
    } else if (sortBy === 'az') {
      sorted.sort((a, b) => a.title.localeCompare(b.title, 'tr-TR'));
    } else {
      sorted.sort((a, b) => a.sortOrder - b.sortOrder);
    }
    return sorted;
  }, [items, query, selectedCategory, sortBy]);

  useEffect(() => {
    setCurrentPage(0);
  }, [query, selectedCategory, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages - 1);
  const paginatedItems = useMemo(() => {
    const start = safePage * ITEMS_PER_PAGE;
    return filteredItems.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredItems, safePage]);

  const hasPrev = safePage > 0;
  const hasNext = safePage < totalPages - 1;
  const showSideArrows = !loading && filteredItems.length > 0 && totalPages > 1;
  const hasActiveFilters = Boolean(
    query.trim() || selectedCategory !== ALL_VALUE || sortBy !== 'featured',
  );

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

  const handleResetFilters = () => {
    setQuery('');
    setSelectedCategory(ALL_VALUE);
    setSortBy('featured');
  };

  const navBtnClass = (enabled: boolean) =>
    cn(
      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-200',
      enabled
        ? 'gc-trend-nav-nudge bg-white dark:bg-zinc-900 border border-slate-200/95 dark:border-zinc-800 text-slate-700 dark:text-zinc-200 shadow-[0_2px_8px_rgba(15,23,42,0.06),0_10px_22px_-8px_rgba(15,23,42,0.12)] hover:border-amber-400 hover:bg-amber-50 hover:text-amber-950 dark:hover:border-amber-500/70 dark:hover:bg-amber-500/15 dark:hover:text-amber-300 hover:scale-105 active:scale-95 cursor-pointer'
        : 'bg-white/60 dark:bg-zinc-900/50 border border-slate-200/70 dark:border-zinc-800/70 text-slate-300 dark:text-zinc-700 cursor-not-allowed',
    );

  const labelClass =
    'mb-1 block font-display text-[10.5px] font-semibold tracking-[0.01em] text-slate-500 dark:text-zinc-400';
  const triggerClass =
    'h-9 min-h-[36px] w-full rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-slate-50/60 hover:bg-white hover:border-amber-400/70 dark:bg-zinc-950/60 px-3 font-display text-[12.5px] font-medium tracking-[-0.01em] text-[#0F172A] dark:text-zinc-100 shadow-none transition-colors';

  return (
    <div className="gc-header-offset min-h-[100svh] flex flex-col justify-center min-w-0 overflow-x-clip [overflow-anchor:none] bg-slate-100/45 dark:bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-3 pb-6 sm:px-5 lg:px-6">
        {error && (
          <div className="mb-4 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-center">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-start gap-4 xl:gap-5">
          {/* SOL FİLTRE KARTI — İlan Sayfalarıyla Birebir Aynı Porselen Tasarım */}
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
                <h1 className="font-display text-[15px] font-semibold tracking-[-0.015em] leading-[1.3] text-[#0F172A] dark:text-zinc-100">
                  Girişimbee Market
                </h1>
              </div>

              {/* Girişimbee Ayrım Çizgisi */}
              <div className="h-px mx-3.5 bg-slate-200/90 dark:bg-zinc-700/80 shrink-0" aria-hidden="true" />

              {/* Filtre Kontrolleri */}
              <div className="p-3.5 flex flex-col gap-2.5">
                {/* Arama */}
                <div className="relative w-full">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Fırsat, çözüm veya paket ara..."
                    aria-label="Market fırsatlarında ara"
                    className="h-9 min-h-[36px] w-full rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-slate-50/60 focus:bg-white focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20 dark:bg-zinc-950/60 pl-8 pr-7 font-display text-[12.5px] font-medium tracking-[-0.01em] text-[#0F172A] dark:text-zinc-100 placeholder:font-normal placeholder:text-slate-400 transition-colors"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Aramayı temizle"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Kategori */}
                {availableCategories.length > 0 && (
                  <div className="w-full">
                    <span className={labelClass}>Kategori</span>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className={triggerClass}>
                        <SelectValue placeholder="Tüm Kategoriler" />
                      </SelectTrigger>
                      <SelectContent className="font-display">
                        <SelectItem value={ALL_VALUE}>Tüm Kategoriler</SelectItem>
                        {availableCategories.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Sıralama */}
                <div className="w-full">
                  <span className={labelClass}>Sıralama</span>
                  <Select value={sortBy} onValueChange={(v) => setSortBy(v as MarketSortOption)}>
                    <SelectTrigger className={triggerClass}>
                      <SelectValue placeholder="Önerilen" />
                    </SelectTrigger>
                    <SelectContent className="font-display">
                      <SelectItem value="featured">Önerilen</SelectItem>
                      <SelectItem value="newest">En Yeni</SelectItem>
                      <SelectItem value="az">A&apos;dan Z&apos;ye</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-0.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-slate-50/70 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 dark:bg-zinc-950/60 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 py-2 font-display text-[11.5px] font-semibold text-slate-600 dark:text-zinc-400 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Filtreleri Temizle</span>
                  </button>
                )}
              </div>

              {/* Girişimbee Ayrım Çizgisi */}
              <div className="h-px mx-3.5 bg-slate-200/90 dark:bg-zinc-700/80 shrink-0" aria-hidden="true" />

              {/* Alt Kehribar Aksiyon Şeridi */}
              <div className="p-3.5 pt-3">
                <Link href="/reklam" className="group block w-full">
                  <div className="gc-incele-hover-pulse w-full rounded-xl bg-amber-50/95 group-hover:bg-amber-500 dark:bg-amber-500/15 dark:group-hover:bg-amber-500 border border-amber-200/80 group-hover:border-amber-500 dark:border-amber-500/25 py-2.5 px-3 flex items-center justify-center gap-1.5 transition-colors duration-200">
                    <Megaphone className="h-3.5 w-3.5 text-amber-950 group-hover:text-slate-950 dark:text-amber-300 dark:group-hover:text-slate-950 transition-colors" />
                    <span className="font-display text-[12.5px] font-semibold tracking-[0.02em] text-amber-950 group-hover:text-slate-950 dark:text-amber-300 dark:group-hover:text-slate-950 transition-colors duration-200">
                      Çözümünü Yayınla
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </aside>

          {/* FİLTRE İLE İLANLAR ARASI DİKEY GİRİŞİMBEE AYRIM ÇİZGİSİ */}
          <div
            className="hidden lg:block w-px self-stretch my-3 bg-slate-200/90 dark:bg-zinc-800 shrink-0"
            aria-hidden="true"
          />

          {/* SAĞ GENİŞ 2×2 BÜYÜK EDİTORYAL MARKET VİTRİNİ (Trend İş Fikirleri İle Aynı Yapı) */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-center gap-2.5 xl:gap-3.5">
              {/* Sol Sayfa Geçiş Oku */}
              {showSideArrows && (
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

              <div className="min-w-0 flex-1">
                {loading ? (
                  <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-[322px] animate-pulse rounded-2xl border border-slate-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                      />
                    ))}
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-semibold text-[#0F172A] dark:text-zinc-100">
                        {hasActiveFilters ? 'Bu filtrelere uygun fırsat bulunamadı.' : MARKET_EMPTY_TITLE}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                        {hasActiveFilters
                          ? 'Filtreleri temizleyerek tüm Market fırsatlarını yeniden görebilirsiniz.'
                          : MARKET_EMPTY_DESCRIPTION}
                      </p>
                    </div>
                    {hasActiveFilters ? (
                      <Button variant="outline" onClick={handleResetFilters} className="rounded-xl">
                        Filtreleri Temizle
                      </Button>
                    ) : (
                      <Button asChild className="w-full rounded-xl sm:w-auto">
                        <Link href={MARKET_EMPTY_BACK_CTA.href}>{MARKET_EMPTY_BACK_CTA.label}</Link>
                      </Button>
                    )}
                  </div>
                ) : (
                  <div
                    key={safePage}
                    className="gc-trend-page-enter grid grid-cols-1 gap-5 xl:grid-cols-2"
                  >
                    {paginatedItems.map((item) => (
                      <MarketEditorialCard key={item.id} item={item} />
                    ))}
                  </div>
                )}
              </div>

              {/* Sağ Sayfa Geçiş Oku */}
              {showSideArrows && (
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

        {/* Alt Minimal Sayfa Göstergesi — Flex satırı dışında yer aldığı için sol sticky filtre 2. sıranın alt kenarında durur */}
        {!loading && totalPages > 1 && (
          <div className="mt-4 flex items-center justify-center gap-3 lg:pl-[277px] xl:pl-[285px]">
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

export default MarketCatalogView;
