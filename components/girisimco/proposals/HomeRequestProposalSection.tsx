'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  MapPin,
  Sparkles,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Send,
  Zap,
  Users,
  ChevronRight,
  Calculator,
  ArrowRight,
  Filter,
  Check,
  Plus,
  X,
  Phone,
  MessageSquare,
  Building2,
  Wrench,
  AlertCircle,
  HelpCircle,
  Award,
} from 'lucide-react';
import {
  TURKEY_CITY_DISTRICTS,
  type ProfessionItem,
} from '@/features/merchant-referral/data/merchant-referral-catalog';
import {
  PROFESSION_TARIFFS_CATALOG,
  getProfessionTariffById,
  getProfessionsByCategoryGroup,
  TARIFF_CATEGORY_GROUPS,
  formatCurrencyTRY,
  getRegionalTariffMultiplier,
  TariffJobItem,
} from '@/features/professional-tariffs';
import {
  getMatchingMerchantsForProfession,
  MatchedMerchant,
  ProviderKind,
  getProviderKindMeta,
  CRAFTSMAN_PROFESSION_IDS,
  formatProposalButtonText,
  formatTurkishLocativeWithKi,
  getProfessionPluralAblative,
} from '@/features/merchant-referral/services/profession-merchant-matcher.service';
import { proposalCrmService } from '@/features/merchant-proposals';
import { useBodyScrollLock } from '@/features/common/hooks/use-body-scroll-lock';
import { GC_PAGE_CONTAINER_CLASS, GC_COCKPIT_CARD_HEIGHT_CLASS } from '@/components/girisimco/home/layout-scale.config';
import { TURKEY_CITY_RENTAL_RATES } from '@/features/business-setup/data/district-rental-rates';
import { cn } from '@/lib/utils';

export interface HomeRequestProposalSectionProps {
  initialCity?: string;
  initialDistrict?: string;
  initialProfessionId?: string;
  initialJobIds?: string[];
  onNavigateToRadar?: (professionId?: string) => void;
  onNavigateToTariffs?: (professionId?: string) => void;
  onCityChange?: (city: string) => void;
  onDistrictChange?: (district: string) => void;
  onProfessionChange?: (professionId: string) => void;
  className?: string;
}

export function HomeRequestProposalSection({
  initialCity = 'İstanbul',
  initialDistrict = 'Kadıköy',
  initialProfessionId = 'tesisatci',
  initialJobIds = [],
  onNavigateToRadar,
  onNavigateToTariffs,
  onCityChange,
  onDistrictChange,
  onProfessionChange,
  className,
}: HomeRequestProposalSectionProps) {
  // 1. Lokasyon State (İl ve İlçe)
  const [selectedCity, setSelectedCity] = useState<string>(initialCity);
  const [selectedDistrict, setSelectedDistrict] = useState<string>(initialDistrict);

  // Dışarıdan veya köprüden gelen şehir / ilçe güncellemelerini senkronize et
  useEffect(() => {
    if (initialCity) setSelectedCity(initialCity);
  }, [initialCity]);

  useEffect(() => {
    if (initialDistrict) setSelectedDistrict(initialDistrict);
  }, [initialDistrict]);

  useEffect(() => {
    if (initialProfessionId) setSelectedProfessionId(initialProfessionId);
  }, [initialProfessionId]);

  const cityOptions = useMemo(() => Object.keys(TURKEY_CITY_DISTRICTS), []);
  const districtOptions = useMemo(() => {
    const catalogDistricts = TURKEY_CITY_DISTRICTS[selectedCity] || ['Merkez'];
    return [`Tüm ${selectedCity}`, ...catalogDistricts];
  }, [selectedCity]);

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    const districts = TURKEY_CITY_DISTRICTS[city] || ['Merkez'];
    const newDistrict = districts[0] || 'Merkez';
    setSelectedDistrict(newDistrict);
    onCityChange?.(city);
    onDistrictChange?.(newDistrict);
  };

  const handleDistrictChange = (district: string) => {
    setSelectedDistrict(district);
    onDistrictChange?.(district);
  };

  const handleSelectProfession = (profId: string) => {
    setSelectedProfessionId(profId);
    onProfessionChange?.(profId);
  };

  // 2. Meslek ve Kategori Grubu Seçimi
  const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
  const [professionSearch, setProfessionSearch] = useState<string>('');
  const [selectedProfessionId, setSelectedProfessionId] = useState<string>(initialProfessionId);

  // Kategoriye ve aramaya göre meslek listesi
  const filteredProfessions = useMemo(() => {
    let list = getProfessionsByCategoryGroup(selectedGroupId);
    if (professionSearch.trim()) {
      const q = professionSearch.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.shortTitle.toLowerCase().includes(q) ||
          p.jobItems.some((j) => j.title.toLowerCase().includes(q)),
      );
    }
    return list;
  }, [selectedGroupId, professionSearch]);

  const activeProfession = useMemo(() => {
    const found = getProfessionTariffById(selectedProfessionId);
    if (found) return found;
    return filteredProfessions[0] || PROFESSION_TARIFFS_CATALOG[0];
  }, [selectedProfessionId, filteredProfessions]);

  // 3. Teklif Modu: 'broadcast' (Bölgedeki tüm usta ve kartvizitlere açık) veya 'selected' (Özel seçim)
  const [proposalMode, setProposalMode] = useState<'broadcast' | 'selected'>('broadcast');

  // 4. Talep Detayları
  const [jobTitle, setJobTitle] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');
  const [urgency, setUrgency] = useState<'urgent' | 'this_week' | 'flexible'>('urgent');

  // 5. Seçili Hizmet Kalemleri (Mesleki Ücretler Tarife Motorundan Entegre)
  const [selectedJobIds, setSelectedJobIds] = useState<string[]>(initialJobIds);

  // Meslek değiştiğinde seçili kalemleri ilk 1-2 popüler kalemle güncelle veya sıfırla
  useEffect(() => {
    if (initialJobIds.length > 0) {
      setSelectedJobIds(initialJobIds);
    } else {
      setSelectedJobIds(activeProfession.jobItems.slice(0, 1).map((j) => j.id));
    }
    // Varsayılan iş başlığı oluştur
    const firstJob = activeProfession.jobItems[0];
    if (firstJob) {
      setJobTitle(`${firstJob.title} Talebi`);
      setJobDescription(`${selectedDistrict} bölgesinde ${firstJob.title} hizmeti almak istiyoruz.`);
    }
  }, [selectedProfessionId]);

  // Seçili kalem nesneleri
  const selectedJobObjects = useMemo(() => {
    return activeProfession.jobItems.filter((j) => selectedJobIds.includes(j.id));
  }, [activeProfession, selectedJobIds]);

  // Bölgesel Rayiç Çarpanı
  const regionalInfo = useMemo(() => {
    return getRegionalTariffMultiplier(selectedCity, selectedDistrict);
  }, [selectedCity, selectedDistrict]);

  // Bütçe Hesaplama (Yasal Taban ve Piyasa Rayici)
  const budgetSummary = useMemo(() => {
    const floor = selectedJobObjects.reduce((acc, j) => acc + j.officialFloorFee, 0);
    const market = selectedJobObjects.reduce(
      (acc, j) => acc + Math.round(j.avgMarketFee * regionalInfo.multiplier),
      0,
    );
    return {
      totalFloorFee: floor,
      totalMarketFee: market,
    };
  }, [selectedJobObjects, regionalInfo]);

  // 6. Akıllı Eşleştirme Motoru: Bu il-ilçe ve meslek için sahadaki usta ve kartvizit havuzunu çek
  const matchingResult = useMemo(() => {
    return getMatchingMerchantsForProfession(activeProfession.id, {
      city: selectedCity,
      district: selectedDistrict,
      selectedJobItems: selectedJobObjects,
    });
  }, [activeProfession.id, selectedCity, selectedDistrict, selectedJobObjects]);

  // Seçili Kartvizitler (Özel seçim modunda hangi esnaflara teklif gidecek)
  const [selectedMerchantIds, setSelectedMerchantIds] = useState<string[]>([]);

  // Eşleşen esnaf listesi güncellendiğinde hepsini varsayılan olarak seçili yap
  useEffect(() => {
    setSelectedMerchantIds(matchingResult.all.map((m) => m.card.id));
  }, [matchingResult.all]);

  const toggleMerchantSelection = (cardId: string) => {
    setSelectedMerchantIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId],
    );
  };

  // 7. Teklif Karşılaştırma Matrisi Görünümü
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [selectedOfferModal, setSelectedOfferModal] = useState<MatchedMerchant | null>(null);

  // Pop-up açıldığında arka plandaki ekranın kaymasını engelle
  useBodyScrollLock(Boolean(selectedOfferModal));

  const handleSubmitProposal = (e: React.FormEvent) => {
    e.preventDefault();
    proposalCrmService.createNewLead({
      professionId: activeProfession.id,
      professionTitle: activeProfession.title,
      categoryGroupTitle: activeProfession.categoryGroupTitle,
      city: selectedCity,
      district: selectedDistrict,
      jobTitle: jobTitle || `${activeProfession.title} Hizmet Talebi`,
      jobDescription:
        jobDescription ||
        `${selectedDistrict} bölgesinde ${activeProfession.title} için açık teklif talebi.`,
      urgency,
      officialFloorFeeTRY: budgetSummary.totalFloorFee || 1000,
      avgMarketRateTRY: budgetSummary.totalMarketFee || 3000,
    });
    setIsSubmitted(true);
  };

  const handleResetProposal = () => {
    setIsSubmitted(false);
    setSelectedOfferModal(null);
  };

  return (
    <section
      id="teklif-al-section"
      className={cn(
        'w-full mx-auto px-5 lg:px-8 pt-3 pb-0 transition-colors',
        GC_PAGE_CONTAINER_CLASS,
        className,
      )}
    >
      <div className={cn("relative rounded-3xl border-2 border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/90 shadow-xl backdrop-blur-md overflow-hidden ring-1 ring-slate-100 dark:ring-white/5 p-4 sm:p-5 lg:p-6 flex flex-col space-y-4", GC_COCKPIT_CARD_HEIGHT_CLASS)}>
        {/* Yumuşak Köşe Ambiyans Renk Geçişleri (Emerald Sekme Rengi) */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" aria-hidden="true" />
        {/* ========================================================================= */}
        {/* ÜST BİLGİ VE BAŞLIK ŞERİDİ                                                */}
        {/* ========================================================================= */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/70 dark:border-zinc-800 pb-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Zap className="w-4 h-4" />
              </span>
              <h2 className="font-sans text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Teklif Al ve <span className="text-amber-500">Karşılaştır</span>
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                ŞEFFAF FİYAT
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {selectedDistrict.startsWith('Tüm')
                ? `${selectedCity} genelindeki`
                : `${selectedDistrict}, ${selectedCity} bölgesindeki`}{' '}
              onaylı {activeProfession.shortTitle.toLowerCase()} kartvizitlerinden ve uzmanlardan yasal taban garantili teklif toplayın.
            </p>
          </div>

          {/* Hızlı Kılavuz Hapları */}
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-semibold text-[11px] border border-slate-200/60 dark:border-zinc-700">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Resmi Taban Kalkanı</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 font-semibold text-[11px] border border-slate-200/60 dark:border-zinc-700">
              <Users className="w-3.5 h-3.5 text-amber-500" />
              <span>Komisyonsuz Esnaf Ağı</span>
            </span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* ANA KOKPİT IZGARASI (GRID: SOL 3 - ORTA 6 - SAĞ 3 KOLON)                   */}
        {/* ========================================================================= */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:flex-1 lg:min-h-0">
          
          {/* ===================================================================== */}
          {/* A. SOL SÜTUN: ÇERÇEVELİ LOKASYON, MOD VE MESLEK FİLTRE KULESİ (col-3)  */}
          {/* ===================================================================== */}
          <div className="lg:col-span-3 flex flex-col gap-3 lg:border-r lg:border-slate-200/70 dark:lg:border-zinc-800 lg:pr-5 min-h-0 overflow-hidden">
            {/* 1. Lokasyon ve Teklif Dağıtım Modu Kartı */}
            <div className="p-3 rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-slate-200/85 dark:border-zinc-800 shadow-2xs space-y-2.5 shrink-0">
              <div className="space-y-1.5">
                <label className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Hizmet Lokasyonu (81 İl)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    aria-label="İl Seçimi"
                    value={selectedCity}
                    onChange={(e) => handleCityChange(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
                  >
                    {cityOptions.map((city) => (
                      <option key={city} value={city}>
                        {TURKEY_CITY_RENTAL_RATES[city]?.plate
                          ? `${city} (${TURKEY_CITY_RENTAL_RATES[city].plate})`
                          : city}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="İlçe Seçimi"
                    value={selectedDistrict}
                    onChange={(e) => handleDistrictChange(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
                  >
                    {districtOptions.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Teklif Dağıtım Modu (Hap Butonlar) */}
              <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 space-y-1.5">
                <label className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground block">
                  Teklif Dağıtım Modu
                </label>
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-zinc-800/90 border border-slate-200 dark:border-zinc-700 text-xs">
                  <button
                    type="button"
                    onClick={() => setProposalMode('broadcast')}
                    className={cn(
                      'py-1.5 px-2 rounded-lg text-[11px] font-bold text-center transition-all cursor-pointer truncate',
                      proposalMode === 'broadcast'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white',
                    )}
                  >
                    Açık İhale
                  </button>
                  <button
                    type="button"
                    onClick={() => setProposalMode('selected')}
                    className={cn(
                      'py-1.5 px-2 rounded-lg text-[11px] font-bold text-center transition-all cursor-pointer truncate',
                      proposalMode === 'selected'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white',
                    )}
                  >
                    Seçili Kartvizitler
                  </button>
                </div>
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
                    <p className="text-[10.5px] text-emerald-700 dark:text-emerald-400 font-semibold truncate mt-0.5">
                      {selectedCity} • {selectedDistrict}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-full shrink-0">
                  {CRAFTSMAN_PROFESSION_IDS.has(activeProfession.id) ? 'Usta' : 'Ofis'}
                </span>
              </div>

              {/* Meslek Arama */}
              <div className="relative mb-2 shrink-0">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={professionSearch}
                  onChange={(e) => setProfessionSearch(e.target.value)}
                  placeholder="Meslek veya usta ara..."
                  className="w-full h-8.5 pl-8 pr-3 rounded-xl bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 text-xs placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>

              {/* Meslek Seçim Kutusu (Kalan Tüm Alanı Doldurur) */}
              <div className="flex-1 min-h-0 space-y-1 overflow-y-auto no-scrollbar pr-0.5">
                {filteredProfessions.map((prof) => {
                  const isSelected = activeProfession.id === prof.id;
                  const isCraftsman = CRAFTSMAN_PROFESSION_IDS.has(prof.id);

                  return (
                    <button
                      key={prof.id}
                      type="button"
                      onClick={() => handleSelectProfession(prof.id)}
                      className={cn(
                        'w-full text-left p-2 rounded-xl border text-xs transition-all flex items-center justify-between gap-2 cursor-pointer',
                        isSelected
                          ? 'bg-emerald-500/10 border-emerald-500/70 text-emerald-950 dark:text-emerald-200 ring-1 ring-emerald-500/20'
                          : 'bg-white/80 dark:bg-zinc-800/60 border-slate-200/80 dark:border-zinc-700/80 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-200',
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base shrink-0">{prof.iconEmoji}</span>
                        <span className="font-bold truncate text-[11.5px]">{prof.shortTitle}</span>
                      </div>
                      <span
                        className={cn(
                          'text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md shrink-0 border',
                          isCraftsman
                            ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20'
                            : 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20',
                        )}
                      >
                        {isCraftsman ? 'Usta' : 'Ofis'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* İnce Tek Satır Güvenlik Dipnotu (Alt kart kaldırıldı) */}
              <div
                className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center gap-1.5 text-[10.5px] text-muted-foreground shrink-0"
                title="Esnaflar resmi taban fiyatın altına inemez. Telefon numaranız teklif kabul edilene kadar maskelenir."
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">
                  <strong className="text-slate-700 dark:text-zinc-200">2026 Güvenli Teklif</strong> · Resmi taban korumalı
                </span>
              </div>
            </div>
          </div>

          {/* ===================================================================== */}
          {/* B. ORTA SÜTUN: TALEP FORMU & EŞ ZAMANLI KARTVİZİT HAVUZU (lg:col-span-6) */}
          {/* ===================================================================== */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-3 min-w-0">
            
            {!isSubmitted ? (
              <form onSubmit={handleSubmitProposal} className="space-y-3 flex-1 flex flex-col justify-between">
                
                {/* 1. Talep Kapsamı & Hizmet Kalemleri */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground pb-0.5">
                    <span className="font-semibold text-slate-600 dark:text-zinc-400">{selectedDistrict}, {selectedCity}</span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">Yasal Asgari Taban Korumalı</span>
                  </div>

                  {/* Kalem Seçici (Mesleki Ücretler Tarife Motorundan) */}
                  <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/80 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-zinc-300">
                        Hesaba Dahil Edilen Hizmet Kalemleri
                      </span>
                      {onNavigateToTariffs && (
                        <button
                          type="button"
                          onClick={() => onNavigateToTariffs(activeProfession.id)}
                          className="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
                        >
                          <span>Tarife Motorunda Gör</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[156px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-zinc-700">
                      {activeProfession.jobItems.map((job) => {
                        const isSelected = selectedJobIds.includes(job.id);
                        return (
                          <button
                            key={job.id}
                            type="button"
                            title={job.title}
                            onClick={() => {
                              setSelectedJobIds((prev) =>
                                isSelected ? prev.filter((id) => id !== job.id) : [...prev, job.id],
                              );
                            }}
                            className={cn(
                              'w-full h-8 px-2.5 rounded-lg text-[11px] font-bold transition-all border flex items-center gap-2 text-left min-w-0 cursor-pointer',
                              isSelected
                                ? 'bg-amber-500/15 border-amber-500 text-amber-950 dark:text-amber-200 shadow-2xs'
                                : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-600',
                            )}
                          >
                            <span
                              className={cn(
                                'w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] shrink-0',
                                isSelected ? 'bg-amber-500 text-white' : 'bg-slate-200 dark:bg-zinc-700 text-slate-600 dark:text-zinc-300',
                              )}
                            >
                              {isSelected ? '✓' : '+'}
                            </span>
                            <span className="truncate">{job.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Açıklama ve Aciliyet */}
                  <div className="space-y-1.5">
                    <textarea
                      rows={2}
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      placeholder="İşin detayları, adres tarifi ve özel isteklerinizi yazın..."
                      className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 text-xs placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-amber-500 resize-none"
                    />

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-600 dark:text-zinc-400">
                        Aciliyet Durumu:
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setUrgency('urgent')}
                          className={cn(
                            'px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer',
                            urgency === 'urgent'
                              ? 'bg-rose-500 text-white shadow-xs'
                              : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200',
                          )}
                        >
                          🚨 Acil (Bugün)
                        </button>
                        <button
                          type="button"
                          onClick={() => setUrgency('this_week')}
                          className={cn(
                            'px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer',
                            urgency === 'this_week'
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200',
                          )}
                        >
                          📅 Bu Hafta
                        </button>
                        <button
                          type="button"
                          onClick={() => setUrgency('flexible')}
                          className={cn(
                            'px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer',
                            urgency === 'flexible'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200',
                          )}
                        >
                          🕒 Esnek
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Eş Zamanlı Usta ve Kartvizit Havuzu (Kimlerden Teklif Alınacak?) */}
                <div className="space-y-1.5 pt-1 border-t border-slate-100 dark:border-zinc-800">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-amber-500" />
                      <span>
                        {selectedDistrict.startsWith('Tüm')
                          ? `${selectedCity} Genelindeki`
                          : `${selectedDistrict} Bölgesindeki`}{' '}
                        {activeProfession.shortTitle} ve Kartvizit Eşleşmesi
                      </span>
                    </span>
                    <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400">
                      {matchingResult.all.length} Aktif {activeProfession.shortTitle}
                    </span>
                  </div>

                  {/* Kartvizit Seçim Listesi */}
                  <div className="space-y-1.5 max-h-[260px] lg:max-h-[310px] overflow-y-auto no-scrollbar pr-0.5">
                    {matchingResult.all.length > 0 ? (
                      matchingResult.all.map((item) => {
                        const isChecked = selectedMerchantIds.includes(item.card.id);
                        return (
                          <div
                            key={item.card.id}
                            onClick={() => toggleMerchantSelection(item.card.id)}
                            className={cn(
                              'p-2.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3',
                              isChecked
                                ? 'bg-amber-50/80 dark:bg-amber-950/20 border-amber-500/80 shadow-xs'
                                : 'bg-slate-50/70 dark:bg-zinc-800/50 border-slate-200/80 dark:border-zinc-700/80 opacity-70 hover:opacity-100',
                            )}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={cn(
                                  'w-5 h-5 rounded-md flex items-center justify-center text-xs shrink-0 transition-colors',
                                  isChecked
                                    ? 'bg-amber-500 text-white'
                                    : 'border border-slate-300 dark:border-zinc-600 bg-white dark:bg-zinc-900',
                                )}
                              >
                                {isChecked && <Check className="w-3.5 h-3.5" />}
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                    {item.card.businessName}
                                  </h4>
                                  <span
                                    className={cn(
                                      'text-[9px] font-black px-1.5 py-0.2 rounded-md border shrink-0',
                                      item.providerKindMeta.badgeClass,
                                    )}
                                  >
                                    {item.providerKindMeta.badgeTitle}
                                  </span>
                                </div>
                                <p className="text-[10px] text-muted-foreground truncate">
                                  {item.card.ownerName} • {item.card.profession}
                                </p>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="text-[10px] font-black text-amber-600 dark:text-amber-400 block">
                                ⭐ {item.card.rating}
                              </span>
                              <span className="text-[9px] text-muted-foreground block">
                                {item.card.referralCount} Yönlendirme
                              </span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-800/40 border border-dashed border-slate-200 dark:border-zinc-700 text-center text-xs text-muted-foreground">
                        Bu ilçede henüz doğrudan eşleşen kartvizit yok. Genel teklif talebiniz çevre ilçelerdeki ustalara iletilecektir.
                      </div>
                    )}
                  </div>
                </div>

                {/* Buton: Teklif Talebini Başlat */}
                <button
                  type="submit"
                  disabled={selectedJobIds.length === 0}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-bold transition-all shadow-xs shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {formatProposalButtonText({
                      professionId: activeProfession.id,
                      professionTitle: activeProfession.shortTitle,
                      city: selectedCity,
                      district: selectedDistrict,
                      proposalMode,
                      selectedCount: selectedMerchantIds.length,
                    })}
                  </span>
                </button>
              </form>
            ) : (
              /* =================================================================== */
              /* GELEN TEKLİFLERİ KARŞILAŞTIRMA EKRANI (CANLI ŞEFFAF MATRİS)          */
              /* =================================================================== */
              <div className="space-y-3 flex-1 flex flex-col justify-between">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-800">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-emerald-500" />
                      <span>
                        {selectedDistrict.startsWith('Tüm') ? `${selectedCity} Geneli` : selectedDistrict}{' '}
                        {activeProfession.shortTitle} Teklif Matrisi
                      </span>
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      Gelen teklifler resmi taban ücret ve piyasa rayici referans alınarak doğrulanmıştır.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetProposal}
                    className="text-xs font-bold text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Talebi Düzenle ↺
                  </button>
                </div>

                {/* Teklif Kartları Matrisi */}
                <div className="space-y-2 max-h-[360px] overflow-y-auto no-scrollbar pr-0.5">
                  {matchingResult.all.map((item, idx) => {
                    return (
                      <div
                        key={item.card.id}
                        className="p-3.5 rounded-2xl bg-white dark:bg-zinc-800/80 border border-slate-200/90 dark:border-zinc-700/80 shadow-xs space-y-2.5 transition-all hover:border-amber-500/60"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h4 className="text-xs font-black text-slate-950 dark:text-white truncate">
                                {item.card.businessName}
                              </h4>
                              <span
                                className={cn(
                                  'text-[9px] font-bold px-1.5 py-0.2 rounded-md border',
                                  item.providerKindMeta.badgeClass,
                                )}
                              >
                                {item.providerKindMeta.badgeTitle}
                              </span>
                            </div>
                            <p className="text-[10px] text-muted-foreground truncate mt-0.5">
                              {item.card.ownerName} • {item.card.addressSummary || selectedDistrict}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 tabular-nums block">
                              {formatCurrencyTRY(item.estimatedQuoteTRY)}
                            </span>
                            <span className="text-[9.5px] text-muted-foreground block leading-tight">
                              KDV Dahil Net Fiyat
                            </span>
                          </div>
                        </div>

                        {/* Metrikler: Müsaitlik, Garanti, Değerlendirme */}
                        <div className="grid grid-cols-3 gap-2 py-1.5 px-2.5 rounded-xl bg-slate-50 dark:bg-zinc-900/60 border border-slate-100 dark:border-zinc-800 text-[10px]">
                          <div>
                            <span className="text-muted-foreground block text-[9px]">Müdahale:</span>
                            <strong className="text-slate-800 dark:text-zinc-200 font-bold truncate block">
                              {item.suggestedAvailability}
                            </strong>
                          </div>
                          <div>
                            <span className="text-muted-foreground block text-[9px]">İşçilik Garantisi:</span>
                            <strong className="text-slate-800 dark:text-zinc-200 font-bold block">
                              {idx % 2 === 0 ? '1 Yıl Garanti' : '6 Ay Garanti'}
                            </strong>
                          </div>
                          <div className="text-right">
                            <span className="text-muted-foreground block text-[9px]">Usta Skoru:</span>
                            <strong className="text-amber-600 dark:text-amber-400 font-bold block">
                              ⭐ {item.card.rating} ({item.card.referralCount} İş)
                            </strong>
                          </div>
                        </div>

                        {/* Aksiyon: Doğrudan İletişime Geç & Kabul Et */}
                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-zinc-800">
                          <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Yasal Taban Korumalı</span>
                          </span>

                          <button
                            type="button"
                            onClick={() => setSelectedOfferModal(item)}
                            className="h-7.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                          >
                            <Phone className="w-3 h-3" />
                            <span>Teklifi Seç ve İletişime Geç</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ===================================================================== */}
          {/* C. SAĞ SÜTUN: GÜVEN, RAYİÇ VE HESAP KOKPİTİ (lg:col-span-3)           */}
          {/* ===================================================================== */}
          <div className="lg:col-span-3 flex flex-col justify-between space-y-3.5 border-t lg:border-t-0 lg:border-l border-slate-200/70 dark:border-zinc-800/80 pt-4 lg:pt-0 lg:pl-5">
            <div className="space-y-3 flex-1 flex flex-col justify-center">
              
              {/* 1. Üst Kart: Bölgesel Eşleşme (Birleşik Kokpit Standardı) */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-emerald-500/15 via-emerald-500/5 to-slate-50 dark:to-zinc-900 border border-emerald-500/30 space-y-2.5 overflow-hidden">
                <div className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                    Bölgesel Eşleşme
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1.5 min-w-0">
                  <div className="flex items-baseline gap-1.5 shrink-0">
                    <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight tabular-nums">
                      {matchingResult.all.length}
                    </span>
                    <span className="text-xs text-muted-foreground font-semibold">
                      {activeProfession.shortTitle}
                    </span>
                  </div>
                  <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-900 dark:text-emerald-200 text-center leading-tight whitespace-nowrap truncate">
                    {selectedDistrict}
                  </span>
                </div>

                <div className="pt-1.5 border-t border-emerald-500/20">
                  <p className="text-[10.5px] font-medium text-muted-foreground leading-snug">
                    Talebiniz {selectedDistrict.startsWith('Tüm') ? `${selectedCity} genelindeki` : `${selectedDistrict} bölgesindeki`} doğrulanmış {activeProfession.shortTitle.toLowerCase()} kartvizitlerine eş zamanlı iletilir.
                  </p>
                </div>
              </div>

              {/* 2. Kart: 2026 Mevzuat ve Yasal Taban Garantisi */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-2">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 whitespace-nowrap">
                      Taban Fiyat Kalkanı
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 whitespace-nowrap shrink-0">
                    2026 Garanti
                  </span>
                </div>

                <p className="text-[10.5px] text-muted-foreground leading-snug">
                  Girişimbee üzerinde hiçbir usta veya meslek sahibi resmi taban ücretin altında korsan fiyat veremez.
                </p>

                <div className="pt-1.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted-foreground font-medium truncate">Yasal Taban Sınırı:</span>
                  <span className="font-black text-slate-900 dark:text-white tabular-nums whitespace-nowrap text-right shrink-0">
                    {formatCurrencyTRY(budgetSummary.totalFloorFee)}
                  </span>
                </div>
              </div>

              {/* 3. Kart: Tahmini Referans Bütçe Özeti (Birleşik Kokpit Standardı) */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 uppercase tracking-wider">
                    Tahmini Bütçe
                  </span>
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                    Canlı
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground truncate">Seçili Kalem:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 whitespace-nowrap tabular-nums text-right shrink-0">
                      {selectedJobObjects.length} Hizmet
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground truncate">Bölge Segmenti:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 truncate text-right max-w-[135px]">
                      {regionalInfo.tierName}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1">
                    <span className="text-muted-foreground truncate">Bölge Rayici:</span>
                    <span className="font-black text-emerald-600 dark:text-emerald-400 tabular-nums whitespace-nowrap text-right shrink-0">
                      {formatCurrencyTRY(budgetSummary.totalMarketFee)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Alt Aksiyon Butonları */}
            <div className="space-y-2 pt-1">
              {onNavigateToTariffs && (
                <button
                  type="button"
                  onClick={() => onNavigateToTariffs(activeProfession.id)}
                  className="w-full h-9 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  <span className="truncate">2026 Tarife Detaylarını Gör</span>
                </button>
              )}

              {onNavigateToRadar && (
                <button
                  type="button"
                  onClick={() => onNavigateToRadar(activeProfession.id)}
                  className="w-full h-9 rounded-xl border border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="truncate">Haritada Kartvizitleri Gör</span>
                </button>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SEÇİLEN USTA / ESNAF İLE İLETİŞİME GEÇME MODALI                           */}
      {/* ========================================================================= */}
      {selectedOfferModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Teklif Kabul Edildi ve Eşleşme Sağlandı
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    Girişimbee Güvenlik Kodu: #GB-TKLF-2026-{selectedOfferModal.card.id.toUpperCase()}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOfferModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-slate-900 dark:text-white">
                    {selectedOfferModal.card.businessName}
                  </h4>
                  <p className="text-[11px] text-muted-foreground">
                    {selectedOfferModal.card.ownerName} ({selectedOfferModal.card.ownerTitle})
                  </p>
                </div>
                <span className="text-base font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatCurrencyTRY(selectedOfferModal.estimatedQuoteTRY)}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-200/60 dark:border-zinc-700 text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-700 dark:text-zinc-300">
                  <span>Telefon / WhatsApp:</span>
                  <strong className="font-mono text-slate-900 dark:text-white">
                    {selectedOfferModal.card.phoneUnmasked || selectedOfferModal.card.phoneMasked}
                  </strong>
                </div>
                <div className="flex items-center justify-between text-slate-700 dark:text-zinc-300">
                  <span>Adres:</span>
                  <strong className="truncate max-w-[200px]">
                    {selectedOfferModal.card.addressFull || `${selectedDistrict}, ${selectedCity}`}
                  </strong>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <a
                href={`tel:${selectedOfferModal.card.phoneUnmasked || selectedOfferModal.card.phoneMasked}`}
                className="w-full h-9 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Ustayı Doğrudan Ara</span>
              </a>

              {selectedOfferModal.card.whatsappAvailable && (
                <a
                  href={`https://wa.me/${(selectedOfferModal.card.phoneUnmasked || selectedOfferModal.card.phoneMasked).replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-8.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp ile Detayları Konuş</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
