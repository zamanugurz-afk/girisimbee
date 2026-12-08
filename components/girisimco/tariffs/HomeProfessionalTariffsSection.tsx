'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  Scale,
  Calculator,
  Search,
  CheckCircle2,
  AlertCircle,
  FileDown,
  FileText,
  Printer,
  Sparkles,
  Layers,
  ChevronRight,
  ShieldCheck,
  Building2,
  Clock,
  Coins,
  Plus,
  Minus,
  X,
  Check,
  ExternalLink,
  MapPin,
  HelpCircle,
  Briefcase,
  Info,
  LayoutGrid,
  List,
  Zap,
} from 'lucide-react';
import { GC_PAGE_CONTAINER_CLASS, GC_COCKPIT_CARD_HEIGHT_CLASS } from '@/components/girisimco/home/layout-scale.config';
import { TURKEY_CITY_RENTAL_RATES } from '@/features/business-setup/data/district-rental-rates';
import { cn } from '@/lib/utils';
import { useBodyScrollLock } from '@/features/common/hooks/use-body-scroll-lock';
import { TURKEY_CITY_DISTRICTS } from '@/features/merchant-referral/data/merchant-referral-catalog';
import {
  PROFESSION_TARIFFS_CATALOG,
  getProfessionTariffById,
  getProfessionsByCategoryGroup,
  TARIFF_CATEGORY_GROUPS,
  LEGAL_BASES_REGISTRY,
  getRegionalTariffMultiplier,
  calculateSingleJobTariff,
  calculateTariffSummary,
  formatCurrencyTRY,
  type TariffJobItem,
  type ProfessionTariffProfile,
  type SelectedTariffJob,
} from '@/features/professional-tariffs';

function getProfessionSearchPlaceholder(profession: ProfessionTariffProfile): string {
  const id = profession.id.toLowerCase();
  if (id === 'avukat' || id === 'arabulucu') return 'Dava, sözleşme, danışmanlık veya vekalet ara...';
  if (id === 'smmm' || id === 'ymm') return 'Şirket kuruluşu, KDV iadesi, bordro veya tasdik ara...';
  if (id === 'noter') return 'Vekaletname, ihtarname, araç devri veya tasdik ara...';
  if (id.includes('tesisat') || id === 'cilingir' || id.includes('elektrik')) return 'Kaçak tespiti, tıkanıklık, montaj, petek veya arıza ara...';
  if (id.includes('mimar') || id.includes('muhendis')) return 'Ruhsat projesi, statik hesap, keşif veya 3D çizim ara...';
  if (id.includes('oto')) return 'Periyodik bakım, fren, balata, kaporta veya eksper ara...';
  if (id === 'dis-hekimi' || id === 'veteriner' || id === 'diyetisyen' || id === 'fizyoterapist') return 'Muayene, tedavi, dolgu, aşı veya seans ara...';
  if (id.includes('yazilim') || id.includes('dijital') || id.includes('grafik')) return 'Web sitesi, e-ticaret, SEO, logo veya yazılım ara...';
  if (id.includes('nakliyat') || id.includes('temizlik')) return 'Evden eve nakliyat, asansörlü taşıma veya temizlik ara...';
  return `${profession.shortTitle} hizmetleri içinde ara...`;
}

export interface HomeProfessionalTariffsSectionProps {
  onNavigateToRadar?: (professionId?: string) => void;
  onNavigateToProposals?: (
    professionId: string,
    jobIds: string[],
    city?: string,
    district?: string,
  ) => void;
  className?: string;
  initialCity?: string;
  initialDistrict?: string;
  initialProfessionId?: string;
  onCityChange?: (city: string) => void;
  onDistrictChange?: (district: string) => void;
  onProfessionChange?: (professionId: string) => void;
}

export function HomeProfessionalTariffsSection({
  onNavigateToRadar,
  onNavigateToProposals,
  className,
  initialCity = 'İstanbul',
  initialDistrict = 'Kadıköy',
  initialProfessionId = 'avukat',
  onCityChange,
  onDistrictChange,
  onProfessionChange,
}: HomeProfessionalTariffsSectionProps = {}) {
  // 1. Lokasyon State
  const [selectedCity, setSelectedCity] = useState<string>(initialCity);
  const [selectedDistrict, setSelectedDistrict] = useState<string>(initialDistrict);

  useEffect(() => {
    if (initialCity && initialCity !== selectedCity) setSelectedCity(initialCity);
  }, [initialCity]);

  useEffect(() => {
    if (initialDistrict && initialDistrict !== selectedDistrict) setSelectedDistrict(initialDistrict);
  }, [initialDistrict]);

  const cityOptions = useMemo(() => Object.keys(TURKEY_CITY_DISTRICTS), []);
  const districtOptions = useMemo(() => {
    const list = TURKEY_CITY_DISTRICTS[selectedCity] || ['Merkez'];
    return [`Tüm ${selectedCity}`, ...list];
  }, [selectedCity]);

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    onCityChange?.(city);
    const districts = TURKEY_CITY_DISTRICTS[city] || ['Merkez'];
    const firstDist = districts[0] || 'Merkez';
    setSelectedDistrict(firstDist);
    onDistrictChange?.(firstDist);
  };

  const handleDistrictChange = (district: string) => {
    setSelectedDistrict(district);
    onDistrictChange?.(district);
  };

  // 2. Kategori Grubu ve Meslek Seçimi
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [professionSearch, setProfessionSearch] = useState<string>('');
  const [selectedProfessionId, setSelectedProfessionId] = useState<string>(initialProfessionId || 'avukat');

  useEffect(() => {
    if (initialProfessionId && initialProfessionId !== selectedProfessionId) {
      setSelectedProfessionId(initialProfessionId);
    }
  }, [initialProfessionId]);

  // Meslek Listesi Filtreleme
  const filteredProfessions = useMemo(() => {
    let list = getProfessionsByCategoryGroup(selectedGroupId);
    if (professionSearch.trim()) {
      const q = professionSearch.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.shortTitle.toLowerCase().includes(q) ||
          p.jobItems.some((j) => j.title.toLowerCase().includes(q) || j.tags?.some((t) => t.toLowerCase().includes(q))),
      );
    }
    return list;
  }, [selectedGroupId, professionSearch]);

  // Seçili Meslek Nesnesi
  const activeProfession = useMemo(() => {
    const found = getProfessionTariffById(selectedProfessionId);
    if (found) return found;
    return filteredProfessions[0] || PROFESSION_TARIFFS_CATALOG[0];
  }, [selectedProfessionId, filteredProfessions]);

  // 3. Orta Sütun Alt Kategori ve İş Arama
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('Tümü');
  const [jobSearch, setJobSearch] = useState<string>('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Meslek değiştiğinde alt kategoriyi 'Tümü'ne sıfırla
  const handleSelectProfession = (profId: string) => {
    setSelectedProfessionId(profId);
    setSelectedSubCategory('Tümü');
    setJobSearch('');
    onProfessionChange?.(profId);
  };

  // 4. Seçili Mesleğin İş Kalemleri Filtreleme
  const displayedJobs = useMemo(() => {
    let items = activeProfession.jobItems;
    if (selectedSubCategory !== 'Tümü') {
      items = items.filter((j) => j.subCategory === selectedSubCategory);
    }
    if (jobSearch.trim()) {
      const q = jobSearch.toLowerCase().trim();
      items = items.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.shortDescription.toLowerCase().includes(q) ||
          j.code.toLowerCase().includes(q) ||
          j.tags?.some((t) => t.toLowerCase().includes(q)),
      );
    }
    return items;
  }, [activeProfession, selectedSubCategory, jobSearch]);

  // 5. İnteraktif İş Seçimi ve Sepet Miktar Hesaplama
  const [selectedJobIds, setSelectedJobIds] = useState<string[]>(['avukat-agir-ceza']);
  const [jobQuantities, setJobQuantities] = useState<Record<string, number>>({
    'avukat-agir-ceza': 1,
  });

  const toggleJobSelection = (jobId: string) => {
    setSelectedJobIds((prev) => {
      if (prev.includes(jobId)) {
        return prev.filter((id) => id !== jobId);
      }
      return [...prev, jobId];
    });
    setJobQuantities((prev) => {
      if (prev[jobId]) {
        const copy = { ...prev };
        delete copy[jobId];
        return copy;
      }
      return { ...prev, [jobId]: 1 };
    });
  };

  const updateJobQuantity = (jobId: string, delta: number) => {
    setJobQuantities((prev) => {
      const current = prev[jobId] || 1;
      const next = current + delta;
      if (next <= 0) {
        setSelectedJobIds((ids) => ids.filter((id) => id !== jobId));
        const copy = { ...prev };
        delete copy[jobId];
        return copy;
      }
      return { ...prev, [jobId]: next };
    });
  };

  // Bölgesel Çarpan
  const regionalInfo = useMemo(() => {
    return getRegionalTariffMultiplier(selectedCity, selectedDistrict);
  }, [selectedCity, selectedDistrict]);

  // Yasal Dayanak Bilgisi
  const legalInfo = useMemo(() => {
    return LEGAL_BASES_REGISTRY[activeProfession.legalBasis];
  }, [activeProfession]);

  // Seçili İşlerin Hesaplanmış Halleri
  const calculatedSelectedJobs: SelectedTariffJob[] = useMemo(() => {
    return selectedJobIds
      .map((id) => {
        const item = activeProfession.jobItems.find((j) => j.id === id);
        if (!item) return null;
        const qty = jobQuantities[id] || 1;
        return calculateSingleJobTariff(item, activeProfession, selectedCity, selectedDistrict, qty);
      })
      .filter((j): j is SelectedTariffJob => j !== null);
  }, [selectedJobIds, jobQuantities, activeProfession, selectedCity, selectedDistrict]);

  // Canlı Finansal Özet
  const calculationSummary = useMemo(() => {
    return calculateTariffSummary(calculatedSelectedJobs, activeProfession, selectedCity, selectedDistrict);
  }, [calculatedSelectedJobs, activeProfession, selectedCity, selectedDistrict]);

  // PDF Raporu Önizleme Modalı
  const [isPdfModalOpen, setIsPdfModalOpen] = useState<boolean>(false);

  // Pop-up açıldığında arka plandaki ekranın kaymasını engelle
  useBodyScrollLock(isPdfModalOpen);

  // Yazdır / PDF Olarak Kaydet (Tarayıcı Yerel PDF Çıktısı)
  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  // Detaylı PDF Raporunu Aç
  const handleDownloadReport = () => {
    setIsPdfModalOpen(true);
  };

  return (
    <section id="mesleki-ucretler-section" className={cn("relative mx-auto w-full px-5 lg:px-8 pt-3 pb-0", GC_PAGE_CONTAINER_CLASS)}>
      {/* ========================================================================= */}
      {/* ANA KOKPİT ÇERÇEVESİ (3 SÜTUN - TAM 704PX EMSAL BOYUTU)                    */}
      {/* ========================================================================= */}
      <div className={cn("relative rounded-3xl border-2 border-slate-200/90 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 sm:p-5 lg:p-6 shadow-xl backdrop-blur-md overflow-hidden ring-1 ring-slate-100 dark:ring-white/5 flex flex-col justify-between", GC_COCKPIT_CARD_HEIGHT_CLASS)}>
        {/* Yumuşak Ambiyans Işıması (Sky Sekme Rengi) */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" aria-hidden="true" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:h-full min-h-0">
          {/* ===================================================================== */}
          {/* A. SOL SÜTUN: ÇERÇEVELİ LOKASYON VE MESLEK KATALOĞU (lg:col-span-3)    */}
          {/* ===================================================================== */}
          <div className="lg:col-span-3 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-slate-200/70 dark:border-zinc-800/80 pb-5 lg:pb-0 lg:pr-5 lg:h-full min-h-0 overflow-hidden">
            {/* 1. Lokasyon Seçici Kartı (81 İl ve İlçe — Kokpit Standardı) */}
            <div className="p-3 rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-slate-200/85 dark:border-zinc-800 shadow-2xs space-y-2 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Hizmet Lokasyonu (81 İl)
                </label>
                <span className="text-[10px] font-bold text-sky-700 dark:text-sky-300 bg-sky-500/10 px-2 py-0.5 rounded-full tabular-nums shrink-0">
                  {regionalInfo.multiplier.toFixed(2)}x Çarpan
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <select
                  aria-label="İl Seçimi"
                  value={selectedCity}
                  onChange={(e) => handleCityChange(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40 cursor-pointer"
                >
                  {cityOptions.map((c) => (
                    <option key={c} value={c}>
                      {TURKEY_CITY_RENTAL_RATES[c]?.plate
                        ? `${c} (${TURKEY_CITY_RENTAL_RATES[c].plate})`
                        : c}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="İlçe Seçimi"
                  value={selectedDistrict}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40 cursor-pointer"
                >
                  {districtOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 2. Seçili Meslek Başlıklı Tam Yükseklik Meslek Listesi Kartı */}
            <div className="flex-1 min-h-0 flex flex-col p-3 rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-slate-200/85 dark:border-zinc-800 shadow-2xs overflow-hidden">
              {/* Seçili Meslek Başlığı */}
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-100 dark:border-zinc-800 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base shrink-0 p-1.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200/70 dark:border-zinc-700 leading-none">
                    {activeProfession.iconEmoji}
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate leading-tight">
                      {activeProfession.shortTitle}
                    </h4>
                    <p className="text-[10.5px] text-sky-700 dark:text-sky-400 font-semibold truncate mt-0.5">
                      {activeProfession.officialBadge}
                    </p>
                  </div>
                </div>
                <span className="text-[10.5px] font-bold text-sky-700 dark:text-sky-300 bg-sky-500/10 px-2 py-0.5 rounded-full tabular-nums shrink-0">
                  {activeProfession.jobItems.length} Kalem
                </span>
              </div>

              {/* Kategori Grubu Seçici */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-2 shrink-0">
                {TARIFF_CATEGORY_GROUPS.map((grp) => {
                  const isActive = selectedGroupId === grp.id;
                  return (
                    <button
                      key={grp.id}
                      type="button"
                      onClick={() => setSelectedGroupId(grp.id)}
                      className={cn(
                        'px-2 py-1 rounded-lg text-[10.5px] font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer',
                        isActive
                          ? 'bg-sky-600 text-white shadow-2xs'
                          : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white',
                      )}
                    >
                      {grp.label}
                    </button>
                  );
                })}
              </div>

              {/* Meslek Arama Çubuğu */}
              <div className="relative mb-2 shrink-0">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Meslek ara (örn: Avukat, SMMM, Mimar)..."
                  value={professionSearch}
                  onChange={(e) => setProfessionSearch(e.target.value)}
                  className="h-8.5 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 pl-8 pr-3 text-xs font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                />
              </div>

              {/* Meslekler Dikey Listesi (Kalan Tüm Alanı Doldurur) */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-1.5 tariffs-scroll-container min-h-0">
                {filteredProfessions.map((prof) => {
                  const isSelected = activeProfession.id === prof.id;
                  return (
                    <button
                      key={prof.id}
                      type="button"
                      onClick={() => handleSelectProfession(prof.id)}
                      className={cn(
                        'w-full text-left p-2 rounded-xl border transition-all duration-200 flex items-center justify-between gap-2 cursor-pointer group',
                        isSelected
                          ? 'bg-sky-50/90 dark:bg-sky-950/30 border-sky-500/70 shadow-2xs ring-1 ring-sky-500/20'
                          : 'bg-white/80 dark:bg-zinc-800/60 border-slate-200/80 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800',
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-lg select-none shrink-0 group-hover:scale-110 transition-transform">
                          {prof.iconEmoji}
                        </span>
                        <div className="min-w-0">
                          <h4
                            className={cn(
                              'text-xs font-bold truncate leading-tight',
                              isSelected
                                ? 'text-sky-900 dark:text-sky-200'
                                : 'text-slate-800 dark:text-zinc-200',
                            )}
                          >
                            {prof.shortTitle}
                          </h4>
                          <p className="text-[10px] text-muted-foreground truncate leading-tight mt-0.5">
                            {prof.categoryGroupTitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end shrink-0">
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-700/60 text-slate-700 dark:text-zinc-300 tabular-nums">
                          {prof.jobItems.length} Kalem
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* İnce Tek Satır Resmi Tebliğ Dipnotu (Alt kart kaldırıldı) */}
              <div
                className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center gap-1.5 text-[10.5px] text-muted-foreground shrink-0"
                title={`${activeProfession.officialBadge} — ${activeProfession.governingBody}`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate font-semibold text-slate-700 dark:text-zinc-300">
                  {activeProfession.governingBody}
                </span>
              </div>
            </div>
          </div>

          {/* ===================================================================== */}
          {/* B. ORTA SÜTUN: İŞ KALEMLERİ & TARİFE KARTLARI (lg:col-span-6)           */}
          {/* ===================================================================== */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-2 lg:h-full min-h-0 overflow-hidden">
            {/* Üst Bilgi Barı & Alt Kategori Hapları (Kalabalığı Önleyen Sade & Nizamlı Düzen) */}
            <div className="flex flex-col space-y-1.5 shrink-0">
              {/* Alt Uzmanlık Alanı Hapları */}
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5 w-full">
                {activeProfession.subCategories.map((sub) => {
                  const isSubActive = selectedSubCategory === sub;
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setSelectedSubCategory(sub)}
                      className={cn(
                        'px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer',
                        isSubActive
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                          : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white',
                      )}
                    >
                      {sub}
                    </button>
                  );
                })}
              </div>

              {/* İş Kalemi Hızlı Arama */}
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={getProfessionSearchPlaceholder(activeProfession)}
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  className="h-8 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 pl-8 pr-3 text-xs font-semibold text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                />
              </div>
            </div>

            {/* İş Kalemleri Listesi / Kartları (Scrollable) */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-2 tariffs-scroll-container min-h-0">
              {displayedJobs.length === 0 ? (
                <div className="h-48 flex flex-col items-center justify-center text-center p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/40 border border-dashed border-slate-200 dark:border-zinc-800">
                  <Search className="w-8 h-8 text-muted-foreground mb-2 opacity-50" />
                  <p className="text-xs font-bold text-slate-700 dark:text-zinc-300">
                    Aramanıza uygun iş kalemi bulunamadı.
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Lütfen arama teriminizi değiştirin veya tüm kategorileri görüntüleyin.
                  </p>
                </div>
              ) : viewMode === 'table' ? (
                /* KOMPAKT LİSTE GÖRÜNÜMÜ */
                displayedJobs.map((job) => {
                  const isSelected = selectedJobIds.includes(job.id);
                  const calculated = calculateSingleJobTariff(
                    job,
                    activeProfession,
                    selectedCity,
                    selectedDistrict,
                    1,
                  );

                  return (
                    <div
                      key={job.id}
                      className={cn(
                        'p-2.5 rounded-xl border transition-all duration-150 flex items-center justify-between gap-2.5',
                        isSelected
                          ? 'border-amber-500/80 bg-amber-500/[0.03] dark:bg-amber-500/[0.05]'
                          : 'border-slate-200/70 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 hover:border-slate-300 dark:hover:border-zinc-700',
                      )}
                    >
                      {/* Sol: Ekle / Adet + Başlık + Süre */}
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div className="shrink-0">
                          {isSelected ? (
                            <div className="flex items-center gap-1 bg-amber-500 text-white rounded-lg px-1.5 py-0.5 text-xs">
                              <button
                                type="button"
                                onClick={() => updateJobQuantity(job.id, -1)}
                                className="w-4 h-4 hover:bg-amber-600 rounded flex items-center justify-center font-bold cursor-pointer"
                                title="Azalt"
                              >
                                <Minus className="w-2.5 h-2.5" />
                              </button>
                              <span className="font-bold min-w-[14px] text-center select-none">
                                {jobQuantities[job.id] || 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateJobQuantity(job.id, 1)}
                                className="w-4 h-4 hover:bg-amber-600 rounded flex items-center justify-center font-bold cursor-pointer"
                                title="Artır"
                              >
                                <Plus className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleJobSelection(job.id)}
                              className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-amber-500 hover:text-white dark:bg-zinc-800 flex items-center justify-center text-slate-700 dark:text-zinc-300 transition-colors cursor-pointer"
                              title="Hesaba Ekle"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 truncate">
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {job.title}
                            </span>
                            {job.isPopular && (
                              <span className="text-[9px] px-1 py-0.2 rounded bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold shrink-0">
                                Popüler
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-[10px] text-muted-foreground mt-0.5">
                            <span>{job.subCategory}</span>
                            <span>•</span>
                            <span>{job.estimatedDuration || job.unit}</span>
                          </div>
                        </div>
                      </div>

                      {/* Sağ: Fiyatlar (Taban | Piyasa | Tavan) */}
                      <div className="flex items-center gap-3 shrink-0 text-right">
                        <div className="hidden sm:block">
                          <div className="text-[9px] text-slate-400 uppercase font-semibold">Taban</div>
                          <div className="text-xs font-medium tabular-nums text-slate-600 dark:text-zinc-300">
                            {formatCurrencyTRY(calculated.calculatedFloorFee)}
                          </div>
                        </div>
                        <div className="pl-3 border-l border-slate-200 dark:border-zinc-800">
                          <div className="text-[9px] text-amber-600 dark:text-amber-400 uppercase font-bold">Piyasa</div>
                          <div className="text-xs sm:text-[13px] font-black tabular-nums text-slate-900 dark:text-white">
                            {formatCurrencyTRY(calculated.calculatedMarketFee)}
                          </div>
                        </div>
                        <div className="hidden md:block pl-3 border-l border-slate-200 dark:border-zinc-800">
                          <div className="text-[9px] text-slate-400 uppercase font-semibold">Tavan</div>
                          <div className="text-xs font-medium tabular-nums text-slate-600 dark:text-zinc-300">
                            {formatCurrencyTRY(calculated.calculatedCeilingFee)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                /* SADE ve GÖZÜ YORMAYAN DETAYLI KART GÖRÜNÜMÜ */
                displayedJobs.map((job) => {
                  const isSelected = selectedJobIds.includes(job.id);
                  const calculated = calculateSingleJobTariff(
                    job,
                    activeProfession,
                    selectedCity,
                    selectedDistrict,
                    1,
                  );

                  return (
                    <div
                      key={job.id}
                      className={cn(
                        'group relative p-3 sm:p-3.5 rounded-2xl border transition-all duration-200 bg-white dark:bg-zinc-900 flex flex-col justify-between gap-2.5',
                        isSelected
                          ? 'border-amber-500/80 bg-amber-500/[0.02] dark:bg-amber-500/[0.03] shadow-xs ring-1 ring-amber-500/20'
                          : 'border-slate-200/70 dark:border-zinc-800/80 hover:border-slate-300 dark:hover:border-zinc-700 hover:shadow-xs',
                      )}
                    >
                      {/* 1. Üst Satır: Başlık & Aksiyon Butonu */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-xs sm:text-[13.5px] font-bold text-slate-900 dark:text-white leading-snug">
                              {job.title}
                            </h4>
                            {job.isPopular && (
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10px] font-bold shrink-0">
                                <Sparkles className="w-2.5 h-2.5 text-amber-500" />
                                <span>Popüler</span>
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-relaxed mt-0.5 line-clamp-2">
                            {job.shortDescription}
                          </p>
                        </div>

                        {/* Aksiyon Butonu: Ekle / Stepper */}
                        <div className="shrink-0 pt-0.5">
                          {isSelected ? (
                            <div className="flex items-center gap-1 bg-amber-500 text-white rounded-xl px-2 py-1 shadow-xs">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateJobQuantity(job.id, -1);
                                }}
                                className="w-5 h-5 rounded-lg hover:bg-amber-600 flex items-center justify-center font-bold text-xs cursor-pointer transition-colors"
                                title="Azalt"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-black px-1.5 select-none whitespace-nowrap min-w-[20px] text-center">
                                {jobQuantities[job.id] || 1} {job.pricingModel === 'area_m2' ? 'm²' : 'Adet'}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateJobQuantity(job.id, 1);
                                }}
                                className="w-5 h-5 rounded-lg hover:bg-amber-600 flex items-center justify-center font-bold text-xs cursor-pointer transition-colors"
                                title="Artır"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleJobSelection(job.id);
                                }}
                                className="ml-1 p-0.5 text-amber-100 hover:text-white rounded-md cursor-pointer transition-colors"
                                title="Hesaptan Kaldır"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleJobSelection(job.id)}
                              className="h-7 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-amber-500 hover:text-white dark:hover:bg-amber-500 dark:hover:text-white"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Hesaba Ekle</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 2. Tek Parça Yumuşak Tarife Şeridi (Kutu İçinde Kutu Yok — Sade ve Düzenli) */}
                      <div className="rounded-xl bg-slate-50/90 dark:bg-zinc-800/40 border border-slate-200/60 dark:border-zinc-700/60 p-2 sm:p-2.5 grid grid-cols-3 divide-x divide-slate-200/80 dark:divide-zinc-700/60 text-center">
                        {/* Yasal Taban */}
                        <div className="px-1.5 sm:px-2">
                          <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 dark:text-zinc-500 block truncate">
                            Yasal Taban
                          </span>
                          <span className="text-xs sm:text-[13px] font-bold text-slate-700 dark:text-zinc-200 block mt-0.5 tabular-nums truncate">
                            {formatCurrencyTRY(calculated.calculatedFloorFee)}
                          </span>
                          <span className="text-[8.5px] text-slate-400 dark:text-zinc-500 block truncate">
                            Resmi Alt Sınır
                          </span>
                        </div>

                        {/* Bölgesel Piyasa (Öne Çıkan, Sıcak) */}
                        <div className="px-1.5 sm:px-2">
                          <span className="text-[9px] uppercase font-bold tracking-wider text-amber-600 dark:text-amber-400 block truncate">
                            Bölgesel Piyasa
                          </span>
                          <span className="text-xs sm:text-[14px] font-extrabold text-slate-900 dark:text-white block mt-0.5 tabular-nums truncate">
                            {formatCurrencyTRY(calculated.calculatedMarketFee)}
                          </span>
                          <span className="text-[8.5px] text-amber-600/80 dark:text-amber-400/80 block truncate">
                            {selectedDistrict} Rayici
                          </span>
                        </div>

                        {/* Uzman / Tavan */}
                        <div className="px-1.5 sm:px-2">
                          <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 dark:text-zinc-500 block truncate">
                            Uzman / Tavan
                          </span>
                          <span className="text-xs sm:text-[13px] font-bold text-slate-700 dark:text-zinc-200 block mt-0.5 tabular-nums truncate">
                            {formatCurrencyTRY(calculated.calculatedCeilingFee)}
                          </span>
                          <span className="text-[8.5px] text-slate-400 dark:text-zinc-500 block truncate">
                            Kıdemli Hizmet
                          </span>
                        </div>
                      </div>

                      {/* 3. Alt Bilgi Dizisi (Zarif ve Tek Satır) */}
                      <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-zinc-400 pt-0.5">
                        <div className="flex items-center gap-2">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400 dark:text-zinc-500" />
                            <span>{job.estimatedDuration || '1-2 Gün'}</span>
                          </span>
                          <span>•</span>
                          <span>Birim: <strong className="text-slate-600 dark:text-zinc-300 font-semibold">{job.unit}</strong></span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[9px] text-slate-400 dark:text-zinc-500">{job.code}</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 font-medium">
                            {job.subCategory}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Orta Alt: Görünüm Seçici (Kart / Liste), Mevzuat Rozeti ve Seçimleri Sıfırla */}
            <div className="pt-2 border-t border-slate-200/70 dark:border-zinc-800/80 flex items-center justify-between text-xs shrink-0">
              <div className="flex items-center gap-1.5 shrink-0">
                {/* Görünüm Değiştirici (Kart vs Liste) */}
                <div className="flex items-center rounded-lg bg-slate-100 dark:bg-zinc-800 p-0.5 border border-slate-200/80 dark:border-zinc-700">
                  <button
                    type="button"
                    onClick={() => setViewMode('cards')}
                    className={cn(
                      'px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer',
                      viewMode === 'cards'
                        ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white',
                    )}
                    title="Detaylı Kart Görünümü"
                  >
                    <LayoutGrid className="w-3 h-3" />
                    <span>Kart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    className={cn(
                      'px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer',
                      viewMode === 'table'
                        ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white',
                    )}
                    title="Kompakt Liste Görünümü"
                  >
                    <List className="w-3 h-3" />
                    <span>Liste</span>
                  </button>
                </div>

                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>2026 Mevzuat</span>
                </span>
              </div>

              {selectedJobIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedJobIds([])}
                  className="text-amber-600 dark:text-amber-400 hover:underline text-[11px] font-bold cursor-pointer"
                >
                  Seçimleri Sıfırla
                </button>
              )}
            </div>
          </div>

          {/* ===================================================================== */}
          {/* C. SAĞ SÜTUN: AI SKORU, 2026 MEVZUAT VE MALİYET ÖZETİ (lg:col-span-3) */}
          {/* ===================================================================== */}
          <div className="lg:col-span-3 flex flex-col justify-between space-y-2.5 border-t lg:border-t-0 lg:border-l border-slate-200/70 dark:border-zinc-800/80 pt-4 lg:pt-0 lg:pl-5 lg:h-full min-h-0">
            <div className="space-y-2.5 flex-1 flex flex-col justify-center">
              {/* 1. ÜST: AI Tarife Skoru Kartı (Birleşik Kokpit Standardı) */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-amber-500/5 to-slate-50 dark:to-zinc-900 border border-amber-500/30 space-y-2 overflow-hidden">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="text-xs font-bold text-amber-900 dark:text-amber-300">
                    AI Tarife Skoru
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1.5 min-w-0">
                  <div className="flex items-baseline gap-1 shrink-0">
                    <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight tabular-nums">
                      {activeProfession.aiMarketIndex}
                    </span>
                    <span className="text-xs text-muted-foreground font-semibold">/ 10</span>
                  </div>
                  <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/35 text-amber-900 dark:text-amber-200 text-center leading-tight whitespace-nowrap">
                    Yüksek Güven
                  </span>
                </div>

                <div className="space-y-1 pt-1.5 border-t border-amber-500/20 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700 dark:text-zinc-300">Bölgesel Doğrulama</span>
                    <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                      %{Math.round(activeProfession.aiMarketIndex * 10)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                      style={{ width: `${activeProfession.aiMarketIndex * 10}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* 2. ORTA: 2026 Mevzuat Dayanağı Kartı */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-1.5">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Scale className="w-4 h-4 text-sky-600 shrink-0" />
                    <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                      2026 Mevzuat
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-800 dark:text-sky-300 whitespace-nowrap shrink-0">
                    Resmi Tebliğ
                  </span>
                </div>

                <p className="text-[10.5px] text-muted-foreground leading-tight line-clamp-2" title={legalInfo.regulationTitle}>
                  {legalInfo.regulationTitle}
                </p>

                <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-zinc-800 text-xs">
                  <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100 dark:border-zinc-800/80">
                    <span className="text-muted-foreground shrink-0">Yetkili Kurum:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 truncate text-right" title={legalInfo.authority}>
                      {legalInfo.authority.split('(')[0].trim()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-muted-foreground shrink-0">Vergi / Stopaj:</span>
                    <span className="font-bold text-sky-800 dark:text-sky-300 whitespace-nowrap tabular-nums">
                      %{legalInfo.vatRate} KDV • {legalInfo.withholdingApplicable ? '%20 Stopaj' : 'Stopaj Yok'}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. ALT-ORTA: Maliyet Hesabı Özeti Kartı */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 uppercase tracking-wider">
                    Maliyet Hesabı
                  </span>
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                    {calculationSummary.selectedItemsCount} Hizmet
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground truncate">Yasal Taban:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 tabular-nums whitespace-nowrap text-right shrink-0">
                      {formatCurrencyTRY(calculationSummary.totalOfficialFloorFee)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground truncate">{selectedDistrict} Piyasası:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 tabular-nums whitespace-nowrap text-right shrink-0">
                      {formatCurrencyTRY(calculationSummary.totalMarketFee)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-muted-foreground truncate">KDV Dahil Toplam:</span>
                    <span className="font-black text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap text-right shrink-0">
                      {formatCurrencyTRY(calculationSummary.estimatedTotalWithVat)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. ALT: Aksiyon Butonları (Birleşik Kokpit Standardı) */}
            <div className="space-y-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (onNavigateToProposals) {
                    onNavigateToProposals(
                      activeProfession.id,
                      calculatedSelectedJobs.map((j) => j.jobItem.id),
                      selectedCity,
                      selectedDistrict,
                    );
                  } else {
                    window.location.hash = '#teklif-al-section';
                  }
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold transition-all shadow-xs shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-4 h-4 shrink-0" />
                <span>Bu Hesaplama İçin Teklif İste</span>
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={handleDownloadReport}
                  className="h-9 px-2 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span>PDF Rapor</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (onNavigateToRadar) {
                      onNavigateToRadar(activeProfession.id);
                    } else {
                      window.location.hash = '#referans-section';
                    }
                  }}
                  className="h-9 px-2 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Briefcase className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="truncate">Haritada Bul</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* RESMİ MESLEKİ TARİFE & FİYAT RAPORU A4 PDF / PRINT MODALI                 */}
      {/* ========================================================================= */}
      {isPdfModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto print:max-w-none print:p-0 print:border-none print:shadow-none">
            
            {/* Modal Üst Bar (Baskıda Gizli) */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-zinc-800 print:hidden">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{activeProfession.iconEmoji}</span>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-zinc-100">
                    {activeProfession.title} — 2026 Resmi Tarife ve Fiyat Raporu
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedCity} • {selectedDistrict} | Girişimbee Tarife Motoru
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="h-8 px-3.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Yazdır / PDF Olarak Kaydet</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPdfModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* RAPOR BASKI GÖVDESİ (A4 Standart Boyut & Kurumsal Antet) */}
            <div id="tariff-print-content" className="space-y-6 text-slate-900 dark:text-zinc-100 font-sans">
              
              {/* Başlık ve Antet */}
              <div className="flex items-start justify-between border-b-2 border-slate-900/10 dark:border-white/10 pb-5">
                <div className="flex items-start gap-3.5">
                  <span className="text-4xl p-2 rounded-2xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 shadow-xs">
                    {activeProfession.iconEmoji}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                        {activeProfession.categoryGroupTitle}
                      </span>
                      <span className="text-[10px] font-bold text-muted-foreground">
                        {selectedCity} • {selectedDistrict} | {regionalInfo.tierName} ({regionalInfo.multiplier.toFixed(2)}x)
                      </span>
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 dark:text-zinc-100 mt-1 tracking-tight">
                      {activeProfession.title}
                    </h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Girişimbee 2026 Resmi Asgari Tarife ve Bölgesel Rayiç Raporu
                    </p>
                  </div>
                </div>

                <div className="text-right text-xs">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-extrabold text-[11px] mb-1">
                    <span>GİRİŞİMBEE</span>
                    <span className="text-amber-400 dark:text-amber-600">●</span>
                  </div>
                  <span className="text-muted-foreground block text-[10.5px]">Ref: #GB-TRF-2026-{activeProfession.id.toUpperCase()}</span>
                  <span className="text-muted-foreground block text-[10.5px]">Rapor Tarihi: {new Date().toLocaleDateString('tr-TR')}</span>
                </div>
              </div>

              {/* 1. Mevzuat & Yasal Dayanak Bilgi Kartı */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-700 pb-2">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                    <Scale className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>2026 Resmi Mevzuat ve Tebliğ Bilgileri</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">
                    Resmi Tebliğ
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                  <div>
                    <span className="text-muted-foreground">Yönetmelik / Dayanak:</span>{' '}
                    <strong className="text-slate-800 dark:text-zinc-200 font-semibold">{legalInfo.regulationTitle}</strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Yetkili Kurum:</span>{' '}
                    <strong className="text-slate-800 dark:text-zinc-200 font-semibold">{legalInfo.authority}</strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground">KDV Oranı:</span>{' '}
                    <strong className="text-slate-800 dark:text-zinc-200 font-semibold">%{legalInfo.vatRate} KDV</strong>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Stopaj Kesintisi:</span>{' '}
                    <strong className="text-slate-800 dark:text-zinc-200 font-semibold">
                      {legalInfo.withholdingApplicable ? '%20 Stopaj Uygulanabilir' : 'Stopaj Kesintisi Yok'}
                    </strong>
                  </div>
                </div>
              </div>

              {/* 2. Temel Finansal Göstergeler (3 KPI Kartı) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border-2 border-slate-200 dark:border-zinc-700">
                  <span className="text-[11px] font-black uppercase text-slate-600 dark:text-zinc-400">Yasal Taban Toplamı</span>
                  <span className="text-xl font-black text-slate-900 dark:text-white mt-1 block tracking-tight tabular-nums">
                    {formatCurrencyTRY(calculationSummary.totalOfficialFloorFee)}
                  </span>
                  <span className="text-[10.5px] text-muted-foreground block mt-0.5">
                    Resmi tebliğ bağlayıcı asgari taban
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-amber-500/10 border-2 border-amber-500/30 dark:bg-amber-950/20">
                  <span className="text-[11px] font-black uppercase text-amber-900 dark:text-amber-300">
                    Bölgesel Piyasa ({selectedDistrict})
                  </span>
                  <span className="text-xl font-black text-amber-900 dark:text-amber-300 mt-1 block tracking-tight tabular-nums">
                    {formatCurrencyTRY(calculationSummary.totalMarketFee)}
                  </span>
                  <span className="text-[10.5px] text-amber-800 dark:text-amber-300/90 block mt-0.5">
                    {regionalInfo.tierName} piyasa ortalaması
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/30 dark:bg-emerald-950/20">
                  <span className="text-[11px] font-black uppercase text-emerald-900 dark:text-emerald-300">
                    Genel Toplam (KDV Dahil)
                  </span>
                  <span className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1 block tracking-tight tabular-nums">
                    {formatCurrencyTRY(calculationSummary.estimatedTotalWithVat)}
                  </span>
                  <span className="text-[10.5px] text-emerald-800 dark:text-emerald-300/90 block mt-0.5">
                    %{activeProfession.vatRate} KDV dahil tahmini maliyet
                  </span>
                </div>
              </div>

              {/* 3. Seçilen ve Hesaba Dahil Edilen Hizmet Kalemleri Tablosu */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
                    <Calculator className="w-3.5 h-3.5 text-amber-500" />
                    <span>Hesaplanan Hizmet Kalemleri ({calculatedSelectedJobs.length} Kalem)</span>
                  </h4>
                  <span className="text-[10.5px] text-muted-foreground">
                    Tüm tutarlar Türk Lirası (TL) cinsindendir.
                  </span>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-zinc-700 overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-100/80 dark:bg-zinc-800 border-b border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 font-bold">
                      <tr>
                        <th className="py-2.5 px-3">Madde / Kod</th>
                        <th className="py-2.5 px-3">Hizmet Tanımı ve Kategori</th>
                        <th className="py-2.5 px-3">Birim</th>
                        <th className="py-2.5 px-3 text-right">Yasal Taban</th>
                        <th className="py-2.5 px-3 text-right">Piyasa Rayici</th>
                        <th className="py-2.5 px-3 text-right">Uzman / Tavan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-zinc-800 text-[11px]">
                      {calculatedSelectedJobs.map((sel, idx) => (
                        <tr key={sel.jobItem.id} className={idx % 2 === 1 ? 'bg-slate-50/50 dark:bg-zinc-800/30' : ''}>
                          <td className="py-2.5 px-3 font-mono font-bold text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                            {sel.jobItem.code}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-slate-900 dark:text-white block">
                              {sel.jobItem.title}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {sel.jobItem.subCategory}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">
                            {sel.jobItem.unit}
                          </td>
                          <td className="py-2.5 px-3 text-right font-semibold tabular-nums whitespace-nowrap">
                            {formatCurrencyTRY(sel.calculatedFloorFee)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-bold text-amber-700 dark:text-amber-400 tabular-nums whitespace-nowrap">
                            {formatCurrencyTRY(sel.calculatedMarketFee)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-semibold text-slate-700 dark:text-zinc-300 tabular-nums whitespace-nowrap">
                            {formatCurrencyTRY(sel.calculatedCeilingFee)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 4. Yasal Çekince ve Doğrulama */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/40 border border-slate-200/80 dark:border-zinc-700/80 space-y-1.5 text-[10px] text-muted-foreground">
                <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-zinc-200 text-[10.5px]">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Resmi Tebliğ ve Doğrulama Kaydı</span>
                </div>
                <p className="leading-snug italic">
                  "{legalInfo.disclaimer}"
                </p>
                <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-zinc-700/60 text-[9.5px]">
                  <span>Doğrulama İndeksi: <strong>{activeProfession.aiMarketIndex}/10 (Yüksek Güven)</strong></span>
                  <span>© 2026 Girişimbee • Resmi Mesleki Ücretler ve Rayiç Motoru</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </section>
  );
}
