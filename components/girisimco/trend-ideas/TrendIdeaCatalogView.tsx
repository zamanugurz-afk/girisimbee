'use client';

import { useMemo, useState } from 'react';
import { Calculator, Flame, Layers, RotateCcw, Search } from 'lucide-react';
import { MONTHLY_TREND_IDEAS, CURRENT_EDITION_TITLE } from '@/lib/data/monthly-trend-ideas';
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
      {/* 1. KOKPİT TARZI ÇERÇEVELİ ÜST BAŞLIK + ENTEGRE FİLTRE KOMUT ÇUBUĞU */}
      <PageHeroToolbar
        title="Trend ve Yeni Nesil İş Fikirleri"
        description="Sermayesi, amortismanı, aylık net kârı ve operasyonel fizibilitesi hesaplanmış uygulanabilir niş modeller."
        eyebrow="NİŞ İŞ MODELLERİ"
        accentColor="#F59E0B"
        icon={Flame}
        secondaryBadge={
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-700 dark:text-amber-300 border border-amber-500/20">
            <Flame className="h-3 w-3 fill-current" />
            <span>{CURRENT_EDITION_TITLE}</span>
          </span>
        }
        stats={[
          { label: 'Doğrulanmış Model', value: `${MONTHLY_TREND_IDEAS.length} İş Fikri`, accentDot: true },
          { label: 'Ortalama Amortisman', value: '1–2 Ay' },
        ]}
        primaryAction={{
          label: 'Maliyet Hesapla',
          href: '/#assistant-section',
          icon: Calculator,
          variant: 'dark',
        }}
        toolbar={
          <div className="w-full space-y-2.5">
            {/* Üst Satır: 3 Eşit Seçim Kutusu */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex-1 min-w-[160px]">
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="h-10 min-h-[40px] w-full rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-sm font-normal shadow-2xs">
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

              <div className="flex-1 min-w-[160px]">
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger className="h-10 min-h-[40px] w-full rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-sm font-normal shadow-2xs">
                    <SelectValue placeholder="Tüm İş Modelleri" />
                  </SelectTrigger>
                  <SelectContent themeColor="amber">
                    <SelectItem value={ALL_VALUE}>Tüm İş Modelleri</SelectItem>
                    {models.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1 min-w-[150px]">
                <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                  <SelectTrigger className="h-10 min-h-[40px] w-full rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 text-sm font-normal shadow-2xs">
                    <SelectValue placeholder="Önerilen Sıralama" />
                  </SelectTrigger>
                  <SelectContent themeColor="amber">
                    <SelectItem value="featured">En Yeni / Önerilen</SelectItem>
                    <SelectItem value="lowest_capital">En Düşük Sermaye</SelectItem>
                    <SelectItem value="highest_profit">En Yüksek Net Kâr</SelectItem>
                    <SelectItem value="fastest_payback">En Hızlı Amortisman</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Alt Satır: Tam Genişlik Arama Çubuğu + Filtreleri Temizle */}
            <div className="w-full flex items-center gap-2.5">
              <div className="relative flex-1 min-w-0">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="İş fikri, başlık, sektör veya model ara..."
                  className="h-10 w-full rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground shadow-2xs focus:border-amber-500/60 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
                />
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetAll}
                disabled={!hasActiveFilters}
                className="h-10 px-3.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 bg-white dark:bg-zinc-900 rounded-xl transition-all flex items-center gap-1.5 shrink-0 border border-rose-200/70 dark:border-rose-900/40 shadow-2xs disabled:opacity-50"
                title="Tüm filtreleri sıfırla"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Filtreleri Temizle</span>
              </Button>
            </div>
          </div>
        }
      />

      {/* 2. İLAN KATEGORİSİ AKIŞI */}
      <div className="mx-auto max-w-[1280px] px-5 pt-4 pb-8 lg:px-8 lg:pt-5 lg:pb-10">

        {/* 2.2. AYRIM ÇİZGİSİ (MarketplaceBrowseView Birebir) */}
        <div className="relative my-7 sm:my-9 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200/90 dark:border-zinc-800/90" />
          </div>
          <div className="relative flex items-center gap-2 bg-background px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground/80">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500/90" />
            <span>Tüm Güncel İş Fikirleri ve Fırsatlar</span>
            <span className="h-1.5 w-1.5 rounded-full bg-sky-500/90" />
          </div>
        </div>

        {/* 2.3. ÇERÇEVELİ İLAN KATEGORİSİ KONTEYNERİ (4'lü ListingFeed Düzeni) */}
        <div className="relative rounded-3xl border-2 border-slate-200/90 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/40 p-4 sm:p-6 lg:p-7 shadow-xs backdrop-blur-xs ring-1 ring-slate-100 dark:ring-white/5 transition-all">
          {/* Çerçeve Başlığı ve Sayaç */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-200/70 dark:border-zinc-800/80">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center font-bold text-sm shadow-xs">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                  <span>{selectedCategory !== ALL_VALUE ? selectedCategory : 'Trend ve Yeni Nesil İş Fikirleri'}</span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200/60 dark:border-zinc-700">
                    {total} fikir
                  </span>
                </h2>
              </div>
            </div>
          </div>

          {total === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 py-14 text-center">
              <p className="text-sm font-semibold text-foreground">Filtrelere uygun iş fikri bulunamadı.</p>
              <Button variant="outline" size="sm" onClick={handleResetAll} className="mt-3 rounded-xl">
                Filtreleri Temizle
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 relative">
              {filteredItems.map((item, idx) => {
                const isNotLastColLg = (idx + 1) % 4 !== 0 && idx !== total - 1;
                const isNotLastColMd = (idx + 1) % 3 !== 0 && idx !== total - 1;
                const isNotLastColSm = (idx + 1) % 2 !== 0 && idx !== total - 1;

                return (
                  <div key={item.id} className="relative flex flex-col h-full">
                    <TrendIdeaCard item={item} index={idx} />

                    {/* Masaüstü 4 Kolon Dikey Ayrım Çizgisi */}
                    {isNotLastColLg && (
                      <div className="hidden lg:block absolute -right-3 top-3 bottom-3 w-[1px] bg-slate-200/90 dark:bg-zinc-800 pointer-events-none" />
                    )}

                    {/* Orta Boy 3 Kolon Dikey Ayrım Çizgisi */}
                    {isNotLastColMd && (
                      <div className="hidden md:block lg:hidden absolute -right-3 top-3 bottom-3 w-[1px] bg-slate-200/90 dark:bg-zinc-800 pointer-events-none" />
                    )}

                    {/* Tablet 2 Kolon Dikey Ayrım Çizgisi */}
                    {isNotLastColSm && (
                      <div className="hidden sm:block md:hidden absolute -right-3 top-3 bottom-3 w-[1px] bg-slate-200/90 dark:bg-zinc-800 pointer-events-none" />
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
