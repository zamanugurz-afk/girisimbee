'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useGuidedTour } from '@/features/common/guided-tour/use-guided-tour';
import { GuidedTourHint } from '@/features/common/guided-tour/GuidedTourHint';
import {
  Search,
  MapPin,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Send,
  Zap,
  Users,
  Check,
  Plus,
  Minus,
  X,
  Phone,
  MessageSquare,
  Award,
  Calendar,
  Star,
  RotateCcw,
  Layers,
  ChevronLeft,
  ChevronRight,
  FileText,
} from 'lucide-react';
import {
  TURKEY_CITY_DISTRICTS,
} from '@/features/merchant-referral/data/merchant-referral-catalog';
import {
  PROFESSION_TARIFFS_CATALOG,
  getProfessionTariffById,
  getProfessionsByCategoryGroup,
  formatCurrencyTRY,
  getRegionalTariffMultiplier,
} from '@/features/professional-tariffs';
import {
  getMatchingMerchantsForProfession,
  MatchedMerchant,
  CRAFTSMAN_PROFESSION_IDS,
  formatProposalButtonText,
} from '@/features/merchant-referral/services/profession-merchant-matcher.service';
import { proposalCrmService } from '@/features/merchant-proposals';
import { useBodyScrollLock } from '@/features/common/hooks/use-body-scroll-lock';
import {
  GC_PAGE_CONTAINER_CLASS,
  GC_COCKPIT_CARD_HEIGHT_CLASS,
} from '@/components/girisimco/home/layout-scale.config';
import { TURKEY_CITY_RENTAL_RATES } from '@/features/business-setup/data/district-rental-rates';
import { setTitleIfTruncated } from '@/components/girisimco/common/truncated-title';
import { cn } from '@/lib/utils';

const SERVICES_PER_PAGE = 3;
const MERCHANTS_PER_PAGE = 6;

const KARTVIZIT_THEME_STYLES = {
  amber: {
    primary: 'bg-gradient-to-bl from-amber-500 to-amber-600',
    secondary: 'bg-amber-300/40',
    accentLine: 'bg-amber-500',
  },
  slate: {
    primary: 'bg-gradient-to-bl from-slate-600 to-slate-800',
    secondary: 'bg-slate-300/40',
    accentLine: 'bg-slate-700',
  },
  emerald: {
    primary: 'bg-gradient-to-bl from-emerald-500 to-emerald-700',
    secondary: 'bg-emerald-300/40',
    accentLine: 'bg-emerald-600',
  },
  indigo: {
    primary: 'bg-gradient-to-bl from-indigo-500 to-indigo-700',
    secondary: 'bg-indigo-300/40',
    accentLine: 'bg-indigo-600',
  },
  rose: {
    primary: 'bg-gradient-to-bl from-rose-500 to-rose-700',
    secondary: 'bg-rose-300/40',
    accentLine: 'bg-rose-600',
  },
  sky: {
    primary: 'bg-gradient-to-bl from-[#0284c7] to-[#0e7490]',
    secondary: 'bg-[#38bdf8]/35',
    accentLine: 'bg-[#0284c7]',
  },
} as const;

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
  const [selectedGroupId] = useState<string>('all');
  const [professionSearch, setProfessionSearch] = useState<string>('');
  const [selectedProfessionId, setSelectedProfessionId] = useState<string>(initialProfessionId);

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

  // 3. Teklif Modu: 'broadcast' (Açık İhale) veya 'selected' (Seçili Kartvizitler)
  const [proposalMode, setProposalMode] = useState<'broadcast' | 'selected'>('broadcast');

  // 4. Talep Detayları (Talep notu yalnızca iletişim modalında düzenlenir)
  const [jobTitle, setJobTitle] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');
  const [urgency, setUrgency] = useState<'urgent' | 'this_week' | 'flexible'>('urgent');

  // 5. Seçili Hizmet Kalemleri, Adetler & Sayfalama
  const [selectedJobIds, setSelectedJobIds] = useState<string[]>(initialJobIds);
  const [jobQuantities, setJobQuantities] = useState<Record<string, number>>({});
  const [servicePage, setServicePage] = useState<number>(1);
  const [merchantPage, setMerchantPage] = useState<number>(1);

  useEffect(() => {
    const nextIds =
      initialJobIds.length > 0
        ? initialJobIds
        : activeProfession.jobItems.slice(0, 1).map((j) => j.id);
    setSelectedJobIds(nextIds);
    const initialQtyMap: Record<string, number> = {};
    for (const id of nextIds) {
      initialQtyMap[id] = 1;
    }
    setJobQuantities(initialQtyMap);
    const firstJob = activeProfession.jobItems[0];
    if (firstJob) {
      setJobTitle(`${firstJob.title} Talebi`);
      setJobDescription(`${selectedDistrict} bölgesinde ${firstJob.title} hizmeti almak istiyoruz.`);
    }
    setServicePage(1);
    setMerchantPage(1);
  }, [selectedProfessionId]);

  const handleToggleJobItem = (jobId: string) => {
    const isCurrentlySelected = selectedJobIds.includes(jobId);
    if (isCurrentlySelected) {
      setSelectedJobIds((prev) => prev.filter((id) => id !== jobId));
      setJobQuantities((prev) => ({ ...prev, [jobId]: 0 }));
    } else {
      setSelectedJobIds((prev) => [...prev, jobId]);
      setJobQuantities((prev) => ({ ...prev, [jobId]: Math.max(1, prev[jobId] || 1) }));
    }
  };

  const handleUpdateJobQty = (jobId: string, delta: number) => {
    const current = selectedJobIds.includes(jobId) ? (jobQuantities[jobId] ?? 1) : 0;
    const next = Math.max(0, Math.min(20, current + delta));
    setJobQuantities((prev) => ({ ...prev, [jobId]: next }));
    if (next <= 0) {
      setSelectedJobIds((prev) => prev.filter((id) => id !== jobId));
    } else if (!selectedJobIds.includes(jobId)) {
      setSelectedJobIds((prev) => [...prev, jobId]);
    }
  };

  useEffect(() => {
    setMerchantPage(1);
  }, [selectedCity, selectedDistrict]);

  const selectedJobObjects = useMemo(() => {
    return activeProfession.jobItems.filter((j) => selectedJobIds.includes(j.id));
  }, [activeProfession, selectedJobIds]);

  const regionalInfo = useMemo(() => {
    return getRegionalTariffMultiplier(selectedCity, selectedDistrict);
  }, [selectedCity, selectedDistrict]);

  const budgetSummary = useMemo(() => {
    const floor = selectedJobObjects.reduce(
      (acc, j) => acc + j.officialFloorFee * (jobQuantities[j.id] ?? 1),
      0,
    );
    const market = selectedJobObjects.reduce(
      (acc, j) => acc + Math.round(j.avgMarketFee * regionalInfo.multiplier) * (jobQuantities[j.id] ?? 1),
      0,
    );
    return {
      totalFloorFee: floor,
      totalMarketFee: market,
    };
  }, [selectedJobObjects, regionalInfo, jobQuantities]);

  const totalServicePages = Math.max(
    1,
    Math.ceil(activeProfession.jobItems.length / SERVICES_PER_PAGE),
  );
  const safeServicePage = Math.min(servicePage, totalServicePages);
  const visibleServiceItems = useMemo(() => {
    const start = (safeServicePage - 1) * SERVICES_PER_PAGE;
    return activeProfession.jobItems.slice(start, start + SERVICES_PER_PAGE);
  }, [activeProfession.jobItems, safeServicePage]);

  // 6. Akıllı Eşleştirme Motoru & İlçeye Göre Sıralı Kartvizit Sayfalama (3x2 = 6 Kart)
  const matchingResult = useMemo(() => {
    const raw = getMatchingMerchantsForProfession(activeProfession.id, {
      city: selectedCity,
      district: selectedDistrict,
      selectedJobItems: selectedJobObjects,
    });
    const normSel = selectedDistrict.toLocaleLowerCase('tr-TR');
    const isAllDistricts = normSel.startsWith('tüm');
    const sortedAll = [...raw.all].sort((a, b) => {
      if (!isAllDistricts) {
        const aExact = a.card.district.toLocaleLowerCase('tr-TR') === normSel ? 1 : 0;
        const bExact = b.card.district.toLocaleLowerCase('tr-TR') === normSel ? 1 : 0;
        if (aExact !== bExact) return bExact - aExact;
      }
      return a.card.district.localeCompare(b.card.district, 'tr-TR');
    });
    return { ...raw, all: sortedAll };
  }, [activeProfession.id, selectedCity, selectedDistrict, selectedJobObjects]);

  useEffect(() => {
    setMerchantPage(1);
  }, [selectedCity, selectedDistrict, activeProfession.id]);

  const [selectedMerchantIds, setSelectedMerchantIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedMerchantIds(matchingResult.all.map((m) => m.card.id));
  }, [matchingResult.all]);

  const totalMerchantPages = Math.max(
    1,
    Math.ceil(matchingResult.all.length / MERCHANTS_PER_PAGE),
  );
  const safeMerchantPage = Math.min(merchantPage, totalMerchantPages);
  const visibleMerchants = useMemo(() => {
    const start = (safeMerchantPage - 1) * MERCHANTS_PER_PAGE;
    return matchingResult.all.slice(start, start + MERCHANTS_PER_PAGE);
  }, [matchingResult.all, safeMerchantPage]);

  const toggleMerchantSelection = (cardId: string) => {
    setSelectedMerchantIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId],
    );
  };

  const allMerchantsSelected =
    matchingResult.all.length > 0 && selectedMerchantIds.length === matchingResult.all.length;

  const handleToggleAllMerchants = () => {
    if (allMerchantsSelected) {
      setSelectedMerchantIds([]);
    } else {
      setSelectedMerchantIds(matchingResult.all.map((m) => m.card.id));
    }
  };

  // 7. Teklif Karşılaştırma Matrisi, Kısa Talep Modalı & İletişim Modalı
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [showProposalBriefModal, setShowProposalBriefModal] = useState<boolean>(false);
  const [contactName, setContactName] = useState<string>('');
  const [contactPhone, setContactPhone] = useState<string>('');
  const [selectedOfferModal, setSelectedOfferModal] = useState<MatchedMerchant | null>(null);
  const [locationTouched, setLocationTouched] = useState(false);
  const [modeTouched, setModeTouched] = useState(false);
  const [professionTouched, setProfessionTouched] = useState(false);
  const [submitTouched, setSubmitTouched] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useBodyScrollLock(Boolean(selectedOfferModal) || showProposalBriefModal);

  const urgencyLabel =
    urgency === 'urgent' ? 'Acil (Bugün)' : urgency === 'this_week' ? 'Bu Hafta' : 'Esnek';

  const handleSubmitProposal = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitTouched(true);
    setShowProposalBriefModal(true);
  };

  const handleConfirmProposalModal = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedTitles = selectedJobObjects.map((j) => j.title).join(', ');
    const defaultNote = `${selectedDistrict} bölgesinde ${selectedTitles || activeProfession.shortTitle} hizmeti için teklif ve müsaitlik bilgisi almak istiyoruz (${urgencyLabel}).`;
    if (!jobDescription.trim()) {
      setJobDescription(defaultNote);
    }
    proposalCrmService.createNewLead({
      professionId: activeProfession.id,
      professionTitle: activeProfession.title,
      categoryGroupTitle: activeProfession.categoryGroupTitle,
      city: selectedCity,
      district: selectedDistrict,
      jobTitle: jobTitle || `${activeProfession.title} Hizmet Talebi`,
      jobDescription: jobDescription.trim() || defaultNote,
      urgency,
      officialFloorFeeTRY: budgetSummary.totalFloorFee || 1000,
      avgMarketRateTRY: budgetSummary.totalMarketFee || 3000,
    });
    setShowProposalBriefModal(false);
    setIsSubmitted(true);
  };

  const handleResetProposal = () => {
    setIsSubmitted(false);
    setSelectedOfferModal(null);
  };

  const canSubmit =
    selectedJobIds.length > 0 &&
    (proposalMode === 'broadcast' || selectedMerchantIds.length > 0);

  const tour = useGuidedTour({
    tourId: 'teklif-al',
    containerRef: sectionRef,
    enabled: !isSubmitted && !showProposalBriefModal && !selectedOfferModal,
    steps: [
      { id: 'location', hint: 'İl/ilçe seç', done: locationTouched, autoAdvanceMs: 4500 },
      { id: 'mode', hint: 'Kime gitsin?', done: modeTouched, sequenceLength: 2, autoAdvanceMs: 5000 },
      { id: 'profession', hint: 'Mesleği seç', done: professionTouched, sequenceLength: Math.min(4, filteredProfessions.length) },
      { id: 'jobs', hint: 'Yapılacak işi seç', done: selectedJobIds.length > 0, sequenceLength: Math.min(6, visibleServiceItems.length) },
      {
        id: 'merchants',
        hint: proposalMode === 'selected' ? 'Teklif isteyeceğin kartvizitleri seç' : 'Bölgendeki ustalar burada',
        done: selectedMerchantIds.length > 0 || visibleMerchants.length === 0,
        sequenceLength: Math.min(6, visibleMerchants.length),
        autoAdvanceMs: proposalMode === 'selected' ? 0 : 5000,
      },
      { id: 'submit', hint: 'Son adım: talebi gönder', done: submitTouched || isSubmitted, autoAdvanceMs: 8000 },
    ],
  });

  return (
    <section
      ref={sectionRef}
      id="teklif-al-section"
      className={cn(
        'w-full mx-auto px-5 lg:px-8 pt-3 pb-0 transition-colors',
        GC_PAGE_CONTAINER_CLASS,
        className,
      )}
    >
      <div
        className={cn(
          'relative rounded-3xl border-2 border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/90 shadow-xl backdrop-blur-md overflow-hidden ring-1 ring-slate-100 dark:ring-white/5 p-4 sm:p-5 lg:p-6 flex flex-col space-y-4',
          GC_COCKPIT_CARD_HEIGHT_CLASS,
        )}
      >
        {/* Yumuşak Köşe Ambiyans Renk Geçişleri (Emerald Sekme Rengi) */}
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl"
          aria-hidden="true"
        />

        {/* ========================================================================= */}
        {/* ÜST BİLGİ VE BAŞLIK ŞERİDİ                                                */}
        {/* ========================================================================= */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/70 dark:border-zinc-800 pb-3 shrink-0">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                <Zap className="w-4 h-4" />
              </span>
              <h2 className="font-sans text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Teklif Al ve <span className="text-emerald-600 dark:text-emerald-400">Karşılaştır</span>
              </h2>
            </div>
            <p className="text-xs text-muted-foreground truncate" onMouseEnter={(e) => setTitleIfTruncated(e)}>
              {selectedDistrict.startsWith('Tüm')
                ? `${selectedCity} genelindeki`
                : `${selectedDistrict}, ${selectedCity} bölgesindeki`}{' '}
              {activeProfession.shortTitle.toLowerCase()} kartvizitlerinden ve uzmanlardan fiyat teklifi alın ve karşılaştırın.
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-50 dark:bg-zinc-800/80 border border-slate-200/80 dark:border-zinc-700 text-[11px] font-bold text-slate-700 dark:text-zinc-200">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                {selectedDistrict}, {selectedCity}
              </span>
            </span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* ANA KOKPİT IZGARASI (GRID: SOL 3 - ORTA 6 - SAĞ 3 KOLON)                   */}
        {/* ========================================================================= */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:flex-1 lg:min-h-0">
          {/* ===================================================================== */}
          {/* A. SOL SÜTUN: LOKASYON, DAĞITIM MODU VE MESLEK FİLTRE KULESİ (col-3)  */}
          {/* ===================================================================== */}
          <div className="lg:col-span-3 flex flex-col gap-3 lg:border-r lg:border-slate-200/70 dark:lg:border-zinc-800 lg:pr-5 min-h-0 overflow-hidden">
            {/* 1. Lokasyon ve Teklif Dağıtım Modu Kartı */}
            <div className="p-3 rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-slate-200/85 dark:border-zinc-800 shadow-2xs space-y-2.5 shrink-0">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground block whitespace-nowrap">
                    Hizmet Lokasyonu (81 İl)
                  </label>
                  <GuidedTourHint tour={tour} step="location" />
                </div>
                <div className={cn('grid grid-cols-2 gap-1.5 rounded-xl', tour.hl('location'))} onChangeCapture={() => setLocationTouched(true)}>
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

              {/* Teklif Dağıtım Modu */}
              <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground block whitespace-nowrap">
                    Teklif Dağıtım Modu
                  </label>
                  <GuidedTourHint tour={tour} step="mode" />
                </div>
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-zinc-800/90 border border-slate-200 dark:border-zinc-700 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setProposalMode('broadcast');
                      setModeTouched(true);
                    }}
                    className={cn(
                      tour.hl('mode', 0),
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
                    onClick={() => {
                      setProposalMode('selected');
                      setModeTouched(true);
                    }}
                    className={cn(
                      tour.hl('mode', 1),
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

            {/* 2. Seçili Meslek Başlıklı Meslek Listesi Kartı */}
            <div className="flex-1 min-h-0 flex flex-col p-3 rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-slate-200/85 dark:border-zinc-800 shadow-2xs overflow-hidden">
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-100 dark:border-zinc-800 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base shrink-0 p-1.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200/70 dark:border-zinc-700 leading-none">
                    {activeProfession.iconEmoji}
                  </span>
                  <div className="min-w-0">
                    <h4
                      onMouseEnter={(e) => setTitleIfTruncated(e, activeProfession.shortTitle)}
                      className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate leading-tight"
                    >
                      {activeProfession.shortTitle}
                    </h4>
                    <p
                      onMouseEnter={(e) => setTitleIfTruncated(e)}
                      className="text-[10.5px] text-emerald-700 dark:text-emerald-400 font-semibold truncate mt-0.5"
                    >
                      {selectedCity} • {selectedDistrict}
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-full shrink-0">
                  {CRAFTSMAN_PROFESSION_IDS.has(activeProfession.id) ? 'Usta' : 'Ofis'}
                </span>
              </div>

              <div className="relative mb-2 shrink-0">
                <GuidedTourHint tour={tour} step="profession" className="absolute -top-3 left-1/2 z-10 -translate-x-1/2" />
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={professionSearch}
                  onChange={(e) => setProfessionSearch(e.target.value)}
                  placeholder="Meslek veya usta ara..."
                  className="w-full h-9 pl-8 pr-3 rounded-xl bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 text-xs placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>

              <div className="flex-1 min-h-0 space-y-1 overflow-y-auto no-scrollbar pr-0.5">
                {filteredProfessions.map((prof) => {
                  const isSelected = activeProfession.id === prof.id;
                  const isCraftsman = CRAFTSMAN_PROFESSION_IDS.has(prof.id);

                  return (
                    <button
                      key={prof.id}
                      type="button"
                      onClick={() => {
                        setProfessionTouched(true);
                        handleSelectProfession(prof.id);
                      }}
                      className={cn(
                        tour.hl('profession', filteredProfessions.indexOf(prof)),
                        'w-full text-left p-2 rounded-xl border text-xs transition-all flex items-center justify-between gap-2 cursor-pointer',
                        isSelected
                          ? 'bg-emerald-500/10 border-emerald-500/70 text-emerald-950 dark:text-emerald-200 ring-1 ring-emerald-500/20'
                          : 'bg-white/80 dark:bg-zinc-800/60 border-slate-200/80 dark:border-zinc-700/80 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-800 dark:text-zinc-200',
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base shrink-0">{prof.iconEmoji}</span>
                        <span
                          onMouseEnter={(e) => setTitleIfTruncated(e, prof.shortTitle)}
                          className="font-bold truncate text-[11.5px]"
                        >
                          {prof.shortTitle}
                        </span>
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

              <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center gap-1.5 text-[10.5px] text-muted-foreground shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span
                  onMouseEnter={(e) =>
                    setTitleIfTruncated(
                      e,
                      'İletişim bilgileriniz onayınız olmadan üçüncü taraflarla paylaşılmaz. Fiyatlar bilgilendirme amaçlıdır.',
                    )
                  }
                  className="truncate"
                >
                  <strong className="text-slate-700 dark:text-zinc-200">Gizlilik Odaklı Teklif</strong> · Referans fiyat bilgisi
                </span>
              </div>
            </div>
          </div>

          {/* ===================================================================== */}
          {/* B. ORTA SÜTUN: YENİ MİMARİ HİZMET KARTLARI + 3x2 KARTVİZİT VİTRİNİ    */}
          {/* ===================================================================== */}
          <div className="lg:col-span-6 flex flex-col min-w-0 lg:min-h-0 lg:overflow-hidden">
            {!isSubmitted ? (
              <form
                onSubmit={handleSubmitProposal}
                className="flex-1 min-h-0 flex flex-col justify-between gap-3"
              >
                {/* 1. BÖLÜM: HİZMET KALEMLERİ (2x2 MİMARİ KART IZGARASI + OK GEÇİŞİ) */}
                <div className="space-y-2 shrink-0">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 min-w-0">
                      <Layers className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">Hizmet Kalemleri</span>
                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold shrink-0 tabular-nums">
                        {selectedJobIds.length} / {activeProfession.jobItems.length} Seçili
                      </span>
                      <GuidedTourHint tour={tour} step="jobs" />
                    </span>

                    <div className="flex items-center gap-2 shrink-0">
                      {totalServicePages > 1 && (
                        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-1 py-0.5">
                          <button
                            type="button"
                            aria-label="Önceki hizmet kalemleri"
                            disabled={safeServicePage <= 1}
                            onClick={() => setServicePage((p) => Math.max(1, p - 1))}
                            className="w-5 h-5 rounded-md flex items-center justify-center text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-[10px] font-bold text-slate-600 dark:text-zinc-300 tabular-nums px-1">
                            {safeServicePage} / {totalServicePages}
                          </span>
                          <button
                            type="button"
                            aria-label="Sonraki hizmet kalemleri"
                            disabled={safeServicePage >= totalServicePages}
                            onClick={() =>
                              setServicePage((p) => Math.min(totalServicePages, p + 1))
                            }
                            className={cn(
                              'w-5 h-5 rounded-md flex items-center justify-center transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-default',
                              safeServicePage < totalServicePages
                                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/30 animate-pulse'
                                : 'text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800',
                            )}
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 3 Sütunlu Kare Mimari Hizmet Kartları (Alt Kartvizit Izgarasıyla Birebir Hizalı) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {visibleServiceItems.map((job) => {
                      const isSelected = selectedJobIds.includes(job.id);
                      const qty = isSelected ? (jobQuantities[job.id] ?? 1) : 0;
                      const regionalFee = Math.round(job.avgMarketFee * regionalInfo.multiplier);
                      const unitLabel = job.unit || 'İşlem';

                      return (
                        <div
                          key={job.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleToggleJobItem(job.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleToggleJobItem(job.id);
                            }
                          }}
                          className={cn(
                            tour.hl('jobs', visibleServiceItems.indexOf(job)),
                            'p-2.5 rounded-xl border transition-all flex flex-col justify-between select-none min-h-[130px] min-w-0 cursor-pointer',
                            isSelected
                              ? 'border-2 border-emerald-500 bg-emerald-50/35 dark:bg-emerald-950/20 shadow-2xs'
                              : 'border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/70 hover:border-slate-300 dark:hover:border-zinc-700',
                          )}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className={cn(
                                  'w-4 h-4 rounded-full flex items-center justify-center text-[9.5px] font-bold transition-colors shrink-0',
                                  isSelected
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-100 dark:bg-zinc-800 text-slate-400',
                                )}
                              >
                                <Check className="w-2.5 h-2.5 stroke-[3]" />
                              </span>

                              <span
                                onMouseEnter={(e) => setTitleIfTruncated(e, unitLabel)}
                                className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 text-[9px] font-bold truncate max-w-[74%]"
                              >
                                {unitLabel}
                              </span>
                            </div>

                            <div>
                              <h4
                                onMouseEnter={(e) => setTitleIfTruncated(e, job.title)}
                                className="text-[11.5px] font-extrabold text-slate-950 dark:text-white leading-tight line-clamp-2"
                              >
                                {job.title}
                              </h4>
                              <span
                                onMouseEnter={(e) => setTitleIfTruncated(e)}
                                className="text-[9.5px] font-semibold text-slate-600 dark:text-zinc-400 block truncate mt-0.5 tabular-nums"
                              >
                                Fiyat teklifle belirlenir
                              </span>
                            </div>
                          </div>

                          <div className="pt-1.5 mt-1.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1">
                            <span className="text-[10.5px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums truncate">
                              Teklif Al
                            </span>

                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0.5 shrink-0"
                            >
                              <button
                                type="button"
                                aria-label="Adet azalt"
                                onClick={() => handleUpdateJobQty(job.id, -1)}
                                disabled={qty <= 0}
                                className="w-4 h-4 rounded text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                              >
                                <Minus className="w-2.5 h-2.5" />
                              </button>
                              <span className="w-4 text-center font-bold text-[10px] tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                aria-label="Adet artır"
                                onClick={() => handleUpdateJobQty(job.id, 1)}
                                className="w-4 h-4 rounded text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
                              >
                                <Plus className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. BÖLÜM: 3 SÜTUNLU KARTVİZİT VİTRİNİ (EN FAZLA 6 KART + OK GEÇİŞİ) */}
                <div className="flex-1 min-h-0 flex flex-col space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] shrink-0">
                    <span className="font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 min-w-0">
                      <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span onMouseEnter={(e) => setTitleIfTruncated(e)} className="truncate">
                        {selectedDistrict.startsWith('Tüm')
                          ? `${selectedCity} Geneli`
                          : `${selectedDistrict} Bölgesi`}{' '}
                        Kartvizit Eşleşmesi
                      </span>
                    </span>

                    <div className="flex items-center gap-2 shrink-0">
                      {matchingResult.all.length > 0 && (
                        <button
                          type="button"
                          onClick={handleToggleAllMerchants}
                          className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                        >
                          {allMerchantsSelected ? 'Seçimi Temizle' : 'Tümünü Seç'}
                        </button>
                      )}

                      {totalMerchantPages > 1 && (
                        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200/90 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-1 py-0.5">
                          <button
                            type="button"
                            aria-label="Önceki kartvizitler"
                            disabled={safeMerchantPage <= 1}
                            onClick={() => setMerchantPage((p) => Math.max(1, p - 1))}
                            className="w-5 h-5 rounded-md flex items-center justify-center text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 disabled:opacity-30 cursor-pointer disabled:cursor-default"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-[10px] font-bold text-slate-600 dark:text-zinc-300 tabular-nums px-1">
                            {safeMerchantPage} / {totalMerchantPages}
                          </span>
                          <button
                            type="button"
                            aria-label="Sonraki kartvizitler"
                            disabled={safeMerchantPage >= totalMerchantPages}
                            onClick={() =>
                              setMerchantPage((p) => Math.min(totalMerchantPages, p + 1))
                            }
                            className={cn(
                              'w-5 h-5 rounded-md flex items-center justify-center transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-default',
                              safeMerchantPage < totalMerchantPages
                                ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/30 animate-pulse'
                                : 'text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800',
                            )}
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold tabular-nums">
                        {selectedMerchantIds.length} / {matchingResult.all.length} Aktif
                      </span>
                      <GuidedTourHint tour={tour} step="merchants" />
                    </div>
                  </div>

                  {/* 3 Sütun × En Fazla 2 Satır = 6 Klasik Kartvizit Tasarımı */}
                  <div className="flex-1 min-h-0">
                    {visibleMerchants.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {visibleMerchants.map((item) => {
                          const isChecked = selectedMerchantIds.includes(item.card.id);
                          const theme =
                            KARTVIZIT_THEME_STYLES[item.card.cardTheme || 'emerald'] ||
                            KARTVIZIT_THEME_STYLES.emerald;

                          return (
                            <div
                              key={item.card.id}
                              role="button"
                              tabIndex={0}
                              onClick={() => toggleMerchantSelection(item.card.id)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  toggleMerchantSelection(item.card.id);
                                }
                              }}
                              className={cn(
                                tour.hl('merchants', visibleMerchants.indexOf(item)),
                                'group relative rounded-2xl overflow-hidden bg-white dark:bg-zinc-900 p-3 flex flex-col justify-between min-h-[132px] select-none transition-all duration-200 cursor-pointer',
                                isChecked
                                  ? 'border-2 border-emerald-500/85 shadow-[0_6px_18px_rgba(16,185,129,0.10)] dark:shadow-[0_6px_18px_rgba(0,0,0,0.35)]'
                                  : 'border border-slate-200/90 dark:border-zinc-800 opacity-70 hover:opacity-100 hover:border-slate-300 shadow-[0_4px_12px_rgba(15,23,42,0.04)]',
                              )}
                            >
                              {/* Klasik Kartvizit Sağ Kenar Geometrik Kavisleri */}
                              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                                <div
                                  className={cn(
                                    'absolute -top-7 -right-7 w-16 h-16 rounded-full opacity-85 transition-transform duration-500 group-hover:scale-105',
                                    theme.primary,
                                  )}
                                />
                                <div
                                  className={cn(
                                    'absolute -bottom-10 -right-7 w-20 h-20 rounded-full opacity-35',
                                    theme.secondary,
                                  )}
                                />
                              </div>

                              {/* Sağ Üst: Seçim Onay Rozeti */}
                              <div className="absolute top-2 right-2 z-20">
                                <span
                                  className={cn(
                                    'w-5 h-5 rounded-full flex items-center justify-center transition-all shadow-xs',
                                    isChecked
                                      ? 'bg-emerald-600 text-white ring-2 ring-white dark:ring-zinc-900'
                                      : 'bg-white/95 dark:bg-zinc-900/95 border border-slate-300 dark:border-zinc-600 text-transparent',
                                  )}
                                >
                                  <Check className="w-3 h-3 stroke-[3]" />
                                </span>
                              </div>

                              {/* Üst Bilgi Grubu: Klasik Kartvizit Tipografisi */}
                              <div className="relative z-10 pr-8 min-w-0">
                                <span
                                  onMouseEnter={(e) => setTitleIfTruncated(e, item.card.businessName)}
                                  className="text-[8.5px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400 block truncate leading-none"
                                >
                                  {item.card.businessName}
                                </span>

                                <h4
                                  onMouseEnter={(e) => setTitleIfTruncated(e, item.card.ownerName)}
                                  className="font-display text-[13px] font-black tracking-tight text-slate-950 dark:text-white leading-tight mt-1 truncate"
                                >
                                  {item.card.ownerName}
                                </h4>

                                <p
                                  onMouseEnter={(e) =>
                                    setTitleIfTruncated(e, item.card.ownerTitle || item.card.profession)
                                  }
                                  className="text-[9.5px] font-bold text-slate-600 dark:text-zinc-300 mt-0.5 truncate leading-tight"
                                >
                                  {item.card.ownerTitle || item.card.profession}
                                </p>

                                {/* Kartvizit İmza Vurgu Çizgisi */}
                                <div className={cn('h-[2px] w-7 rounded-full mt-1.5', theme.accentLine)} />
                              </div>

                              {/* Alt Bilgi Şeridi: Konum, Manuel Arama & Tahmini Teklif */}
                              <div className="relative z-10 pt-2 mt-2 border-t border-slate-100/90 dark:border-zinc-800/80 space-y-1">
                                <div className="flex items-center justify-between gap-1.5 text-[9.5px]">
                                  <span className="font-semibold text-slate-500 dark:text-zinc-400 truncate">
                                    {item.card.district}
                                  </span>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const rawPhone = item.card.phoneUnmasked || item.card.phoneMasked;
                                        const digits = rawPhone.replace(/[^0-9]/g, '');
                                        const waDigits = digits.startsWith('0') ? `90${digits.slice(1)}` : digits.startsWith('90') ? digits : `90${digits}`;
                                        const isMobile =
                                          typeof navigator !== 'undefined' &&
                                          (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
                                            window.innerWidth < 768);
                                        if (isMobile) {
                                          window.location.href = `tel:${rawPhone}`;
                                        } else {
                                          const msg = `Merhaba, ${selectedDistrict} bölgesinde ${activeProfession.shortTitle} hizmeti için Girişimbee üzerinden ulaşıyorum.`;
                                          window.open(`https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
                                        }
                                      }}
                                      title="Mobilde Ara · Webde WhatsApp"
                                      aria-label={`${item.card.businessName} iletişim`}
                                      className="w-6 h-6 rounded-full bg-emerald-500/15 border border-emerald-500/45 text-emerald-700 dark:text-emerald-300 flex items-center justify-center animate-pulse ring-2 ring-emerald-400/40 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
                                    >
                                      <Phone className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedOfferModal(item);
                                      }}
                                      className="font-black text-emerald-700 dark:text-emerald-400 text-[10.5px] hover:underline"
                                    >
                                      Teklif Al
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="h-full min-h-[132px] p-4 rounded-2xl bg-slate-50/90 dark:bg-zinc-800/40 border border-dashed border-slate-200 dark:border-zinc-700 flex items-center justify-center text-center text-xs text-muted-foreground">
                        Bu ilçede henüz doğrudan eşleşen kartvizit yok. Genel teklif talebiniz çevre ilçelerdeki ustalara iletilecektir.
                      </div>
                    )}
                  </div>
                </div>

                {tour.step === 'submit' && (
                  <div className="flex justify-center shrink-0">
                    <GuidedTourHint tour={tour} step="submit" />
                  </div>
                )}
                {/* 4. BÖLÜM: ALT SABİT ANA AKSİYON BUTONU */}
                <button
                  type="submit"
                  disabled={!canSubmit}
                  className={cn('w-full h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0', tour.hl('submit'))}
                >
                  <Send className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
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
              /* GELEN TEKLİFLERİ KARŞILAŞTIRMA MATRİSİ (EMERALD MİMARİ DÜZEN)       */
              /* =================================================================== */
              <div className="flex-1 min-h-0 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70 dark:border-zinc-800 shrink-0">
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span onMouseEnter={(e) => setTitleIfTruncated(e)} className="truncate">
                        {selectedDistrict.startsWith('Tüm') ? `${selectedCity} Geneli` : selectedDistrict}{' '}
                        {activeProfession.shortTitle} Teklif Matrisi
                      </span>
                    </h3>
                    <p className="text-[11px] text-muted-foreground mt-0.5 truncate" onMouseEnter={(e) => setTitleIfTruncated(e)}>
                      Gelen teklifler bilgilendirme amaçlı referans piyasa verileriyle birlikte listelenir.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetProposal}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-slate-50 dark:hover:bg-zinc-800 text-[11px] font-bold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Talebi Düzenle</span>
                  </button>
                </div>

                {/* Teklif Zamanlaması Şeridi */}
                <div className="px-3 py-1.5 rounded-xl bg-slate-50/90 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Hizmet Zamanlaması</span>
                  </span>

                  <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-700">
                    <button
                      type="button"
                      onClick={() => setUrgency('urgent')}
                      className={cn(
                        'px-2.5 py-1 rounded-md text-[10.5px] font-bold transition-all inline-flex items-center gap-1 cursor-pointer',
                        urgency === 'urgent'
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white',
                      )}
                    >
                      <Zap className="w-3 h-3" />
                      <span>Acil (Bugün)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUrgency('this_week')}
                      className={cn(
                        'px-2.5 py-1 rounded-md text-[10.5px] font-bold transition-all inline-flex items-center gap-1 cursor-pointer',
                        urgency === 'this_week'
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white',
                      )}
                    >
                      <Calendar className="w-3 h-3" />
                      <span>Bu Hafta</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUrgency('flexible')}
                      className={cn(
                        'px-2.5 py-1 rounded-md text-[10.5px] font-bold transition-all inline-flex items-center gap-1 cursor-pointer',
                        urgency === 'flexible'
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white',
                      )}
                    >
                      <Clock className="w-3 h-3" />
                      <span>Esnek</span>
                    </button>
                  </div>
                </div>

                {/* Teklif Kartları Matrisi */}
                <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pr-0.5 space-y-2.5">
                  {matchingResult.all.map((item, idx) => (
                    <div
                      key={item.card.id}
                      className="p-3.5 rounded-2xl bg-white dark:bg-zinc-800/80 border border-slate-200/90 dark:border-zinc-700/80 shadow-2xs space-y-2.5 transition-all hover:border-emerald-500/60"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h4
                              onMouseEnter={(e) => setTitleIfTruncated(e, item.card.businessName)}
                              className="text-xs font-extrabold text-slate-950 dark:text-white truncate"
                            >
                              {item.card.businessName}
                            </h4>
                            <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 shrink-0">
                              {item.providerKindMeta.badgeTitle}
                            </span>
                          </div>
                          <p
                            onMouseEnter={(e) => setTitleIfTruncated(e)}
                            className="text-[10.5px] text-muted-foreground truncate mt-0.5"
                          >
                            {item.card.ownerName} • {item.card.addressSummary || selectedDistrict}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-sm font-black text-emerald-700 dark:text-emerald-400 block">
                            Teklif Al
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 py-1.5 px-2.5 rounded-xl bg-slate-50/90 dark:bg-zinc-900/60 border border-slate-200/70 dark:border-zinc-800 text-[10px]">
                        <div className="min-w-0">
                          <span className="text-muted-foreground block text-[9.5px]">Müdahale</span>
                          <strong
                            onMouseEnter={(e) => setTitleIfTruncated(e, item.suggestedAvailability)}
                            className="text-slate-800 dark:text-zinc-200 font-bold truncate block"
                          >
                            {item.suggestedAvailability}
                          </strong>
                        </div>
                        <div className="text-right min-w-0">
                          <span className="text-muted-foreground block text-[9.5px]">İşçilik Garantisi</span>
                          <strong className="text-slate-800 dark:text-zinc-200 font-bold block">
                            {idx % 2 === 0 ? '1 Yıl Garanti' : '6 Ay Garanti'}
                          </strong>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-zinc-800">
                        <span className="text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Karşılaştırmalı Teklif</span>
                        </span>

                        <button
                          type="button"
                          onClick={() => setSelectedOfferModal(item)}
                          className="h-8 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <Phone className="w-3 h-3" />
                          <span>Teklifi Seç ve İletişime Geç</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ===================================================================== */}
          {/* C. SAĞ SÜTUN: GÜVEN, RAYİÇ VE HESAP KOKPİTİ (lg:col-span-3)           */}
          {/* ===================================================================== */}
          <div className="lg:col-span-3 flex flex-col justify-between space-y-3.5 border-t lg:border-t-0 lg:border-l border-slate-200/70 dark:border-zinc-800/80 pt-4 lg:pt-0 lg:pl-5 min-h-0">
            <div className="space-y-3 flex-1 flex flex-col justify-center">
              {/* 1. Üst Kart: Bölgesel Eşleşme */}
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
                    Talebiniz{' '}
                    {selectedDistrict.startsWith('Tüm')
                      ? `${selectedCity} genelindeki`
                      : `${selectedDistrict} bölgesindeki`}{' '}
                    doğrulanmış {activeProfession.shortTitle.toLowerCase()} kartvizitlerine eş zamanlı iletilir.
                  </p>
                </div>
              </div>

              {/* 2. Kart: 2026 Referans Tarife Bilgisi */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-2">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="text-[11.5px] font-bold text-slate-900 dark:text-zinc-100 truncate">
                      Referans Tarife
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 whitespace-nowrap shrink-0">
                    Bilgilendirme
                  </span>
                </div>

                <p className="text-[10.5px] text-muted-foreground leading-snug">
                  Gösterilen tutarlar 2026 yılı piyasa ve tarife verilerine dayalı ön bilgidir; nihai teklif ve şartlar taraflar arasında belirlenir.
                </p>

                <div className="pt-1.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted-foreground font-medium truncate">Referans Taban:</span>
                  <span className="font-black text-slate-900 dark:text-white tabular-nums whitespace-nowrap text-right shrink-0">
                    {formatCurrencyTRY(budgetSummary.totalFloorFee)}
                  </span>
                </div>
              </div>

              {/* 3. Kart: Tahmini Referans Bütçe Özeti */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 uppercase tracking-wider">
                    Tahmini Bütçe
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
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
                    <span
                      onMouseEnter={(e) => setTitleIfTruncated(e, regionalInfo.tierName)}
                      className="font-bold text-slate-900 dark:text-zinc-100 truncate text-right max-w-[135px]"
                    >
                      {regionalInfo.tierName}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1">
                    <span className="text-muted-foreground truncate">Bölge Rayici:</span>
                    <span className="font-black text-emerald-700 dark:text-emerald-400 tabular-nums whitespace-nowrap text-right shrink-0">
                      {formatCurrencyTRY(budgetSummary.totalMarketFee)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Alt Aksiyon Butonları */}
            <div className="space-y-2 pt-1 shrink-0">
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
      {/* SEÇİLEN USTA / ESNAF İLE İLETİŞİME GEÇME MODALI (TALEP NOTU BURADA)       */}
      {/* ========================================================================= */}
      {/* SADE TEKLİF İSTEME MODALI (ZAMANLAMA + NOT + İLETİŞİM) */}
      {showProposalBriefModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <form
            onSubmit={handleConfirmProposalModal}
            className="relative w-full max-w-md rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl overflow-hidden p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-zinc-800">
              <div>
                <span className="inline-flex px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                  {selectedMerchantIds.length} Kartvizit Seçili · {selectedDistrict}
                </span>
                <h3 className="text-base font-black text-slate-900 dark:text-white mt-1">
                  Teklif Talebini Tamamla
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowProposalBriefModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-zinc-800 text-muted-foreground cursor-pointer"
                aria-label="Kapat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 block">
                Ne Zaman Başlansın?
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'urgent' as const, label: 'Acil · Bugün' },
                    { id: 'this_week' as const, label: 'Bu Hafta' },
                    { id: 'flexible' as const, label: 'Esnek' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setUrgency(opt.id)}
                    className={cn(
                      'h-9 rounded-xl text-[11.5px] font-bold border transition-all cursor-pointer',
                      urgency === opt.id
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                        : 'bg-slate-50 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 hover:border-emerald-400',
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 block">
                Kısa İş Notunuz (İsteğe Bağlı)
              </label>
              <textarea
                rows={2}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder={`${selectedDistrict} bölgesinde ${activeProfession.shortTitle.toLowerCase()} talebinizle ilgili kısa not...`}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 text-xs text-slate-800 dark:text-zinc-100 placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-emerald-500/35 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 block">
                  Ad Soyad
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Adınız Soyadınız"
                  className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 text-xs text-slate-800 dark:text-zinc-100 outline-none focus:ring-2 focus:ring-emerald-500/35"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-300 block">
                  Telefon
                </label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="05XX XXX XX XX"
                  className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 text-xs text-slate-800 dark:text-zinc-100 outline-none focus:ring-2 focus:ring-emerald-500/35"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Teklif Talebini Gönder</span>
            </button>
          </form>
        </div>
      )}

      {selectedOfferModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" />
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
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-xs font-black text-slate-900 dark:text-white truncate">
                    {selectedOfferModal.card.businessName}
                  </h4>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {selectedOfferModal.card.ownerName} ({selectedOfferModal.card.ownerTitle})
                  </p>
                </div>
                <span className="text-base font-black text-emerald-600 dark:text-emerald-400 shrink-0">
                  Teklif Al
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

            {/* Teklif Zamanlaması + İletişime Özel Talep Notu */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-700 dark:text-zinc-200 inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Hizmet Zamanlaması</span>
                </span>
                <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 border border-slate-200/90 dark:border-zinc-700">
                  <button
                    type="button"
                    onClick={() => setUrgency('urgent')}
                    className={cn(
                      'px-2 py-1 rounded-md text-[10px] font-bold transition-all inline-flex items-center gap-1 cursor-pointer',
                      urgency === 'urgent'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white',
                    )}
                  >
                    <Zap className="w-2.5 h-2.5" />
                    <span>Acil</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrgency('this_week')}
                    className={cn(
                      'px-2 py-1 rounded-md text-[10px] font-bold transition-all inline-flex items-center gap-1 cursor-pointer',
                      urgency === 'this_week'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white',
                    )}
                  >
                    <Calendar className="w-2.5 h-2.5" />
                    <span>Bu Hafta</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrgency('flexible')}
                    className={cn(
                      'px-2 py-1 rounded-md text-[10px] font-bold transition-all inline-flex items-center gap-1 cursor-pointer',
                      urgency === 'flexible'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white',
                    )}
                  >
                    <Clock className="w-2.5 h-2.5" />
                    <span>Esnek</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-200 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Talep Notunuz (İletişim Mesajına Eklenir)</span>
                </label>
                <textarea
                  rows={2}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Adres tarifi, işin detayları ve özel isteklerinizi yazabilirsiniz..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 text-xs text-slate-800 dark:text-zinc-100 placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-emerald-500/35 resize-none leading-relaxed"
                />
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
                  href={`https://wa.me/${(selectedOfferModal.card.phoneUnmasked || selectedOfferModal.card.phoneMasked).replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `${jobDescription.trim() || `Merhaba, ${selectedDistrict} bölgesinde ${activeProfession.shortTitle} hizmeti için Girişimbee üzerinden ulaşıyorum.`} (Zamanlama: ${urgencyLabel})`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp ile Notu Gönder</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
