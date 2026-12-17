'use client';

import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useGuidedTour } from '@/features/common/guided-tour/use-guided-tour';
import { GuidedTourHint } from '@/features/common/guided-tour/GuidedTourHint';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  Compass,
  Search,
  MapPin,
  Sparkles,
  Users,
  Handshake,
  CheckCircle2,
  Lock,
  Plus,
  Send,
  ShieldCheck,
  ChevronDown,
  Gift,
  Building2,
  Briefcase,
  X,
  Layers,
  MessageSquare,
} from 'lucide-react';
import {
  MerchantCard,
  MerchantSectorCategory,
  CreateCardInput,
  JobReferralInput,
} from '@/features/merchant-referral/types/merchant-referral.types';
import {
  INITIAL_MERCHANT_CARDS,
  TURKEY_ALL_PROFESSIONS,
  TURKEY_REFERANS_CITIES,
  TURKEY_CITY_DISTRICTS,
  getDistrictGeoCenter,
  getProfessionPopularityScore,
  type ProfessionItem,
} from '@/features/merchant-referral/data/merchant-referral-catalog';
import {
  getMergedReferansMerchantCards,
  HIZMET_KARTVIZIT_STORAGE_KEY,
  HIZMET_KARTVIZIT_SYNC_EVENT,
} from '@/features/merchant-referral/services/hizmet-listing-kartvizit-sync.service';
import { ClassicBusinessCard } from '@/features/merchant-referral/components/ClassicBusinessCard';
import { LeaveCardModal } from '@/features/merchant-referral/components/LeaveCardModal';
import { LeaveCardToMerchantModal } from '@/features/merchant-referral/components/LeaveCardToMerchantModal';
import { ReferWorkModal } from '@/features/merchant-referral/components/ReferWorkModal';
import { DirectContactModal } from '@/features/merchant-referral/components/DirectContactModal';
import {
  MerchantAuthRequiredModal,
  type MerchantAuthModalMode,
} from '@/features/merchant-referral/components/MerchantAuthRequiredModal';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { GC_PAGE_CONTAINER_CLASS, GC_COCKPIT_CARD_HEIGHT_CLASS } from './layout-scale.config';
import { TURKEY_CITY_RENTAL_RATES } from '@/features/business-setup/data/district-rental-rates';
import { cn } from '@/lib/utils';

// Dynamic SSR-Safe Leaflet Harita
const ReferansimRadarMap = dynamic(
  () => import('@/features/merchant-referral/components/ReferansimRadarMap'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[360px] lg:min-h-[440px] w-full flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-100/70 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
          <Compass className="h-6 w-6 animate-spin" />
        </div>
        <p className="mt-3 text-xs font-semibold text-muted-foreground">
          Referansım Haritası Yükleniyor...
        </p>
      </div>
    ),
  },
);

const RADIUS_OPTIONS = [
  { label: '250m', value: 250 },
  { label: '500m', value: 500 },
  { label: '1km', value: 1000 },
  { label: '2km', value: 2000 },
  { label: '5km', value: 5000 },
  { label: 'Tüm İl', value: 25000 },
];

// Kelime bazlı tam eşleşme kontrolü (Alt dize tuzağı ve çapraz kategori sızıntısını engeller)
function matchesWord(text: string, targetWord: string): boolean {
  if (!text || !targetWord) return false;
  const tokens = text.toLowerCase().split(/[\s,./&()\-–—_]+/);
  const target = targetWord.toLowerCase().trim();
  if (!target) return false;
  return tokens.some((t) => t === target || (target.length >= 4 && t.startsWith(target)));
}

// Meslek eşleştirme yardımcı fonksiyonu (Sıkı Kategori İzolasyonu ve Kelime Doğrulaması)
function cardMatchesProfession(card: MerchantCard, prof: ProfessionItem): boolean {
  // 1. Kategori İzolasyonu: Sektör kategorisi uyuşmayan kartları kesinlikle ele
  if (prof.category && card.sectorCategory) {
    if (prof.category !== card.sectorCategory) {
      return false;
    }
  }

  const cProf = (card.profession || '').toLowerCase();
  const cTitle = (card.sectorTitle || '').toLowerCase();
  const bName = (card.businessName || '').toLowerCase();
  const pTitle = prof.title.toLowerCase();

  // 2. Doğrudan Başlık veya Unvan Eşleşmesi
  if (cProf.includes(pTitle) || pTitle.includes(cProf)) return true;
  if (cTitle.includes(pTitle) || pTitle.includes(cTitle)) return true;
  if (bName.includes(pTitle) || pTitle.includes(bName)) return true;

  // 3. Kelime Bazlı Anahtar Kelime Eşleşmesi (Örn: "taşıma" içindeki "aşı" tuzağı engellenir)
  if (prof.searchKeywords && prof.searchKeywords.length > 0) {
    for (const kw of prof.searchKeywords) {
      if (matchesWord(cProf, kw) || matchesWord(cTitle, kw) || matchesWord(bName, kw)) {
        return true;
      }
    }
  }

  return false;
}

export interface HomeReferansimRadarSectionProps {
  fold?: boolean;
  externalProfessionFilter?: string;
  initialCity?: string;
  initialDistrict?: string;
  initialProfessionId?: string;
  onCityChange?: (city: string) => void;
  onDistrictChange?: (district: string) => void;
  onProfessionChange?: (professionId: string) => void;
}

export function HomeReferansimRadarSection({
  fold = false,
  externalProfessionFilter,
  initialCity = 'İstanbul',
  initialDistrict = 'Kadıköy',
  initialProfessionId = 'all',
  onCityChange,
  onDistrictChange,
  onProfessionChange,
}: HomeReferansimRadarSectionProps) {
  // 1. TÜM KARTVİZİTLER (Ustalar ve Hizmetler ilanları otomatik dahil edilir)
  const [allCards, setAllCards] = useState<MerchantCard[]>(() => getMergedReferansMerchantCards());

  // Yeni yayınlanan Ustalar ve Hizmetler ilanlarını canlı olarak Benim Referansım'a ekle
  useEffect(() => {
    const refreshSyncedCards = () => {
      setAllCards((prev) => {
        const merged = getMergedReferansMerchantCards();
        const existingManual = prev.filter(
          (c) => !merged.some((m) => m.id === c.id),
        );
        return [...existingManual, ...merged];
      });
    };

    refreshSyncedCards();

    const handleStorage = (event: StorageEvent) => {
      if (event.key === HIZMET_KARTVIZIT_STORAGE_KEY) {
        refreshSyncedCards();
      }
    };

    window.addEventListener(HIZMET_KARTVIZIT_SYNC_EVENT, refreshSyncedCards);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(HIZMET_KARTVIZIT_SYNC_EVENT, refreshSyncedCards);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // 2. TÜM ŞEHİRLER (İl ve ilçe seçimi her zaman tüm iller, sonra ilin tüm ilçeleri)
  const availableCities = useMemo(() => {
    return [...TURKEY_REFERANS_CITIES];
  }, []);

  // LOKASYON DURUMU (Varsayılan İstanbul - Kadıköy veya dışarıdan gelen)
  const [selectedCity, setSelectedCity] = useState<string>(initialCity);

  // TÜM İLÇELER (Seçili ilin tüm ilçeleri)
  const availableDistricts = useMemo(() => {
    const catalogDistricts = TURKEY_CITY_DISTRICTS[selectedCity] || [];
    return catalogDistricts.length > 0 ? catalogDistricts : ['Merkez'];
  }, [selectedCity]);

  const [selectedDistrict, setSelectedDistrict] = useState<string>(initialDistrict);

  // Merkez Koordinatları
  const [centerCoords, setCenterCoords] = useState(() =>
    getDistrictGeoCenter(initialCity, initialDistrict),
  );
  const [radiusMeters, setRadiusMeters] = useState<number>(1000);

  // Dışarıdan gelen lokasyon senkronizasyonu (atomik il + ilçe eşlemesi — eski şehirle koordinat çakışmasını önler)
  useEffect(() => {
    const nextCity = initialCity || selectedCity;
    const nextDistrict = initialDistrict || selectedDistrict;
    if (nextCity === selectedCity && nextDistrict === selectedDistrict) return;

    setSelectedCity(nextCity);
    setSelectedDistrict(nextDistrict);
    const isAll =
      nextDistrict === 'all'
      || nextDistrict === 'Tümü'
      || nextDistrict.toLocaleLowerCase('tr-TR').startsWith('tüm ');
    setCenterCoords(getDistrictGeoCenter(nextCity, isAll ? 'all' : nextDistrict));
    setRadiusMeters(isAll ? 25000 : 1000);
  }, [initialCity, initialDistrict]);

  // Şehir değiştiğinde: eğer "Tümü" seçiliyse tüm ili koru, değilse o ilin ilk ilçesini seç
  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    onCityChange?.(city);
    if (selectedDistrict === 'all' || selectedDistrict === 'Tümü') {
      setCenterCoords(getDistrictGeoCenter(city, 'all'));
      setRadiusMeters(25000);
      onDistrictChange?.('all');
    } else {
      const catalogDistricts = TURKEY_CITY_DISTRICTS[city] || [];
      const firstDistrict = catalogDistricts[0] || 'Merkez';
      setSelectedDistrict(firstDistrict);
      setCenterCoords(getDistrictGeoCenter(city, firstDistrict));
      setRadiusMeters(1000);
      onDistrictChange?.(firstDistrict);
    }
  };

  const handleDistrictChange = (district: string) => {
    setSelectedDistrict(district);
    onDistrictChange?.(district);
    if (district === 'all' || district === 'Tümü') {
      setCenterCoords(getDistrictGeoCenter(selectedCity, 'all'));
      setRadiusMeters(25000);
    } else {
      setCenterCoords(getDistrictGeoCenter(selectedCity, district));
      setRadiusMeters(1000);
    }
  };

  // 3. MESLEK SEÇİMİ VE ARAMA FİLTRESİ
  const [selectedProfessionId, setSelectedProfessionId] = useState<string>(initialProfessionId || 'all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleSelectProfession = (profId: string) => {
    setSelectedProfessionId(profId);
    onProfessionChange?.(profId);
  };

  useEffect(() => {
    if (initialProfessionId && initialProfessionId !== selectedProfessionId) {
      setSelectedProfessionId(initialProfessionId);
    }
  }, [initialProfessionId]);

  // Dışarıdan meslek yönlendirmesi (Ortalama Mesleki Ücretler sekmesinden geçiş)
  useEffect(() => {
    if (!externalProfessionFilter) return;
    const filterKey = externalProfessionFilter.toLowerCase().trim();
    if (!filterKey || filterKey === 'all') {
      setSelectedProfessionId('all');
      setSearchQuery('');
      return;
    }
    const matchedProf = TURKEY_ALL_PROFESSIONS.find(
      (p) =>
        p.id === filterKey ||
        p.id.includes(filterKey) ||
        filterKey.includes(p.id) ||
        p.title.toLowerCase().includes(filterKey) ||
        p.searchKeywords?.some((k) => filterKey.includes(k) || k.includes(filterKey)),
    );
    if (matchedProf) {
      setSelectedProfessionId(matchedProf.id);
      setSearchQuery('');
    } else {
      setSelectedProfessionId('all');
      setSearchQuery(filterKey);
    }
  }, [externalProfessionFilter]);

  // 4. SEÇİLİ KARTVİZİT (Sağ sütun vitrini — null olduğunda seçim kaldırılır)
  const [selectedCardId, setSelectedCardId] = useState<string | null>('card-sigorta-guven');

  // 5. KABUL EDİLEN KARTVİZİTLER
  const [acceptedCardIds, setAcceptedCardIds] = useState<string[]>(['card-oto-elit']);

  // 6. AUTH VE MODALLAR
  const { isAuthenticated } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<MerchantAuthModalMode>('publish');
  const [authTargetMerchant, setAuthTargetMerchant] = useState<string | undefined>(undefined);

  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isLeaveToMerchantModalOpen, setIsLeaveToMerchantModalOpen] = useState(false);
  const [isReferModalOpen, setIsReferModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);

  // Toast Bildirimi
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [locationTouched, setLocationTouched] = useState(false);
  const [professionTouched, setProfessionTouched] = useState(false);
  const [radiusTouched, setRadiusTouched] = useState(false);
  const [cardTouched, setCardTouched] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 7. SEÇİLİ BÖLGEDEKİ KARTVİZİTLER (Tümü seçildiğinde tüm ilin kartvizitleri)
  const districtCards = useMemo(() => {
    if (selectedDistrict === 'all' || selectedDistrict === 'Tümü') {
      return allCards.filter(
        (c) => c.city.toLowerCase() === selectedCity.toLowerCase(),
      );
    }
    return allCards.filter(
      (c) =>
        c.city.toLowerCase() === selectedCity.toLowerCase() &&
        c.district.toLowerCase() === selectedDistrict.toLowerCase(),
    );
  }, [allCards, selectedCity, selectedDistrict]);

  // Seçili ilçedeki kartvizit sayısına göre meslek sayıları
  const professionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    TURKEY_ALL_PROFESSIONS.forEach((prof) => {
      const matchCount = districtCards.filter((card) => cardMatchesProfession(card, prof)).length;
      counts[prof.id] = matchCount;
    });
    return counts;
  }, [districtCards]);

  // Dikey listede gösterilecek meslekler:
  // "En çok seçilen mesleklerden en aza devam sonra A-Z"
  const displayedProfessions = useMemo(() => {
    let list = [...TURKEY_ALL_PROFESSIONS];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.searchKeywords?.some((k) => k.toLowerCase().includes(q)),
      );
    }

    return list.sort((a, b) => {
      const countA = professionCounts[a.id] || 0;
      const countB = professionCounts[b.id] || 0;
      // 1. Seçili ilçede kartviziti olanlar en üstte (en çok seçilenden en aza)
      if (countA > 0 || countB > 0) {
        if (countA !== countB) {
          return countB - countA;
        }
      }
      // 2. Devamında platform genelinde en çok seçilen / popüler meslekler
      const scoreA = getProfessionPopularityScore(a.title);
      const scoreB = getProfessionPopularityScore(b.title);
      if (scoreA > 0 || scoreB > 0) {
        if (scoreA !== scoreB) {
          return scoreB - scoreA;
        }
      }
      // 3. Sonra A-Z alfabetik sıralama
      return a.title.localeCompare(b.title, 'tr-TR');
    });
  }, [searchQuery, professionCounts]);

  // 8. FİLTRELENMİŞ KARTVİZİTLER (ŞEHİR + İLÇE + SEÇİLİ MESLEK)
  const filteredCards = useMemo(() => {
    let base = districtCards.length > 0
      ? districtCards
      : allCards.filter((c) => c.city.toLowerCase() === selectedCity.toLowerCase());

    if (selectedProfessionId !== 'all') {
      const selectedProf = TURKEY_ALL_PROFESSIONS.find((p) => p.id === selectedProfessionId);
      if (selectedProf) {
        base = base.filter((card) => cardMatchesProfession(card, selectedProf));
      }
    }

    if (searchQuery.trim() && selectedProfessionId === 'all') {
      const q = searchQuery.toLowerCase().trim();
      base = base.filter(
        (c) =>
          c.businessName.toLowerCase().includes(q) ||
          c.ownerName.toLowerCase().includes(q) ||
          c.profession.toLowerCase().includes(q) ||
          c.sectorTitle.toLowerCase().includes(q),
      );
    }

    return base;
  }, [districtCards, allCards, selectedCity, selectedProfessionId, searchQuery]);

  // Seçili Meslek veya bölge değiştiğinde, eğer seçili kart filtre dışında kaldıysa seçimi kaldır
  useEffect(() => {
    if (selectedCardId) {
      const stillExists = filteredCards.some((c) => c.id === selectedCardId);
      if (!stillExists) {
        setSelectedCardId(null);
      }
    }
  }, [filteredCards, selectedCardId]);

  // Seçili Kartvizit Nesnesi (Haritada boş alan seçildiğinde null olur)
  const activeCard = useMemo(() => {
    if (!selectedCardId) return null;
    return filteredCards.find((c) => c.id === selectedCardId) || null;
  }, [filteredCards, selectedCardId]);

  // Seçili Kartvizitin Sunulan Hizmet ve Uzmanlık Alanları
  const activeCardServices = useMemo(() => {
    if (!activeCard) return [];
    const text = `${activeCard.servicesSummary || ''} ${activeCard.targetReferrals || ''} ${activeCard.profession || ''}`.toLowerCase();

    if (activeCard.sectorCategory === 'automotive') {
      if (text.includes('sigorta') || text.includes('kasko')) {
        return ['Kasko ve Trafik Poliçesi', 'DASK ve Konut', 'Filo Araç Sigortası', '15 Dk Poliçe'];
      }
      if (text.includes('galeri') || text.includes('araç alım')) {
        return ['2. El Araç Alım-Satım', 'Ekspertiz Garantisi', 'Konsinye Satış', 'Takas İmkanı'];
      }
      if (text.includes('ekspertiz')) {
        return ['Dyno Motor Testi', 'Kaporta ve Boya Kontrol', 'Yanal Kayma ve Fren', 'OBD Beyin Testi'];
      }
      if (text.includes('mekanik') || text.includes('bakım')) {
        return ['Periyodik Bakım', 'Motor ve Şanzıman', 'Fren ve Balata', 'Bilgisayarlı Arıza'];
      }
      return ['Oto Bakım ve Onarım', 'Yedek Parça', 'Periyodik Kontrol', 'Hızlı Servis'];
    }

    if (activeCard.sectorCategory === 'real-estate') {
      if (text.includes('nakliyat') || text.includes('taşıma')) {
        return ['Asansörlü Nakliyat', 'Şehirlerarası Taşıma', 'Sigortalı Paketleme', 'Eşya Depolama'];
      }
      if (text.includes('emlak') || text.includes('gayrimenkul')) {
        return ['Konut ve Ticari Satış', 'Kiralama Danışmanlığı', 'Ekspertiz ve Değerleme', 'Tapu Takip'];
      }
      if (text.includes('boya') || text.includes('tadilat')) {
        return ['İç Cephe Boya Badana', 'Alçıpan ve Kartonpiyer', 'Anahtar Teslim Tadilat', 'Su Yalıtımı'];
      }
      return ['Emlak Danışmanlığı', 'Taşınma ve Lojistik', 'Bina Bakım', 'Tadilat Hizmeti'];
    }

    if (activeCard.sectorCategory === 'corporate-finance') {
      if (text.includes('müşavir') || text.includes('muhasebe')) {
        return ['Şirket Kuruluşu (LTD/A.Ş)', 'E-Fatura ve E-Defter', 'KDV İade ve Vergi', 'SGK Bordrolama'];
      }
      if (text.includes('avukat') || text.includes('hukuk')) {
        return ['Ticaret ve Şirketler Hukuku', 'Sözleşmeler', 'İş Hukuku Danışmanlığı', 'Dava Takibi'];
      }
      return ['Mali Müşavirlik', 'Hukuki Danışmanlık', 'Finansal Planlama', 'Kurumsal Çözüm'];
    }

    if (activeCard.sectorCategory === 'pet-care') {
      return ['7/24 Acil ve Cerrahi', 'Aşı ve Parazit Takibi', 'Dijital Röntgen ve Tahlil', 'Pet Ağız ve Diş Sağlığı'];
    }

    if (activeCard.sectorCategory === 'food-hospitality') {
      return ['Toplu İkram ve Catering', 'Özel Menü Tedariği', 'Toptan ve Perakende', 'Özel Gün Siparişi'];
    }

    if (activeCard.sectorCategory === 'craft-services') {
      return ['Acil Müdahale Servisi', 'Usta Garantili İşçilik', 'Yerinde Montaj ve Tamir', 'Yedek Parça'];
    }

    if (activeCard.sectorCategory === 'dijital-ai') {
      return ['Web ve Mobil Geliştirme', 'Yapay Zekâ Entegrasyonu', 'SEO ve Dijital Büyüme', 'SaaS Çözümleri'];
    }

    const fallback = (activeCard.servicesSummary || '')
      .split(/[,.;]/)
      .map((s) => s.trim())
      .filter((s) => s.length > 3 && s.length < 30);
    if (fallback.length >= 2) {
      return fallback.slice(0, 4);
    }
    return [activeCard.profession, activeCard.sectorTitle, ...(activeCard.symbioticPartners || [])].slice(0, 4);
  }, [activeCard]);

  const isCurrentCardAccepted = acceptedCardIds.includes(activeCard?.id || '');

  // 9. AKSİYON TETİKLEYİCİLERİ
  const handleSelectCard = useCallback((card: MerchantCard | null) => {
    setSelectedCardId(card ? card.id : null);
  }, []);

  const handleOpenLeaveModal = () => {
    if (!isAuthenticated) {
      setAuthModalMode('publish');
      setAuthTargetMerchant(undefined);
      setIsAuthModalOpen(true);
      return;
    }
    setIsLeaveModalOpen(true);
  };

  const handleOpenLeaveToMerchantModal = () => {
    if (!activeCard) return;
    if (!isAuthenticated) {
      setAuthModalMode('publish');
      setAuthTargetMerchant(activeCard.businessName);
      setIsAuthModalOpen(true);
      return;
    }
    setIsLeaveToMerchantModalOpen(true);
  };

  const handleOpenReferModal = () => {
    if (!activeCard) return;
    if (!isAuthenticated) {
      setAuthModalMode('refer');
      setAuthTargetMerchant(activeCard.businessName);
      setIsAuthModalOpen(true);
      return;
    }
    setIsReferModalOpen(true);
  };

  const handleOpenContactModal = () => {
    if (!activeCard) return;
    if (!isAuthenticated) {
      setAuthModalMode('refer');
      setAuthTargetMerchant(activeCard.businessName);
      setIsAuthModalOpen(true);
      return;
    }
    setIsContactModalOpen(true);
  };

  const handleCircleChanged = (lat: number, lng: number, radius: number, newZoom?: number) => {
    setCenterCoords((prev) => ({
      lat,
      lng,
      zoom: Number.isFinite(newZoom) ? newZoom! : prev.zoom,
    }));
    setRadiusMeters(radius);
    showToast(`📍 Harita konumu güncellendi: [${lat.toFixed(3)}, ${lng.toFixed(3)}]`);
  };

  // Yeni Kartvizit Oluşturma
  const handleCreateCard = (data: CreateCardInput) => {
    const newCard: MerchantCard = {
      id: `card-${Date.now()}`,
      businessName: data.businessName,
      ownerName: data.ownerName,
      ownerTitle: data.ownerTitle || 'İşletme Sahibi',
      sectorCategory: data.sectorCategory,
      sectorTitle: data.profession || 'Yerel Esnaf',
      profession: data.profession || 'Esnaf ve Zanaatkar',
      city: data.city,
      district: data.district,
      addressSummary: `${data.district}, ${data.city}`,
      addressFull: `${data.district} Merkez, ${data.city}`,
      latitude: centerCoords.lat + (Math.random() - 0.5) * 0.006,
      longitude: centerCoords.lng + (Math.random() - 0.5) * 0.006,
      phoneMasked: `${data.phone.slice(0, 4)} ••• •• ${data.phone.slice(-2)}`,
      phoneUnmasked: data.phone,
      emailMasked: `${data.ownerName.charAt(0).toLowerCase()}••••••@${data.businessName.split(' ')[0].toLowerCase()}.com`,
      emailUnmasked: `iletisim@${data.businessName.split(' ')[0].toLowerCase()}.com`,
      website: `www.${data.businessName.split(' ')[0].toLowerCase()}.com`,
      whatsappAvailable: true,
      isVerified: true,
      verifiedYear: new Date().getFullYear(),
      referralCount: 1,
      rating: 5.0,
      cardTheme: data.cardTheme || 'amber',
      servicesSummary: data.servicesSummary,
      targetReferrals: data.targetReferrals,
      symbioticPartners: ['Komşu Esnaflar'],
      specialNeighborOffer: data.specialNeighborOffer || 'Komşu esnaf müşterilerine %10 özel indirim',
    };

    setAllCards((prev) => [newCard, ...prev]);
    setAcceptedCardIds((prev) => [...prev, newCard.id]);
    setSelectedCardId(newCard.id);
    showToast('🎉 Kartvizitiniz Referansım Haritası’na başarıyla eklendi!');
  };

  const handleReferLead = (lead: JobReferralInput) => {
    setAllCards((prev) =>
      prev.map((c) =>
        c.id === lead.targetCardId ? { ...c, referralCount: c.referralCount + 1 } : c,
      ),
    );
    showToast('🤝 İş yönlendirmesi başarıyla iletildi! +1 Referans puanı kazandınız.');
  };

  const tour = useGuidedTour({
    tourId: 'referansim',
    containerRef: sectionRef,
    enabled: !isAuthModalOpen && !isLeaveModalOpen && !isLeaveToMerchantModalOpen && !isReferModalOpen && !isContactModalOpen,
    steps: [
      { id: 'location', hint: 'İl/ilçe seç', done: locationTouched, autoAdvanceMs: 4500 },
      { id: 'profession', hint: 'Meslek seç', done: professionTouched, sequenceLength: Math.min(5, displayedProfessions.length) },
      { id: 'radius', hint: 'Mesafeyi ayarla', done: radiusTouched, sequenceLength: RADIUS_OPTIONS.length, autoAdvanceMs: 4500 },
      { id: 'map', hint: 'Haritada bir kartvizite tıkla', done: cardTouched, autoAdvanceMs: 6000 },
      { id: 'contact', hint: 'İletişime geç ya da kartvizit bırak', sequenceLength: 2, autoAdvanceMs: 6000 },
      { id: 'ownCard', hint: 'Kendi kartvizitini haritaya ekle', autoAdvanceMs: 8000 },
    ],
  });

  return (
    <section
      ref={sectionRef}
      id="referans-section"
      className={cn(
        'relative z-[1] min-w-0 overflow-x-hidden bg-transparent dark:bg-transparent',
        fold && 'shrink-0',
      )}
      aria-labelledby="home-referans-heading"
    >
      {/* Toast Bildirimi */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[110] flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold text-xs sm:text-sm shadow-2xl border border-amber-500/30 animate-slide-up">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div
        className={cn(
          'mx-auto w-full px-5 lg:px-8',
          GC_PAGE_CONTAINER_CLASS,
          fold ? 'pt-3 pb-0' : 'py-8 sm:py-10 lg:py-12',
        )}
      >
        {/* ========================================================================= */}
        {/* ANA REFERANSIM RADAR KOKPİTİ (3 ENTEGRE SÜTUN — 704px EŞİT YÜKSEKLİK)     */}
        {/* ========================================================================= */}
        <div className={cn("relative overflow-hidden rounded-3xl bg-white/95 dark:bg-zinc-900/90 border-2 border-slate-200/90 dark:border-zinc-800 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)] p-4 sm:p-5 lg:p-6 flex flex-col backdrop-blur-md", GC_COCKPIT_CARD_HEIGHT_CLASS)}>
          
          {/* Arka Plan Yumuşak Ambiyans Işıması (Amber Sekme Rengi) */}
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:flex-1 lg:min-h-0">
            
            {/* ========================================================================= */}
            {/* A. SOL SÜTUN: LOKASYON SEÇİMİ & MESLEK GRUPLARI (~280px - lg:col-span-3)  */}
            {/* ========================================================================= */}
            <div className="lg:col-span-3 flex flex-col justify-between space-y-4 border-b lg:border-b-0 lg:border-r border-slate-200/70 dark:border-zinc-800/80 pb-5 lg:pb-0 lg:pr-5 lg:h-full min-h-0">
              <div className="flex flex-col flex-1 min-h-0">
                {/* 1. Lokasyon Seçimi (81 İl ve İlçe — Kokpit Standardı) */}
                <div className="mb-3 space-y-1.5 shrink-0">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block whitespace-nowrap">
                      Lokasyon Seçimi (81 İl)
                    </label>
                    <GuidedTourHint tour={tour} step="location" />
                  </div>

                  {/* İl ve İlçe İkili Seçici Izgarası */}
                  <div className={cn('grid grid-cols-2 gap-1.5 rounded-xl', tour.hl('location'))} onChangeCapture={() => setLocationTouched(true)}>
                    <select
                      aria-label="İl Seçimi"
                      value={selectedCity}
                      onChange={(e) => handleCityChange(e.target.value)}
                      className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer"
                    >
                      {availableCities.map((city) => (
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
                      className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer"
                    >
                      <option value="all">Tümü</option>
                      {availableDistricts.map((dist) => (
                        <option key={dist} value={dist}>
                          {dist}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 2. Esnaf / Meslek Grubu Arama */}
                <div className="mb-2.5 space-y-1.5 shrink-0">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block whitespace-nowrap">
                      Esnaf / Meslek Grubu
                    </label>
                    {tour.step === 'profession' ? (
                      <GuidedTourHint tour={tour} step="profession" />
                    ) : (
                      <span className="text-[10.5px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full tabular-nums shrink-0">
                        {filteredCards.length} Kart
                      </span>
                    )}
                  </div>

                  <div className="relative flex items-center">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Meslek ara (örn: Sigortacı, Avukat)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 pl-8 pr-8 text-xs font-semibold text-foreground placeholder:text-muted-foreground placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Dikey Meslek Listesi (Sabit 72px + snap-y ile her zaman tam 6 kutu) */}
                <div className="flex-1 min-h-0 h-[400px] lg:h-auto overflow-y-auto snap-y snap-mandatory space-y-2.5 pr-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-zinc-800">
                  {/* Tüm Meslekler Butonu */}
                  <button
                    type="button"
                    onClick={() => handleSelectProfession('all')}
                    className={cn(
                      'w-full h-[72px] shrink-0 snap-start flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all duration-200 group border cursor-pointer',
                      selectedProfessionId === 'all'
                        ? 'bg-amber-500/15 border-amber-500/60 text-slate-900 dark:text-white shadow-xs font-bold ring-1 ring-amber-500/30'
                        : 'bg-white/80 dark:bg-zinc-900/60 border-slate-200/80 dark:border-zinc-800/80 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800/50 font-medium',
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-base shrink-0">🌐</span>
                      <span className="text-xs truncate font-bold">Tüm Meslekler</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 tabular-nums">
                        {districtCards.length || allCards.length} Toplam
                      </span>
                    </div>
                  </button>

                  {/* Türkiye'deki Tüm Meslekler */}
                  {displayedProfessions.map((prof) => {
                    const isSelected = selectedProfessionId === prof.id;
                    const count = professionCounts[prof.id] || 0;

                    return (
                      <button
                        key={prof.id}
                        type="button"
                        onClick={() => {
                          setProfessionTouched(true);
                          handleSelectProfession(prof.id);
                        }}
                        title={prof.title}
                        className={cn(
                          tour.hl('profession', displayedProfessions.indexOf(prof)),
                          'w-full h-[72px] shrink-0 snap-start flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all duration-200 group border cursor-pointer',
                          isSelected
                            ? 'bg-amber-500/15 border-amber-500/60 text-slate-900 dark:text-white shadow-xs font-bold ring-1 ring-amber-500/30'
                            : 'bg-white/60 dark:bg-zinc-900/40 border-slate-200/60 dark:border-zinc-800/60 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800/40 font-medium',
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base shrink-0">{prof.emoji}</span>
                          <span className="text-xs truncate font-medium">{prof.title}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {count > 0 ? (
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-500/30 tabular-nums">
                              {count}
                            </span>
                          ) : (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold text-muted-foreground bg-slate-100 dark:bg-zinc-800 tabular-nums">
                              0
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}

                  {/* Arama / Sonuç Bulunamadı Uyarısı */}
                  {displayedProfessions.length === 0 && (
                    <div className="p-3 rounded-xl bg-slate-100/60 dark:bg-zinc-800/40 border border-slate-200/60 dark:border-zinc-800 text-center space-y-1 py-4">
                      <p className="text-xs text-muted-foreground">
                        {searchQuery.trim()
                          ? `"${searchQuery}" ile eşleşen meslek bulunamadı.`
                          : 'Bu bölgede henüz kayıtlı meslek kartviziti bulunmuyor.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Sol Alt Bilgi Kartı (Lokasyon Radarı ile Birebir Standart) */}
              <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-700/60 text-[11px] text-muted-foreground leading-relaxed shrink-0">
                <div>
                  💡 <strong>Ortak Paylaşım Ağı:</strong> Bireysel kullanıcılar doğrudan teklif isteyebilir; esnaflar kartvizit bırakarak komşu paslaşma ağı kurabilir.
                </div>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* B. ORTA SÜTUN: İNTERAKTİF HARİTA ve ÇEMBER (lg:col-span-6)                 */}
            {/* ========================================================================= */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-3 lg:h-full">
              {/* Harita Üst Barı */}
              <div className="flex flex-col pb-0.5 space-y-1">
                <div className="inline-flex items-baseline gap-2">
                  <h2
                    id="home-referans-heading"
                    className="font-sans text-3xl sm:text-4xl lg:text-[40px] font-extrabold tracking-tight text-slate-900 dark:text-white select-none whitespace-nowrap leading-tight"
                  >
                    Benim <span className="text-amber-500">Referansım</span>
                  </h2>
                </div>
                <div className="h-1.5 w-16 rounded-full bg-gradient-to-r from-teal-400 to-amber-500" />
                <p className="text-[12px] sm:text-[13px] text-muted-foreground leading-relaxed pt-0.5">
                  <strong className="text-slate-900 dark:text-zinc-100 font-semibold">Bireysel kullanıcılar</strong> için çevresindeki esnaftan doğrudan teklif ve hizmet alma; <strong className="text-slate-900 dark:text-zinc-100 font-semibold">esnaf ve işletmeler</strong> için komşu işletmelerle dijital kartvizit ağı ve yerel iş paslaşma platformu.
                </p>
              </div>

              {/* İnteraktif Harita Tuvali */}
              <div className={cn('relative w-full flex-1 min-h-[300px] lg:min-h-0 rounded-2xl overflow-hidden shadow-inner border border-slate-200/80 dark:border-zinc-800', tour.hl('map'))}>
                {tour.step === 'map' && (
                  <div className="absolute left-1/2 top-2 z-[500] -translate-x-1/2">
                    <GuidedTourHint tour={tour} step="map" />
                  </div>
                )}
                <ReferansimRadarMap
                  centerLat={centerCoords.lat}
                  centerLng={centerCoords.lng}
                  zoom={centerCoords.zoom}
                  radiusMeters={radiusMeters}
                  cards={filteredCards}
                  selectedCard={activeCard}
                  onSelectCard={(card) => {
                    if (card) setCardTouched(true);
                    handleSelectCard(card);
                  }}
                  onCircleChanged={handleCircleChanged}
                  mapClassName="min-h-[320px] lg:min-h-0"
                />
              </div>

              {/* Harita Alt Barı: Yarıçap Seçici */}
              <div className="flex items-center justify-start gap-3 pt-1.5">
                {/* Yarıçap Buton Grubu */}
                <div className="inline-flex items-center rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-slate-100/90 dark:bg-zinc-800/80 p-0.5 shadow-2xs shrink-0">
                  {RADIUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        setRadiusMeters(opt.value);
                        setRadiusTouched(true);
                      }}
                      className={cn(
                        tour.hl('radius', RADIUS_OPTIONS.indexOf(opt)),
                        'px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap leading-none',
                        radiusMeters === opt.value
                          ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-2xs'
                          : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <GuidedTourHint tour={tour} step="radius" />
              </div>
            </div>

            {/* ========================================================================= */}
            {/* C. SAĞ SÜTUN: SEÇİLİ KARTVİZİT DETAYLARI ve İLETİŞİM (~340px - col-span-3) */}
            {/* ========================================================================= */}
            <div className="lg:col-span-3 flex flex-col justify-between gap-2 border-t lg:border-t-0 lg:border-l border-slate-200/70 dark:border-zinc-800/80 pt-3 lg:pt-0 lg:pl-5 lg:h-full overflow-hidden">
              
              {activeCard ? (
                <>
                  {/* 1. KARTVİZİT PROFİLİ ve KARTVİZİT POPÜLERLİK */}
                  <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-amber-500/5 to-slate-50 dark:to-zinc-900 border border-amber-500/30 space-y-1.5 overflow-hidden shrink-0">
                    {/* İşletme Adı ve Yetkili (Geniş ve Net Tipografi) */}
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-[13.5px] font-bold text-slate-900 dark:text-white truncate" title={activeCard.businessName}>
                        {activeCard.businessName}
                      </h3>
                      <div className="flex items-center justify-between gap-1.5 mt-0.5">
                        <p className="text-[11px] text-muted-foreground truncate">
                          {activeCard.ownerName} • {activeCard.ownerTitle}
                        </p>
                        <span
                          className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/25 text-amber-900 dark:text-amber-200 text-center leading-tight truncate shrink-0 max-w-[50%]"
                          title={activeCard.profession}
                        >
                          {activeCard.profession}
                        </span>
                      </div>
                    </div>

                    {/* Kartvizit Popülerlik Çubuğu ve Bırakılan Adet */}
                    <div className="space-y-1 pt-1 border-t border-amber-500/20">
                      <div className="flex items-center justify-between text-[10.5px]">
                        <span className="font-semibold text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                          Kartvizit Popülerlik
                        </span>
                        <span className="font-bold text-amber-900 dark:text-amber-300">
                          {activeCard.referralCount} Bırakılan Adet
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-200/80 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-amber-500 to-amber-600"
                          style={{ width: `${Math.min(100, Math.max(20, Math.round((activeCard.referralCount / 50) * 100)))}%` }}
                        />
                      </div>
                      <p className="text-[9.5px] font-medium text-muted-foreground leading-tight truncate">
                        {activeCard.referralCount} Kartvizit Bırakıldı • {activeCard.district}, {activeCard.city}
                      </p>
                    </div>
                  </div>

                  {/* 2. NE İŞ YAPAR ve SUNULAN HİZMETLER (GENİŞLETİLMİŞ ve FERAH ALAN) */}
                  <div className="p-2.5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-2 flex-1 flex flex-col justify-between overflow-hidden min-h-0">
                    {/* Kart Başlığı: Doğrudan Sektör / Meslek Başlığı (örn: Sigorta Acentesi) */}
                    <div className="flex items-center gap-2 shrink-0 min-w-0">
                      <Briefcase className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span
                        className="text-[12.5px] font-bold text-slate-900 dark:text-zinc-100 truncate"
                        title={activeCard.sectorTitle || activeCard.profession}
                      >
                        {activeCard.sectorTitle || activeCard.profession}
                      </span>
                    </div>

                    {/* 2 Temel Metrik: Hizmet Bölgesi ve Paslaşma Ağı */}
                    <div className="grid grid-cols-2 gap-1.5 text-xs shrink-0">
                      <div className="h-[46px] p-1.5 px-2 rounded-xl bg-slate-50/90 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 flex flex-col justify-between">
                        <span className="text-[9.5px] text-muted-foreground font-medium flex items-center gap-1.5 whitespace-nowrap">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                          Hizmet Bölgesi
                        </span>
                        <div className="flex items-baseline gap-1 min-w-0">
                          <strong
                            className="text-slate-900 dark:text-white text-[12.5px] font-bold tracking-tight truncate"
                            title={`${activeCard.district}, ${activeCard.city}`}
                          >
                            {activeCard.district}
                          </strong>
                          <span className="text-[9.5px] text-muted-foreground font-medium shrink-0">
                            İlçesi
                          </span>
                        </div>
                      </div>

                      <div className="h-[46px] p-1.5 px-2 rounded-xl bg-slate-50/90 dark:bg-zinc-800/40 border border-slate-100 dark:border-zinc-800 flex flex-col justify-between">
                        <span className="text-[9.5px] text-muted-foreground font-medium flex items-center gap-1.5 whitespace-nowrap">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                          Paslaşma Ağı
                        </span>
                        <div className="flex items-baseline gap-1 min-w-0">
                          <strong className="text-slate-900 dark:text-white text-[12.5px] font-bold tracking-tight">
                            {activeCard.referralCount}
                          </strong>
                          <span className="text-[9.5px] text-muted-foreground font-medium shrink-0">
                            Aktif İş
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Faaliyet Özeti ve Sunulan Hizmetler Listesi (Ferah, Geniş ve Rahat Okunabilir) */}
                    <div className="rounded-xl bg-slate-50/70 dark:bg-zinc-800/30 border border-slate-100 dark:border-zinc-800/60 p-2.5 space-y-2 flex-1 flex flex-col justify-between overflow-hidden min-h-0">
                      {/* 1. Ne İş Yapar? */}
                      <div>
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                          <span className="text-[10px] uppercase tracking-wider font-bold text-amber-700 dark:text-amber-400">
                            Ne İş Yapar?
                          </span>
                        </div>
                        <p
                          className="text-[10.5px] sm:text-[11px] text-slate-700 dark:text-zinc-300 leading-relaxed line-clamp-3"
                          title={activeCard.servicesSummary}
                        >
                          {activeCard.servicesSummary.length > 165
                            ? `${activeCard.servicesSummary.slice(0, 162)}...`
                            : activeCard.servicesSummary}
                        </p>
                      </div>

                      <div className="h-px bg-slate-200/60 dark:bg-zinc-800" />

                      {/* 2. Sunulan Hizmetler ve Uzmanlıklar (Geniş 2x2 Izgara) */}
                      <div>
                        <div className="flex items-center gap-1.5 mb-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                          <span className="text-[10px] uppercase tracking-wider font-bold text-slate-700 dark:text-zinc-300">
                            Sunulan Hizmetler ve Uzmanlıklar
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {activeCardServices.slice(0, 4).map((service, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700 text-slate-800 dark:text-zinc-200 shadow-2xs min-w-0"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                              <span className="text-[9.5px] sm:text-[10px] font-medium truncate" title={service}>
                                {service}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="h-px bg-slate-200/60 dark:bg-zinc-800" />

                      {/* 3. Doğal Ortaklık / Paslaşma */}
                      <div className="flex items-center justify-between gap-1 text-[10.5px]">
                        <span className="text-muted-foreground font-medium flex items-center gap-1.5 shrink-0">
                          <Handshake className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>Doğal Ortaklık:</span>
                        </span>
                        <strong className="text-slate-900 dark:text-white font-semibold text-right truncate text-[10px]">
                          {activeCard.symbioticPartners?.slice(0, 2).join(', ') || 'Komşu Esnaflar'}
                        </strong>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                /* SEÇİLİ İŞLETME YOK — BOŞ ALAN SEÇİM REHBERİ */
                <div className="p-4 sm:p-5 rounded-2xl bg-white/70 dark:bg-zinc-900/60 border-2 border-dashed border-slate-200/80 dark:border-zinc-800 flex-1 flex flex-col items-center justify-center text-center space-y-3 min-h-0 animate-in fade-in-50 duration-200">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-2xs">
                    <MapPin className="w-6 h-6 animate-bounce" />
                  </div>
                  <div className="space-y-1.5 max-w-[240px]">
                    <h3 className="text-xs sm:text-[13.5px] font-bold text-slate-900 dark:text-white">
                      İşletme Seçilmedi
                    </h3>
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Harita üzerindeki esnaf pinlerinden birine tıklayarak işletme detaylarını inceleyebilir ve kartvizit bırakabilirsiniz.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-800 text-[10.5px] font-semibold text-slate-700 dark:text-zinc-300 border border-slate-200/60 dark:border-zinc-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Haritada {filteredCards.length} Esnaf Aktif</span>
                  </div>
                </div>
              )}

              {(tour.step === 'contact' || tour.step === 'ownCard') && (
                <div className="flex justify-center shrink-0">
                  <GuidedTourHint tour={tour} step="contact" />
                  <GuidedTourHint tour={tour} step="ownCard" />
                </div>
              )}
              {/* 3. AKSİYON BUTONLARI (İLETİŞİME GEÇ, KARTVİZİT EKLE) */}
              <div className="p-2 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-1.5 shrink-0">
                {/* 2 Ana Buton: İletişime Geç ve Kartvizit Bırak */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      tour.complete('contact');
                      handleOpenContactModal();
                    }}
                    disabled={!activeCard}
                    title={activeCard ? 'İşletme ile iletişime geç' : 'Lütfen önce haritadan bir işletme seçin'}
                    className={cn(
                      tour.hl('contact', 0),
                      'h-8.5 sm:h-9 flex items-center justify-center gap-1.5 py-1 px-2 rounded-xl font-bold text-[11px] shadow-xs transition-all whitespace-nowrap',
                      activeCard
                        ? 'bg-slate-900 dark:bg-zinc-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 active:scale-98 cursor-pointer'
                        : 'bg-slate-100 dark:bg-zinc-800/60 text-slate-400 dark:text-zinc-500 cursor-not-allowed opacity-50',
                    )}
                  >
                    <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                    <span>İletişime Geç</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      tour.complete('contact');
                      handleOpenLeaveToMerchantModal();
                    }}
                    disabled={!activeCard}
                    title={activeCard ? `${activeCard.businessName} işletmesine kartvizit bırak` : 'Lütfen önce haritadan bir işletme seçin'}
                    className={cn(
                      tour.hl('contact', 1),
                      'h-8.5 sm:h-9 flex items-center justify-center gap-1.5 py-1 px-2 rounded-xl font-bold text-[11px] shadow-xs transition-all whitespace-nowrap',
                      activeCard
                        ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white active:scale-98 cursor-pointer'
                        : 'bg-slate-100 dark:bg-zinc-800/60 text-slate-400 dark:text-zinc-500 cursor-not-allowed opacity-50',
                    )}
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" />
                    <span>Kartvizit Bırak</span>
                  </button>
                </div>

                {/* Kendi Kartvizitimi Haritaya Ekle (Yanıp Sönen / Dikkat Çekici CTA Butonu) */}
                <button
                  type="button"
                  onClick={() => {
                    tour.complete('ownCard');
                    handleOpenLeaveModal();
                  }}
                  className={cn('w-full h-8 sm:h-8.5 flex items-center justify-center gap-1.5 py-1 px-2.5 rounded-xl border border-dashed border-amber-500 hover:border-amber-600 bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-500/15 text-amber-900 dark:text-amber-300 font-bold text-[11px] transition-all whitespace-nowrap animate-pulse shadow-xs', tour.hl('ownCard'))}
                >
                  <Plus className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="truncate">Kendi Kartvizitimi Haritaya Ekle</span>
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* Alt Bilgilendirme Satırı (Yalnızca bağımsız sayfada gösterilir; ana sayfada kokpit satırı ortaktır) */}
        {!fold && (
          <div className="mt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-2 text-[11.5px] text-muted-foreground font-medium">
            <div className="flex items-center gap-1.5 truncate">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="truncate">
                Bireysel kullanıcılar için doğrudan hizmet ve teklif alma • Esnaf ve işletmeler için yerel iş paslaşma ve dijital kartvizit ağı
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>1 Aralık 2026 Güncel</span>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODALLAR (GİRİŞ KAPISI, YENİ KART BIRAKMA, İŞ PASLAMA)                     */}
      {/* ========================================================================= */}
      <MerchantAuthRequiredModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        mode={authModalMode}
        targetMerchantName={authTargetMerchant}
      />

      <LeaveCardModal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        onSubmit={handleCreateCard}
      />

      <LeaveCardToMerchantModal
        isOpen={isLeaveToMerchantModalOpen}
        onClose={() => setIsLeaveToMerchantModalOpen(false)}
        targetCard={activeCard}
        userCard={allCards[0] || null}
        onSubmit={() => {
          showToast(`🤝 ${activeCard?.businessName || ''} işletmesine kartvizitiniz iletildi!`);
          setIsLeaveToMerchantModalOpen(false);
        }}
        onCreateCardClick={() => {
          setIsLeaveToMerchantModalOpen(false);
          setIsLeaveModalOpen(true);
        }}
      />

      <ReferWorkModal
        isOpen={isReferModalOpen}
        onClose={() => setIsReferModalOpen(false)}
        card={activeCard}
        onSubmit={handleReferLead}
      />

      <DirectContactModal
        card={activeCard}
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        onSubmitMessage={handleReferLead}
      />
    </section>
  );
}
