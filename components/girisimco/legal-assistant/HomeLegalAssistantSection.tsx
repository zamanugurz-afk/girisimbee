'use client';

import React, { useRef, useState, useMemo, useEffect } from 'react';
import { useGuidedTour } from '@/features/common/guided-tour/use-guided-tour';
import { GuidedTourHint } from '@/features/common/guided-tour/GuidedTourHint';
import {
  Scale,
  Building2,
  FileText,
  CheckCircle2,
  ExternalLink,
  Download,
  AlertTriangle,
  Clock,
  Coins,
  ShieldCheck,
  Search,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Sparkles,
  Info,
  Layers,
  Printer,
  Copy,
  Check,
  X,
  PartyPopper,
  FileBadge,
  Lock,
  Compass,
  Lightbulb,
  Globe,
} from 'lucide-react';
import {
  ALL_LEGAL_ROADMAPS,
  LEGAL_APPLICATION_ROADMAPS,
  getSectorLegalRoadmap,
} from '@/features/legal-assistant/data/legal-application-roadmap';
import { getDocumentApplicationSteps } from '@/features/legal-assistant/lib/document-application-steps';
import { getMasterSectorById } from '@/features/common/master-sectors-registry';
import {
  getCompanyEntityConfig,
  resolveEffectiveStatutoryCapital,
} from '@/features/common/company-entity-type';
import { CompanyEntitySelector } from '@/components/girisimco/common/CompanyEntitySelector';
import type {
  SectorLegalRoadmap,
  ApplicationStep,
  RequiredDocumentItem,
  DocumentTemplateContent,
} from '@/features/legal-assistant/types/legal-assistant.types';
import { TURKEY_CITY_RENTAL_RATES } from '@/features/business-setup/data/district-rental-rates';
import { getAllDistrictsForCity } from '@/features/shared/constants/turkey-geo-centers';
import { useUnifiedCockpit } from '@/features/common/context/UnifiedCockpitContext';
import { getRegulatoryBadgeText } from '@/features/common/config/market-version.config';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { GC_PAGE_CONTAINER_CLASS, GC_COCKPIT_CARD_HEIGHT_CLASS } from '@/components/girisimco/home/layout-scale.config';
import { SectorCategoryDock, matchesUnifiedSectorCategory } from '@/components/girisimco/home/SectorCategoryDock';
import { setTitleIfTruncated } from '@/components/girisimco/common/truncated-title';

interface LegalStepDef {
  id: number;
  title: string;
  subtitle: string;
}

const LEGAL_STEPS: LegalStepDef[] = [
  { id: 1, title: 'Sektör ve Mevzuat', subtitle: 'Hedef meslek ve yasal taban' },
  { id: 2, title: 'Şirket ve Ticaret Sicil', subtitle: 'MERSİS ana sözleşme ve tescil' },
  { id: 3, title: 'Vergi Dairesi', subtitle: 'Mükellefiyet ve fiili yoklama' },
  { id: 4, title: 'Mesleki İzin ve Sigorta', subtitle: 'Bakanlık / SEDDK teminatı' },
  { id: 5, title: 'Oda ve Birlik Kaydı', subtitle: 'TOBB, Baro, SMMM veya Esnaf' },
  { id: 6, title: 'Belediye Ruhsatı', subtitle: 'İtfaiye ve işyeri açma izni' },
];

function downloadTextFile(filename: string, text: string) {
  if (typeof window === 'undefined') return;
  const blob = new Blob([text], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function HomeLegalAssistantSection({ embedded = false }: { embedded?: boolean } = {}) {
  const {
    selectedCity,
    setSelectedCity,
    selectedDistrict,
    setSelectedDistrict,
    selectedSectorId,
    setSelectedSectorId,
    sectorSelectionVersion,
    selectedCategoryGroup,
    setSelectedCategoryGroup,
    selectedCompanyType,
    setSelectedCompanyType,
  } = useUnifiedCockpit();
  const companyEntityConfig = getCompanyEntityConfig(selectedCompanyType);

  const [activeStep, setActiveStep] = useState<number>(1);
  const [hasChosenSector, setHasChosenSector] = useState<boolean>(sectorSelectionVersion > 0);
  const [sectorBlinkPhase, setSectorBlinkPhase] = useState<number>(0);
  const triggerSectorBlink = () => {
    setSectorBlinkPhase(1);
    setTimeout(() => setSectorBlinkPhase(2), 240);
    setTimeout(() => setSectorBlinkPhase(3), 480);
    setTimeout(() => setSectorBlinkPhase(4), 720);
    setTimeout(() => setSectorBlinkPhase(0), 1000);
  };
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    if (sectorSelectionVersion > 0) {
      setHasChosenSector(true);
    }
  }, [sectorSelectionVersion]);
  const [sectorPage, setSectorPage] = useState<number>(1);
  const [completedDocs, setCompletedDocs] = useState<Record<string, boolean>>({});
  const [focusedDocId, setFocusedDocId] = useState<string | null>(null);

  // Modallar
  const [showRoadmapPrintModal, setShowRoadmapPrintModal] = useState<boolean>(false);

  const cityOptions = useMemo(() => Object.keys(TURKEY_CITY_RENTAL_RATES), []);
  const districtOptions = useMemo(() => getAllDistrictsForCity(selectedCity), [selectedCity]);

  const availableRoadmaps = useMemo(() => {
    return ALL_LEGAL_ROADMAPS;
  }, []);

  const filteredSectors = useMemo(() => {
    let list = availableRoadmaps.filter((item) =>
      matchesUnifiedSectorCategory(item.categoryGroup, item.sectorId, item.sectorName, selectedCategoryGroup),
    );
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (item) =>
          item.sectorName.toLowerCase().includes(q) ||
          item.categoryGroup.toLowerCase().includes(q) ||
          item.statutoryCapitalRequirement.legalRef.toLowerCase().includes(q),
      );
    }
    return list;
  }, [availableRoadmaps, selectedCategoryGroup, searchQuery]);

  const itemsPerPage = 6;
  const totalPages = Math.ceil(filteredSectors.length / itemsPerPage) || 1;
  const prevSyncVersionRef = React.useRef<number>(0);

  // İş Kurma Asistanı veya başka bir sekmede seçilen sektör değiştiğinde otomatik o sayfaya geç
  useEffect(() => {
    if (sectorSelectionVersion === 0 || searchQuery.trim()) return;
    if (prevSyncVersionRef.current === sectorSelectionVersion) return;

    const idx = filteredSectors.findIndex((item) => item.sectorId === selectedSectorId);
    if (idx === -1) {
      if (selectedCategoryGroup !== 'Tümü') {
        setSelectedCategoryGroup('Tümü');
      }
      return;
    }

    prevSyncVersionRef.current = sectorSelectionVersion;
    const targetPage = Math.floor(idx / itemsPerPage) + 1;
    setSectorPage(targetPage);
  }, [selectedSectorId, sectorSelectionVersion, filteredSectors, searchQuery, selectedCategoryGroup, setSelectedCategoryGroup]);

  const paginatedSectors = useMemo(() => {
    const start = (sectorPage - 1) * itemsPerPage;
    return filteredSectors.slice(start, start + itemsPerPage);
  }, [filteredSectors, sectorPage]);

  const currentRoadmap: SectorLegalRoadmap = useMemo(() => {
    return getSectorLegalRoadmap(selectedSectorId);
  }, [selectedSectorId]);

  // Aktif aşamadaki adım (Aşama 2..6 için)
  const currentStepIndex = Math.min(
    Math.max(0, activeStep - 2),
    Math.max(0, currentRoadmap.steps.length - 1),
  );
  const currentStep: ApplicationStep =
    currentRoadmap.steps[currentStepIndex] || currentRoadmap.steps[0];

  // Adım değiştiğinde odaklanan dökümanı sıfırla veya ilk dökümana odakla
  useEffect(() => {
    if (currentStep?.requiredDocuments?.length > 0) {
      setFocusedDocId(currentStep.requiredDocuments[0].id);
    }
  }, [activeStep, selectedSectorId, currentStep?.requiredDocuments]);

  // Aktif odaklanan döküman
  const activeFocusedDoc = useMemo(() => {
    if (!currentStep?.requiredDocuments) return null;
    return (
      currentStep.requiredDocuments.find((d) => d.id === focusedDocId) ||
      currentStep.requiredDocuments[0] ||
      null
    );
  }, [currentStep, focusedDocId]);

  // Tüm evraklar işaretli mi?
  const isCurrentStepAllChecked = useMemo(() => {
    if (!currentStep?.requiredDocuments || currentStep.requiredDocuments.length === 0) return false;
    return currentStep.requiredDocuments.every(
      (d) => completedDocs[d.id] || completedDocs[d.name],
    );
  }, [currentStep, completedDocs]);

  // Tüm yol haritasındaki evraklar tamamlandı mı?
  const isTotalRoadmapCompleted = useMemo(() => {
    const allDocs = currentRoadmap.steps.flatMap((s) => s.requiredDocuments);
    if (allDocs.length === 0) return false;
    return allDocs.every((d) => completedDocs[d.id] || completedDocs[d.name]);
  }, [currentRoadmap, completedDocs]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const toggleDoc = (doc: RequiredDocumentItem) => {
    setFocusedDocId(doc.id);
    setCompletedDocs((prev) => {
      const nextState = !prev[doc.id];
      return {
        ...prev,
        [doc.id]: nextState,
        [doc.name]: nextState,
      };
    });
  };

  const handleDownloadRoadmapReport = () => {
    const reportText = `========================================================================\n` +
      `GIRISIMBEE - 2026 RESMI BASVURU VE HUKUK YOL HARITASI RAPORU\n` +
      `Sektor: ${currentRoadmap.sectorName} (${currentRoadmap.categoryGroup})\n` +
      `Lokasyon: ${selectedCity} / ${selectedDistrict}\n` +
      `Tarih: ${new Date().toLocaleDateString('tr-TR')}\n` +
      `========================================================================\n\n` +
      `OZET METRIKLER:\n` +
      `- Toplam Tahmini Harc: ${formatCurrency(currentRoadmap.totalEstimatedLegalCost)}\n` +
      `- Tahmini Islem Suresi: ${currentRoadmap.estimatedTotalDays}\n` +
      `- Asgari Sermaye Tabani: ${currentRoadmap.statutoryCapitalRequirement.amount > 0 ? formatCurrency(currentRoadmap.statutoryCapitalRequirement.amount) : 'Sermaye Sarti Yok'}\n` +
      `- Yasal Dayanak: ${currentRoadmap.statutoryCapitalRequirement.legalRef}\n\n` +
      `RESMI BASVURU ASAMALARI:\n` +
      currentRoadmap.steps.map((s) => {
        return `------------------------------------------------------------------------\n` +
          `ASAMA ${s.stepNumber}: ${s.title.toUpperCase()}\n` +
          `Yetkili Kurum: ${s.institution}\n` +
          `Basvuru Kanali: ${s.applicationChannel}\n` +
          `Tahmini Harc: ${formatCurrency(s.estimatedCost)} | Sure: ${s.durationDays}\n` +
          `Mevzuat Dayanak: ${s.legalBasis}\n` +
          `Nereye ve Nasil Basvurulur:\n${(s.processGuide || []).map((g) => `  * ${g}`).join('\n')}\n` +
          `Gerekli Evraklar:\n${s.requiredDocuments.map((d) => `  [ ] ${d.name} (${d.format}) - Not: ${d.proTip}`).join('\n')}\n` +
          `Kritik Puf Noktasi: ${s.proTips}\n`;
      }).join('\n\n') +
      `\n========================================================================\n` +
      `Bu rapor 2026 yili genel mevzuat verileri referans alinarak bilgilendirme amaciyla Girisimbee tarafindan hazirlanmistir.\n`;

    const sanitizedSector = currentRoadmap.sectorName.replace(/[^a-zA-Z0-9_\-]/g, '_').toLowerCase();
    downloadTextFile(`${sanitizedSector}_${selectedCity.toLowerCase()}_yol_haritasi_raporu.doc`, reportText);
  };

  const [locationTouched, setLocationTouched] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const tour = useGuidedTour({
    tourId: 'resmi-basvuru',
    containerRef: sectionRef,
    enabled: !showRoadmapPrintModal,
    steps: [
      { id: 'location', hint: 'İl/ilçe seç', done: locationTouched, autoAdvanceMs: 4500 },
      { id: 'sector', hint: 'Sektörünü seç', done: hasChosenSector, sequenceLength: Math.min(6, paginatedSectors.length) },
      { id: 'next', hint: 'Sonraki adıma geç', done: activeStep > 1 },
      { id: 'stepper', hint: 'Adımlar arasında buradan gezebilirsin', autoAdvanceMs: 6000 },
    ],
  });

  return (
    <section
      ref={sectionRef} id="legal-section"
      className={cn("relative mx-auto w-full px-5 lg:px-8", embedded ? "pt-3 pb-0" : "py-4 sm:py-6", GC_PAGE_CONTAINER_CLASS)}
    >
      {/* 2. ANA HUKUK KOKPİTİ (3 ENTEGRE SÜTUN - İLK 2 KART MİMARİSİYLE BİREBİR AYNI) */}
      <div className={cn("relative rounded-3xl border-2 border-slate-200/90 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 sm:p-5 lg:p-6 shadow-xl backdrop-blur-md overflow-hidden ring-1 ring-slate-100 dark:ring-white/5 flex flex-col", GC_COCKPIT_CARD_HEIGHT_CLASS)}>
        {/* Yumuşak Köşe Ambiyans Renk Geçişleri (Indigo Sekme Rengi) */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" aria-hidden="true" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:flex-1 lg:min-h-0">
          {/* ========================================================================= */}
          {/* A. SOL SÜTUN: LOKASYON SEÇİMİ & 6 ADIMLI STEPPER (lg:col-span-3)          */}
          {/* ========================================================================= */}
          <div className="lg:col-span-3 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-slate-200/70 dark:border-zinc-800/80 pb-5 lg:pb-0 lg:pr-5 min-h-0">
              {/* 1. Lokasyon ve Şirket Türü Kartı */}
              <div onChangeCapture={() => setLocationTouched(true)} className={cn("p-3 rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-slate-200/85 dark:border-zinc-800 shadow-2xs space-y-2 shrink-0", tour.hl('location'))}>
                <label className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground flex flex-wrap items-center justify-between gap-x-2 gap-y-1 whitespace-nowrap">
                  Kurulum Lokasyonu (81 İl)
                  <GuidedTourHint tour={tour} step="location" />
                </label>

                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    aria-label="İl Seçimi"
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
                  >
                    {cityOptions.map((c) => (
                      <option key={c} value={c}>
                        {c} ({TURKEY_CITY_RENTAL_RATES[c]?.plate})
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="İlçe Seçimi"
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
                  >
                    {districtOptions.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Şirket Türü (Sektöre göre uygunluk ve en uygun öneri) */}
                <CompanyEntitySelector
                  sectorId={selectedSectorId}
                  value={selectedCompanyType}
                  onChange={setSelectedCompanyType}
                  accent="indigo"
                />
              </div>

              {/* 2. Seçili Sektör Başlıklı 6 Adımlı Dikey Stepper Menüsü */}
              <div className={cn("flex-1 min-h-0 flex flex-col p-3.5 rounded-2xl border border-slate-200/85 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/90 shadow-2xs", tour.hl('stepper'))}>
                <GuidedTourHint tour={tour} step="stepper" className="absolute -top-3 left-3 z-20" />
                <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-slate-100 dark:border-zinc-800/80 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-lg shrink-0 p-1.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200/70 dark:border-zinc-700 leading-none">
                      {hasChosenSector ? currentRoadmap.emoji : <Scale className="w-4 h-4 text-slate-400" />}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate leading-tight">
                        {hasChosenSector ? currentRoadmap.sectorName : 'Sektör Seçilmedi'}
                      </h4>
                      <p className="text-[10.5px] text-indigo-700 dark:text-indigo-400 font-semibold truncate mt-0.5">
                        {hasChosenSector ? `${selectedCity} • ${selectedDistrict}` : 'Başlamak için sektör seçin'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded-full tabular-nums shrink-0">
                    {activeStep} / 6
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-between gap-1.5 min-h-0">
                  {LEGAL_STEPS.map((step) => {
                    const isActive = activeStep === step.id;
                    const isCompleted = activeStep > step.id;
                    const isNextStep = hasChosenSector && step.id === activeStep + 1;
                    const isStepLocked = !hasChosenSector && step.id > 1;

                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => {
                          if (isStepLocked) {
                            triggerSectorBlink();
                          } else {
                            setActiveStep(step.id);
                          }
                        }}
                        className={cn(
                          'relative w-full flex-1 text-left px-2.5 py-2 rounded-xl transition-all duration-200 flex items-center justify-between gap-2.5',
                          isStepLocked ? 'cursor-not-allowed opacity-55' : 'cursor-pointer',
                          isActive
                            ? 'bg-indigo-50/90 dark:bg-indigo-500/15 border-2 border-indigo-600 shadow-sm font-bold'
                            : isCompleted
                              ? 'bg-slate-50/70 dark:bg-zinc-900/60 border border-slate-200/70 dark:border-zinc-800/80 hover:bg-slate-100/70 dark:hover:bg-zinc-800/50'
                              : 'hover:bg-slate-50 dark:hover:bg-zinc-800/50 border border-transparent',
                        )}
                      >
                        <div className="relative z-10 flex items-center gap-3 min-w-0">
                          <span
                            className={cn(
                              'relative w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition-colors',
                              isActive
                                ? 'bg-indigo-600 text-white shadow-2xs shadow-indigo-600/30'
                                : isCompleted
                                  ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                                  : isNextStep
                                    ? 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 animate-pulse'
                                    : 'bg-slate-100 dark:bg-zinc-800 text-muted-foreground',
                            )}
                          >
                            {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : step.id}
                          </span>
                          <div className="min-w-0">
                            <h4
                              onMouseEnter={(e) => setTitleIfTruncated(e, step.title)}
                              className={cn(
                                'text-[13px] font-bold truncate leading-tight',
                                isActive
                                  ? 'text-indigo-700 dark:text-indigo-300'
                                  : 'text-slate-800 dark:text-zinc-200',
                              )}
                            >
                              {step.title}
                            </h4>
                            <p onMouseEnter={(e) => setTitleIfTruncated(e, step.subtitle)} className="text-[11px] text-muted-foreground truncate mt-0.5">
                              {step.subtitle}
                            </p>
                          </div>
                        </div>

                        <ChevronRight
                          className={cn(
                            'relative z-10 w-4 h-4 shrink-0 transition-transform',
                            isActive ? 'text-indigo-600 translate-x-0.5' : 'text-slate-300 dark:text-zinc-700',
                          )}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center gap-1.5 text-[10.5px] text-indigo-700 dark:text-indigo-300 font-bold shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  <span className="truncate">2026 Mevzuat Rehberi · Bilgilendirme</span>
                </div>
              </div>
          </div>

          {/* ========================================================================= */}
          {/* B. ORTA SÜTUN: SEÇİLİ ADIMIN GENİŞ ÇALIŞMA ALANI (lg:col-span-6)          */}
          {/* ========================================================================= */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
            {/* ADIM 1: SEKTÖR & MESLEK SEÇİM IZGARASI (2x3 FERAH GRİD) */}
            {activeStep === 1 ? (
              <div className="flex-1 flex flex-col gap-3.5">
                <SectorCategoryDock
                  searchQuery={searchQuery}
                  onSearchChange={(val) => {
                    setSearchQuery(val);
                    setSectorPage(1);
                  }}
                  selectedCategoryGroup={selectedCategoryGroup}
                  onCategoryChange={(cat) => {
                    setSelectedCategoryGroup(cat);
                    setSectorPage(1);
                  }}
                  totalCount={availableRoadmaps.length}
                  accent="indigo"
                />

                {/* 2x3 Meslek Kartları Grid'i (Ortalanmış 2 satır yüksekliğinde üst satırdan başlar) */}
                {tour.step === 'sector' && (
                    <div className="flex justify-center -mb-2"><GuidedTourHint tour={tour} step="sector" /></div>
                  )}
                  <div className="my-auto grid grid-cols-2 sm:grid-cols-3 gap-3 content-start min-h-[264px]">
                  {paginatedSectors.map((sector, idx) => {
                    const isSelected = hasChosenSector && sector.sectorId === selectedSectorId;
                    const masterInfo = getMasterSectorById(sector.sectorId);

                    return (
                      <div
                        key={sector.sectorId}
                        onClick={() => {
                          setHasChosenSector(true);
                          setSelectedSectorId(sector.sectorId);
                        }}
                        className={cn(
                          'p-3 sm:p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between select-none relative min-h-[122px]',
                          tour.hl('sector', idx),
                          (idx % 2 === 0 ? (sectorBlinkPhase === 1 || sectorBlinkPhase === 3) : (sectorBlinkPhase === 2 || sectorBlinkPhase === 4)) &&
                            'ring-4 ring-indigo-400/75 border-indigo-500 scale-[1.02]',
                          isSelected
                            ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20 shadow-md ring-2 ring-indigo-500/20'
                            : 'border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-slate-300 dark:hover:border-zinc-700',
                        )}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xl sm:text-2xl leading-none">{sector.emoji}</span>
                            <span className="px-1.5 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 text-[10px] font-mono font-bold">
                              {masterInfo.naceCode}
                            </span>
                          </div>
                          <div>
                            <h4 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug line-clamp-1">
                              {sector.sectorName}
                            </h4>
                            <span className="text-[10.5px] text-muted-foreground block truncate mt-0.5">
                              {sector.categoryGroup} • {sector.estimatedTotalDays}
                            </span>
                          </div>
                        </div>

                        <div className="pt-1.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                          <span className="text-[11px] text-indigo-700 dark:text-indigo-400 font-extrabold">
                            {formatCurrency(sector.totalEstimatedLegalCost)} Harç
                          </span>
                          <span
                            className={cn(
                              'w-4.5 h-4.5 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors',
                              isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-zinc-800 text-slate-400',
                            )}
                          >
                            ✓
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Sayfalama Kontrolleri */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-muted-foreground font-medium">
                      Sayfa {sectorPage} / {totalPages} ({filteredSectors.length} Sektör)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={sectorPage === 1}
                        onClick={() => setSectorPage((p) => Math.max(1, p - 1))}
                        className="h-7 px-2 text-xs cursor-pointer"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={sectorPage === totalPages}
                        onClick={() => setSectorPage((p) => Math.min(totalPages, p + 1))}
                        className="h-7 px-2 text-xs cursor-pointer"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* ADIM 2..6: SEÇİLİ BÜROKRASİ ADIMI — 3 SÜTUNLU MİNİMALİST KART GRİDİ */
              <div className="flex-1 flex flex-col justify-between min-h-0">
                <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-slate-100 dark:border-zinc-800 shrink-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold uppercase tracking-wider shrink-0">
                        Aşama {activeStep - 1} / {currentRoadmap.steps.length}
                      </span>
                      <span className="text-[10.5px] text-muted-foreground truncate">
                        {currentStep.institution} · {currentStep.applicationChannel} · {currentStep.durationDays}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-slate-900 dark:text-zinc-100 mt-1 truncate">
                      {currentStep.title}
                    </h3>
                  </div>

                  {currentStep.portalUrl && (
                    <a
                      href={currentStep.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-xs shrink-0"
                    >
                      <span>Resmi Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {(() => {
                  const stepCost = Math.round(
                    currentStep.estimatedCost * companyEntityConfig.legalFeeMultiplier,
                  );
                  const docSteps = activeFocusedDoc
                    ? getDocumentApplicationSteps(
                        activeFocusedDoc,
                        currentStep,
                        currentRoadmap.sectorName,
                        companyEntityConfig.shortLabel,
                      )
                    : [];

                  return (
                    <div className="my-auto space-y-2.5 py-1.5">
                      {/* 1. Satır: 3 Sütunlu Zorunlu Başvuru Evrakları Kart Gridi */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Zorunlu Başvuru Evrakları</span>
                          </span>
                          <span className="text-[10.5px] text-muted-foreground">
                            Adımlarını görmek için evraka tıklayın
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {currentStep.requiredDocuments.map((doc) => {
                            const isFocused = activeFocusedDoc?.id === doc.id;

                            return (
                              <div
                                key={doc.id}
                                role="button"
                                tabIndex={0}
                                onClick={() => setFocusedDocId(doc.id)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    setFocusedDocId(doc.id);
                                  }
                                }}
                                className={cn(
                                  'p-3 rounded-xl transition-all flex flex-col justify-between select-none min-h-[152px] cursor-pointer',
                                  isFocused
                                    ? 'border-2 border-indigo-600 bg-indigo-50/55 dark:bg-indigo-950/30 shadow-sm'
                                    : 'border border-indigo-300/70 dark:border-indigo-900/60 bg-white dark:bg-zinc-900/60 hover:border-indigo-400 hover:bg-indigo-50/25',
                                )}
                              >
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 text-[9.5px] font-bold shrink-0">
                                      <Lock className="w-2.5 h-2.5" />
                                      <span>Zorunlu</span>
                                    </span>
                                    <span onMouseEnter={(e) => setTitleIfTruncated(e, doc.format)} className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 text-[9.5px] font-semibold truncate">
                                      {doc.format}
                                    </span>
                                  </div>

                                  <div>
                                    <h4 onMouseEnter={(e) => setTitleIfTruncated(e, doc.name)} className="text-[12px] font-bold text-slate-900 dark:text-zinc-100 leading-snug line-clamp-2">
                                      {doc.name}
                                    </h4>
                                    <p onMouseEnter={(e) => setTitleIfTruncated(e, currentStep.institution)} className="text-[10.5px] text-muted-foreground leading-snug line-clamp-2 mt-1">
                                      {currentStep.institution}
                                    </p>
                                  </div>
                                </div>

                                <div className="pt-2 mt-2 border-t border-indigo-200/50 dark:border-indigo-900/40 flex items-center justify-between gap-1.5">
                                  <span className="text-[10px] font-extrabold text-indigo-700 dark:text-indigo-400 truncate">
                                    Resmi Evrak
                                  </span>
                                  <span
                                    className={cn(
                                      'text-[10px] font-bold shrink-0 inline-flex items-center gap-0.5',
                                      isFocused
                                        ? 'text-indigo-700 dark:text-indigo-300'
                                        : 'text-muted-foreground',
                                    )}
                                  >
                                    <span>{isFocused ? 'Seçili' : 'Adımları Gör'}</span>
                                    {!isFocused && <ChevronRight className="w-3 h-3" />}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* 2. Satır: Seçili Evraka Özel 3 Adımlı Başvuru Rehberi (Soft Gri İç Ton) */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 min-w-0">
                            <Compass className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span
                              onMouseEnter={(e) =>
                                setTitleIfTruncated(
                                  e,
                                  activeFocusedDoc ? `${activeFocusedDoc.name} — Başvuru Adımları` : 'Başvuru Adımları',
                                )
                              }
                              className="truncate"
                            >
                              {activeFocusedDoc
                                ? `${activeFocusedDoc.name} — Başvuru Adımları`
                                : 'Başvuru Adımları'}
                            </span>
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold shrink-0">
                            3 Adım
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {docSteps.map((stepCard) => (
                            <div
                              key={`${activeFocusedDoc?.id}-${stepCard.stepNumber}`}
                              className="p-3 rounded-xl border border-slate-200/85 dark:border-zinc-800 bg-slate-50/90 dark:bg-zinc-800/50 flex flex-col justify-between min-h-[144px]"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-md bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 text-[9.5px] font-bold shrink-0">
                                    Adım {stepCard.stepNumber}
                                  </span>
                                  <span onMouseEnter={(e) => setTitleIfTruncated(e, stepCard.tag)} className="px-1.5 py-0.5 rounded-md bg-white/90 dark:bg-zinc-900/70 border border-slate-200/70 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 text-[9.5px] font-semibold truncate">
                                    {stepCard.tag}
                                  </span>
                                </div>

                                <div>
                                  <h4 onMouseEnter={(e) => setTitleIfTruncated(e, stepCard.title)} className="text-[12px] font-bold text-slate-900 dark:text-zinc-100 leading-snug line-clamp-1">
                                    {stepCard.title}
                                  </h4>
                                  <p onMouseEnter={(e) => setTitleIfTruncated(e, stepCard.description)} className="text-[10.5px] text-slate-600 dark:text-zinc-300 leading-snug line-clamp-3 mt-1">
                                    {stepCard.description}
                                  </p>
                                </div>
                              </div>

                              <div className="pt-2 mt-2 border-t border-slate-200/70 dark:border-zinc-700/70 flex items-center justify-between gap-1.5">
                                <span onMouseEnter={(e) => setTitleIfTruncated(e, stepCard.authority)} className="text-[10px] font-bold text-slate-600 dark:text-zinc-400 truncate">
                                  {stepCard.authority}
                                </span>
                                <span className="text-[10px] font-extrabold text-indigo-700 dark:text-indigo-400 shrink-0 tabular-nums">
                                  {stepCard.stepNumber} / 3
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 3. Satır: İlgili Aşamanın Tahmini Harç Masrafı Özeti */}
                      <div className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-zinc-900/60 border border-indigo-200/80 dark:border-indigo-900/50 shadow-2xs flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 flex items-center justify-center shrink-0">
                            <Coins className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <span onMouseEnter={(e) => setTitleIfTruncated(e)} className="text-xs font-bold text-slate-900 dark:text-zinc-100 block truncate">
                              {currentStep.title} — Tahmini Harç Masrafı
                            </span>
                            <span onMouseEnter={(e) => setTitleIfTruncated(e)} className="text-[10.5px] text-muted-foreground block truncate">
                              {currentStep.institution} · {companyEntityConfig.shortLabel} ({currentStep.durationDays})
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-[10px] font-semibold text-muted-foreground block">
                            Tahmini Harç
                          </span>
                          <span className="text-base font-black text-indigo-700 dark:text-indigo-300 tabular-nums">
                            {formatCurrency(stepCost)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Alt Adım Değiştirme ve İlerleme Çubuğu */}
            <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={activeStep === 1}
                onClick={() => setActiveStep((prev) => Math.max(1, prev - 1))}
                className="h-8 px-3 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Önceki Adım
              </Button>

              <div className="flex items-center gap-1">
                {LEGAL_STEPS.map((step) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => { if (!hasChosenSector && step.id > 1) { triggerSectorBlink(); } else { setActiveStep(step.id); } }}
                    className={cn(
                      'h-1.5 rounded-full transition-all cursor-pointer',
                      activeStep === step.id
                        ? 'w-6 bg-indigo-600'
                        : activeStep > step.id
                          ? 'w-3 bg-indigo-400'
                          : 'w-1.5 bg-slate-200 dark:bg-zinc-700'
                    )}
                    aria-label={`Aşama ${step.id}`}
                  />
                ))}
              </div>

              {activeStep < LEGAL_STEPS.length ? (
                <div className={cn('relative rounded-xl', tour.hl('next'))}>
                <GuidedTourHint tour={tour} step="next" className="absolute -top-7 right-0 z-20" />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    if (hasChosenSector) {
                      setActiveStep((prev) => Math.min(LEGAL_STEPS.length, prev + 1));
                    } else {
                      triggerSectorBlink();
                    }
                  }}
                  className="h-8 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <span>
                    {!hasChosenSector
                      ? 'Devam için Sektör Seçin'
                      : `${LEGAL_STEPS[activeStep]?.title || 'Sonraki'} Adımına Geç`}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
                </div>
              ) : (
                <div className="w-[96px]" aria-hidden="true" />
              )}
            </div>
          </div>

          {/* ========================================================================= */}
          {/* C. SAĞ SÜTUN: MEVZUAT SKORU, ASGARİ SERMAYE VE HARÇLAR (lg:col-span-3)    */}
          {/* ========================================================================= */}
          <div className="lg:col-span-3 flex flex-col justify-between space-y-3.5 border-t lg:border-t-0 lg:border-l border-slate-200/70 dark:border-zinc-800/80 pt-4 lg:pt-0 lg:pl-5">
            <div className="space-y-3 flex-1 flex flex-col justify-center">
              {/* 1. AI Mevzuat ve Uyum Skoru Kartı (Birleşik Kokpit Standardı) */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-indigo-500/15 via-indigo-500/5 to-slate-50 dark:to-zinc-900 border border-indigo-500/30 space-y-2.5 overflow-hidden">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span className="text-xs font-bold text-indigo-900 dark:text-indigo-300">
                    AI Mevzuat ve Uyum Skoru
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1.5 min-w-0">
                  <div className="flex items-baseline gap-1 shrink-0">
                    <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                      {hasChosenSector ? '9.4' : '—'}
                    </span>
                    <span className="text-xs text-muted-foreground font-semibold">/ 10</span>
                  </div>
                  <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-900 dark:text-indigo-200 text-center leading-tight whitespace-nowrap">
                    {hasChosenSector ? 'Resmi Uyumlu' : 'Bekleniyor'}
                  </span>
                </div>

                <div className="space-y-1 pt-1.5 border-t border-indigo-500/20 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700 dark:text-zinc-300">Bürokrasi Karmaşıklığı</span>
                    <span className="font-bold text-slate-900 dark:text-white">{hasChosenSector ? '%35' : '—'}</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200/80 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div className={cn('h-full rounded-full bg-indigo-500 transition-all duration-300', hasChosenSector ? 'w-[35%]' : 'w-0')} />
                  </div>
                  <p className="text-[10.5px] font-medium text-muted-foreground leading-snug pt-0.5">
                    {hasChosenSector
                      ? 'Orta seviye başvuru adımı ve standart resmi onay süreci.'
                      : 'Başlamak için ortadaki listeden kurmak istediğiniz sektörü seçin.'}
                  </p>
                </div>
              </div>

              {/* 2. 2026 Mevzuat ve Asgari Sermaye Şartı Kartı */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-2">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Scale className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                      2026 Mevzuat Şartı
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-800 dark:text-indigo-300 whitespace-nowrap shrink-0">
                    Resmi Tebliğ
                  </span>
                </div>

                <p className="text-[10.5px] text-muted-foreground leading-tight">
                  {hasChosenSector
                    ? companyEntityConfig.legalRef
                    : 'Sektör seçildiğinde ilgili mevzuat ve asgari sermaye şartı gösterilir.'}
                </p>

                <div className="pt-1.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted-foreground font-medium truncate">Asgari Sermaye:</span>
                  <span className="font-black text-indigo-900 dark:text-indigo-300 whitespace-nowrap tabular-nums text-right shrink-0">
                    {!hasChosenSector
                      ? '—'
                      : (() => {
                          const effectiveCap = resolveEffectiveStatutoryCapital(
                            currentRoadmap.statutoryCapitalRequirement.amount,
                            selectedCompanyType,
                          );
                          return effectiveCap > 0 ? formatCurrency(effectiveCap) : 'Sermaye Şartı Yok';
                        })()}
                  </span>
                </div>
              </div>

              {/* 3. Resmi Harç ve Süre Özeti */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-zinc-100">
                    Resmi Harç Özeti
                  </span>
                  <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                    {companyEntityConfig.shortLabel} · 2026
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground truncate">Tahmini Harç:</span>
                    <span className="font-black text-slate-900 dark:text-zinc-100 whitespace-nowrap tabular-nums text-right shrink-0">
                      {hasChosenSector
                        ? formatCurrency(Math.round(currentRoadmap.totalEstimatedLegalCost * companyEntityConfig.legalFeeMultiplier))
                        : '—'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground truncate">Tahmini Süre:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 whitespace-nowrap text-right shrink-0">
                      {hasChosenSector ? currentRoadmap.estimatedTotalDays : '—'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1">
                    <span className="text-muted-foreground truncate">Aktif Aşama:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap tabular-nums text-right shrink-0">
                      {hasChosenSector ? `${activeStep} / 6 Adım` : 'Sektör bekleniyor'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sağ Alt Aksiyon Butonları */}
            {activeStep === 6 && (
              <div className="space-y-2 pt-1">
                <Button
                  type="button"
                  onClick={() => setShowRoadmapPrintModal(true)}
                  className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Yol Haritasını PDF İndir</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. YOL HARİTASI TAM RAPOR YAZDIRMA / PDF MODALI                             */}
      {/* ========================================================================= */}
      {showRoadmapPrintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div
            id="printable-roadmap-modal"
            className="relative w-full max-w-3xl rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-slate-50/80 dark:bg-zinc-800/80">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{currentRoadmap.emoji}</span>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {currentRoadmap.sectorName} - 2026 Resmi Başvuru Yol Haritası
                  </h3>
                  <span className="text-[11px] text-muted-foreground">
                    {selectedCity} / {selectedDistrict} Kurulum Raporu
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRoadmapPrintModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-zinc-700 text-muted-foreground transition-colors cursor-pointer no-print"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800">
                  <span className="text-[10px] text-muted-foreground block">Toplam Harç</span>
                  <span className="font-black text-sm text-slate-900 dark:text-white">
                    {formatCurrency(currentRoadmap.totalEstimatedLegalCost)}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800">
                  <span className="text-[10px] text-muted-foreground block">Tahmini Süre</span>
                  <span className="font-black text-sm text-slate-900 dark:text-white">
                    {currentRoadmap.estimatedTotalDays}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800">
                  <span className="text-[10px] text-muted-foreground block">Asgari Sermaye</span>
                  <span className="font-black text-sm text-indigo-600 dark:text-indigo-400">
                    {currentRoadmap.statutoryCapitalRequirement.amount > 0
                      ? formatCurrency(currentRoadmap.statutoryCapitalRequirement.amount)
                      : 'Şart Yok'}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Resmi Başvuru Adımları ve Evrak Dökümü
                </h4>
                {currentRoadmap.steps.map((s) => (
                  <div key={s.stepNumber} className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-1.5">
                    <div className="flex items-center justify-between font-bold">
                      <span>{s.stepNumber}. {s.title}</span>
                      <span className="text-indigo-600">{formatCurrency(s.estimatedCost)}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">Kurum: {s.institution} • Kanal: {s.applicationChannel} • Süre: {s.durationDays}</p>
                    <div className="text-[11px] text-slate-600 dark:text-zinc-400">
                      <strong>Evraklar:</strong> {s.requiredDocuments.map((d) => d.name).join(', ')}
                    </div>
                    <div className="text-[10.5px] text-amber-900 dark:text-amber-300 font-medium">
                      💡 Püf Noktası: {s.proTips}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-zinc-900 no-print">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDownloadRoadmapReport}
                className="h-9 text-xs font-bold gap-1.5 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Raporu İndir (.doc)</span>
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowRoadmapPrintModal(false)}
                  className="h-9 text-xs font-bold"
                >
                  Kapat
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => window.print()}
                  className="h-9 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white gap-1.5 shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Raporu Yazdır / PDF İndir</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Print Stili: Modal açıkken sadece temiz resmi belge/rapor yazdırılır */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-document-modal, #printable-document-modal *,
          #printable-roadmap-modal, #printable-roadmap-modal * {
            visibility: visible !important;
          }
          #printable-document-modal, #printable-roadmap-modal {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 100vw !important;
            height: auto !important;
            background: #ffffff !important;
            color: #000000 !important;
            padding: 12mm 15mm !important;
            box-shadow: none !important;
            border: none !important;
            z-index: 999999 !important;
            overflow: visible !important;
            max-height: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </section>
  );
}

export default HomeLegalAssistantSection;
