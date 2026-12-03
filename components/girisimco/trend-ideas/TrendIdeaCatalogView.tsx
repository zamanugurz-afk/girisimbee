'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Plus, RotateCcw, Search, X } from 'lucide-react';
import { MONTHLY_TREND_IDEAS } from '@/lib/data/monthly-trend-ideas';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { TrendIdeaCard } from './TrendIdeaCard';

const ITEMS_PER_PAGE = 4;
const ALL_VALUE = '__all__';

type CapitalRangeFilter = '__all__' | 'low' | 'mid' | 'high';
type TrendSortOption = 'featured' | 'lowest-capital' | 'highest-profit' | 'highest-margin';

export function TrendIdeaCatalogView() {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_VALUE);
  const [selectedModel, setSelectedModel] = useState<string>(ALL_VALUE);
  const [capitalRange, setCapitalRange] = useState<CapitalRangeFilter>(ALL_VALUE);
  const [sortBy, setSortBy] = useState<TrendSortOption>('featured');
  const [page, setPage] = useState(0);

  const availableCategories = useMemo(() => {
    return Array.from(new Set(MONTHLY_TREND_IDEAS.map((idea) => idea.category))).sort((a, b) =>
      a.localeCompare(b, 'tr-TR'),
    );
  }, []);

  const availableModels = useMemo(() => {
    return Array.from(new Set(MONTHLY_TREND_IDEAS.map((idea) => idea.businessModelBadge))).sort(
      (a, b) => a.localeCompare(b, 'tr-TR'),
    );
  }, []);

  const filteredIdeas = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('tr-TR');
    const filtered = MONTHLY_TREND_IDEAS.filter((idea) => {
      if (selectedCategory !== ALL_VALUE && idea.category !== selectedCategory) return false;
      if (selectedModel !== ALL_VALUE && idea.businessModelBadge !== selectedModel) return false;
      if (capitalRange === 'low' && idea.financials.minCapital > 50000) return false;
      if (
        capitalRange === 'mid'
        && (idea.financials.minCapital <= 50000 || idea.financials.minCapital > 100000)
      ) {
        return false;
      }
      if (capitalRange === 'high' && idea.financials.minCapital <= 100000) return false;

      if (normalizedQuery) {
        const haystack = [
          idea.title,
          idea.tagline,
          idea.category,
          idea.businessModelBadge,
          idea.marketReality.targetCustomer,
        ]
          .join(' ')
          .toLocaleLowerCase('tr-TR');
        if (!haystack.includes(normalizedQuery)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortBy === 'lowest-capital') {
      sorted.sort((a, b) => a.financials.minCapital - b.financials.minCapital);
    } else if (sortBy === 'highest-profit') {
      sorted.sort((a, b) => b.financials.monthlyNetProfit - a.financials.monthlyNetProfit);
    } else if (sortBy === 'highest-margin') {
      sorted.sort((a, b) => b.financials.grossMarginPercent - a.financials.grossMarginPercent);
    }
    return sorted;
  }, [query, selectedCategory, selectedModel, capitalRange, sortBy]);

  useEffect(() => {
    setPage(0);
  }, [query, selectedCategory, selectedModel, capitalRange, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredIdeas.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages - 1);

  const hasPrev = safePage > 0;
  const hasNext = safePage < totalPages - 1;
  const showSideArrows = filteredIdeas.length > 0 && totalPages > 1;
  const hasActiveFilters = Boolean(
    query.trim()
    || selectedCategory !== ALL_VALUE
    || selectedModel !== ALL_VALUE
    || capitalRange !== ALL_VALUE
    || sortBy !== 'featured',
  );

  const goPrev = useCallback(() => {
    setPage((current) => (current > 0 ? current - 1 : current));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goNext = useCallback(() => {
    setPage((current) => (current < totalPages - 1 ? current + 1 : current));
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

  const startIndex = safePage * ITEMS_PER_PAGE;
  const visibleItems = filteredIdeas.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleResetFilters = () => {
    setQuery('');
    setSelectedCategory(ALL_VALUE);
    setSelectedModel(ALL_VALUE);
    setCapitalRange(ALL_VALUE);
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
                  Trend İş Fikirleri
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
                    placeholder="Fikir, sektör veya model ara..."
                    aria-label="Trend iş fikirlerinde ara"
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

                {/* İş Modeli */}
                <div className="w-full">
                  <span className={labelClass}>İş Modeli</span>
                  <Select value={selectedModel} onValueChange={setSelectedModel}>
                    <SelectTrigger className={triggerClass}>
                      <SelectValue placeholder="Tüm Modeller" />
                    </SelectTrigger>
                    <SelectContent className="font-display">
                      <SelectItem value={ALL_VALUE}>Tüm Modeller</SelectItem>
                      {availableModels.map((model) => (
                        <SelectItem key={model} value={model}>
                          {model}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Sermaye */}
                <div className="w-full">
                  <span className={labelClass}>Başlangıç Sermayesi</span>
                  <Select
                    value={capitalRange}
                    onValueChange={(v) => setCapitalRange(v as CapitalRangeFilter)}
                  >
                    <SelectTrigger className={triggerClass}>
                      <SelectValue placeholder="Tüm Sermayeler" />
                    </SelectTrigger>
                    <SelectContent className="font-display">
                      <SelectItem value={ALL_VALUE}>Tüm Sermayeler</SelectItem>
                      <SelectItem value="low">50.000 TL ve Altı</SelectItem>
                      <SelectItem value="mid">50.000 – 100.000 TL</SelectItem>
                      <SelectItem value="high">100.000 TL ve Üzeri</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Sıralama */}
                <div className="w-full">
                  <span className={labelClass}>Sıralama</span>
                  <Select value={sortBy} onValueChange={(v) => setSortBy(v as TrendSortOption)}>
                    <SelectTrigger className={triggerClass}>
                      <SelectValue placeholder="Önerilen" />
                    </SelectTrigger>
                    <SelectContent className="font-display">
                      <SelectItem value="featured">Önerilen</SelectItem>
                      <SelectItem value="lowest-capital">En Düşük Sermaye</SelectItem>
                      <SelectItem value="highest-profit">En Yüksek Aylık Kâr</SelectItem>
                      <SelectItem value="highest-margin">En Yüksek Kâr Marjı</SelectItem>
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
                <Link href="/ilan/olustur" className="group block w-full">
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

          {/* FİLTRE İLE FİKİRLER ARASI DİKEY GİRİŞİMBEE AYRIM ÇİZGİSİ */}
          <div
            className="hidden lg:block w-px self-stretch my-3 bg-slate-200/90 dark:bg-zinc-800 shrink-0"
            aria-hidden="true"
          />

          {/* SAĞ GENİŞ 2×2 BÜYÜK EDİTORYAL FİKİR VİTRİNİ */}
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
                {filteredIdeas.length === 0 ? (
                  <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-semibold text-[#0F172A] dark:text-zinc-100">
                        Bu filtrelere uygun iş fikri bulunamadı.
                      </h2>
                      <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
                        Filtreleri temizleyerek tüm yeni nesil iş modellerini yeniden keşfedebilirsiniz.
                      </p>
                    </div>
                    <Button variant="outline" onClick={handleResetFilters} className="rounded-xl">
                      Filtreleri Temizle
                    </Button>
                  </div>
                ) : (
                  <div
                    key={safePage}
                    className="gc-trend-page-enter grid grid-cols-1 xl:grid-cols-2 gap-5"
                  >
                    {visibleItems.map((item, idx) => (
                      <TrendIdeaCard key={item.id} item={item} index={startIndex + idx} />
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
        {totalPages > 1 && (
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
                      setPage(i);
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

export default TrendIdeaCatalogView;
