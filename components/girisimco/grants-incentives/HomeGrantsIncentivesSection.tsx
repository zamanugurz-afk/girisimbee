'use client';

import React, { useRef, useState, useMemo, useEffect } from 'react';
import { useGuidedTour } from '@/features/common/guided-tour/use-guided-tour';
import { GuidedTourHint } from '@/features/common/guided-tour/GuidedTourHint';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ExternalLink,
  Download,
  Printer,
  Copy,
  Check,
  X,
  FileText,
  Search,
  Building2,
  TrendingUp,
  UserCheck,
  FileBadge,
  Landmark,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  ShieldCheck,
  Award,
  Sparkles,
  Lock,
  Compass,
  Lightbulb,
  Globe,
  MapPin,
  Clock,
  Percent,
  Users,
  Briefcase,
} from 'lucide-react';
import { TURKEY_CITY_RENTAL_RATES } from '@/features/business-setup/data/district-rental-rates';
import { getAllDistrictsForCity } from '@/features/shared/constants/turkey-geo-centers';
import {
  ALL_SECTOR_INCENTIVE_PROFILES,
  getCityIncentiveZone,
  getSectorIncentiveProfile,
} from '@/features/grants-incentives/data/grants-incentives-data';
import type {
  SectorIncentiveProfile,
  GrantSupportItem,
  EntrepreneurFilters,
} from '@/features/grants-incentives/types/grants-incentives.types';
import { useUnifiedCockpit } from '@/features/common/context/UnifiedCockpitContext';
import {
  getCompanyEntityConfig,
} from '@/features/common/company-entity-type';
import { CompanyEntitySelector } from '@/components/girisimco/common/CompanyEntitySelector';
import { getRegulatoryBadgeText } from '@/features/common/config/market-version.config';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { GC_PAGE_CONTAINER_CLASS, GC_COCKPIT_CARD_HEIGHT_CLASS } from '@/components/girisimco/home/layout-scale.config';
import { SectorCategoryDock, matchesUnifiedSectorCategory } from '@/components/girisimco/home/SectorCategoryDock';
import { setTitleIfTruncated } from '@/components/girisimco/common/truncated-title';

interface GrantStepDef {
  id: number;
  title: string;
  subtitle: string;
}

const GRANT_STEPS: GrantStepDef[] = [
  { id: 1, title: 'Sektör Seçimi', subtitle: '55 sektör ve NACE eşleşmesi' },
  { id: 2, title: 'Uygunluk Profili', subtitle: '5 hızlı kriter ile canlı analiz' },
  { id: 3, title: 'Teşvik Planı ve Adımlar', subtitle: 'Hak edilen destekler ve başvuru' },
];

type GrantProgramKey = 'kosgeb' | 'young' | 'iskur' | 'sgk';

function downloadFile(filename: string, text: string) {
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

export function HomeGrantsIncentivesSection({ embedded = false }: { embedded?: boolean } = {}) {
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

  const [currentStepId, setCurrentStepId] = useState<number>(1);
  const [qaIndex, setQaIndex] = useState<number>(0);
  const [qaDirection, setQaDirection] = useState<1 | -1>(1);
  const [hasInvestmentCertificatePlan, setHasInvestmentCertificatePlan] = useState<boolean>(false);
  const [answeredQuestions, setAnsweredQuestions] = useState<boolean[]>([
    false,
    false,
    false,
    false,
    false,
  ]);
  const allQuestionsAnswered = answeredQuestions.every(Boolean);
  const [blinkPhase, setBlinkPhase] = useState<number>(0);
  const markAnsweredAndAdvance = (idx: number, nextIdx: number | "step3") => {
    setBlinkPhase(0);
    const updated = [...answeredQuestions];
    updated[idx] = true;
    setAnsweredQuestions(updated);
    if (nextIdx === "step3") {
      const missing = updated.findIndex((done) => !done);
      if (missing === -1) {
        setTimeout(() => setCurrentStepId(3), 180);
      } else {
        setQaDirection(missing >= idx ? 1 : -1);
        setTimeout(() => setQaIndex(missing), 160);
      }
    } else {
      setQaDirection(1);
      setTimeout(() => setQaIndex(nextIdx), 160);
    }
  };
  const attemptGoToStep3 = () => {
    const firstUnanswered = answeredQuestions.findIndex((done) => !done);
    if (firstUnanswered === -1) {
      setCurrentStepId(3);
      return;
    }
    setCurrentStepId(2);
    setQaDirection(firstUnanswered >= qaIndex ? 1 : -1);
    setQaIndex(firstUnanswered);
    setBlinkPhase(1);
    setTimeout(() => setBlinkPhase(2), 260);
    setTimeout(() => setBlinkPhase(3), 520);
    setTimeout(() => setBlinkPhase(4), 780);
    setTimeout(() => setBlinkPhase(0), 1080);
  };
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
  const [focusedGrantCardIdx, setFocusedGrantCardIdx] = useState<number>(0);

  useEffect(() => {
    setFocusedGrantCardIdx(0);
  }, [currentStepId, selectedSectorId]);

  // Farklı meslek/sektör seçildiğinde soru-cevap formunu temizle
  const prevSectorRef = React.useRef<string>(selectedSectorId);
  useEffect(() => {
    if (prevSectorRef.current !== selectedSectorId) {
      prevSectorRef.current = selectedSectorId;
      setAnsweredQuestions([false, false, false, false, false]);
      setQaIndex(0);
      setQaDirection(1);
      setBlinkPhase(0);
      setFilters({
        isYoungEntrepreneur: false,
        isFemaleEntrepreneur: false,
        isPreEstablishment: false,
      });
      setPlannedStaffCount(0);
      setHasInvestmentCertificatePlan(false);
      setSelectedProgramId('kosgeb');
      setCurrentStepId((step) => (step === 3 ? 2 : step));
    }
  }, [selectedSectorId]);

  // Girişimci Profil Filtreleri (Soru-Cevap Adımı)
  const [filters, setFilters] = useState<EntrepreneurFilters>({
    isYoungEntrepreneur: false,
    isFemaleEntrepreneur: false,
    isPreEstablishment: false,
  });
  const [plannedStaffCount, setPlannedStaffCount] = useState<0 | 1 | 3>(0);
  const [selectedProgramId, setSelectedProgramId] = useState<GrantProgramKey>('kosgeb');

  // Şart Kontrol Durumu (Adım 2 Checklist)
  const [checkedConditions, setCheckedConditions] = useState<Record<string, boolean>>({});

  // Modallar
  const [activeGrantDetail, setActiveGrantDetail] = useState<GrantSupportItem | null>(null);
  const [showReportModal, setShowReportModal] = useState<boolean>(false);
  const [showConsultantModal, setShowConsultantModal] = useState<boolean>(false);
  const [consultantFormSubmitted, setConsultantFormSubmitted] = useState<boolean>(false);

  // İl ve İlçe Seçenekleri (81 İl · 973 Resmi İlçe)
  const cityOptions = useMemo(() => Object.keys(TURKEY_CITY_RENTAL_RATES), []);
  const districtOptions = useMemo(() => getAllDistrictsForCity(selectedCity), [selectedCity]);

  // Seçili İl Bölgesel Teşvik Derecesi
  const incentiveZone = useMemo(() => getCityIncentiveZone(selectedCity), [selectedCity]);

  // Seçili Sektör Teşvik Profili
  const currentProfile: SectorIncentiveProfile = useMemo(
    () => getSectorIncentiveProfile(selectedSectorId),
    [selectedSectorId],
  );

  // Tüm Sektörler ve Filtreleme (32 A-Z Sektör)
  const allSectors = useMemo(() => ALL_SECTOR_INCENTIVE_PROFILES, []);
  const filteredSectors = useMemo(() => {
    return allSectors.filter((sec) => {
      const matchCat = matchesUnifiedSectorCategory(
        sec.categoryGroup,
        sec.sectorId,
        sec.sectorName,
        selectedCategoryGroup,
      );
      const matchQuery =
        sec.sectorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sec.naceCode.includes(searchQuery) ||
        sec.naceDescription.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [allSectors, selectedCategoryGroup, searchQuery]);

  // 2x3 Sayfalama
  const itemsPerPage = 6;
  const totalPages = Math.ceil(filteredSectors.length / itemsPerPage);
  const prevSyncVersionRef = React.useRef<number>(0);

  // İş Kurma Asistanı veya başka bir sekmede seçilen sektör değiştiğinde otomatik o sayfaya geç
  useEffect(() => {
    if (sectorSelectionVersion === 0 || searchQuery.trim()) return;
    if (prevSyncVersionRef.current === sectorSelectionVersion) return;

    const idx = filteredSectors.findIndex((sec) => sec.sectorId === selectedSectorId);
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

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY',
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Tam Teşvik Raporu Metni Üretici
  const generateFullIncentiveReport = () => {
    return (
      `========================================================================\n` +
      `GİRİŞİMBEE - 2026 RESMİ HİBE, TEŞVİK VE DEVLET DESTEKLERİ RAPORU\n` +
      `Sektör: ${currentProfile.sectorName} | NACE Kodu: ${currentProfile.naceCode}\n` +
      `Lokasyon: ${selectedCity} / ${selectedDistrict} (${incentiveZone.zoneName})\n` +
      `Rapor Tarihi: ${new Date().toLocaleDateString('tr-TR')}\n` +
      `========================================================================\n\n` +
      `TOPLAM POTANSİYEL DEVLET DESTEĞİ ve TASARRUF: ${formatCurrency(totalCalculatedBenefits)}\n\n` +
      `GİRİŞİMCİ PROFİLİ VE UYGULANAN TEŞVİKLER:\n` +
      `- Genç Girişimci (18-29 Yaş): ${filters.isYoungEntrepreneur ? 'EVET (3 Yıl Gelir Vergisi Muafiyeti + 1 Yıl Bağ-Kur Hazine Desteği)' : 'HAYIR'}\n` +
      `- Kadın Girişimci: ${filters.isFemaleEntrepreneur ? 'EVET (+20.000 TL KOSGEB İlave Kuruluş Hibesi)' : 'HAYIR'}\n` +
      `- Ön Başvuru Durumu: ${filters.isPreEstablishment ? 'Şirket Henüz Kurulmadı (KOSGEB Ön Kayıt Avantajı Aktif)' : 'Kurulmuş İşletme'}\n` +
      `- Yatırım Teşvik Bölgesi: ${incentiveZone.zoneName} (${incentiveZone.sgkEmployerShareSupportYears} Yıl SGK Desteği, ${incentiveZone.taxReductionRate} Vergi İndirimi)\n\n` +
      `HAK KAZANILABİLEN RESMİ DESTEK PROGRAMLARI:\n` +
      currentProfile.availableGrants
        .map((g) => {
          return (
            `------------------------------------------------------------------------\n` +
            `PROGRAM: ${g.programName}\n` +
            `Kurum: ${g.provider} | Destek Türü: ${g.supportType}\n` +
            `Azami Hibe Tutarı: ${formatCurrency(g.maxAmount)} (${g.coverageRatio})\n` +
            `Özet: ${g.summary}\n` +
            `Başvuru Şartları:\n${g.conditions.map((c) => `  * ${c}`).join('\n')}\n` +
            `e-Devlet Portalı: ${g.applicationUrl}\n`
          );
        })
        .join('\n\n') +
      `\n========================================================================\n` +
      `Bu rapor Girişimbee 2026 Mevzuat ve Teşvik Motoru tarafından resmi verilere dayalı olarak üretilmiştir.\n`
    );
  };

  const primaryKosgebGrant = currentProfile.availableGrants[0];

  const baseKosgebAmount = useMemo(
    () =>
      currentProfile.availableGrants
        .filter((g) => g.supportType === 'Hibe (Geri Ödemesiz)')
        .reduce((acc, g) => acc + g.maxAmount, 0),
    [currentProfile],
  );

  // Sektöre sunulan tüm devlet destekleri + soru-cevap uygunluk matrisi
  const grantPrograms = useMemo(() => {
    const isKosgebEligible = currentProfile.isKosgebEligible;
    const kosgebAmount = isKosgebEligible ? baseKosgebAmount + (filters.isFemaleEntrepreneur ? 20000 : 0) : 0;
    const kosgebReason = !isKosgebEligible
      ? `${currentProfile.sectorName} (NACE ${currentProfile.naceCode}) KOSGEB destek kapsamı dışında yer almaktadır.`
      : null;

    const youngTaxTotal = currentProfile.taxExemptions.youngEntrepreneurTaxDiscount
      ? currentProfile.taxExemptions.annualEstimatedTaxSaving * 3
      : 0;
    const youngAmount = youngTaxTotal + currentProfile.taxExemptions.annualBagkurSaving;
    const isYoungEligible =
      filters.isYoungEntrepreneur && companyEntityConfig.youngEntrepreneurEligible;
    const youngReason = !(answeredQuestions[0] && filters.isYoungEntrepreneur)
      ? '18–29 yaş aralığı seçilmediği için uygulanmaz.'
      : !companyEntityConfig.youngEntrepreneurEligible
        ? `${companyEntityConfig.shortLabel} şirketinde geçerli değildir; yalnızca Şahıs işletmesinde uygulanır.`
        : null;

    const iskurPerStaff = 54000;
    const iskurAmount = (plannedStaffCount > 0 ? plannedStaffCount : 1) * iskurPerStaff;
    const isIskurEligible = plannedStaffCount > 0;
    const iskurReason = !isIskurEligible
      ? 'İlk yıl personel istihdamı planlanmadığı için uygulanmaz.'
      : null;

    const sgkAnnualPerStaff = 36000;
    const sgkAmount =
      (plannedStaffCount > 0 ? plannedStaffCount : 1) *
      sgkAnnualPerStaff *
      Math.max(1, incentiveZone.sgkEmployerShareSupportYears);
    const isSgkEligible = plannedStaffCount > 0 && (incentiveZone.zone >= 4 || hasInvestmentCertificatePlan);
    const sgkReason = plannedStaffCount === 0
      ? 'Bölgesel SGK işveren prim indirimi için en az 1 SGK’lı personel istihdamı gerekir.'
      : !isSgkEligible
        ? `${selectedCity} (${incentiveZone.zone}. Bölge) ilinde bölgesel SGK prim indirimi için Sanayi Bakanlığı Yatırım Teşvik Belgesi (E-TUYS) gereklidir.`
        : null;

    return [
      {
        id: 'kosgeb' as GrantProgramKey,
        provider: 'KOSGEB',
        title: primaryKosgebGrant?.programName || 'Girişimci İş Kurma Desteği',
        shortTitle: 'KOSGEB Girişimci Hibesi',
        amount: kosgebAmount,
        potentialAmount: kosgebAmount,
        badge: filters.isFemaleEntrepreneur ? '+20 Bin Kadın Ek' : primaryKosgebGrant?.coverageRatio || '%100 Hibe',
        summary:
          primaryKosgebGrant?.summary ||
          'Yeni kurulan işletmelerde kuruluş, makine-teçhizat ve yazılım giderleri için geri ödemesiz hibe.',
        whoCanApply:
          'KOSGEB e-Akademi girişimcilik sertifikasını şirket kuruluşundan önce alan tüm NACE kapsamındaki girişimciler.',
        eligible: isKosgebEligible,
        ineligibleReason: kosgebReason,
        statusNote: (answeredQuestions[2] && filters.isPreEstablishment)
          ? 'Ön başvuru avantajı aktif — kuruluş öncesi sertifika alın.'
          : 'Kurulmuş işletme — 1 yıllık kuruluş süresi içinde başvurun.',
        portalUrl: primaryKosgebGrant?.applicationUrl || 'https://www.kosgeb.gov.tr',
        steps: [
          {
            stepNumber: 1,
            tag: 'e-Akademi',
            title: 'Girişimcilik Eğitimi ve Sertifika',
            desc: 'Şirket kuruluşu öncesinde e-Devlet üzerinden KOSGEB Girişimcilik Eğitimi modüllerini tamamlayıp sertifikayı indirin.',
            authority: 'KOSGEB e-Akademi',
          },
          {
            stepNumber: 2,
            tag: 'Kayıt & NACE',
            title: 'KOBİ Beyannamesi ve Kayıt',
            desc: `Şirket tescili sonrası NACE ${currentProfile.naceCode} koduyla KOSGEB veri tabanına kayıt olun ve KOBİ beyannamenizi onaylayın.`,
            authority: 'KOSGEB KOBİ Bilgi Sistemi',
          },
          {
            stepNumber: 3,
            tag: 'Fatura & Ödeme',
            title: 'Başvuru ve Hibe Ödemesi',
            desc: 'Makine, ekipman ve kuruluş belgelerini sisteme yükleyip kurul onayı sonrasında hibe ödemesini işletme hesabına alın.',
            authority: 'KOSGEB Portalı',
          },
        ],
      },
      {
        id: 'young' as GrantProgramKey,
        provider: 'GİB & SGK',
        title: 'Genç Girişimci Vergi ve Bağ-Kur Desteği',
        shortTitle: 'Genç Girişimci Muafiyeti',
        amount: isYoungEligible ? youngAmount : 0,
        potentialAmount: youngAmount,
        badge: '3 Yıl Vergi + 1 Yıl Bağ-Kur',
        summary:
          '18–29 yaş arası ilk kez şahıs işletmesi kuran girişimcilere 3 yıl gelir vergisi istisnası ve 1 yıl Bağ-Kur prim desteği.',
        whoCanApply:
          'Başvuru tarihinde 18–29 yaş aralığında olan ve kendi adına ilk kez Şahıs / Adi Ortaklık işletmesi kuran mükellefler.',
        eligible: isYoungEligible,
        ineligibleReason: youngReason,
        statusNote: isYoungEligible
          ? 'Şahıs işletmenizde otomatik gelir vergisi + Bağ-Kur avantajı aktif.'
          : youngReason || '',
        portalUrl: 'https://dijital.gib.gov.tr',
        steps: [
          {
            stepNumber: 1,
            tag: 'İşe Başlama',
            title: 'Şahıs İşletmesi Kuruluş Bildirimi',
            desc: 'Dijital Vergi Dairesi üzerinden işe başlama bildiriminde Genç Girişimci Kazanç İstisnası seçeneğini işaretleyin.',
            authority: 'Gelir İdaresi Başkanlığı',
          },
          {
            stepNumber: 2,
            tag: 'İstisna Yazısı',
            title: 'Genç Girişimci İstisna Belgesi',
            desc: 'Vergi dairesi yoklaması sonrası sistem üzerinden barkodlu Genç Girişimci Faydalanma Yazısı alın.',
            authority: 'Dijital Vergi Dairesi',
          },
          {
            stepNumber: 3,
            tag: '1 Yıl SGK',
            title: 'Bağ-Kur Hazine Primi Tanımlama',
            desc: 'Alınan istisna yazısını SGK ilçe müdürlüğüne veya e-Devlet kapısına ileterek 1 yıllık Bağ-Kur prim muafiyetini açtırın.',
            authority: 'SGK İl Müdürlüğü',
          },
        ],
      },
      {
        id: 'iskur' as GrantProgramKey,
        provider: 'İŞKUR',
        title: 'İşbaşı Eğitim ve İstihdam Teşviki',
        shortTitle: 'İŞKUR Personel Desteği',
        amount: isIskurEligible ? iskurAmount : 0,
        potentialAmount: iskurAmount,
        badge: `${plannedStaffCount || 1} Personel`,
        summary:
          'İlk yıl işe alacağınız personellerin cep harçlığı / maaş ve iş kazası primlerinin 3–6 ay boyunca İŞKUR tarafından karşılanması.',
        whoCanApply:
          'İŞKUR işveren kaydını tamamlayıp istihdam taahhüdüyle yeni personel alımı planlayan tüm işletmeler.',
        eligible: isIskurEligible,
        ineligibleReason: iskurReason,
        statusNote: isIskurEligible
          ? `${plannedStaffCount} personel planı için aktif istihdam teşviki hesaplandı.`
          : iskurReason || '',
        portalUrl: 'https://esube.iskur.gov.tr',
        steps: [
          {
            stepNumber: 1,
            tag: 'İşveren Kaydı',
            title: 'İŞKUR e-Şube İşveren Kaydı',
            desc: 'SGK işyeri sicil numaranız ile İŞKUR İşveren Portalına giriş yapıp işletme profilinizi ve açık pozisyonunuzu oluşturun.',
            authority: 'İŞKUR e-Şube',
          },
          {
            stepNumber: 2,
            tag: 'Aday Eşleşme',
            title: 'İşbaşı Eğitim Programı Başvurusu',
            desc: 'İş ilanına başvuran adaylar arasından seçim yapıp İşbaşı Eğitim Programı sözleşmesini imzalayın.',
            authority: 'İŞKUR İş Danışmanı',
          },
          {
            stepNumber: 3,
            tag: 'Bordro Teşviki',
            title: 'Aylık Devam ve Prim Mahsubu',
            desc: 'Program süresince SGK prim ve cep harçlığı İŞKUR bütçesinden ödenir; sonrasında 6111/7103 SGK teşvikiyle devam edilir.',
            authority: 'İŞKUR / SGK',
          },
        ],
      },
      {
        id: 'sgk' as GrantProgramKey,
        provider: 'Sanayi Bakanlığı / SGK',
        title: `${incentiveZone.zone}. Bölge SGK İşveren Prim Desteği`,
        shortTitle: 'Bölgesel SGK Prim İndirimi',
        amount: isSgkEligible ? sgkAmount : 0,
        potentialAmount: sgkAmount,
        badge: `${incentiveZone.sgkEmployerShareSupportYears} Yıl SGK`,
        summary:
          `${selectedCity} (${incentiveZone.zoneName}) bölgesindeki işletmelerde çalıştırılan personel için işveren SGK prim payı indirimi.`,
        whoCanApply:
          `${selectedCity} lokasyonunda SGK işyeri dosyası açarak bordrolu personel çalıştıran tüm tüzel ve şahıs işletmeleri.`,
        eligible: isSgkEligible,
        ineligibleReason: sgkReason,
        statusNote: isSgkEligible
          ? `${incentiveZone.zone}. Bölge kapsamında ${incentiveZone.sgkEmployerShareSupportYears} yıl işveren prim desteği aktif.`
          : sgkReason || '',
        portalUrl: 'https://uyg.sgk.gov.tr/IsverenSistemi',
        steps: [
          {
            stepNumber: 1,
            tag: 'SGK Dosya',
            title: 'e-SGK İşyeri Tescili',
            desc: 'Şirket kuruluşuyla birlikte NACE kodunuza uygun SGK işyeri tescilini ve e-Bildirge yetkilisini tanımlayın.',
            authority: 'SGK İşveren Sistemi',
          },
          {
            stepNumber: 2,
            tag: 'Kanun Kodu',
            title: 'Teşvik Kanun Kodu Tanımlama',
            desc: 'SGK İşveren Sistemi > Potansiyel Teşvik Sorgulama ekranından işyeri ve çalışanlar için aktif kanun numarasını tanımlayın.',
            authority: 'SGK Teşvik Modülü',
          },
          {
            stepNumber: 3,
            tag: 'Otomatik İndirim',
            title: 'Aylık Muhtasar Beyannamede İndirim',
            desc: 'Mali müşaviriniz aylık Muhtasar ve Prim Hizmet Beyannamesini ilgili kanun koduyla gönderdiğinde indirim anında düşülür.',
            authority: 'GİB / SGK',
          },
        ],
      },
    ].sort((a, b) => Number(b.eligible) - Number(a.eligible));
  }, [
    currentProfile,
    baseKosgebAmount,
    filters,
    companyEntityConfig,
    plannedStaffCount,
    hasInvestmentCertificatePlan,
    incentiveZone,
    selectedCity,
    primaryKosgebGrant,
  ]);

  const eligibleProgramCount = useMemo(
    () => grantPrograms.filter((p) => p.eligible).length,
    [grantPrograms],
  );

  // Toplam Hak Edilen Devlet Desteği ve Tasarruf Hesabı (Soru-Cevap cevaplarına göre canlı)
  const totalCalculatedBenefits = useMemo(() => {
    return grantPrograms.reduce((sum, p) => sum + (p.eligible ? p.amount : 0), 0);
  }, [grantPrograms]);

  // Eğer seçili program hak kazanılmadıysa otomatik ilk hak kazanılana odaklan (Adım 4 için)
  const activeProgram = useMemo(() => {
    return grantPrograms.find((p) => p.id === selectedProgramId) || grantPrograms[0];
  }, [grantPrograms, selectedProgramId]);

  const [locationTouched, setLocationTouched] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const tour = useGuidedTour({
    tourId: 'hibe-tesvik',
    containerRef: sectionRef,
    enabled: !showReportModal && !showConsultantModal && !activeGrantDetail,
    steps: [
      { id: 'location', hint: 'İl/ilçe seç', done: locationTouched, autoAdvanceMs: 4500 },
      { id: 'sector', hint: 'Sektörünü seç', done: hasChosenSector, sequenceLength: Math.min(6, paginatedSectors.length) },
      { id: 'next', hint: 'Sonraki adıma geç', done: currentStepId > 1 },
      { id: 'stepper', hint: 'Adımlar arasında buradan gezebilirsin', autoAdvanceMs: 6000 },
    ],
  });

  return (
    <section
      ref={sectionRef} id="grants-section"
      className={cn("relative mx-auto w-full px-5 lg:px-8", embedded ? "pt-3 pb-0" : "py-4 sm:py-6", GC_PAGE_CONTAINER_CLASS)}
    >
      {/* 3 SÜTUNLU UYUMLANDIRILMIŞ FERAH KOKPİT */}
      <div className={cn("relative rounded-3xl border-2 border-slate-200/90 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 sm:p-5 lg:p-6 shadow-xl backdrop-blur-md overflow-hidden ring-1 ring-slate-100 dark:ring-white/5 flex flex-col", GC_COCKPIT_CARD_HEIGHT_CLASS)}>
        {/* Yumuşak Köşe Ambiyans Renk Geçişleri (Emerald Sekme Rengi) */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" aria-hidden="true" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:flex-1 lg:min-h-0">
          {/* ========================================================================= */}
          {/* A. SOL SÜTUN: LOKASYON & 5 ADIMLI DİKEY STEPPER (col-span-3)             */}
          {/* ========================================================================= */}
          <div className="lg:col-span-3 flex flex-col gap-3 border-b lg:border-b-0 lg:border-r border-slate-200/70 dark:border-zinc-800/80 pb-5 lg:pb-0 lg:pr-5 min-h-0">
              {/* 1. Kurulum Lokasyonu ve Şirket Türü Kartı */}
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
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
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
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer"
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
                  accent="emerald"
                />
              </div>

              {/* 2. Seçili Sektör Başlıklı 5 Adımlı Teşvik Stepper */}
              <div className={cn("flex-1 min-h-0 flex flex-col p-3.5 rounded-2xl border border-slate-200/85 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/90 shadow-2xs", tour.hl('stepper'))}>
                <GuidedTourHint tour={tour} step="stepper" className="absolute -top-3 left-3 z-20" />
                <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-slate-100 dark:border-zinc-800/80 shrink-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-lg shrink-0 p-1.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200/70 dark:border-zinc-700 leading-none">
                      {hasChosenSector ? currentProfile.emoji : <Landmark className="w-4 h-4 text-slate-400" />}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate leading-tight">
                        {hasChosenSector ? currentProfile.sectorName : 'Sektör Seçilmedi'}
                      </h4>
                      <p className="text-[10.5px] font-mono text-emerald-700 dark:text-emerald-400 font-semibold truncate mt-0.5">
                        {hasChosenSector ? `NACE: ${currentProfile.naceCode}` : 'Başlamak için sektör seçin'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-full tabular-nums shrink-0">
                    {currentStepId} / {GRANT_STEPS.length}
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-between gap-1.5 min-h-0">
                  {GRANT_STEPS.map((step) => {
                    const isActive = currentStepId === step.id;
                    const isCompleted = currentStepId > step.id;
                    const isNextStep = hasChosenSector && step.id === currentStepId + 1;
                    const isStepLocked = !hasChosenSector && step.id > 1;

                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => {
                          if (isStepLocked) {
                            triggerSectorBlink();
                          } else if (step.id === 3) {
                            attemptGoToStep3();
                          } else {
                            setCurrentStepId(step.id);
                          }
                        }}
                        className={cn(
                          'relative w-full flex-1 text-left px-2.5 py-2 rounded-xl text-xs transition-all flex items-center gap-3 select-none',
                          isStepLocked ? 'cursor-not-allowed opacity-55' : 'cursor-pointer',
                          isActive
                            ? 'bg-emerald-50/90 dark:bg-emerald-500/15 text-emerald-950 dark:text-emerald-200 border-2 border-emerald-600 shadow-sm font-bold'
                            : isCompleted
                              ? 'bg-slate-50/70 dark:bg-zinc-900/60 text-slate-700 dark:text-zinc-300 border border-slate-200/70 dark:border-zinc-800/80 hover:bg-slate-100/70 dark:hover:bg-zinc-800/50'
                              : 'hover:bg-slate-50 dark:hover:bg-zinc-800/40 text-muted-foreground border border-transparent',
                        )}
                      >
                        <span
                          className={cn(
                            'relative z-10 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-colors',
                            isActive
                              ? 'bg-emerald-600 text-white shadow-2xs shadow-emerald-600/30'
                              : isCompleted
                                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                                : isNextStep
                                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 animate-pulse'
                                  : 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400',
                          )}
                        >
                          {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : step.id}
                        </span>

                        <div className="relative z-10 min-w-0 flex-1">
                          <span
                            onMouseEnter={(e) => setTitleIfTruncated(e, step.title)}
                            className={cn(
                              'text-[13px] font-bold block truncate leading-tight',
                              isActive
                                ? 'text-emerald-800 dark:text-emerald-300'
                                : 'text-slate-800 dark:text-zinc-200',
                            )}
                          >
                            {step.title}
                          </span>
                          <span onMouseEnter={(e) => setTitleIfTruncated(e, step.subtitle)} className="text-[11px] text-muted-foreground block truncate mt-0.5">
                            {step.subtitle}
                          </span>
                        </div>

                        <ChevronRight
                          className={cn(
                            'relative z-10 w-4 h-4 shrink-0 transition-transform',
                            isActive ? 'text-emerald-600 translate-x-0.5' : 'text-slate-300 dark:text-zinc-700',
                          )}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 text-[10.5px] text-muted-foreground truncate shrink-0" onMouseEnter={(e) => setTitleIfTruncated(e, currentProfile.naceDescription)}>
                  {currentProfile.naceDescription}
                </div>
              </div>
          </div>

          {/* ========================================================================= */}
          {/* B. ORTA SÜTUN: İNTERAKTİF TEŞVİK ÇALIŞMA ALANI (col-span-6)               */}
          {/* ========================================================================= */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
            {/* ADIM 1: FERAH 2x3 MESLEK IZGARASI VE NACE EŞLEŞTİRİCİ */}
            {currentStepId === 1 && (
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
                  totalCount={allSectors.length}
                  accent="emerald"
                />

                {/* 2x3 Meslek Kartları Grid'i (Ortalanmış 2 satır yüksekliğinde üst satırdan başlar) */}
                {tour.step === 'sector' && (
                    <div className="flex justify-center -mb-2"><GuidedTourHint tour={tour} step="sector" /></div>
                  )}
                  <div className="my-auto grid grid-cols-2 sm:grid-cols-3 gap-3 content-start min-h-[264px]">
                  {paginatedSectors.map((sec, idx) => {
                    const isSelected = hasChosenSector && selectedSectorId === sec.sectorId;
                    const maxHibe = sec.availableGrants.reduce(
                      (acc, g) => (g.supportType === 'Hibe (Geri Ödemesiz)' ? acc + g.maxAmount : acc),
                      0,
                    );

                    return (
                      <div
                        key={sec.sectorId}
                        onClick={() => {
                          setHasChosenSector(true);
                          setSelectedSectorId(sec.sectorId);
                        }}
                        className={cn(
                          'p-3 sm:p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between select-none relative min-h-[122px]',
                          tour.hl('sector', idx),
                          (idx % 2 === 0 ? (sectorBlinkPhase === 1 || sectorBlinkPhase === 3) : (sectorBlinkPhase === 2 || sectorBlinkPhase === 4)) &&
                            'ring-4 ring-emerald-400/75 border-emerald-500 scale-[1.02]',
                          isSelected
                            ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20 shadow-md ring-2 ring-emerald-500/20'
                            : 'border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 hover:border-slate-300 dark:hover:border-zinc-700',
                        )}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xl sm:text-2xl leading-none">{sec.emoji}</span>
                            <span className="px-1.5 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 text-[10px] font-mono font-bold">
                              {sec.naceCode}
                            </span>
                          </div>
                          <div>
                            <h4 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug line-clamp-1">
                              {sec.sectorName}
                            </h4>
                            <span className="text-[10.5px] text-muted-foreground block truncate mt-0.5">
                              {sec.kosgebCategory}
                            </span>
                          </div>
                        </div>

                        <div className="pt-1.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                          <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-extrabold">
                            {formatCurrency(maxHibe)} Hibe
                          </span>
                          <span
                            className={cn(
                              'w-4.5 h-4.5 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors',
                              isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-zinc-800 text-slate-400',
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
                        className="h-7 px-2 text-xs"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={sectorPage === totalPages}
                        onClick={() => setSectorPage((p) => Math.min(totalPages, p + 1))}
                        className="h-7 px-2 text-xs"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ADIM 2: UYGUNLUK PROFİLİ (4 HIZLI KRİTER + CANLI ETKİ) */}
            {currentStepId === 2 && (
              <div className="flex-1 flex flex-col justify-between min-h-0 gap-3">
                <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-100 dark:border-zinc-800 shrink-0">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold uppercase tracking-wider shrink-0">
                        {eligibleProgramCount} / {grantPrograms.length} Program Uygun
                      </span>
                      <span className="text-[11px] font-semibold text-muted-foreground truncate">
                        {currentProfile.sectorName} · {companyEntityConfig.shortLabel} Şirket
                      </span>
                    </div>
                    <h3 className="text-base font-black text-slate-900 dark:text-zinc-100 truncate">
                      Girişimci Uygunluk Profili
                    </h3>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-semibold text-muted-foreground block">
                      Canlı Avantaj
                    </span>
                    <span className="text-lg font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
                      {formatCurrency(totalCalculatedBenefits)}
                    </span>
                  </div>
                </div>

                {/* Geçişli Soru-Cevap Kartları (1. Adım Kutu Estetiği + Otomatik İlerleme) */}
                <div className="my-auto flex items-center gap-2.5 min-h-0">
                  <button
                    type="button"
                    aria-label="Önceki soru"
                    disabled={qaIndex === 0}
                    onClick={() => {
                      setQaDirection(-1);
                      setQaIndex((i) => Math.max(0, i - 1));
                    }}
                    className={cn(
                      'w-8 h-8 rounded-full border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-2xs flex items-center justify-center shrink-0 transition-all',
                      qaIndex === 0 ? 'opacity-30 cursor-not-allowed' : 'hover:border-emerald-500 hover:text-emerald-600 cursor-pointer',
                    )}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="flex-1 min-w-0 overflow-hidden">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={qaIndex}
                        initial={{ opacity: 0, x: qaDirection * 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: qaDirection * -24 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="p-4 sm:p-5 rounded-3xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/40 space-y-4"
                      >
                      {qaIndex === 0 && (
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <span className="inline-flex px-2 py-0.5 rounded-md bg-emerald-500/12 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                              Soru 1 / 4 · Yaş Kriteri
                            </span>
                            <h4 className="text-lg sm:text-xl font-black text-slate-900 dark:text-zinc-100 leading-snug">
                              Yaşınız 18–29 aralığında mı?
                            </h4>
                            <p className="text-xs text-muted-foreground leading-snug">
                              3 yıl Gelir Vergisi istisnası ve 1 yıl Bağ-Kur prim muafiyetini belirler.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => { setFilters((prev) => ({ ...prev, isYoungEntrepreneur: true })); markAnsweredAndAdvance(0, 1); }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setFilters((prev) => ({ ...prev, isYoungEntrepreneur: true })); markAnsweredAndAdvance(0, 1);
                                }
                              }}
                              className={cn(
                                'p-3.5 rounded-2xl border transition-all flex flex-col justify-between min-h-[146px] select-none cursor-pointer',
                                (blinkPhase === 1 || blinkPhase === 3) && 'ring-4 ring-amber-400/75 border-amber-500 scale-[1.02]',
                                (answeredQuestions[0] && filters.isYoungEntrepreneur)
                                  ? 'border-2 border-emerald-500 bg-white dark:bg-zinc-900 shadow-sm'
                                  : 'border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/70 hover:border-emerald-400/70',
                              )}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xl leading-none">🚀</span>
                                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[10px] font-bold whitespace-nowrap">
                                    Vergi & Bağ-Kur
                                  </span>
                                </div>
                                <div>
                                  <h5 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                                    Evet (18–29 Yaş)
                                  </h5>
                                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                                    3 Yıl Vergi + 1 Yıl Bağ-Kur
                                  </p>
                                </div>
                              </div>

                              <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1.5">
                                <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                  ₺331.500 Avantaj
                                </span>
                                <span
                                  className={cn(
                                    'w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0',
                                    (answeredQuestions[0] && filters.isYoungEntrepreneur)
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500',
                                  )}
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => { setFilters((prev) => ({ ...prev, isYoungEntrepreneur: false })); markAnsweredAndAdvance(0, 1); }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setFilters((prev) => ({ ...prev, isYoungEntrepreneur: false })); markAnsweredAndAdvance(0, 1);
                                }
                              }}
                              className={cn(
                                'p-3.5 rounded-2xl border transition-all flex flex-col justify-between min-h-[146px] select-none cursor-pointer',
                                (blinkPhase === 2 || blinkPhase === 4) && 'ring-4 ring-amber-400/75 border-amber-500 scale-[1.02]',
                                !(answeredQuestions[0] && filters.isYoungEntrepreneur)
                                  ? 'border-2 border-emerald-500 bg-white dark:bg-zinc-900 shadow-sm'
                                  : 'border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/70 hover:border-emerald-400/70',
                              )}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xl leading-none">💼</span>
                                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[10px] font-bold whitespace-nowrap">
                                    Standart
                                  </span>
                                </div>
                                <div>
                                  <h5 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                                    Hayır (30+ Yaş)
                                  </h5>
                                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                                    KOSGEB & SGK Desteği Aktif
                                  </p>
                                </div>
                              </div>

                              <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1.5">
                                <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                  Standart Tarife
                                </span>
                                <span
                                  className={cn(
                                    'w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0',
                                    !(answeredQuestions[0] && filters.isYoungEntrepreneur)
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500',
                                  )}
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {qaIndex === 1 && (
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <span className="inline-flex px-2 py-0.5 rounded-md bg-emerald-500/12 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                              Soru 2 / 4 · KOSGEB Ek Hibe
                            </span>
                            <h4 className="text-lg sm:text-xl font-black text-slate-900 dark:text-zinc-100 leading-snug">
                              Kurucu veya ortak kadın girişimci mi?
                            </h4>
                            <p className="text-xs text-muted-foreground leading-snug">
                              KOSGEB kuruluş desteğine ek +20.000 TL pozitif ayrımcılık hibesi sağlar.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => { setFilters((prev) => ({ ...prev, isFemaleEntrepreneur: true })); markAnsweredAndAdvance(1, 2); }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setFilters((prev) => ({ ...prev, isFemaleEntrepreneur: true })); markAnsweredAndAdvance(1, 2);
                                }
                              }}
                              className={cn(
                                'p-3.5 rounded-2xl border transition-all flex flex-col justify-between min-h-[146px] select-none cursor-pointer',
                                (blinkPhase === 1 || blinkPhase === 3) && 'ring-4 ring-amber-400/75 border-amber-500 scale-[1.02]',
                                (answeredQuestions[1] && filters.isFemaleEntrepreneur)
                                  ? 'border-2 border-emerald-500 bg-white dark:bg-zinc-900 shadow-sm'
                                  : 'border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/70 hover:border-emerald-400/70',
                              )}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xl leading-none">👩‍💼</span>
                                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[10px] font-bold whitespace-nowrap">
                                    KOSGEB Ek
                                  </span>
                                </div>
                                <div>
                                  <h5 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                                    Evet, Kadın Girişimci
                                  </h5>
                                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                                    Pozitif Ayrımcılık Desteği
                                  </p>
                                </div>
                              </div>

                              <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1.5">
                                <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                  {currentProfile.isKosgebEligible ? '+₺20.000 Hibe' : 'NACE Kapsam Dışı'}
                                </span>
                                <span
                                  className={cn(
                                    'w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0',
                                    (answeredQuestions[1] && filters.isFemaleEntrepreneur)
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500',
                                  )}
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => { setFilters((prev) => ({ ...prev, isFemaleEntrepreneur: false })); markAnsweredAndAdvance(1, 2); }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setFilters((prev) => ({ ...prev, isFemaleEntrepreneur: false })); markAnsweredAndAdvance(1, 2);
                                }
                              }}
                              className={cn(
                                'p-3.5 rounded-2xl border transition-all flex flex-col justify-between min-h-[146px] select-none cursor-pointer',
                                (blinkPhase === 2 || blinkPhase === 4) && 'ring-4 ring-amber-400/75 border-amber-500 scale-[1.02]',
                                !(answeredQuestions[1] && filters.isFemaleEntrepreneur)
                                  ? 'border-2 border-emerald-500 bg-white dark:bg-zinc-900 shadow-sm'
                                  : 'border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/70 hover:border-emerald-400/70',
                              )}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xl leading-none">👤</span>
                                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[10px] font-bold whitespace-nowrap">
                                    Standart
                                  </span>
                                </div>
                                <div>
                                  <h5 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                                    Hayır
                                  </h5>
                                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                                    Standart Kuruluş Desteği
                                  </p>
                                </div>
                              </div>

                              <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1.5">
                                <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                  {currentProfile.isKosgebEligible ? `${formatCurrency(baseKosgebAmount)} Hibe` : 'Kapsam Dışı'}
                                </span>
                                <span
                                  className={cn(
                                    'w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0',
                                    !(answeredQuestions[1] && filters.isFemaleEntrepreneur)
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500',
                                  )}
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {qaIndex === 2 && (
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <span className="inline-flex px-2 py-0.5 rounded-md bg-emerald-500/12 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                              Soru 3 / 4 · Kuruluş Zamanı
                            </span>
                            <h4 className="text-lg sm:text-xl font-black text-slate-900 dark:text-zinc-100 leading-snug">
                              Şirket kuruluşunu yaptınız mı?
                            </h4>
                            <p className="text-xs text-muted-foreground leading-snug">
                              KOSGEB hibesi için tescilden önce girişimcilik eğitimi tamamlanmalıdır.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => { setFilters((prev) => ({ ...prev, isPreEstablishment: true })); markAnsweredAndAdvance(2, 3); }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setFilters((prev) => ({ ...prev, isPreEstablishment: true })); markAnsweredAndAdvance(2, 3);
                                }
                              }}
                              className={cn(
                                'p-3.5 rounded-2xl border transition-all flex flex-col justify-between min-h-[146px] select-none cursor-pointer',
                                (blinkPhase === 1 || blinkPhase === 3) && 'ring-4 ring-amber-400/75 border-amber-500 scale-[1.02]',
                                (answeredQuestions[2] && filters.isPreEstablishment)
                                  ? 'border-2 border-emerald-500 bg-white dark:bg-zinc-900 shadow-sm'
                                  : 'border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/70 hover:border-emerald-400/70',
                              )}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xl leading-none">📋</span>
                                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[10px] font-bold whitespace-nowrap">
                                    Ön Başvuru
                                  </span>
                                </div>
                                <div>
                                  <h5 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                                    Henüz Kurulmadı
                                  </h5>
                                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                                    Tescil Öncesi Eğitim Şartı
                                  </p>
                                </div>
                              </div>

                              <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1.5">
                                <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                  KOSGEB Uygun
                                </span>
                                <span
                                  className={cn(
                                    'w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0',
                                    (answeredQuestions[2] && filters.isPreEstablishment)
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500',
                                  )}
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => { setFilters((prev) => ({ ...prev, isPreEstablishment: false })); markAnsweredAndAdvance(2, 3); }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setFilters((prev) => ({ ...prev, isPreEstablishment: false })); markAnsweredAndAdvance(2, 3);
                                }
                              }}
                              className={cn(
                                'p-3.5 rounded-2xl border transition-all flex flex-col justify-between min-h-[146px] select-none cursor-pointer',
                                (blinkPhase === 2 || blinkPhase === 4) && 'ring-4 ring-amber-400/75 border-amber-500 scale-[1.02]',
                                !(answeredQuestions[2] && filters.isPreEstablishment)
                                  ? 'border-2 border-emerald-500 bg-white dark:bg-zinc-900 shadow-sm'
                                  : 'border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/70 hover:border-emerald-400/70',
                              )}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xl leading-none">🏢</span>
                                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[10px] font-bold whitespace-nowrap">
                                    Mevcut Şirket
                                  </span>
                                </div>
                                <div>
                                  <h5 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                                    Kuruldu
                                  </h5>
                                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                                    Mevcut İşletme Teşvikleri
                                  </p>
                                </div>
                              </div>

                              <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1.5">
                                <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                  SGK & İŞKUR Aktif
                                </span>
                                <span
                                  className={cn(
                                    'w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0',
                                    !(answeredQuestions[2] && filters.isPreEstablishment)
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500',
                                  )}
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {qaIndex === 3 && (
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <span className="inline-flex px-2 py-0.5 rounded-md bg-emerald-500/12 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                              Soru 4 / 4 · İstihdam Planı
                            </span>
                            <h4 className="text-lg sm:text-xl font-black text-slate-900 dark:text-zinc-100 leading-snug">
                              İlk yıl personel çalıştıracak mısınız?
                            </h4>
                            <p className="text-xs text-muted-foreground leading-snug">
                              İŞKUR işbaşı eğitim ve bölgesel SGK işveren prim desteğini hesaplar.
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => { setPlannedStaffCount(0); markAnsweredAndAdvance(3, 4); }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setPlannedStaffCount(0); markAnsweredAndAdvance(3, 4);
                                }
                              }}
                              className={cn(
                                'p-3.5 rounded-2xl border transition-all flex flex-col justify-between min-h-[146px] select-none cursor-pointer',
                                (blinkPhase === 1 || blinkPhase === 3) && 'ring-4 ring-amber-400/75 border-amber-500 scale-[1.02]',
                                (answeredQuestions[3] && plannedStaffCount === 0)
                                  ? 'border-2 border-emerald-500 bg-white dark:bg-zinc-900 shadow-sm'
                                  : 'border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/70 hover:border-emerald-400/70',
                              )}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xl leading-none">👤</span>
                                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[10px] font-bold whitespace-nowrap">
                                    Tek Kurucu
                                  </span>
                                </div>
                                <div>
                                  <h5 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                                    Yok
                                  </h5>
                                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                                    Sadece Kurucu İşletme
                                  </p>
                                </div>
                              </div>

                              <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1.5">
                                <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                  ₺0 İstihdam
                                </span>
                                <span
                                  className={cn(
                                    'w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0',
                                    (answeredQuestions[3] && plannedStaffCount === 0)
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500',
                                  )}
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => { setPlannedStaffCount(1); markAnsweredAndAdvance(3, 4); }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setPlannedStaffCount(1); markAnsweredAndAdvance(3, 4);
                                }
                              }}
                              className={cn(
                                'p-3.5 rounded-2xl border transition-all flex flex-col justify-between min-h-[146px] select-none cursor-pointer',
                                (blinkPhase === 2 || blinkPhase === 4) && 'ring-4 ring-amber-400/75 border-amber-500 scale-[1.02]',
                                (answeredQuestions[3] && plannedStaffCount === 1)
                                  ? 'border-2 border-emerald-500 bg-white dark:bg-zinc-900 shadow-sm'
                                  : 'border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/70 hover:border-emerald-400/70',
                              )}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xl leading-none">👥</span>
                                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[10px] font-bold whitespace-nowrap">
                                    İŞKUR & SGK
                                  </span>
                                </div>
                                <div>
                                  <h5 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                                    1–2 Kişi
                                  </h5>
                                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                                    Başlangıç İstihdam Planı
                                  </p>
                                </div>
                              </div>

                              <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1.5">
                                <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                  +SGK & İŞKUR
                                </span>
                                <span
                                  className={cn(
                                    'w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0',
                                    (answeredQuestions[3] && plannedStaffCount === 1)
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500',
                                  )}
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => { setPlannedStaffCount(3); markAnsweredAndAdvance(3, 4); }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setPlannedStaffCount(3); markAnsweredAndAdvance(3, 4);
                                }
                              }}
                              className={cn(
                                'p-3.5 rounded-2xl border transition-all flex flex-col justify-between min-h-[146px] select-none cursor-pointer',
                                (blinkPhase === 2 || blinkPhase === 4) && 'ring-4 ring-amber-400/75 border-amber-500 scale-[1.02]',
                                (answeredQuestions[3] && plannedStaffCount === 3)
                                  ? 'border-2 border-emerald-500 bg-white dark:bg-zinc-900 shadow-sm'
                                  : 'border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/70 hover:border-emerald-400/70',
                              )}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xl leading-none">🏢</span>
                                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[10px] font-bold whitespace-nowrap">
                                    Yüksek Teşvik
                                  </span>
                                </div>
                                <div>
                                  <h5 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                                    3+ Kişi
                                  </h5>
                                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                                    Büyüme Odaklı Ekip
                                  </p>
                                </div>
                              </div>

                              <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1.5">
                                <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                  Azami Destek
                                </span>
                                <span
                                  className={cn(
                                    'w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0',
                                    (answeredQuestions[3] && plannedStaffCount === 3)
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500',
                                  )}
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {qaIndex === 4 && (
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <span className="inline-flex px-2 py-0.5 rounded-md bg-emerald-500/12 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                              Soru 5 / 5 · Yatırım & Bölge Teşviki
                            </span>
                            <h4 className="text-lg sm:text-xl font-black text-slate-900 dark:text-zinc-100 leading-snug">
                              Yatırım Teşvik Belgesi almayı planlıyor musunuz?
                            </h4>
                            <p className="text-xs text-muted-foreground leading-snug">
                              {incentiveZone.zone >= 4
                                ? `${selectedCity} (${incentiveZone.zone}. Bölge) 5510 ilave bölgesel SGK indirimine açıktır; E-TUYS belgesi ek ${incentiveZone.sgkEmployerShareSupportYears} yıl prim desteği sağlar.`
                                : `${selectedCity} (${incentiveZone.zone}. Bölge) için bölgesel SGK prim indirimi yalnızca Sanayi Bakanlığı Yatırım Teşvik Belgesi ile geçerlidir.`}
                            </p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => { setHasInvestmentCertificatePlan(true); markAnsweredAndAdvance(4, "step3"); }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setHasInvestmentCertificatePlan(true); markAnsweredAndAdvance(4, "step3");
                                }
                              }}
                              className={cn(
                                'p-3.5 rounded-2xl border transition-all flex flex-col justify-between min-h-[146px] select-none cursor-pointer',
                                (blinkPhase === 1 || blinkPhase === 3) && 'ring-4 ring-amber-400/75 border-amber-500 scale-[1.02]',
                                (answeredQuestions[4] && hasInvestmentCertificatePlan)
                                  ? 'border-2 border-emerald-500 bg-white dark:bg-zinc-900 shadow-sm'
                                  : 'border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/70 hover:border-emerald-400/70',
                              )}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xl leading-none">🏛️</span>
                                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[10px] font-bold whitespace-nowrap">
                                    E-TUYS Belgesi
                                  </span>
                                </div>
                                <div>
                                  <h5 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                                    Evet, Alacağım
                                  </h5>
                                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                                    Sanayi Bakanlığı Bölgesel Teşviki
                                  </p>
                                </div>
                              </div>

                              <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1.5">
                                <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                  +{incentiveZone.sgkEmployerShareSupportYears} Yıl SGK
                                </span>
                                <span
                                  className={cn(
                                    'w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0',
                                    (answeredQuestions[4] && hasInvestmentCertificatePlan)
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500',
                                  )}
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              </div>
                            </div>

                            <div
                              role="button"
                              tabIndex={0}
                              onClick={() => { setHasInvestmentCertificatePlan(false); markAnsweredAndAdvance(4, "step3"); }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  setHasInvestmentCertificatePlan(false); markAnsweredAndAdvance(4, "step3");
                                }
                              }}
                              className={cn(
                                'p-3.5 rounded-2xl border transition-all flex flex-col justify-between min-h-[146px] select-none cursor-pointer',
                                (blinkPhase === 2 || blinkPhase === 4) && 'ring-4 ring-amber-400/75 border-amber-500 scale-[1.02]',
                                (answeredQuestions[4] && !hasInvestmentCertificatePlan)
                                  ? 'border-2 border-emerald-500 bg-white dark:bg-zinc-900 shadow-sm'
                                  : 'border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/70 hover:border-emerald-400/70',
                              )}
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xl leading-none">📄</span>
                                  <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[10px] font-bold whitespace-nowrap">
                                    Belgesiz Kuruluş
                                  </span>
                                </div>
                                <div>
                                  <h5 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                                    Hayır / Planlamıyorum
                                  </h5>
                                  <p className="text-[11px] text-muted-foreground leading-snug mt-0.5">
                                    {incentiveZone.zone >= 4 ? '5510 İl İndirimi Geçerli' : 'Bölgesel SGK Hariç'}
                                  </p>
                                </div>
                              </div>

                              <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1.5">
                                <span className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                  {incentiveZone.zone >= 4 ? '5510 İl Desteği' : 'Standart SGK'}
                                </span>
                                <span
                                  className={cn(
                                    'w-5 h-5 rounded-full flex items-center justify-center transition-colors shrink-0',
                                    (answeredQuestions[4] && !hasInvestmentCertificatePlan)
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500',
                                  )}
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                        {/* Alt Soru İlerleme Göstergesi */}
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-zinc-800">
                          <div className="flex items-center gap-1.5 shrink-0">
                            {[0, 1, 2, 3, 4].map((idx) => (
                              <button
                                key={idx}
                                type="button"
                                aria-label={`Soru ${idx + 1}`}
                                onClick={() => {
                                  setQaDirection(idx >= qaIndex ? 1 : -1);
                                  setQaIndex(idx);
                                }}
                                className={cn(
                                  'h-1.5 rounded-full transition-all cursor-pointer',
                                  qaIndex === idx ? 'w-6 bg-emerald-600' : 'w-2 bg-slate-200 dark:bg-zinc-700',
                                )}
                              />
                            ))}
                          </div>
                          <span className="text-[10.5px] font-semibold text-muted-foreground whitespace-nowrap">
                            {qaIndex < 4 ? 'Seçimde otomatik ilerler' : 'Seçimde teşvikler açılır'}
                          </span>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <button
                    type="button"
                    aria-label="Sonraki soru"
                    onClick={() => {
                      if (qaIndex < 4) {
                        setQaDirection(1);
                        setQaIndex((i) => i + 1);
                      } else {
                        attemptGoToStep3();
                      }
                    }}
                    className="w-8 h-8 rounded-full border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-2xs flex items-center justify-center shrink-0 hover:border-emerald-500 hover:text-emerald-600 transition-all cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                {/* Akıllı Şirket Türü & Uygunluk Bilgi Şeridi */}
                <div className="p-3 rounded-2xl bg-slate-50/90 dark:bg-zinc-800/50 border border-slate-200/85 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2 text-[11px] text-slate-700 dark:text-zinc-300 min-w-0">
                    <Lightbulb className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="leading-snug">
                      {filters.isYoungEntrepreneur && !companyEntityConfig.youngEntrepreneurEligible
                        ? `18–29 yaş seçtiniz ancak ${companyEntityConfig.shortLabel} şirketinde Genç Girişimci vergi/Bağ-Kur muafiyeti geçersizdir.`
                        : `Seçili profilinize göre ${eligibleProgramCount} / ${grantPrograms.length} devlet desteğine doğrudan uygunsunuz.`}
                    </span>
                  </div>

                  {filters.isYoungEntrepreneur && !companyEntityConfig.youngEntrepreneurEligible ? (
                    <button
                      type="button"
                      onClick={() => setSelectedCompanyType('sahis')}
                      className="h-7 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-bold shrink-0 cursor-pointer"
                    >
                      Şahıs Şirketine Geç
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={attemptGoToStep3}
                      className="h-7 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-bold shrink-0 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Teşvik Planını Gör</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            )}
            {/* ADIM 3: TEŞVİK ÖZETİ, HAK KAZANILAN DESTEKLER VE BAŞVURU ADIMLARI (TEKDÜZE KART GRİDİ) */}
            {currentStepId === 3 && (
              <div className="flex-1 flex flex-col justify-between min-h-0 gap-3">
                <div className="flex items-start justify-between gap-3 pb-2 border-b border-slate-100 dark:border-zinc-800 shrink-0">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold uppercase tracking-wider shrink-0">
                        {eligibleProgramCount} / {grantPrograms.length} Uygun
                      </span>
                      <span className="text-[11px] font-semibold text-muted-foreground truncate">
                        {currentProfile.sectorName} · {companyEntityConfig.shortLabel} · {selectedCity}
                      </span>
                    </div>
                    <h3 className="text-base font-black text-slate-900 dark:text-zinc-100 truncate">
                      Size Özel Teşvikler ve Başvuru Adımları
                    </h3>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="text-[9.5px] font-semibold text-muted-foreground block">
                        Toplam Avantaj
                      </span>
                      <span className="text-base font-black text-emerald-700 dark:text-emerald-400 tabular-nums leading-none">
                        {formatCurrency(totalCalculatedBenefits)}
                      </span>
                    </div>
                    <a
                      href={activeProgram.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 shadow-2xs"
                    >
                      <span>Resmi Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                {/* Üst Grid: 4 Destek Programı Kartı (1. Resimdeki Tekdüze Kart Anatomisi) */}
                <div className="space-y-1.5 shrink-0">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Destek Programları</span>
                    </span>
                    <span className="text-muted-foreground">Başvuru adımları için karta dokunun</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {grantPrograms.map((prog) => {
                      const isSelected = activeProgram.id === prog.id;
                      return (
                        <div
                          key={prog.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => setSelectedProgramId(prog.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedProgramId(prog.id);
                            }
                          }}
                          className={cn(
                            'p-3 rounded-2xl border transition-all flex flex-col justify-between min-h-[144px] select-none cursor-pointer bg-white dark:bg-zinc-900',
                            isSelected
                              ? prog.eligible
                                ? 'border-2 border-emerald-500 shadow-sm ring-2 ring-emerald-500/15'
                                : 'border-2 border-slate-400 bg-slate-50/70 shadow-sm'
                              : prog.eligible
                                ? 'border-emerald-500/35 hover:border-emerald-500/80'
                                : 'border-slate-200/80 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/40 opacity-70 hover:opacity-100',
                          )}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-1.5">
                              {prog.eligible ? (
                                <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                                  <Check className="w-3 h-3 stroke-[2.5]" />
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-zinc-400 shrink-0">
                                  <Lock className="w-3 h-3" />
                                  <span>Şart</span>
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[9.5px] font-bold truncate max-w-[82px]">
                                {prog.provider}
                              </span>
                            </div>

                            <div>
                              <h4
                                onMouseEnter={(e) => setTitleIfTruncated(e, prog.shortTitle)}
                                className="text-[12px] font-bold text-slate-900 dark:text-zinc-100 leading-snug line-clamp-2"
                              >
                                {prog.shortTitle}
                              </h4>
                              <span className="text-[10px] text-muted-foreground block mt-0.5 truncate">
                                {prog.eligible ? 'Hak Kazanıldı' : 'Profil Dışı'}
                              </span>
                            </div>
                          </div>

                          <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1">
                            <span
                              className={cn(
                                'text-[12px] font-extrabold tabular-nums',
                                prog.eligible
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : 'text-slate-400 line-through',
                              )}
                            >
                              {formatCurrency(prog.potentialAmount)}
                            </span>
                            <span
                              className={cn(
                                'px-2 py-0.5 rounded-lg text-[9.5px] font-bold border',
                                isSelected
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300'
                                  : 'bg-slate-50 border-slate-200/80 text-slate-600 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-300',
                              )}
                            >
                              {isSelected ? 'Seçili' : 'Gör'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Orta Grid: Seçili Programa Özel 3 Başvuru Adımı (Aynı Kart Anatomisi) */}
                <div className="space-y-1.5 flex-1 flex flex-col justify-center min-h-0">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-slate-800 dark:text-zinc-200 flex items-center gap-1.5 min-w-0">
                      <Compass className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span onMouseEnter={(e) => setTitleIfTruncated(e)} className="truncate">
                        {activeProgram.shortTitle} — Başvuru Adımları
                      </span>
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold shrink-0">
                      {activeProgram.eligible ? '3 Adım' : 'Şart Uyarısı'}
                    </span>
                  </div>

                  {!activeProgram.eligible && activeProgram.ineligibleReason ? (
                    <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-zinc-800/50 border border-slate-200/85 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-h-[154px]">
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 block">
                          Bu Teşvik Mevcut Profilinizle Eşleşmiyor
                        </span>
                        <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                          {activeProgram.ineligibleReason}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setQaIndex(0); setQaDirection(1); setCurrentStepId(2); }}
                        className="h-8 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        Profili Güncelle
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {activeProgram.steps.map((st) => (
                        <div
                          key={`${activeProgram.id}-${st.stepNumber}`}
                          className="p-3 rounded-2xl border border-emerald-500/35 bg-white dark:bg-zinc-900 flex flex-col justify-between min-h-[154px]"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-emerald-500 text-white text-[10px] font-black flex items-center justify-center shrink-0 tabular-nums">
                                {st.stepNumber}
                              </span>
                              <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 text-[9.5px] font-bold whitespace-nowrap">
                                {st.tag}
                              </span>
                            </div>
                            <div>
                              <h4
                                onMouseEnter={(e) => setTitleIfTruncated(e, st.title)}
                                className="text-[12px] font-bold text-slate-900 dark:text-zinc-100 leading-snug line-clamp-1"
                              >
                                {st.title}
                              </h4>
                              <p
                                onMouseEnter={(e) => setTitleIfTruncated(e, st.desc)}
                                className="text-[10.5px] text-slate-600 dark:text-zinc-300 leading-snug line-clamp-3 mt-1"
                              >
                                {st.desc}
                              </p>
                            </div>
                          </div>

                          <div className="pt-2 mt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-1.5">
                            <span
                              onMouseEnter={(e) => setTitleIfTruncated(e, st.authority)}
                              className="text-[10px] font-bold text-slate-600 dark:text-zinc-400 truncate"
                            >
                              {st.authority}
                            </span>
                            <span className="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400 shrink-0 tabular-nums">
                              {st.stepNumber} / 3
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Alt Sıra: Genel Başvuru Kronolojisi (Taşmayan Sade Kartlar) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 shrink-0">
                  {[
                    {
                      step: '1. Eğitim',
                      title: 'KOSGEB Sertifikası',
                    },
                    {
                      step: '2. Kuruluş',
                      title: `${companyEntityConfig.shortLabel} & İstisna`,
                    },
                    {
                      step: '3. Başvuru',
                      title: 'KOSGEB & İŞKUR',
                    },
                  ].map((item) => (
                    <div
                      key={item.step}
                      className="px-3 py-2.5 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/60 flex items-center justify-between gap-2"
                    >
                      <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                        {item.step}
                      </span>
                      <span className="text-[11px] font-bold text-slate-800 dark:text-zinc-200 whitespace-nowrap">
                        {item.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* ORTA ALT ADIM GEZİNME BUTONLARI */}
            {/* Alt Adım Değiştirme ve İlerleme Çubuğu */}
            <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={currentStepId === 1}
                onClick={() => setCurrentStepId((s) => Math.max(1, s - 1))}
                className="h-8 px-3 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Önceki Adım
              </Button>

              <div className="flex items-center gap-1">
                {GRANT_STEPS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => { if (!hasChosenSector && s.id > 1) { triggerSectorBlink(); } else if (s.id === 3) { attemptGoToStep3(); } else { setCurrentStepId(s.id); } }}
                    className={cn(
                      'h-1.5 rounded-full transition-all cursor-pointer',
                      currentStepId === s.id
                        ? 'w-6 bg-emerald-600'
                        : currentStepId > s.id
                          ? 'w-3 bg-emerald-400'
                          : 'w-1.5 bg-slate-200 dark:bg-zinc-700',
                    )}
                    aria-label={`Adım ${s.id}`}
                  />
                ))}
              </div>

              {currentStepId < GRANT_STEPS.length ? (
                <div className={cn('relative rounded-xl', tour.hl('next'))}>
                <GuidedTourHint tour={tour} step="next" className="absolute -top-7 right-0 z-20" />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    if (hasChosenSector) {
                      if (currentStepId === 2) {
                        attemptGoToStep3();
                      } else {
                        setCurrentStepId((s) => Math.min(GRANT_STEPS.length, s + 1));
                      }
                    } else {
                      triggerSectorBlink();
                    }
                  }}
                  className="h-8 px-4 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <span>
                    {!hasChosenSector
                      ? 'Devam için Sektör Seçin'
                      : `${GRANT_STEPS[currentStepId]?.title || 'Sonraki'} Adımına Geç`}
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
          {/* ========================================================================= */}
          {/* C. SAĞ SÜTUN: TOPLAM DEVLET DESTEĞİ VE GİRİŞİMCİ FİLTRELERİ (col-span-3)  */}
          {/* ========================================================================= */}
          <div className="lg:col-span-3 flex flex-col justify-between space-y-3.5 border-t lg:border-t-0 lg:border-l border-slate-200/70 dark:border-zinc-800/80 pt-4 lg:pt-0 lg:pl-5">
            <div className="space-y-3 flex-1 flex flex-col justify-center">
              {/* 1. Toplam Potansiyel Devlet Desteği Kartı (Birleşik Kokpit Standardı) */}
              <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-emerald-500/15 via-emerald-500/5 to-slate-50 dark:to-zinc-900 border border-emerald-500/30 space-y-2.5 overflow-hidden">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                    Toplam Devlet Desteği
                  </span>
                </div>

                <div className="flex items-center justify-between gap-1.5 min-w-0">
                  <span className="text-2xl sm:text-[26px] font-extrabold text-emerald-700 dark:text-emerald-300 tracking-tight tabular-nums whitespace-nowrap">
                    {hasChosenSector ? formatCurrency(totalCalculatedBenefits) : '—'}
                  </span>
                  <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-center leading-tight whitespace-nowrap shrink-0">
                    {hasChosenSector ? '2026 Aktif' : 'Bekleniyor'}
                  </span>
                </div>

                <div className="space-y-1 pt-1.5 border-t border-emerald-500/20 text-xs">
                  <p className="text-[10.5px] font-medium text-muted-foreground leading-snug">
                    {hasChosenSector
                      ? 'Seçili profilinizle kazanılabilecek hibe, vergi muafiyeti ve Bağ-Kur tasarruflarının canlı toplamı.'
                      : 'Başlamak için ortadaki listeden kurmak istediğiniz sektörü seçin.'}
                  </p>
                </div>
              </div>

              {/* 2. Soru-Cevap Profil Uygunluk Özeti */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-2 text-xs">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                      Profil Uygunluğu
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 whitespace-nowrap shrink-0 tabular-nums">
                    {hasChosenSector ? `${eligibleProgramCount} / ${grantPrograms.length} Uygun` : 'Bekleniyor'}
                  </span>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground">Yaş Grubu:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100">
                      {!answeredQuestions[0] ? 'Bekleniyor' : filters.isYoungEntrepreneur ? '18–29 Yaş' : '30+ Yaş'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground">Kadın Girişimci:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100">
                      {!answeredQuestions[1] ? 'Bekleniyor' : filters.isFemaleEntrepreneur ? 'Evet (+20 Bin)' : 'Hayır'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground">Kuruluş:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100">
                      {!answeredQuestions[2] ? 'Bekleniyor' : filters.isPreEstablishment ? 'Henüz Kurulmadı' : 'Kuruldu'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground">Personel Planı:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100">
                      {!answeredQuestions[3] ? 'Bekleniyor' : plannedStaffCount === 0 ? 'Yok' : plannedStaffCount === 1 ? '1–2 Kişi' : '3+ Kişi'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-muted-foreground">Yatırım Belgesi:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100">
                      {!answeredQuestions[4] ? 'Bekleniyor' : hasInvestmentCertificatePlan ? 'Evet (E-TUYS)' : 'Hayır'}
                    </span>
                  </div>
                </div>

                {hasChosenSector && currentStepId !== 2 && (
                  <button
                    type="button"
                    onClick={() => { setQaIndex(0); setQaDirection(1); setCurrentStepId(2); }}
                    className="w-full h-7 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10.5px] font-bold transition-colors cursor-pointer"
                  >
                    Profili Düzenle
                  </button>
                )}
              </div>
              {/* 3. Teşvik Uygunluk Özeti */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-zinc-100">
                    Teşvik Özeti
                  </span>
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    Canlı
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground truncate">KOSGEB NACE:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap text-right shrink-0">
                      {!hasChosenSector ? 'Sektör bekleniyor' : currentProfile.isKosgebEligible ? '✓ Destek Kapsamında' : 'Kapsam Dışı'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground truncate">Bölgesel Derece:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 whitespace-nowrap tabular-nums text-right shrink-0">
                      {incentiveZone.zone}. Bölge
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 py-1">
                    <span className="text-muted-foreground truncate">Genç Girişimci:</span>
                    <span
                      className={cn(
                        'font-bold whitespace-nowrap text-right shrink-0',
                        !(answeredQuestions[0] && filters.isYoungEntrepreneur)
                          ? 'text-slate-500 dark:text-zinc-400'
                          : companyEntityConfig.youngEntrepreneurEligible
                            ? 'text-sky-600 dark:text-sky-400'
                            : 'text-amber-600 dark:text-amber-400',
                      )}
                    >
                      {!(answeredQuestions[0] && filters.isYoungEntrepreneur)
                        ? 'Pasif'
                        : companyEntityConfig.youngEntrepreneurEligible
                          ? '%100 Aktif'
                          : 'Sadece Şahıs'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sağ Alt Bölge Teşviki Rozeti & Aksiyon Butonları */}
            <div className="space-y-2 pt-1 shrink-0">
              <div className="h-9 px-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs">
                <span className="font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">{incentiveZone.zone}. Bölge Teşviki</span>
                </span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                  {incentiveZone.sgkEmployerShareSupportYears} Yıl SGK
                </span>
              </div>

              {currentStepId === 3 && (
                <Button
                  type="button"
                  onClick={() => setShowReportModal(true)}
                  className="w-full h-9 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs gap-2 shadow-xs cursor-pointer"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Teşvik ve Hibe Raporunu İndir</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. HİBE ŞARTLARI & BAŞVURU DETAY MODALI                                    */}
      {/* ========================================================================= */}
      {activeGrantDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-slate-50/80 dark:bg-zinc-800/80">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold">
                  🏛️
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {activeGrantDetail.programName}
                  </h3>
                  <span className="text-[11px] text-muted-foreground">
                    {activeGrantDetail.provider} • {activeGrantDetail.supportType}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveGrantDetail(null)}
                className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-zinc-700 text-muted-foreground transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/30 space-y-1">
                <span className="text-[10.5px] font-bold text-emerald-900 dark:text-emerald-300 block">
                  Azami Destek Limiti ve Oranı
                </span>
                <div className="text-lg font-black text-emerald-700 dark:text-emerald-300">
                  {formatCurrency(activeGrantDetail.maxAmount)} ({activeGrantDetail.coverageRatio})
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 dark:text-white">Başvuru Koşulları:</h4>
                <ul className="space-y-1.5 pl-4 list-disc text-slate-700 dark:text-zinc-300 text-[11.5px]">
                  {activeGrantDetail.conditions.map((cond, idx) => (
                    <li key={idx} className="leading-snug">
                      {cond}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1 text-slate-600 dark:text-zinc-400 text-[11px]">
                <strong>Yasal Dayanak:</strong> {activeGrantDetail.officialReference}
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between gap-2 bg-white dark:bg-zinc-900">
              <Button
                type="button"
                variant="outline"
                onClick={() => setActiveGrantDetail(null)}
                className="h-9 text-xs font-bold"
              >
                Kapat
              </Button>
              <a
                href={activeGrantDetail.applicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-xs"
              >
                <span>e-Devlet Portalı ile Başvur</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. TEŞVİK & HİBE TAM RAPOR YAZDIRMA / İNDİRME MODALI                      */}
      {/* ========================================================================= */}
      {showReportModal && currentStepId === 3 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div
            id="printable-roadmap-modal"
            className="relative w-full max-w-3xl rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-slate-50/80 dark:bg-zinc-800/80">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{currentProfile.emoji}</span>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    {currentProfile.sectorName} - 2026 Hibe ve Teşvik Raporu
                  </h3>
                  <span className="text-[11px] text-muted-foreground">
                    NACE: {currentProfile.naceCode} • {selectedCity} / {selectedDistrict}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-zinc-700 text-muted-foreground transition-colors cursor-pointer no-print"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/30">
                  <span className="text-[10px] text-muted-foreground block">Toplam Devlet Desteği</span>
                  <span className="font-black text-sm text-emerald-700 dark:text-emerald-300">
                    {formatCurrency(totalCalculatedBenefits)}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800">
                  <span className="text-[10px] text-muted-foreground block">Bölgesel Teşvik</span>
                  <span className="font-black text-sm text-slate-900 dark:text-white">
                    {incentiveZone.zone}. Bölge ({selectedCity})
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800">
                  <span className="text-[10px] text-muted-foreground block">KOSGEB Kategorisi</span>
                  <span className="font-black text-sm text-indigo-600 dark:text-indigo-400">
                    {currentProfile.kosgebCategory}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                  Hak Kazanılan Destek ve Tasarruf Kalemleri
                </h4>
                {currentProfile.availableGrants.map((g) => (
                  <div
                    key={g.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-zinc-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>{g.programName}</span>
                      <span className="text-emerald-600">{formatCurrency(g.maxAmount)}</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Kurum: {g.provider} • Tür: {g.supportType} • Oran: {g.coverageRatio}
                    </p>
                    <div className="text-[11px] text-slate-700 dark:text-zinc-300">
                      <strong>Şartlar:</strong> {g.conditions.join(' • ')}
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
                onClick={() => {
                  const report = generateFullIncentiveReport();
                  downloadFile(`${currentProfile.sectorId}_tesvik_ve_hibe_raporu.doc`, report);
                }}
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
                  onClick={() => setShowReportModal(false)}
                  className="h-9 text-xs font-bold"
                >
                  Kapat
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => window.print()}
                  className="h-9 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Raporu Yazdır / PDF İndir</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. KOSGEB PROJE DANIŞMANI İLE GÖRÜŞ MODALI                                */}
      {/* ========================================================================= */}
      {showConsultantModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold text-lg">
                  🤝
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    KOSGEB ve Teşvik Danışmanı
                  </h3>
                  <span className="text-[11px] text-muted-foreground">
                    {currentProfile.sectorName} Başvuru Desteği
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowConsultantModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-zinc-700 text-muted-foreground transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {consultantFormSubmitted ? (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-500/30 text-center space-y-2">
                <div className="text-2xl">✅</div>
                <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                  Talebiniz Başarıyla Alındı!
                </h4>
                <p className="text-[11.5px] text-muted-foreground">
                  KOSGEB akredite proje danışmanımız en geç 2 iş saati içerisinde kayıtlı telefon ve e-posta adresinizden sizinle iletişime geçecektir.
                </p>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setShowConsultantModal(false)}
                  className="w-full mt-2 bg-emerald-600 text-white text-xs font-bold"
                >
                  Tamam
                </Button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setConsultantFormSubmitted(true);
                }}
                className="space-y-3 text-xs"
              >
                <p className="text-[11.5px] text-muted-foreground">
                  <strong>{currentProfile.sectorName}</strong> için azami{' '}
                  <strong>{formatCurrency(totalCalculatedBenefits)}</strong> hibe ve teşvik dosyanızın KOSGEB onayına sunulması için danışman talep formu oluşturun:
                </p>

                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-muted-foreground">Ad Soyad</label>
                  <input
                    type="text"
                    required
                    placeholder="Adınız Soyadınız"
                    className="w-full h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10.5px] font-bold text-muted-foreground">Telefon Numarası</label>
                  <input
                    type="tel"
                    required
                    placeholder="05XX XXX XX XX"
                    className="w-full h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowConsultantModal(false)}
                    className="h-9 text-xs font-bold"
                  >
                    İptal
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    className="h-9 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-4"
                  >
                    Danışman Talebi Gönder →
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default HomeGrantsIncentivesSection;
