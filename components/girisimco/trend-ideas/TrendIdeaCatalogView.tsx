'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Flame, ArrowLeft, Search, RotateCcw, Layers, SlidersHorizontal } from 'lucide-react';
import { MONTHLY_TREND_IDEAS, CURRENT_EDITION_TITLE } from '@/lib/data/monthly-trend-ideas';
import { TrendIdeaCard } from './TrendIdeaCard';
import { cn } from '@/lib/utils';

type SortOption = 'featured' | 'lowest_capital' | 'highest_profit' | 'fastest_payback';

export function TrendIdeaCatalogView() {
  const [selectedCategory, setSelectedCategory] = useState<string>('Tümü');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const categories = useMemo(
    () => ['Tümü', ...Array.from(new Set(MONTHLY_TREND_IDEAS.map((i) => i.category)))],
    [],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    const base = MONTHLY_TREND_IDEAS.filter((item) => {
      if (selectedCategory !== 'Tümü' && item.category !== selectedCategory) return false;
      if (q) {
        const hay = `${item.title} ${item.tagline} ${item.category} ${item.businessModelBadge} ${item.sourceRegion ?? ''}`.toLocaleLowerCase('tr-TR');
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'lowest_capital') {
      return [...base].sort((a, b) => a.financials.minCapital - b.financials.minCapital);
    }
    if (sortBy === 'highest_profit') {
      return [...base].sort((a, b) => b.financials.monthlyNetProfit - a.financials.monthlyNetProfit);
    }
    if (sortBy === 'fastest_payback') {
      return [...base].sort((a, b) => a.financials.paybackPeriodMonths - b.financials.paybackPeriodMonths);
    }
    return base;
  }, [selectedCategory, searchQuery, sortBy]);

  const hasActiveFilters = selectedCategory !== 'Tümü' || searchQuery.trim().length > 0 || sortBy !== 'featured';

  const resetFilters = () => {
    setSelectedCategory('Tümü');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <div className="gc-header-offset min-w-0 overflow-x-hidden bg-background">
      {/* 1. ÜST BAŞLIK ŞERİDİ (İlan Keşfet Sayfası Mimarisi) */}
      <div className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-card/60 to-background">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.10) 0%, transparent 70%)' }}
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-[1280px] px-5 py-7 lg:px-8 lg:py-9">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              <span>Ana Sayfaya Dön</span>
            </Link>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <Flame className="h-3.5 w-3.5 fill-current" />
              <span>{CURRENT_EDITION_TITLE}</span>
            </span>
          </div>

          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            Trend ve Yeni Nesil İş Fikirleri
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Uçuk teoriler yerine; sermayesi, amortismanı, aylık net kârı ve operasyonel fizibilitesi hesaplanmış uygulanabilir niş modeller.
          </p>
        </div>
      </div>

      {/* 2. FİLTRELEME VE 2'ŞERLİ İLAN TARZI LİSTELEME ALANI */}
      <div className="mx-auto max-w-[1280px] px-5 py-6 lg:px-8 lg:py-8">
        {/* Arama ve Sıralama Çubuğu (İlan Filtreleri Düzeni) */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="İş fikri, sektör veya iş modeli ara..."
              className="h-11 w-full rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground shadow-2xs focus:border-amber-500/60 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center">
              <SlidersHorizontal className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-muted-foreground" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sıralama"
                className="h-11 rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-8 pr-8 text-xs sm:text-sm font-semibold text-foreground shadow-2xs focus:border-amber-500/60 focus:outline-none focus:ring-2 focus:ring-amber-500/20 cursor-pointer"
              >
                <option value="featured">Önerilen Sıralama</option>
                <option value="lowest_capital">En Düşük Sermaye</option>
                <option value="highest_profit">En Yüksek Net Kâr</option>
                <option value="fastest_payback">En Hızlı Amortisman</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-950/30 px-3.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-100/80 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Temizle</span>
              </button>
            )}
          </div>
        </div>

        {/* Kategori Filtre Hapları */}
        <div className="mb-7 flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'rounded-xl px-3.5 py-2 text-xs sm:text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap select-none',
                  active
                    ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 shadow-xs'
                    : 'bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border border-slate-200/90 dark:border-zinc-800 hover:border-amber-500/50 hover:text-slate-950 dark:hover:text-white',
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* ÇERÇEVELİ İLAN AKIŞI KUTUSU (İlan Listeleme Sayfasıyla Birebir Uyumlu, 2'şerli Izgara) */}
        <div className="relative rounded-3xl border-2 border-slate-200/90 dark:border-zinc-800 bg-white/75 dark:bg-zinc-900/40 p-4 sm:p-6 lg:p-7 shadow-xs ring-1 ring-slate-100 dark:ring-white/5">
          {/* Çerçeve Başlığı ve Sayaç */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-zinc-800/80">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 dark:bg-zinc-100 text-amber-400 dark:text-zinc-900 shadow-xs">
                <Layers className="h-4 w-4" />
              </div>
              <h2 className="flex items-center gap-2 text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                <span>{selectedCategory === 'Tümü' ? 'Tüm İş Fikirleri' : selectedCategory}</span>
                <span className="rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-zinc-300 border border-slate-200/60 dark:border-zinc-700">
                  {filteredItems.length} iş fikri
                </span>
              </h2>
            </div>

            <div className="text-xs font-medium text-muted-foreground">
              2&apos;li vitrin düzeni · Fizibilite ve amortisman doğrulamalı
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 py-14 text-center">
              <p className="text-sm font-semibold text-foreground">Aramanızla eşleşen iş fikri bulunamadı.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-amber-500 hover:text-slate-950 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Filtreleri Sıfırla</span>
              </button>
            </div>
          ) : (
            <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7">
              {filteredItems.map((item, idx) => {
                const isLeftColDesktop = idx % 2 === 0 && idx !== filteredItems.length - 1;
                return (
                  <div key={item.id} className="relative flex flex-col h-full">
                    <TrendIdeaCard item={item} index={idx} />
                    {/* 2'li Masaüstü Dikey Ayrım Çizgisi (ListingFeed Standardı) */}
                    {isLeftColDesktop && (
                      <div
                        className="hidden lg:block pointer-events-none absolute -right-3.5 top-4 bottom-4 w-[1px] bg-slate-200/80 dark:bg-zinc-800"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TrendIdeaCatalogView;
