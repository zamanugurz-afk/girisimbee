'use client';

import { useMemo, useState } from 'react';
import { Calculator, Flame, RotateCcw, Search } from 'lucide-react';
import { MONTHLY_TREND_IDEAS } from '@/lib/data/monthly-trend-ideas';
import { TrendIdeaCard } from './TrendIdeaCard';
import { PageHeroToolbar } from '@/components/girisimco/ui/page-hero-toolbar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';

const ALL_VALUE = '__all__';
type SortOption = 'featured' | 'lowest_capital' | 'highest_profit' | 'fastest_payback';

export function TrendIdeaCatalogView() {
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_VALUE);
  const [selectedModel, setSelectedModel] = useState<string>(ALL_VALUE);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const categories = useMemo(
    () => Array.from(new Set(MONTHLY_TREND_IDEAS.map((i) => i.category))),
    [],
  );

  const models = useMemo(
    () => Array.from(new Set(MONTHLY_TREND_IDEAS.map((i) => i.businessModelBadge))),
    [],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    const base = MONTHLY_TREND_IDEAS.filter((item) => {
      if (selectedCategory !== ALL_VALUE && item.category !== selectedCategory) return false;
      if (selectedModel !== ALL_VALUE && item.businessModelBadge !== selectedModel) return false;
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
  }, [selectedCategory, selectedModel, searchQuery, sortBy]);

  const hasActiveFilters =
    selectedCategory !== ALL_VALUE ||
    selectedModel !== ALL_VALUE ||
    searchQuery.trim().length > 0 ||
    sortBy !== 'featured';

  const handleResetAll = () => {
    setSelectedCategory(ALL_VALUE);
    setSelectedModel(ALL_VALUE);
    setSearchQuery('');
    setSortBy('featured');
  };

  const total = filteredItems.length;

  return (
    <div className="gc-header-offset min-w-0 overflow-x-hidden bg-slate-50/40 dark:bg-background">
      {/* 1. SADE TEK SATIR BAŞLIK + NİZAMİ KOMUT ÇUBUĞU */}
      <PageHeroToolbar
        title="Trend ve Yeni Nesil İş Fikirleri"
        description="Sermayesi, amortismanı ve fizibilitesi hesaplanmış uygulanabilir niş modeller."
        countLabel={`${total} fikir`}
        accentColor="#F59E0B"
        icon={Flame}
        primaryAction={{
          label: 'Maliyet Hesapla',
          href: '/#assistant-section',
          icon: Calculator,
          variant: 'dark',
        }}
        toolbar={
          <div className="w-full flex flex-wrap lg:flex-nowrap items-center gap-2">
            {/* Sol: Arama */}
            <div className="relative w-full lg:flex-[1.5] lg:min-w-[220px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="İş fikri, sektör veya model ara..."
                className="h-10 w-full rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground shadow-2xs focus:border-amber-500/60 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
              />
            </div>

            {/* Sektör */}
            <div className="flex-1 min-w-[140px] lg:min-w-[165px]">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="h-10 min-h-[40px] w-full rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 text-[13px] font-normal shadow-2xs">
                  <SelectValue placeholder="Tüm Sektörler" />
                </SelectTrigger>
                <SelectContent themeColor="amber">
                  <SelectItem value={ALL_VALUE}>Tüm Sektörler</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* İş Modeli */}
            <div className="flex-1 min-w-[140px] lg:min-w-[165px]">
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger className="h-10 min-h-[40px] w-full rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 text-[13px] font-normal shadow-2xs">
                  <SelectValue placeholder="Tüm Modeller" />
                </SelectTrigger>
                <SelectContent themeColor="amber">
                  <SelectItem value={ALL_VALUE}>Tüm Modeller</SelectItem>
                  {models.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Sıralama */}
            <div className="flex-1 min-w-[130px] lg:min-w-[155px]">
              <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                <SelectTrigger className="h-10 min-h-[40px] w-full rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 text-[13px] font-normal shadow-2xs">
                  <SelectValue placeholder="Sıralama" />
                </SelectTrigger>
                <SelectContent themeColor="amber">
                  <SelectItem value="featured">En Yeni / Önerilen</SelectItem>
                  <SelectItem value="lowest_capital">En Düşük Sermaye</SelectItem>
                  <SelectItem value="highest_profit">En Yüksek Net Kâr</SelectItem>
                  <SelectItem value="fastest_payback">En Hızlı Amortisman</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Yalnızca Filtre Seçiliyse Temizle İkonu */}
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetAll}
                className="h-10 w-10 p-0 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:text-zinc-400 dark:hover:text-rose-400 dark:hover:bg-rose-950/40 bg-white dark:bg-zinc-900 rounded-xl transition-all flex items-center justify-center shrink-0 border border-slate-200/90 dark:border-zinc-800 shadow-2xs"
                title="Filtreleri Temizle"
                aria-label="Filtreleri Temizle"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        }
      />

      {/* 2. DOĞRUDAN TEMİZ KART IZGARASI (Başlık Tekrarı Yok) */}
      <div className="mx-auto max-w-[1280px] px-5 pt-4 pb-12 lg:px-8 lg:pt-5">
        {total === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 py-14 text-center">
            <p className="text-sm font-semibold text-foreground">Filtrelere uygun iş fikri bulunamadı.</p>
            <Button variant="outline" size="sm" onClick={handleResetAll} className="mt-3 rounded-xl">
              Filtreleri Temizle
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 lg:gap-6">
            {filteredItems.map((item, idx) => (
              <TrendIdeaCard key={item.id} item={item} index={idx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TrendIdeaCatalogView;
