'use client';

import React, { useRef, useState, useMemo, useEffect } from 'react';
import { useGuidedTour } from '@/features/common/guided-tour/use-guided-tour';
import { GuidedTourHint } from '@/features/common/guided-tour/GuidedTourHint';
import Link from 'next/link';
import {
  Calculator,
  Building2,
  MapPin,
  Users,
  Wrench,
  FileText,
  TrendingUp,
  Check,
  Plus,
  Minus,
  Lock,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Printer,
  ChevronRight,
  ChevronLeft,
  Search,
  Store,
  AlertCircle,
  Scale,
  X,
  CheckCircle2,
  FileDown,
  PackageCheck,
  Coffee,
  ShieldCheck,
  Layers,
  Info,
  Rocket,
  Laptop,
  Coins,
  Clock,
  DollarSign,
  PieChart,
  HelpCircle,
  Pencil,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { GC_PAGE_CONTAINER_CLASS, GC_COCKPIT_CARD_HEIGHT_CLASS } from './layout-scale.config';
import { SectorCategoryDock, matchesUnifiedSectorCategory } from './SectorCategoryDock';
import { DynamicSpaceFloorPlan, type FitoutQualityTier } from './DynamicSpaceFloorPlan';
import {
  BUSINESS_AREA_STEPS,
  BUSINESS_AREA_QUICK_PRESETS,
  findNearestAreaStepIndex,
} from '@/features/business-setup/data/space-floorplan-catalog';
import {
  BUSINESS_SETUP_TEMPLATES,
  getBusinessTemplateById,
  getAllCategoryGroups,
  getTemplatesByCategoryGroup,
  calculateDynamicEquipmentQty,
  SMART_EQUIPMENT_DICTIONARY,
  type SmartEquipmentPreset,
} from '@/features/business-setup/data/business-setup-templates';
import { getMasterSectorById } from '@/features/common/master-sectors-registry';
import {
  TURKEY_CITY_RENTAL_RATES,
  getDistrictRentalRate,
  RENTAL_RATES_METADATA,
} from '@/features/business-setup/data/district-rental-rates';
import { getAllDistrictsForCity } from '@/features/shared/constants/turkey-geo-centers';
import {
  calculateBusinessSetupBudget,
} from '@/features/business-setup/services/business-setup-calculator.service';
import {
  REVENUE_SCENARIOS,
  type RevenueScenarioKey,
} from '@/features/business-setup/lib/regional-economic-index';
import {
  getCompanyEntityConfig,
} from '@/features/common/company-entity-type';
import { CompanyEntitySelector } from '@/components/girisimco/common/CompanyEntitySelector';
import { setTitleIfTruncated } from '@/components/girisimco/common/truncated-title';
import type {
  SetupEquipment,
  SetupStaffRole,
  SetupLegalFeeItem,
} from '@/features/business-setup/types/business-setup.types';
import { useUnifiedCockpit } from '@/features/common/context/UnifiedCockpitContext';
import { getRegulatoryBadgeText } from '@/features/common/config/market-version.config';

const STEPS = [
  { id: 1, label: 'Sektör ve Meslek', sub: 'İşletme türü ve konumu', icon: Building2 },
  { id: 2, label: 'Mekan ve Kira', sub: 'm², 2x kira peşinatı ve tadilat', icon: Store },
  { id: 3, label: 'Demirbaş ve Donanım', sub: 'Zorunlu ve konfor donanımları', icon: Wrench },
  { id: 4, label: 'Stok, Ekip ve Giderler', sub: 'İlk stok, kadro, ruhsat ve giderler', icon: PackageCheck },
  { id: 5, label: 'Gelir ve Ciro Modeli', sub: 'Ciro, net kar ve amortisman', icon: TrendingUp },
];

export function HomeBusinessSetupAssistantSection({ embedded = false }: { embedded?: boolean } = {}) {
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

  const [sectorSearchQuery, setSectorSearchQuery] = useState<string>('');
  const [sectorPage, setSectorPage] = useState<number>(1);

  // Active step (1 to 7)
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

  // Başka sekmeden sektör seçilirse bu sekmede de seçili hâle getir
  useEffect(() => {
    if (sectorSelectionVersion > 0) {
      setHasChosenSector(true);
    }
  }, [sectorSelectionVersion]);

  // Current Template from unified sector ID
  const activeTemplate = useMemo(() => {
    return getBusinessTemplateById(selectedSectorId);
  }, [selectedSectorId]);

  // 2. Mekan State (Varsayılan 2x Kira: 1 Peşin + 1 Depozito)
  const [m2, setM2] = useState<number>(activeTemplate.defaultM2);
  const [isCustomRent, setIsCustomRent] = useState<boolean>(false);
  const [customMonthlyRent, setCustomMonthlyRent] = useState<number | ''>('');
  const [depositMonths, setDepositMonths] = useState<number>(1);
  const [includeBrokerFee, setIncludeBrokerFee] = useState<boolean>(false);
  const [includeFitout, setIncludeFitout] = useState<boolean>(true);
  const [customFitoutRate, setCustomFitoutRate] = useState<number>(activeTemplate.fitoutCostPerM2 || 3000);
  const [fitoutTier, setFitoutTier] = useState<FitoutQualityTier>('standard');

  // 3. Demirbaş State
  const [equipmentList, setEquipmentList] = useState<
    (SetupEquipment & { selected: boolean; qty: number })[]
  >([]);
  const [equipmentFilter, setEquipmentFilter] = useState<'all' | 'mandatory' | 'optional'>('all');
  const [equipmentPage, setEquipmentPage] = useState<number>(1);

  // Akıllı Demirbaş Arama ve Ekleme State
  const [isAddingCustomEq, setIsAddingCustomEq] = useState<boolean>(false);
  const [customEqName, setCustomEqName] = useState<string>('');
  const [customEqCost, setCustomEqCost] = useState<number | ''>('');
  const [customEqCategory, setCustomEqCategory] = useState<string>('comfort');
  const [customEqUnit, setCustomEqUnit] = useState<string>('Adet');
  const [isSmartSuggestionsOpen, setIsSmartSuggestionsOpen] = useState<boolean>(false);

  // 4. İlk Stok ve Emtia State
  const [includeInventory, setIncludeInventory] = useState<boolean>(true);
  const [isCustomInventory, setIsCustomInventory] = useState<boolean>(false);
  const [customInventoryCost, setCustomInventoryCost] = useState<number | ''>('');

  // 5. Ekip ve Ruhsat ve ERP State
  const [staffList, setStaffList] = useState<SetupStaffRole[]>(activeTemplate.recommendedStaff);
  const [legalFeesList, setLegalFeesList] = useState<
    (SetupLegalFeeItem & { selected: boolean })[]
  >([]);
  const [includeSoftwareLicense, setIncludeSoftwareLicense] = useState<boolean>(true);

  // 6. Güvence Fonu (İşletme Sermayesi Ayı)
  const [workingCapitalMonths, setWorkingCapitalMonths] = useState<number>(1);

  // 7. Gelir Modeli İnteraktif Değerleri (Adım 7 — İl/İlçe Ekonomik Endeks + 3 Senaryo)
  const [revenueScenario, setRevenueScenario] = useState<RevenueScenarioKey>('realistic');
  const [customDailyVolume, setCustomDailyVolume] = useState<number | null>(null);
  const [customAvgTicketPrice, setCustomAvgTicketPrice] = useState<number | null>(null);

  // PDF / Rapor Modal State
  const [isPdfModalOpen, setIsPdfModalOpen] = useState<boolean>(false);

  // Şablon değiştiğinde otomatik doldurma (Minimum Manuel Veri, Maksimum Otomatik Doldurma)
  useEffect(() => {
    setM2(activeTemplate.defaultM2);
    setCustomFitoutRate(activeTemplate.fitoutCostPerM2 || 3000);
    setStaffList(activeTemplate.recommendedStaff.map((s) => ({ ...s })));
    
    // m²'ye göre dinamik ekipman adetlerini ayarla
    setEquipmentList(
      activeTemplate.equipments.map((eq) => {
        const dynamicQty = calculateDynamicEquipmentQty(eq, activeTemplate.defaultM2);
        return {
          ...eq,
          minQty: dynamicQty.minQty,
          defaultQty: dynamicQty.defaultQty,
          selected: true,
          qty: dynamicQty.defaultQty,
        };
      })
    );

    setLegalFeesList(
      activeTemplate.mandatoryLegalItems.map((item) => ({
        ...item,
        selected: true,
      }))
    );
    setIsCustomRent(false);
    setCustomMonthlyRent('');
    setIsCustomInventory(false);
    setCustomInventoryCost('');
    setIncludeInventory(true);
    setIncludeSoftwareLicense(true);
    setCustomDailyVolume(null);
    setCustomAvgTicketPrice(null);
    setRevenueScenario('realistic');
    setFitoutTier('standard');
    setEquipmentPage(1);
  }, [activeTemplate]);

  // İl veya ilçe değiştiğinde bölgesel ekonomik kalibrasyonun yeni ilçeye anında yansıması için manuel geçersiz kılmayı sıfırla
  useEffect(() => {
    setCustomDailyVolume(null);
    setCustomAvgTicketPrice(null);
  }, [selectedCity, selectedDistrict]);

  // Zorunlu ekipman kontrolü (mevzuat veya güvenlik gereği kaldırılamaz)
  const isEquipmentMandatory = (item: SetupEquipment) =>
    Boolean(item.isLocked || item.category === 'mandatory' || item.category === 'safety');

  // m² değiştiğinde yangın tüpü, klima, çalışma ve müşteri masaları, raflar ve tüm demirbaşları m²'ye göre otomatik ölçekle
  useEffect(() => {
    setEquipmentList((prev) =>
      prev.map((item) => {
        if (!item.scalesWithM2 || !item.m2Ratio) return item;
        const dynamic = calculateDynamicEquipmentQty(item, m2);
        const mandatory = isEquipmentMandatory(item);
        const nextQty = mandatory ? Math.max(1, dynamic.defaultQty) : dynamic.defaultQty;
        return {
          ...item,
          minQty: mandatory ? Math.max(1, dynamic.minQty) : dynamic.minQty,
          defaultQty: nextQty,
          qty: nextQty,
          selected: mandatory ? true : nextQty > 0 ? true : item.selected,
        };
      })
    );
  }, [m2]);

  // Şehir değiştikçe ilk geçerli ilçeyi seç (973 resmi ilçe üzerinden doğrula)
  useEffect(() => {
    const districts = getAllDistrictsForCity(selectedCity);
    if (districts.length > 0 && !districts.includes(selectedDistrict)) {
      setSelectedDistrict(districts[0]);
    }
  }, [selectedCity, selectedDistrict, setSelectedDistrict]);

  // Canlı Hesaplama Sonuçları
  const calculationResult = useMemo(() => {
    return calculateBusinessSetupBudget({
      template: activeTemplate,
      city: selectedCity,
      district: selectedDistrict,
      m2,
      customMonthlyRent: isCustomRent && typeof customMonthlyRent === 'number' ? customMonthlyRent : null,
      depositMonths,
      includeBrokerFee,
      includeFitout,
      customFitoutCostPerM2: customFitoutRate,
      includeInventory,
      customInventoryCost: isCustomInventory && typeof customInventoryCost === 'number' ? customInventoryCost : null,
      includeSoftwareLicense,
      equipments: equipmentList,
      staff: staffList,
      legalFees: legalFeesList,
      workingCapitalMonths,
      customDailyVolume,
      customAvgTicketPrice,
      revenueScenario,
      companyType: selectedCompanyType,
    });
  }, [
    activeTemplate,
    selectedCity,
    selectedDistrict,
    m2,
    isCustomRent,
    customMonthlyRent,
    depositMonths,
    includeBrokerFee,
    includeFitout,
    customFitoutRate,
    includeInventory,
    isCustomInventory,
    customInventoryCost,
    includeSoftwareLicense,
    equipmentList,
    staffList,
    legalFeesList,
    workingCapitalMonths,
    customDailyVolume,
    customAvgTicketPrice,
    revenueScenario,
    selectedCompanyType,
  ]);

  // Sektör Filtreleme
  const filteredTemplates = useMemo(() => {
    return BUSINESS_SETUP_TEMPLATES.filter((tpl) => {
      const matchesGroup = matchesUnifiedSectorCategory(
        tpl.categoryGroup,
        tpl.id,
        tpl.name,
        selectedCategoryGroup,
      );
      const matchesSearch =
        !sectorSearchQuery.trim() ||
        tpl.name.toLowerCase().includes(sectorSearchQuery.toLowerCase()) ||
        tpl.categoryGroup.toLowerCase().includes(sectorSearchQuery.toLowerCase());
      return matchesGroup && matchesSearch;
    });
  }, [selectedCategoryGroup, sectorSearchQuery]);

  const itemsPerPage = 6;
  const totalPages = Math.ceil(filteredTemplates.length / itemsPerPage) || 1;
  const prevSyncVersionRef = React.useRef<number>(0);

  // Başka sekmeden sektör değiştiğinde seçili sektörün olduğu sayfaya otomatik odaklan
  useEffect(() => {
    if (sectorSelectionVersion === 0 || sectorSearchQuery.trim()) return;
    if (prevSyncVersionRef.current === sectorSelectionVersion) return;

    const idx = filteredTemplates.findIndex((tpl) => tpl.id === selectedSectorId);
    if (idx === -1) {
      if (selectedCategoryGroup !== 'Tümü') {
        setSelectedCategoryGroup('Tümü');
      }
      return;
    }

    prevSyncVersionRef.current = sectorSelectionVersion;
    const targetPage = Math.floor(idx / itemsPerPage) + 1;
    setSectorPage(targetPage);
  }, [selectedSectorId, sectorSelectionVersion, filteredTemplates, sectorSearchQuery, selectedCategoryGroup, setSelectedCategoryGroup]);

  const paginatedTemplates = useMemo(() => {
    const start = (sectorPage - 1) * itemsPerPage;
    return filteredTemplates.slice(start, start + itemsPerPage);
  }, [filteredTemplates, sectorPage]);

  // Akıllı Demirbaş Arama Önerileri (Autocomplete Suggestions)
  const smartSuggestions = useMemo(() => {
    if (!customEqName.trim() || customEqName.trim().length < 2) return [];
    const query = customEqName.toLowerCase().trim();
    return SMART_EQUIPMENT_DICTIONARY.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.keywords.some((k) => k.includes(query) || query.includes(k))
    ).slice(0, 5);
  }, [customEqName]);

  // Şehir ve İlçe Seçenekleri (81 İl · 973 Resmi İlçe)
  const cityOptions = useMemo(() => Object.keys(TURKEY_CITY_RENTAL_RATES), []);
  const districtOptions = useMemo(() => getAllDistrictsForCity(selectedCity), [selectedCity]);

  // Para Formatlayıcı
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(val);
  };

  // Staff Count Handler (Zorunlu ve işletme sahibi tarafından ikame edilemeyen roller 0'a düşürülemez)
  const handleUpdateStaffCount = (index: number, delta: number) => {
    setStaffList((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const minCount = item.isMandatory && !item.allowOwnerFulfillment ? 1 : 0;
        const newCount = Math.max(minCount, item.count + delta);
        return { ...item, count: newCount };
      })
    );
  };

  // Staff Owner Toggle
  const handleToggleStaffOwner = (index: number) => {
    setStaffList((prev) =>
      prev.map((item, idx) => {
        if (idx !== index || !item.allowOwnerFulfillment) return item;
        return { ...item, count: item.count > 0 ? 0 : 1 };
      })
    );
  };

  // Equipment Qty Handler (Zorunlu ekipmanlar asla 0'a düşürülemez / kaldırılamaz)
  const handleUpdateEquipmentQty = (id: string, delta: number) => {
    setEquipmentList((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const mandatory = isEquipmentMandatory(item);
        const min = mandatory ? Math.max(1, item.minQty) : 0;
        const newQty = Math.max(min, item.qty + delta);
        return { ...item, qty: newQty, selected: mandatory ? true : newQty > 0 };
      })
    );
  };

  // Equipment Toggle Handler (Zorunlu ekipmanların işareti kaldırılamaz)
  const handleToggleEquipment = (id: string) => {
    setEquipmentList((prev) =>
      prev.map((item) => {
        if (item.id !== id || isEquipmentMandatory(item)) return item;
        return { ...item, selected: !item.selected };
      })
    );
  };

  // Akıllı Öneri Seçildiğinde Formu Doldur
  const handleSelectSmartPreset = (preset: SmartEquipmentPreset) => {
    setCustomEqName(preset.name);
    setCustomEqCost(preset.suggestedUnitCost);
    setCustomEqCategory(preset.category);
    setCustomEqUnit(preset.unitLabel);
    setIsSmartSuggestionsOpen(false);
  };

  // Özel Demirbaş Ekleme
  const handleAddCustomEquipment = () => {
    if (!customEqName.trim() || typeof customEqCost !== 'number' || customEqCost <= 0) return;

    const newEq: SetupEquipment & { selected: boolean; qty: number } = {
      id: `custom-eq-${Date.now()}`,
      name: customEqName.trim(),
      category: customEqCategory as any,
      unitCost: customEqCost,
      defaultQty: 1,
      minQty: 0,
      isLocked: false,
      unitLabel: customEqUnit || 'Adet',
      isCustom: true,
      selected: true,
      qty: 1,
    };

    setEquipmentList((prev) => [newEq, ...prev]);
    setCustomEqName('');
    setCustomEqCost('');
    setIsAddingCustomEq(false);
  };

  // Legal Fee Toggle Handler (Zorunlu ruhsat ve harçların işareti kaldırılamaz)
  const handleToggleLegalFee = (index: number) => {
    setLegalFeesList((prev) =>
      prev.map((item, idx) => {
        if (idx !== index || item.isMandatory !== false) return item;
        return { ...item, selected: !item.selected };
      })
    );
  };

  // Zorunlu ve Konfor Ekipmanları
  const mandatoryEquipments = useMemo(() => {
    return equipmentList.filter((eq) => eq.isLocked || eq.category === 'mandatory' || eq.category === 'safety');
  }, [equipmentList]);

  const comfortEquipments = useMemo(() => {
    return equipmentList.filter((eq) => !eq.isLocked && eq.category !== 'mandatory' && eq.category !== 'safety');
  }, [equipmentList]);

  // Yazdır / PDF
  const handlePrint = () => {
    window.print();
  };

  const [locationTouched, setLocationTouched] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const tour = useGuidedTour({
    tourId: 'is-kurma-asistani',
    containerRef: sectionRef,
    enabled: !isPdfModalOpen,
    steps: [
      { id: 'location', hint: 'İl/ilçe seç', done: locationTouched, autoAdvanceMs: 4500 },
      { id: 'sector', hint: 'Sektörünü seç', done: hasChosenSector, sequenceLength: Math.min(6, paginatedTemplates.length) },
      { id: 'next', hint: 'Sonraki adıma geç', done: activeStep > 1 },
      { id: 'stepper', hint: 'Adımlar arasında buradan gezebilirsin', autoAdvanceMs: 6000 },
    ],
  });

  return (
    <section ref={sectionRef} id="assistant-section" className={cn("relative mx-auto w-full px-5 lg:px-8", embedded ? "pt-3 pb-0" : "py-4 sm:py-6", GC_PAGE_CONTAINER_CLASS)}>
      
      {/* ========================================================================= */}
      {/* 2. ANA ASİSTAN KOKPİTİ (3 ENTEGRE SÜTUN - LOKASYON RADARI BÜTÜNLÜĞÜNDE)     */}
      {/* ========================================================================= */}
      <div className={cn("relative rounded-3xl border-2 border-slate-200/90 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 sm:p-5 lg:p-6 shadow-xl backdrop-blur-md overflow-hidden ring-1 ring-slate-100 dark:ring-white/5 flex flex-col", GC_COCKPIT_CARD_HEIGHT_CLASS)}>
        {/* Yumuşak Köşe Ambiyans Renk Geçişleri (Sky Sekme Rengi) */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" aria-hidden="true" />
        
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:flex-1 lg:min-h-0">
          
          {/* ===================================================================== */}
          {/* A. SOL SÜTUN: ÇERÇEVELİ LOKASYON, ŞİRKET TÜRÜ VE 7 ADIMLI STEPPER      */}
          {/* ===================================================================== */}
          <div className="lg:col-span-3 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-slate-200/70 dark:border-zinc-800/80 pb-4 lg:pb-0 lg:pr-5 min-h-0">
              {/* 1. Lokasyon ve Şirket Türü Kartı (Lokasyon Radarı Çerçeve Standardı) */}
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
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer"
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
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer"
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
                  accent="sky"
                />
              </div>

              {/* 2. Seçili Sektör Başlıklı 7 Adımlı Dikey Stepper Kartı */}
              <div className={cn("flex-1 min-h-0 flex flex-col p-3.5 rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-slate-200/85 dark:border-zinc-800 shadow-2xs", tour.hl('stepper'))}>
                <GuidedTourHint tour={tour} step="stepper" className="absolute -top-3 left-3 z-20" />
                <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-slate-100 dark:border-zinc-800 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-lg shrink-0 p-1.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200/70 dark:border-zinc-700 leading-none">
                      {hasChosenSector ? activeTemplate.emoji : <Store className="w-4 h-4 text-slate-400" />}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate leading-tight">
                        {hasChosenSector ? activeTemplate.name : 'Sektör Seçilmedi'}
                      </h4>
                      <p className="text-[10.5px] text-amber-700 dark:text-amber-400 font-semibold truncate mt-0.5">
                        {hasChosenSector
                          ? `${selectedCity} • ${selectedDistrict} (${m2} m²)`
                          : 'Başlamak için sektör seçin'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full tabular-nums shrink-0">
                    {activeStep} / {STEPS.length}
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-between gap-1.5 min-h-0">
                  {STEPS.map((step) => {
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
                          'relative w-full flex-1 flex items-center gap-3 px-2.5 py-2 rounded-xl text-left transition-all text-xs font-medium',
                          isStepLocked ? 'cursor-not-allowed opacity-55' : 'cursor-pointer',
                          isActive
                            ? 'bg-amber-50/90 dark:bg-amber-500/15 border-2 border-amber-500 text-slate-900 dark:text-white shadow-sm font-bold'
                            : isCompleted
                            ? 'bg-slate-50/70 dark:bg-zinc-900/60 border border-slate-200/70 dark:border-zinc-800/80 text-slate-700 dark:text-zinc-300 hover:bg-slate-100/70 dark:hover:bg-zinc-800/50'
                            : 'bg-transparent border border-transparent text-slate-500 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800/40'
                        )}
                      >
                        <div
                          className={cn(
                            'relative z-10 w-7 h-7 rounded-lg flex items-center justify-center text-xs shrink-0 font-bold',
                            isActive
                              ? 'bg-amber-500 text-white shadow-2xs shadow-amber-500/30'
                              : isCompleted
                              ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                              : isNextStep
                              ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 animate-pulse'
                              : 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400'
                          )}
                        >
                          {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : step.id}
                        </div>

                        <div className="relative z-10 min-w-0 flex-1">
                          <p
                            onMouseEnter={(e) => setTitleIfTruncated(e, step.label)}
                            className={cn(
                              'truncate text-[13px] font-bold leading-tight',
                              isActive
                                ? 'text-amber-700 dark:text-amber-300'
                                : '',
                            )}
                          >
                            {step.label}
                          </p>
                          <p onMouseEnter={(e) => setTitleIfTruncated(e, step.sub)} className="truncate text-[11px] text-muted-foreground leading-tight mt-0.5">{step.sub}</p>
                        </div>

                        <ChevronRight
                          className={cn(
                            'relative z-10 w-4 h-4 text-muted-foreground shrink-0 transition-transform',
                            isActive && 'text-amber-600 translate-x-0.5',
                          )}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center gap-1.5 text-[10.5px] text-muted-foreground shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" aria-hidden />
                  <span className="truncate">
                    <strong className="text-slate-700 dark:text-zinc-200">2026 Referans Verileri</strong> · Bilgilendirme amaçlı
                  </span>
                </div>
              </div>
          </div>

          {/* ===================================================================== */}
          {/* B. ORTA SÜTUN: İÇERİK KANVASI & ADIM KOKPİTİ (lg:col-span-6)         */}
          {/* ===================================================================== */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-4 lg:h-full min-h-0">
            {/* ADIM 1: SEKTÖR & MESLEK SEÇİMİ (2x3 FERAH GRİD - SCROLLBARSIZ) */}
            {activeStep === 1 ? (
              <div className="flex-1 flex flex-col gap-3.5">
                  <SectorCategoryDock
                    searchQuery={sectorSearchQuery}
                    onSearchChange={(val) => {
                      setSectorSearchQuery(val);
                      setSectorPage(1);
                    }}
                    selectedCategoryGroup={selectedCategoryGroup}
                    onCategoryChange={(cat) => {
                      setSelectedCategoryGroup(cat);
                      setSectorPage(1);
                    }}
                    totalCount={BUSINESS_SETUP_TEMPLATES.length}
                    accent="amber"
                  />

                  {/* 2x3 Meslek Kartları Grid'i (Ortalanmış 2 satır yüksekliğinde üst satırdan başlar) */}
                  {tour.step === 'sector' && (
                    <div className="flex justify-center -mb-2"><GuidedTourHint tour={tour} step="sector" /></div>
                  )}
                  <div className="my-auto grid grid-cols-2 sm:grid-cols-3 gap-3 content-start min-h-[264px]">
                    {paginatedTemplates.map((tpl, idx) => {
                      const isSelected = hasChosenSector && tpl.id === selectedSectorId;
                      const masterInfo = getMasterSectorById(tpl.id);

                      return (
                        <div
                          key={tpl.id}
                          onClick={() => {
                            setHasChosenSector(true);
                            setSelectedSectorId(tpl.id);
                          }}
                          className={cn(
                            'p-3 sm:p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between select-none relative min-h-[122px]',
                          tour.hl('sector', idx),
                          (idx % 2 === 0 ? (sectorBlinkPhase === 1 || sectorBlinkPhase === 3) : (sectorBlinkPhase === 2 || sectorBlinkPhase === 4)) &&
                            'ring-4 ring-amber-400/75 border-amber-500 scale-[1.02]',
                            isSelected
                              ? 'border-amber-500 bg-amber-50/40 dark:bg-amber-950/20 shadow-md ring-2 ring-amber-500/20'
                              : 'border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-slate-300 dark:hover:border-zinc-700',
                          )}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xl sm:text-2xl leading-none">{tpl.emoji}</span>
                              <span className="px-1.5 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 text-[10px] font-mono font-bold">
                                {masterInfo.naceCode}
                              </span>
                            </div>
                            <div>
                              <h4 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug line-clamp-1">
                                {tpl.name}
                              </h4>
                              <span className="text-[10.5px] text-muted-foreground block truncate mt-0.5">
                                {tpl.categoryGroup} • {tpl.defaultM2} m²
                              </span>
                            </div>
                          </div>

                          <div className="pt-1.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                            <span className="text-[11px] text-amber-700 dark:text-amber-400 font-extrabold">
                              ₺{(tpl.fitoutCostPerM2 || 3000).toLocaleString('tr-TR')} / m²
                            </span>
                            <span
                              className={cn(
                                'w-4.5 h-4.5 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors',
                                isSelected ? 'bg-amber-500 text-white' : 'bg-slate-100 dark:bg-zinc-800 text-slate-400',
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
                        Sayfa {sectorPage} / {totalPages} ({filteredTemplates.length} Sektör)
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
                /* ADIM 2..7: DETAYLI HESAPLAMA VE GİRDİ FORMLARI */
                <div className="flex flex-col space-y-3.5 flex-1 min-h-0 max-h-[620px] lg:max-h-none overflow-y-auto pr-1 scrollbar-thin">
                  {/* --------------------------------------------------------------- */}
                  {/* ADIM 2: MEKAN ALANI & KİRA PLANI                                */}
                  {/* --------------------------------------------------------------- */}
                  {activeStep === 2 && (
                <div className="my-auto space-y-2.5">
                  {/* 1. Üst Kart: 3D Mimari Kat Planı */}
                  <DynamicSpaceFloorPlan
                    sectorId={activeTemplate.id}
                    sectorName={activeTemplate.name}
                    categoryGroup={activeTemplate.categoryGroup}
                    m2={m2}
                    qualityTier="standard"
                  />

                  {/* 2. Tek Satır Sade İşletme Alanı Çubuğu */}
                  <div className="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 shadow-2xs flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                    <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 shrink-0">
                      İşletme Alanı
                    </span>

                    <input
                      type="range"
                      min={0}
                      max={BUSINESS_AREA_STEPS.length - 1}
                      step={1}
                      value={findNearestAreaStepIndex(m2)}
                      onChange={(e) => setM2(BUSINESS_AREA_STEPS[Number(e.target.value)] ?? 75)}
                      aria-label="İşletme alanı metrekare seçimi"
                      className="flex-1 min-w-[90px] h-1.5 bg-slate-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                    />

                    <div className="flex items-center gap-1 shrink-0">
                      {BUSINESS_AREA_QUICK_PRESETS.map((area) => {
                        const isPresetActive = m2 === area;
                        return (
                          <button
                            key={area}
                            type="button"
                            onClick={() => setM2(area)}
                            className={cn(
                              'px-2 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer',
                              isPresetActive
                                ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                                : 'border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800/60 text-slate-600 dark:text-zinc-300 hover:border-slate-300',
                            )}
                          >
                            {area} m²
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-1 pl-2 border-l border-slate-200/80 dark:border-zinc-700 shrink-0">
                      <select
                        aria-label="Hızlı metrekare durak seçici"
                        value={BUSINESS_AREA_STEPS.includes(m2 as (typeof BUSINESS_AREA_STEPS)[number]) ? m2 : ''}
                        onChange={(e) => {
                          if (e.target.value) setM2(Number(e.target.value));
                        }}
                        className="h-7 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50/80 dark:bg-zinc-800 px-1.5 text-center text-xs font-extrabold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer"
                      >
                        {!BUSINESS_AREA_STEPS.includes(m2 as (typeof BUSINESS_AREA_STEPS)[number]) && (
                          <option value="">{m2} m²</option>
                        )}
                        {BUSINESS_AREA_STEPS.map((stepArea) => (
                          <option key={stepArea} value={stepArea}>
                            {stepArea} m²
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* 3. Yan Yana 2 Sade Kart: Kira Planı & Tadilat Konsept */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
                    {/* Sol Kart: Kira Planı */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 shadow-2xs flex flex-col justify-between gap-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-slate-700 dark:text-zinc-300">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">Tahmini Kira</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setIsCustomRent(!isCustomRent)}
                          className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 cursor-pointer"
                        >
                          <span>{isCustomRent ? 'Endekse Dön' : 'Özel Kira'}</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>

                      {isCustomRent ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            placeholder="Örn: 45000"
                            value={customMonthlyRent}
                            onChange={(e) => setCustomMonthlyRent(e.target.value ? Number(e.target.value) : '')}
                            className="w-full h-9 rounded-xl border border-amber-400 dark:border-amber-600 bg-amber-50/30 dark:bg-zinc-800 px-3 text-sm font-extrabold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                          />
                          <span className="text-xs font-semibold text-slate-500 shrink-0">₺/ay</span>
                        </div>
                      ) : (
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-xl font-black text-slate-900 dark:text-zinc-100 tabular-nums tracking-tight">
                            {formatCurrency(calculationResult.monthlyRent)}
                          </span>
                          <span className="text-xs font-medium text-slate-500">/ ay</span>
                        </div>
                      )}

                      <div className="grid grid-cols-2 p-0.5 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200/70 dark:border-zinc-700 text-[11px]">
                        <div className="py-1 px-2 text-center truncate text-slate-500 dark:text-zinc-400 font-medium">
                          {selectedDistrict}: <strong className="text-slate-700 dark:text-zinc-200 tabular-nums">{getDistrictRentalRate(selectedCity, selectedDistrict)} ₺/m²</strong>
                        </div>
                        <div className="py-1 px-2 rounded-lg bg-white dark:bg-zinc-900 shadow-2xs text-center truncate text-amber-700 dark:text-amber-300 font-bold">
                          Peşinat: <span className="tabular-nums">{formatCurrency(calculationResult.leaseInitialTotal)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Sağ Kart: Tadilat & Konsept */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 shadow-2xs flex flex-col justify-between gap-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Wrench className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">Tahmini Tadilat Gideri</span>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={includeFitout}
                          aria-label="Tadilat ve Konsept Dahil Et"
                          onClick={() => setIncludeFitout(!includeFitout)}
                          className={cn(
                            'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors',
                            includeFitout ? 'bg-amber-500' : 'bg-slate-200 dark:bg-zinc-700',
                          )}
                        >
                          <span
                            className={cn(
                              'pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform',
                              includeFitout ? 'translate-x-4' : 'translate-x-0',
                            )}
                          />
                        </button>
                      </div>

                      <div className={cn('flex items-baseline gap-2 transition-opacity', !includeFitout && 'opacity-45')}>
                        <span className="text-xl font-black text-slate-900 dark:text-zinc-100 tabular-nums tracking-tight">
                          {formatCurrency(calculationResult.fitoutTotal)}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500 truncate">
                          {m2} m² × {formatCurrency(customFitoutRate)}
                        </span>
                      </div>

                      <div className={cn('grid grid-cols-3 p-0.5 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200/70 dark:border-zinc-700 text-[11px]', !includeFitout && 'opacity-50 pointer-events-none')}>
                        {[
                          { id: 'economic' as const, label: 'Ekonomik', mult: 0.75 },
                          { id: 'standard' as const, label: 'Standart', mult: 1 },
                          { id: 'premium' as const, label: 'Premium', mult: 1.35 },
                        ].map((tier) => (
                          <button
                            key={tier.id}
                            type="button"
                            onClick={() => {
                              setFitoutTier(tier.id);
                              setCustomFitoutRate(Math.round((activeTemplate.fitoutCostPerM2 || 3000) * tier.mult));
                            }}
                            className={cn(
                              'py-1 rounded-lg font-bold transition-all cursor-pointer text-center',
                              fitoutTier === tier.id
                                ? 'bg-white dark:bg-zinc-900 text-amber-700 dark:text-amber-300 shadow-2xs'
                                : 'text-slate-500 hover:text-slate-900 dark:hover:text-zinc-200',
                            )}
                          >
                            {tier.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------- */}
              {/* ADIM 3: İLAN KARTI MİMARİSİNDE DEMİRBAŞ & DONANIM LİSTESİ       */}
              {/* --------------------------------------------------------------- */}
              {activeStep === 3 && (
                <div className="my-auto space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 block truncate">
                        Demirbaş ve Ekipman Parkuru
                      </span>
                      <span className="text-[10.5px] text-muted-foreground block truncate">
                        {m2} m² alana göre adetler otomatik hesaplanır.
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="inline-flex items-center rounded-xl bg-slate-100 dark:bg-zinc-800/80 p-0.5 border border-slate-200/80 dark:border-zinc-700 text-[10.5px]">
                        {[
                          { id: 'all' as const, label: 'Tümü' },
                          { id: 'mandatory' as const, label: 'Zorunlu' },
                          { id: 'optional' as const, label: 'Ekstra' },
                        ].map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                              setEquipmentFilter(tab.id);
                              setEquipmentPage(1);
                            }}
                            className={cn(
                              'px-2 py-1 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap',
                              equipmentFilter === tab.id
                                ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-2xs'
                                : 'text-muted-foreground hover:text-foreground',
                            )}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setIsAddingCustomEq(!isAddingCustomEq)}
                        className="h-7 px-2.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-xs gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Ekle</span>
                      </Button>
                    </div>
                  </div>

                  {/* Akıllı Demirbaş Arama & Ekleme */}
                  {isAddingCustomEq && (
                    <div className="p-3 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-500/30 space-y-2 relative">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-950 dark:text-amber-200 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                          <span>Akıllı Demirbaş Tanımla</span>
                        </span>
                        <button type="button" onClick={() => setIsAddingCustomEq(false)} className="text-muted-foreground hover:text-foreground">
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 relative">
                        <div className="sm:col-span-6 relative">
                          <input
                            type="text"
                            placeholder="Ekipman yaz (Örn: masa, klima, tartı, TV)..."
                            value={customEqName}
                            onChange={(e) => {
                              setCustomEqName(e.target.value);
                              setIsSmartSuggestionsOpen(true);
                            }}
                            className="w-full h-8 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2.5 text-xs text-foreground focus:outline-none"
                          />
                          {isSmartSuggestionsOpen && smartSuggestions.length > 0 && (
                            <div className="absolute top-full left-0 right-0 z-30 mt-1 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-xl shadow-xl overflow-hidden divide-y divide-slate-100 dark:divide-zinc-700">
                              {smartSuggestions.map((s) => (
                                <button
                                  key={s.name}
                                  type="button"
                                  onClick={() => handleSelectSmartPreset(s)}
                                  className="w-full p-2 text-left hover:bg-amber-500/10 flex items-center justify-between text-xs"
                                >
                                  <span className="font-bold truncate">{s.name}</span>
                                  <span className="text-amber-600 font-extrabold">{formatCurrency(s.suggestedUnitCost)}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="sm:col-span-3">
                          <input
                            type="number"
                            placeholder="Birim Fiyat..."
                            value={customEqCost}
                            onChange={(e) => setCustomEqCost(e.target.value ? Number(e.target.value) : '')}
                            className="w-full h-8 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 text-xs font-bold text-foreground focus:outline-none"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <Button
                            type="button"
                            size="sm"
                            onClick={handleAddCustomEquipment}
                            className="w-full h-8 rounded-xl text-xs font-bold bg-slate-900 text-white"
                          >
                            Ekle
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 4x4 (16'lı) Kompakt Demirbaş Kart Gridi (Sadece Adım 3'e özgü) */}
                  {(() => {
                    const filteredEqs =
                      equipmentFilter === 'mandatory'
                        ? mandatoryEquipments
                        : equipmentFilter === 'optional'
                        ? comfortEquipments
                        : [...mandatoryEquipments, ...comfortEquipments];
                    const eqPerPage = 12;
                    const totalEqPages = Math.max(1, Math.ceil(filteredEqs.length / eqPerPage));
                    const safeEqPage = Math.min(equipmentPage, totalEqPages);
                    const paginatedEqs = filteredEqs.slice((safeEqPage - 1) * eqPerPage, safeEqPage * eqPerPage);

                    return (
                      <div className="space-y-2.5 min-h-[428px] flex flex-col justify-between">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 content-start min-h-[388px]">
                          {paginatedEqs.map((eq) => {
                            const isMandatory = isEquipmentMandatory(eq);
                            const isActive = isMandatory || eq.selected;

                            return (
                              <div
                                key={eq.id}
                                onClick={() => {
                                  if (!isMandatory) handleToggleEquipment(eq.id);
                                }}
                                className={cn(
                                  'p-2.5 rounded-xl border transition-all flex flex-col justify-between select-none min-h-[124px]',
                                  !isMandatory && 'cursor-pointer',
                                  isMandatory
                                    ? 'border-amber-400/70 bg-amber-50/40 dark:bg-amber-950/20'
                                    : eq.selected
                                    ? 'border-amber-500 bg-amber-50/30 dark:bg-amber-950/15 shadow-2xs'
                                    : 'border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 opacity-65 hover:opacity-100',
                                )}
                              >
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between gap-1">
                                    {isMandatory ? (
                                      <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[9px] font-bold shrink-0">
                                        <Lock className="w-2.5 h-2.5" />
                                        <span>Zorunlu</span>
                                      </span>
                                    ) : (
                                      <span
                                        className={cn(
                                          'w-4 h-4 rounded-full flex items-center justify-center text-[9.5px] font-bold transition-colors shrink-0',
                                          eq.selected
                                            ? 'bg-amber-500 text-white'
                                            : 'bg-slate-100 dark:bg-zinc-800 text-slate-400',
                                        )}
                                      >
                                        ✓
                                      </span>
                                    )}

                                    <span className="px-1 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 text-[9px] font-semibold truncate">
                                      {eq.scalesWithM2 ? `${eq.qty} ${eq.unitLabel}` : eq.unitLabel}
                                    </span>
                                  </div>

                                  <div>
                                    <h4 onMouseEnter={(e) => setTitleIfTruncated(e, eq.name)} className="text-[11px] font-bold text-slate-900 dark:text-zinc-100 leading-tight line-clamp-2">
                                      {eq.name}
                                    </h4>
                                    <span className="text-[9.5px] text-muted-foreground block truncate mt-0.5">
                                      {formatCurrency(eq.unitCost)} / {eq.unitLabel}
                                    </span>
                                  </div>
                                </div>

                                <div className="pt-1.5 mt-1.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1">
                                  <span className="text-[10.5px] font-extrabold text-amber-700 dark:text-amber-400 tabular-nums truncate">
                                    {formatCurrency(isActive ? eq.unitCost * eq.qty : 0)}
                                  </span>

                                  <div
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0.5 shrink-0"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateEquipmentQty(eq.id, -1)}
                                      disabled={isMandatory ? eq.qty <= Math.max(1, eq.minQty) : eq.qty <= 0}
                                      className="w-4 h-4 rounded text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center disabled:opacity-30 cursor-pointer"
                                    >
                                      <Minus className="w-2.5 h-2.5" />
                                    </button>
                                    <span className="w-4 text-center font-bold text-[10px] tabular-nums">{eq.qty}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateEquipmentQty(eq.id, 1)}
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

                        {totalEqPages > 1 && (
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[11px] text-muted-foreground font-medium">
                              Sayfa {safeEqPage} / {totalEqPages} ({filteredEqs.length} Ekipman)
                            </span>
                            <div className="flex items-center gap-1.5">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={safeEqPage <= 1}
                                onClick={() => setEquipmentPage((p) => Math.max(1, p - 1))}
                                className="h-7 px-2 text-xs cursor-pointer"
                              >
                                <ChevronLeft className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={safeEqPage >= totalEqPages}
                                onClick={() => setEquipmentPage((p) => Math.min(totalEqPages, p + 1))}
                                className="h-7 px-2 text-xs cursor-pointer"
                              >
                                <ChevronRight className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* --------------------------------------------------------------- */}
              {/* ADIM 4: BİRLEŞİK STOK, EKİP, RUHSAT VE GİDERLER                 */}
              {/* --------------------------------------------------------------- */}
              {activeStep === 4 && (
                <div className="my-auto space-y-2.5">
                  {/* 1. Üst Satır: İlk Stok & Emtia + İşletme Sermayesi Güvence Fonu */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {/* Sol Kart: İlk Stok & Emtia */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 shadow-2xs flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <PackageCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                            İlk Stok ve Emtia
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {includeInventory && (
                            <button
                              type="button"
                              onClick={() => setIsCustomInventory(!isCustomInventory)}
                              className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:text-amber-700 cursor-pointer"
                            >
                              <span>{isCustomInventory ? 'Önerilen' : 'Özel Tutar'}</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            role="switch"
                            aria-checked={includeInventory}
                            aria-label="İlk stok alımını bütçeye dahil et"
                            onClick={() => setIncludeInventory(!includeInventory)}
                            className={cn(
                              'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors',
                              includeInventory ? 'bg-amber-500' : 'bg-slate-200 dark:bg-zinc-700',
                            )}
                          >
                            <span
                              className={cn(
                                'pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-xs transform transition-transform',
                                includeInventory ? 'translate-x-4' : 'translate-x-0',
                              )}
                            />
                          </button>
                        </div>
                      </div>

                      {includeInventory && isCustomInventory ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            placeholder="Örn: 150000"
                            value={customInventoryCost}
                            onChange={(e) => setCustomInventoryCost(e.target.value ? Number(e.target.value) : '')}
                            className="w-full h-8 rounded-xl border border-amber-400 dark:border-amber-600 bg-amber-50/30 dark:bg-zinc-800 px-2.5 text-sm font-extrabold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                          />
                          <span className="text-xs font-semibold text-slate-500 shrink-0">₺</span>
                        </div>
                      ) : (
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            className={cn(
                              'text-xl font-black tabular-nums tracking-tight',
                              includeInventory ? 'text-slate-900 dark:text-zinc-100' : 'text-slate-400 line-through',
                            )}
                          >
                            {formatCurrency(calculationResult.initialInventoryTotal)}
                          </span>
                          <span className="text-[10.5px] font-semibold text-slate-400 truncate">
                            Açılış mal paketi
                          </span>
                        </div>
                      )}

                      {activeTemplate.softwareLicenseCost ? (
                        <button
                          type="button"
                          onClick={() => setIncludeSoftwareLicense(!includeSoftwareLicense)}
                          className={cn(
                            'w-full px-2.5 py-1.5 rounded-xl border text-[11px] flex items-center justify-between gap-2 transition-colors cursor-pointer',
                            includeSoftwareLicense
                              ? 'bg-slate-50 dark:bg-zinc-800/80 border-slate-200 dark:border-zinc-700 text-slate-800 dark:text-zinc-200'
                              : 'bg-white dark:bg-zinc-900 border-slate-200/70 dark:border-zinc-800 text-slate-400',
                          )}
                        >
                          <span className="flex items-center gap-1.5 font-semibold truncate">
                            <Laptop className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{activeTemplate.softwareLicenseCost.name}</span>
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0 font-bold tabular-nums">
                            <span>{formatCurrency(activeTemplate.softwareLicenseCost.annual)}</span>
                            <span
                              className={cn(
                                'w-4 h-4 rounded-full flex items-center justify-center text-[9.5px] font-bold',
                                includeSoftwareLicense
                                  ? 'bg-amber-500 text-white'
                                  : 'bg-slate-100 dark:bg-zinc-800 text-slate-400',
                              )}
                            >
                              ✓
                            </span>
                          </span>
                        </button>
                      ) : (
                        <p className="text-[10.5px] text-slate-500 dark:text-zinc-400 truncate">
                          {activeTemplate.initialInventoryDescription}
                        </p>
                      )}
                    </div>

                    {/* Sağ Kart: Aylık Gider Yedeği (Kira, Maaş & Fatura) */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 shadow-2xs flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                            Aylık Gider Yedeği
                          </span>
                        </div>
                        <span className="text-[10.5px] font-semibold text-slate-400">
                          Kira, maaş & fatura
                        </span>
                      </div>

                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xl font-black text-slate-900 dark:text-zinc-100 tabular-nums tracking-tight">
                          {formatCurrency(calculationResult.workingCapitalReserve)}
                        </span>
                        <span className="text-xs font-medium text-slate-500">/ {workingCapitalMonths} ay</span>
                      </div>

                      <div className="grid grid-cols-4 p-0.5 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200/70 dark:border-zinc-700 text-[11px]">
                        {[1, 2, 3, 6].map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setWorkingCapitalMonths(m)}
                            className={cn(
                              'py-1 rounded-lg font-bold transition-all cursor-pointer',
                              workingCapitalMonths === m
                                ? 'bg-white dark:bg-zinc-900 text-amber-700 dark:text-amber-300 shadow-2xs'
                                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200',
                            )}
                          >
                            {m} Ay
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 2. Orta Satır: Personel Kadrosu + Resmi Ruhsat & Harçlar */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {/* Sol Kart: Personel Kadrosu */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 shadow-2xs flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100 dark:border-zinc-800">
                        <div className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                            Personel Kadrosu
                          </span>
                        </div>
                        <span className="text-[11px] font-extrabold text-amber-700 dark:text-amber-400 tabular-nums">
                          {formatCurrency(calculationResult.monthlyStaffCost)} / ay
                        </span>
                      </div>

                      <div className="space-y-1.5 max-h-[184px] overflow-y-auto pr-0.5 scrollbar-thin">
                        {staffList.map((st, idx) => {
                          const isSelfOwner = st.count === 0 && st.allowOwnerFulfillment;
                          const isHardLockedStaff = Boolean(st.isMandatory && !st.allowOwnerFulfillment);
                          const minStaffCount = isHardLockedStaff ? 1 : 0;
                          return (
                            <div
                              key={st.role}
                              className={cn(
                                'px-2.5 py-2 rounded-xl border transition-colors space-y-1.5',
                                isSelfOwner
                                  ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60'
                                  : isHardLockedStaff
                                  ? 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-300/70 dark:border-amber-800/60'
                                  : 'bg-slate-50/60 dark:bg-zinc-800/40 border-slate-200/70 dark:border-zinc-800',
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <h4 className="text-[11.5px] font-bold text-slate-900 dark:text-zinc-100 truncate leading-tight">
                                      {st.role}
                                    </h4>
                                    {st.isMandatory && (
                                      <span
                                        title="Mevzuat gereği zorunlu kadro"
                                        className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[9px] font-bold shrink-0"
                                      >
                                        <Lock className="w-2.5 h-2.5" />
                                        <span>Zorunlu</span>
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[10px] text-slate-500 dark:text-zinc-400 tabular-nums block">
                                    İşveren: {formatCurrency(Math.round(st.avgSalary * 1.48))}
                                  </span>
                                </div>

                                <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateStaffCount(idx, -1)}
                                    disabled={st.count <= minStaffCount}
                                    className="w-5 h-5 rounded-md text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                  >
                                    <Minus className="w-2.5 h-2.5" />
                                  </button>
                                  <span className="w-5 text-center text-[11px] font-extrabold tabular-nums">
                                    {st.count}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateStaffCount(idx, 1)}
                                    className="w-5 h-5 rounded-md text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center justify-center cursor-pointer"
                                  >
                                    <Plus className="w-2.5 h-2.5" />
                                  </button>
                                </div>
                              </div>

                              {st.allowOwnerFulfillment && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleStaffOwner(idx)}
                                  className={cn(
                                    'w-full px-2 py-1 rounded-lg text-[10px] font-bold text-left flex items-center gap-1.5 transition-colors cursor-pointer',
                                    isSelfOwner
                                      ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                                      : 'bg-white dark:bg-zinc-900/80 text-slate-500 dark:text-zinc-400 border border-slate-200/70 dark:border-zinc-700 hover:text-slate-800',
                                  )}
                                >
                                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                                  <span className="truncate">
                                    {isSelfOwner ? 'Kendim yürüteceğim (₺0)' : 'Bu görevi kendim yürüteceğim'}
                                  </span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Sağ Kart: Resmi Ruhsat & Harçlar */}
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 shadow-2xs flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100 dark:border-zinc-800">
                        <div className="flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-slate-400" />
                          <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                            Ruhsat ve Harçlar
                          </span>
                        </div>
                        <span className="text-[11px] font-extrabold text-slate-900 dark:text-zinc-100 tabular-nums">
                          {formatCurrency(calculationResult.legalFeesTotal)}
                        </span>
                      </div>

                      <div className="flex-1 flex flex-col justify-center space-y-1.5 max-h-[184px] overflow-y-auto pr-0.5 scrollbar-thin">
                        {legalFeesList.map((fee, idx) => {
                          const isFeeMandatory = fee.isMandatory !== false;
                          const isFeeActive = isFeeMandatory || fee.selected;
                          return (
                            <div
                              key={fee.name}
                              role={isFeeMandatory ? undefined : 'button'}
                              tabIndex={isFeeMandatory ? undefined : 0}
                              onClick={() => {
                                if (!isFeeMandatory) handleToggleLegalFee(idx);
                              }}
                              onKeyDown={(e) => {
                                if (!isFeeMandatory && (e.key === 'Enter' || e.key === ' ')) {
                                  e.preventDefault();
                                  handleToggleLegalFee(idx);
                                }
                              }}
                              className={cn(
                                'w-full px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 text-left transition-all',
                                isFeeMandatory
                                  ? 'bg-amber-50/40 dark:bg-amber-950/15 border-amber-300/70 dark:border-amber-800/50 cursor-default'
                                  : isFeeActive
                                  ? 'bg-slate-50/70 dark:bg-zinc-800/50 border-slate-200 dark:border-zinc-700 cursor-pointer'
                                  : 'bg-white dark:bg-zinc-900/40 border-slate-200/60 dark:border-zinc-800 opacity-60 hover:opacity-100 cursor-pointer',
                              )}
                            >
                              <div className="flex items-center gap-2 min-w-0 flex-1">
                                <span
                                  className={cn(
                                    'w-4 h-4 rounded-full flex items-center justify-center text-[9.5px] font-bold shrink-0 transition-colors',
                                    isFeeActive
                                      ? 'bg-amber-500 text-white'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-400',
                                  )}
                                >
                                  {isFeeMandatory ? <Lock className="w-2.5 h-2.5" /> : '✓'}
                                </span>
                                <span onMouseEnter={(e) => setTitleIfTruncated(e, fee.name)} className="text-[11.5px] font-bold truncate text-slate-800 dark:text-zinc-200">
                                  {fee.name}
                                </span>
                              </div>
                              <span className="text-[11.5px] font-extrabold text-slate-900 dark:text-zinc-100 tabular-nums shrink-0">
                                {formatCurrency(fee.cost)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* 3. Alt Satır: İlk Kurulum Kalemleri Kompakt Özeti */}
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 shadow-2xs space-y-2.5">
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100 dark:border-zinc-800">
                      <div className="flex items-center gap-1.5">
                        <Calculator className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                          İlk Kurulum Kalemleri Özeti
                        </span>
                      </div>
                      <span className="text-xs font-black text-amber-700 dark:text-amber-400 tabular-nums">
                        Toplam: {formatCurrency(calculationResult.totalInitialInvestment)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[
                        { label: 'Demirbaş & Donanım', value: calculationResult.equipmentTotal },
                        { label: 'İlk Stok & Emtia', value: calculationResult.initialInventoryTotal },
                        { label: 'Kira Peşinatı', value: calculationResult.leaseInitialTotal },
                        { label: `Tadilat (${m2} m²)`, value: calculationResult.fitoutTotal },
                        {
                          label: 'Ruhsat & Yazılım',
                          value: calculationResult.legalFeesTotal + calculationResult.softwareLicenseInitial,
                        },
                        {
                          label: `Gider Yedeği (${workingCapitalMonths} Ay)`,
                          value: calculationResult.workingCapitalReserve,
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-50/80 dark:bg-zinc-800/50 border border-slate-200/60 dark:border-zinc-800 flex items-center justify-between gap-1.5"
                        >
                          <span className="text-[10.5px] font-medium text-slate-500 dark:text-zinc-400 truncate">
                            {item.label}
                          </span>
                          <span className="text-[11px] font-extrabold text-slate-900 dark:text-zinc-100 tabular-nums shrink-0">
                            {formatCurrency(item.value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------- */}
              {/* ADIM 5: GELİR & CİRO MODELİ & AMORTİSMAN SİMÜLASYONU            */}
              {/* --------------------------------------------------------------- */}
              {activeStep === 5 && (
                <div className="my-auto space-y-3">
                  {/* Gelir Modeli İnteraktif Kontrolleri */}
                  <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-slate-50 to-slate-100/50 dark:from-emerald-950/30 dark:via-zinc-800/40 dark:to-zinc-800/20 border border-emerald-500/30 space-y-3 shadow-xs">
                    
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
                          <TrendingUp className="w-4 h-4 text-emerald-600" />
                          <span>{activeTemplate.name} — Gelir Modeli Simülatörü</span>
                        </h4>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {activeTemplate.revenueModel?.description || 'Hacim, fiyat ve kâr marjı simülasyonu.'}
                        </p>
                      </div>

                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-900 dark:text-emerald-300 shrink-0">
                        Brüt Kar Marjı: %{calculationResult.revenueProjection.grossMarginPercent}
                      </span>
                    </div>

                    {/* Bölgesel Ekonomik Kalibrasyon ve 3 Senaryo Seçici */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1.5 border-t border-emerald-200/50 dark:border-emerald-900/40">
                      <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-emerald-900/90 dark:text-emerald-300 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">
                          {selectedCity} / {selectedDistrict} ({calculationResult.revenueProjection.regionalTierLabel} · Talep %{calculationResult.revenueProjection.regionalVolumeIndexPercent} · Fiyat %{calculationResult.revenueProjection.regionalPriceIndexPercent})
                        </span>
                      </div>

                      <div className="inline-flex items-center rounded-lg bg-white/80 dark:bg-zinc-900/70 p-0.5 border border-emerald-200/70 dark:border-emerald-900/50 shrink-0">
                        {REVENUE_SCENARIOS.map((sc) => {
                          const active = revenueScenario === sc.key && customDailyVolume === null;
                          return (
                            <button
                              key={sc.key}
                              type="button"
                              onClick={() => {
                                setRevenueScenario(sc.key);
                                setCustomDailyVolume(null);
                              }}
                              className={cn(
                                'px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer whitespace-nowrap',
                                active
                                  ? 'bg-emerald-600 text-white shadow-2xs'
                                  : 'text-slate-600 dark:text-zinc-400 hover:text-emerald-700 dark:hover:text-emerald-300',
                              )}
                            >
                              {sc.shortLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 1. Hacim / Üye / Müşteri Slider'ı */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800 dark:text-zinc-200">
                          {activeTemplate.revenueModel?.volumeLabel || 'Hedeflenen İşlem Hacmi'}:
                        </span>
                        <span className="font-black text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                          {calculationResult.revenueProjection.currentVolume} {activeTemplate.revenueModel?.unitLabel || 'Adet'} {activeTemplate.revenueModel?.periodType === 'monthly' ? '/ Ay' : '/ Gün'}
                        </span>
                      </div>

                      <input
                        type="range"
                        min={calculationResult.revenueProjection.minVolume}
                        max={calculationResult.revenueProjection.maxVolume}
                        step={calculationResult.revenueProjection.stepVolume}
                        value={calculationResult.revenueProjection.currentVolume}
                        onChange={(e) => setCustomDailyVolume(Number(e.target.value))}
                        className="w-full h-2 bg-emerald-200 dark:bg-emerald-950 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                      />
                    </div>

                    {/* 2. Ortalama Ücret / Sepet Tutarı */}
                    <div className="flex items-center justify-between pt-1 border-t border-emerald-200/50 dark:border-emerald-900/40 text-xs">
                      <span className="font-bold text-slate-800 dark:text-zinc-200">
                        {activeTemplate.revenueModel?.priceLabel || 'Ortalama Birim Tutar'}:
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          value={calculationResult.revenueProjection.avgTicketPrice}
                          onChange={(e) => setCustomAvgTicketPrice(e.target.value ? Number(e.target.value) : null)}
                          className="w-24 h-7 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-zinc-800 px-2 text-xs font-bold text-center text-foreground"
                        />
                        <span className="font-bold text-muted-foreground">₺</span>
                      </div>
                    </div>

                    {/* 3. Hesaplama Formülü İpucu Rozeti */}
                    <div className="pt-2 border-t border-emerald-200/50 dark:border-emerald-900/40 flex items-center justify-between text-[11px] text-emerald-900 dark:text-emerald-300 font-medium">
                      <span className="flex items-center gap-1">
                        💡 <strong className="font-bold">Hesaplama:</strong>
                        {activeTemplate.revenueModel?.periodType === 'monthly' ? (
                          <span>
                            {calculationResult.revenueProjection.currentVolume} Aktif {activeTemplate.revenueModel.unitLabel} × {formatCurrency(calculationResult.revenueProjection.avgTicketPrice)}
                          </span>
                        ) : (
                          <span>
                            {calculationResult.revenueProjection.currentVolume} {activeTemplate.revenueModel?.unitLabel || 'Müşteri'}/Gün × {activeTemplate.revenueModel?.daysPerMonth || 26} Gün × {formatCurrency(calculationResult.revenueProjection.avgTicketPrice)}
                          </span>
                        )}
                      </span>
                      <span className="font-black text-emerald-800 dark:text-emerald-200">
                        = {formatCurrency(calculationResult.revenueProjection.monthlyGrossRevenue)} Ciro / Ay
                      </span>
                    </div>
                  </div>

                  {/* 4'lü Gelir Göstergeleri */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 text-center">
                      <span className="text-[10px] font-semibold text-muted-foreground block">Günlük Ciro</span>
                      <span className="text-xs font-black text-slate-900 dark:text-zinc-100 mt-0.5 block tabular-nums">
                        {formatCurrency(
                          Math.round(
                            calculationResult.revenueProjection.monthlyGrossRevenue /
                              (activeTemplate.revenueModel?.periodType === 'monthly'
                                ? 30
                                : activeTemplate.revenueModel?.daysPerMonth || 26),
                          ),
                        )}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 text-center">
                      <span className="text-[10px] font-semibold text-muted-foreground block">Aylık Brüt Ciro</span>
                      <span className="text-xs font-black text-slate-900 dark:text-zinc-100 mt-0.5 block tabular-nums">
                        {formatCurrency(calculationResult.revenueProjection.monthlyGrossRevenue)}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-800/80 border border-slate-200 dark:border-zinc-700 text-center">
                      <span className="text-[10px] font-semibold text-muted-foreground block">Aylık Sabit Gider</span>
                      <span className="text-xs font-black text-rose-600 dark:text-rose-400 mt-0.5 block tabular-nums">
                        {formatCurrency(calculationResult.monthlyOperatingCost)}
                      </span>
                    </div>

                    {/* 4. Aylık Net Kâr / Net Zarar Kartı */}
                    {(() => {
                      const isPositive = calculationResult.revenueProjection.monthlyNetProfit >= 0;
                      return (
                        <div
                          className={cn(
                            'p-2.5 rounded-xl border text-center transition-all',
                            isPositive
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
                              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800'
                          )}
                        >
                          <span
                            className={cn(
                              'text-[10px] font-bold block',
                              isPositive ? 'text-emerald-900 dark:text-emerald-300' : 'text-rose-900 dark:text-rose-300'
                            )}
                          >
                            {isPositive ? 'Aylık Net Kâr' : 'Aylık Net Zarar'}
                          </span>
                          <span
                            className={cn(
                              'text-xs font-black mt-0.5 block tabular-nums',
                              isPositive ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600 dark:text-rose-400'
                            )}
                          >
                            {formatCurrency(calculationResult.revenueProjection.monthlyNetProfit)}
                          </span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* 4. Amortisman ve Yatırım Geri Dönüş Çubuğu */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-700/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                        <span>Yatırımın Kendini Amorti Etme Süresi</span>
                      </span>
                      <span className="font-black text-amber-600 dark:text-amber-400 text-sm">
                        {calculationResult.revenueProjection.isProfitable
                          ? `${calculationResult.revenueProjection.paybackMonths} Ay`
                          : 'Kârlılık Eşiği Altında'}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2 w-full bg-slate-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-500',
                          calculationResult.revenueProjection.paybackMonths <= 12
                            ? 'bg-emerald-500'
                            : calculationResult.revenueProjection.paybackMonths <= 24
                            ? 'bg-amber-500'
                            : 'bg-blue-500'
                        )}
                        style={{
                          width: `${Math.min(100, Math.max(15, 100 - (calculationResult.revenueProjection.paybackMonths * 2.5)))}%`
                        }}
                      />
                    </div>

                    <p className="text-[10.5px] text-muted-foreground leading-tight">
                      {calculationResult.revenueProjection.isProfitable
                        ? `🎉 Belirlediğiniz bu ciro ve marj seviyesinde, toplam ${formatCurrency(calculationResult.totalInitialInvestment)} tutarındaki ilk kurulum yatırımınız yaklaşık ${calculationResult.revenueProjection.paybackMonths} ay içerisinde tamamen karşılanır.`
                        : `⚠️ Aylık net kâr sağlayabilmek için günlük işlem adedini veya sepet tutarını artırabilirsiniz.`}
                    </p>
                  </div>

                </div>
              )}
            </div>
          )}

            {/* 3. Alt Bar: İlerleme Çubuğu & Buton Grubu */}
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
                {STEPS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStep(s.id)}
                    className={cn(
                      'h-1.5 rounded-full transition-all cursor-pointer',
                      activeStep === s.id
                        ? 'w-6 bg-amber-500'
                        : activeStep > s.id
                        ? 'w-3 bg-emerald-500'
                        : 'w-1.5 bg-slate-200 dark:bg-zinc-700'
                    )}
                    aria-label={`Adım ${s.id}`}
                  />
                ))}
              </div>

              {activeStep < STEPS.length ? (
                <div className={cn('relative rounded-xl', tour.hl('next'))}>
                <GuidedTourHint tour={tour} step="next" className="absolute -top-7 right-0 z-20" />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    if (hasChosenSector) {
                      setActiveStep((prev) => Math.min(STEPS.length, prev + 1));
                    } else {
                      triggerSectorBlink();
                    }
                  }}
                  className="h-8 px-4 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-xs gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <span>
                    {!hasChosenSector
                      ? 'Devam için Sektör Seçin'
                      : `${STEPS[activeStep]?.label || 'Sonraki'} Adımına Geç`}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
                </div>
              ) : (
                <div className="w-[96px]" aria-hidden="true" />
              )}
            </div>

          </div>

          {/* ===================================================================== */}
          {/* C. SAĞ SÜTUN: MEVZUAT, CANLI BÜTÇE & AKSİYON (~340px - lg:col-span-3) */}
          {/* ===================================================================== */}
          <div className="lg:col-span-3 flex flex-col justify-between space-y-3.5 border-t lg:border-t-0 lg:border-l border-slate-200/70 dark:border-zinc-800/80 pt-4 lg:pt-0 lg:pl-5">
            <div className="space-y-3 flex-1 flex flex-col justify-center">
              
              {/* 1. YAPAY ZEKA FİZİBİLİTE PUANI (Adım 1–4: Aşamalı İlerleme · Adım 5: Gerçek Hesaplanan Skor) */}
              {(() => {
                const isFinalStep = activeStep === STEPS.length;
                const rev = calculationResult.revenueProjection;
                const stepCompletionPct = Math.round((activeStep / STEPS.length) * 100);

                // Adım 7'de kullanıcının gerçek verilerine göre dinamik fizibilite skoru ve sermaye yeterliliği hesapla
                let dynamicScore = 4.2;
                if (rev.isProfitable) {
                  if (rev.paybackMonths <= 10) dynamicScore = 9.3;
                  else if (rev.paybackMonths <= 15) dynamicScore = 8.7;
                  else if (rev.paybackMonths <= 22) dynamicScore = 7.9;
                  else if (rev.paybackMonths <= 32) dynamicScore = 6.9;
                  else dynamicScore = 5.8;
                }
                const mandatoryCovered =
                  mandatoryEquipments.length === 0 ||
                  mandatoryEquipments.every((eq) => eq.selected);
                const workingCapBonus = workingCapitalMonths >= 3 ? 0.3 : workingCapitalMonths >= 2 ? 0.1 : -0.3;
                const finalScore = Math.min(9.8, Math.max(3.2, Number((dynamicScore + workingCapBonus).toFixed(1))));

                const capitalAdequacyPct = Math.min(
                  98,
                  Math.max(
                    45,
                    Math.round(
                      (mandatoryCovered ? 45 : 25) +
                        Math.min(35, workingCapitalMonths * 11) +
                        (rev.isProfitable ? 18 : 4),
                    ),
                  ),
                );

                const scoreBadgeLabel =
                  finalScore >= 8.4
                    ? 'Yüksek Yatırım Verimliliği'
                    : finalScore >= 7.0
                      ? 'Dengeli Yatırım Profili'
                      : finalScore >= 5.5
                        ? 'Dikkatli Planlama Gerekir'
                        : 'Revizyon Önerilir';

                return (
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-amber-500/15 via-amber-500/5 to-slate-50 dark:to-zinc-900 border border-amber-500/30 space-y-2.5 overflow-hidden">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                        <span className="text-xs font-bold text-amber-900 dark:text-amber-300 truncate">
                          AI Fizibilite ve Bütçe Skoru
                        </span>
                      </div>
                      {!isFinalStep && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-200 shrink-0">
                          Taslak
                        </span>
                      )}
                    </div>

                    {isFinalStep ? (
                      <>
                        <div className="flex items-center justify-between gap-1.5 min-w-0">
                          <div className="flex items-baseline gap-1 shrink-0">
                            <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                              {finalScore.toFixed(1)}
                            </span>
                            <span className="text-xs text-muted-foreground font-semibold">/ 10</span>
                          </div>
                          <span className="text-[10.5px] font-bold px-2 py-1 rounded-full bg-amber-500/20 border border-amber-500/35 text-amber-900 dark:text-amber-200 text-center leading-tight">
                            {scoreBadgeLabel}
                          </span>
                        </div>

                        <div className="space-y-1 pt-1.5 border-t border-amber-500/20 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-700 dark:text-zinc-300">Sermaye Yeterlilik Endeksi</span>
                            <span className="font-bold text-slate-900 dark:text-white">%{capitalAdequacyPct}</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-200/80 dark:bg-zinc-800 rounded-full overflow-hidden">
                            <div
                              className={cn(
                                'h-full rounded-full transition-all duration-300',
                                capitalAdequacyPct >= 75 ? 'bg-emerald-500' : 'bg-amber-500',
                              )}
                              style={{ width: `${capitalAdequacyPct}%` }}
                            />
                          </div>
                          <p className="text-[10.5px] font-medium text-muted-foreground leading-snug pt-0.5">
                            {rev.isProfitable
                              ? `${selectedCity} / ${selectedDistrict} verilerine göre ${rev.paybackMonths} ayda geri dönüş öngörülür.`
                              : 'Mevcut hacim sabit gideri karşılamıyor; ciro veya gider kalemlerini optimize edin.'}
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-800 dark:text-zinc-100">
                            {hasChosenSector
                              ? `Adım ${activeStep} / ${STEPS.length} Tamamlanıyor`
                              : 'Sektör Seçimi Bekleniyor'}
                          </span>
                          <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                            %{hasChosenSector ? stepCompletionPct : 0}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200/80 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-amber-500 transition-all duration-300"
                            style={{ width: `${hasChosenSector ? stepCompletionPct : 0}%` }}
                          />
                        </div>
                        <p className="text-[10.5px] font-medium text-muted-foreground leading-snug">
                          {hasChosenSector
                            ? `${STEPS.length} adım tamamlandığında kira, ekipman, ekip ve gelir verilerinize göre gerçek fizibilite skoru hesaplanır.`
                            : 'Başlamak için ortadaki listeden kurmak istediğiniz sektörü seçin.'}
                        </p>
                      </>
                    )}
                  </div>
                );
              })()}

              {/* 2. 2026 MEVZUAT & SERMAYE ŞARTI KARTI */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Scale className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                      2026 Mevzuat Şartı
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-800 dark:text-blue-300">
                    Resmi Tebliğ
                  </span>
                </div>

                <p className="text-[10.5px] text-muted-foreground leading-tight">
                  {hasChosenSector
                    ? `${activeTemplate.legalBasis} · ${getCompanyEntityConfig(selectedCompanyType).label}`
                    : 'Sektör seçildiğinde ilgili mevzuat dayanağı ve asgari sermaye bilgisi gösterilir.'}
                </p>

                <div className="pt-1.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted-foreground font-medium truncate">Asgari Sermaye:</span>
                  <span className="font-black text-blue-900 dark:text-blue-300 whitespace-nowrap tabular-nums text-right shrink-0">
                    {!hasChosenSector
                      ? '—'
                      : calculationResult.statutoryCapital > 0
                        ? formatCurrency(calculationResult.statutoryCapital)
                        : 'Sermaye Şartı Yok'}
                  </span>
                </div>
              </div>

              {/* 3. CANLI BÜTÇE ÖZETİ KARTI (Adım 1–4: Taslak · Adım 5: Final Özet) */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 uppercase tracking-wider">
                    Finansal Özet
                  </span>
                  <span
                    className={cn(
                      'text-[10px] font-bold px-2 py-0.5 rounded-md',
                      activeStep === STEPS.length
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
                    )}
                  >
                    {activeStep === STEPS.length ? 'Final Özet' : 'Taslak'}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground truncate">
                      {activeStep === STEPS.length ? 'İlk Kurulum Yatırımı:' : 'Taslak Kurulum:'}
                    </span>
                    <span className="font-black text-slate-900 dark:text-zinc-100 whitespace-nowrap tabular-nums text-right shrink-0">
                      {hasChosenSector ? formatCurrency(calculationResult.totalInitialInvestment) : '—'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground truncate">
                      {activeStep === STEPS.length ? 'Aylık Sabit Gider:' : 'Taslak Aylık Gider:'}
                    </span>
                    <span className="font-bold text-rose-600 dark:text-rose-400 whitespace-nowrap tabular-nums text-right shrink-0">
                      {hasChosenSector ? `${formatCurrency(calculationResult.monthlyOperatingCost)} / Ay` : '—'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-1">
                    <span className="text-muted-foreground truncate">
                      {activeStep === STEPS.length ? 'Tahmini Amortisman:' : 'Geri Dönüş:'}
                    </span>
                    <span
                      className={cn(
                        'font-bold whitespace-nowrap tabular-nums text-right shrink-0',
                        !hasChosenSector
                          ? 'text-slate-500 dark:text-zinc-400 text-[11px]'
                          : activeStep === STEPS.length
                            ? calculationResult.revenueProjection.isProfitable
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-500 dark:text-zinc-400 text-[11px]',
                      )}
                    >
                      {!hasChosenSector
                        ? 'Sektör bekleniyor'
                        : activeStep === STEPS.length
                          ? calculationResult.revenueProjection.isProfitable
                            ? `${calculationResult.revenueProjection.paybackMonths} Ay`
                            : 'Revizyon Gerekir'
                          : "Adım 5'te"}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Aksiyon Butonları */}
            <div className="space-y-2 pt-1">
              {activeStep === STEPS.length && (
                <Button
                  type="button"
                  onClick={() => setIsPdfModalOpen(true)}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-xs sm:text-sm font-bold text-slate-950 text-center flex items-center justify-center gap-2 shadow-xs shadow-amber-500/20"
                >
                  <FileDown className="w-4 h-4" />
                  <span>Detaylı Fizibilite PDF İndir</span>
                </Button>
              )}

              <Button
                asChild
                variant="outline"
                className="w-full h-9 rounded-xl text-xs font-bold border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 gap-1.5"
              >
                <Link href="/kategori/hizmetler" title="Kurulum için Usta Bul">
                  <Wrench className="w-3.5 h-3.5 text-amber-500" />
                  <span>Kurulum için Usta Bul</span>
                </Link>
              </Button>
            </div>
          </div>

        </div>

      </div>

      {/* ========================================================================= */}
      {/* 3. RESMİ FİZİBİLİTE & GELİR MODELİ RAPORU A4 PDF / PRINT MODALI          */}
      {/* ========================================================================= */}
      {isPdfModalOpen && activeStep === STEPS.length && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto print:max-w-none print:p-0 print:border-none print:shadow-none">
            
            {/* Modal Üst Bar */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-zinc-800 print:hidden">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{activeTemplate.emoji}</span>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-zinc-100">
                    {activeTemplate.name} — Kurulum ve Gelir Fizibilite Raporu
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedCity} • {selectedDistrict} | Girişimbee Bütçe Robotu
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={handlePrint}
                  className="h-8 px-3 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Yazdır / PDF Kaydet</span>
                </Button>
                <button
                  type="button"
                  onClick={() => setIsPdfModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* RAPOR BASKI GÖVDESİ */}
            <div id="print-content" className="space-y-6 text-slate-900 dark:text-zinc-100">
              
              {/* Başlık ve Antet */}
              <div className="flex items-start justify-between border-b border-slate-200 dark:border-zinc-700 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-3xl">{activeTemplate.emoji}</span>
                    <div>
                      <h2 className="text-xl font-black text-slate-900 dark:text-zinc-100">
                        {activeTemplate.name}
                      </h2>
                      <p className="text-xs text-amber-600 dark:text-amber-400 font-bold">
                        {activeTemplate.categoryGroup} • {m2} m² İşletme Alanı
                      </p>
                    </div>
                  </div>
                </div>

                <div className="text-right text-xs">
                  <span className="font-extrabold text-amber-500 block text-sm">GİRİŞİMBEE</span>
                  <span className="text-muted-foreground block">Akıllı Kurulum ve Gelir Fizibilitesi</span>
                  <span className="text-muted-foreground block">{new Date().toLocaleDateString('tr-TR')}</span>
                </div>
              </div>

              {/* Temel Özet Göstergeleri */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40">
                  <span className="text-[10.5px] font-bold uppercase text-amber-800 dark:text-amber-300 block">İlk Kurulum Yatırımı</span>
                  <span className="text-lg font-black text-amber-900 dark:text-amber-100 mt-1 block">
                    {formatCurrency(calculationResult.totalInitialInvestment)}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/40">
                  <span className="text-[10.5px] font-bold uppercase text-rose-800 dark:text-rose-300 block">Aylık Sabit İşletme Gideri</span>
                  <span className="text-lg font-black text-rose-900 dark:text-rose-100 mt-1 block">
                    {formatCurrency(calculationResult.monthlyOperatingCost)} / Ay
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40">
                  <span className="text-[10.5px] font-bold uppercase text-emerald-800 dark:text-emerald-300 block">Amortisman Süresi</span>
                  <span className="text-lg font-black text-emerald-900 dark:text-emerald-100 mt-1 block">
                    {calculationResult.revenueProjection.isProfitable
                      ? `${calculationResult.revenueProjection.paybackMonths} Ay`
                      : 'Kârlılık Eşiği Altında'}
                  </span>
                </div>
              </div>

              {/* Gelir ve Ciro Modeli Tablosu */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 space-y-2 text-xs">
                <h4 className="font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                  Gelir ve Nakit Akışı Projeksiyonu
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <div>
                    <span className="text-muted-foreground block text-[10.5px]">
                      {activeTemplate.revenueModel?.periodType === 'monthly' ? 'Aylık Portföy:' : 'Günlük Hacim:'}
                    </span>
                    <span className="font-bold">
                      {calculationResult.revenueProjection.currentVolume} {activeTemplate.revenueModel?.unitLabel}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10.5px]">
                      {activeTemplate.revenueModel?.periodType === 'monthly' ? 'Aylık Ücret:' : 'Ort. Sepet:'}
                    </span>
                    <span className="font-bold">{formatCurrency(calculationResult.revenueProjection.avgTicketPrice)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10.5px]">Aylık Brüt Ciro:</span>
                    <span className="font-bold">{formatCurrency(calculationResult.revenueProjection.monthlyGrossRevenue)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10.5px]">
                      {calculationResult.revenueProjection.monthlyNetProfit >= 0 ? 'Aylık Net Kâr:' : 'Aylık Net Zarar:'}
                    </span>
                    <span
                      className={cn(
                        'font-bold',
                        calculationResult.revenueProjection.monthlyNetProfit >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      )}
                    >
                      {formatCurrency(calculationResult.revenueProjection.monthlyNetProfit)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Demirbaş ve Donanım Listesi */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300">
                  Demirbaş, Ekipman ve Donanım Parkuru
                </h4>
                <table className="w-full text-xs text-left border-collapse border border-slate-200 dark:border-zinc-700">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300">
                      <th className="p-2 border border-slate-200 dark:border-zinc-700">Ekipman</th>
                      <th className="p-2 border border-slate-200 dark:border-zinc-700 text-center">Adet</th>
                      <th className="p-2 border border-slate-200 dark:border-zinc-700 text-right">Birim Fiyat</th>
                      <th className="p-2 border border-slate-200 dark:border-zinc-700 text-right">Toplam</th>
                    </tr>
                  </thead>
                  <tbody>
                    {equipmentList.filter((e) => e.selected).map((eq) => (
                      <tr key={eq.id} className="border-b border-slate-100 dark:border-zinc-800">
                        <td className="p-2 border border-slate-200 dark:border-zinc-700 font-medium">
                          {eq.name} {eq.isLocked && <span className="text-[10px] text-amber-600 font-bold">(Zorunlu)</span>}
                        </td>
                        <td className="p-2 border border-slate-200 dark:border-zinc-700 text-center">{eq.qty}</td>
                        <td className="p-2 border border-slate-200 dark:border-zinc-700 text-right">{formatCurrency(eq.unitCost)}</td>
                        <td className="p-2 border border-slate-200 dark:border-zinc-700 text-right font-bold">{formatCurrency(eq.unitCost * eq.qty)}</td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 dark:bg-zinc-800 font-bold">
                      <td colSpan={3} className="p-2 border border-slate-200 dark:border-zinc-700">Toplam Demirbaş Bedeli</td>
                      <td className="p-2 border border-slate-200 dark:border-zinc-700 text-right text-amber-600">{formatCurrency(calculationResult.equipmentTotal)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Yasal Dipnot */}
              <p className="text-[10px] text-muted-foreground leading-relaxed border-t border-slate-200 dark:border-zinc-700 pt-3">
                <strong>⚖️ Yasal Sorumluluk Reddi:</strong> Bu rapordaki veriler bölgesel göstergeler ve 2026 sektörel mevzuat standartları baz alınarak simüle edilmiştir; resmi yatırım tavsiyesi niteliği taşımaz.
              </p>

            </div>

          </div>
        </div>
      )}

    </section>
  );
}

export default HomeBusinessSetupAssistantSection;
