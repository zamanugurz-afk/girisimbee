'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Sparkles,
  Search,
  Filter,
  RotateCcw,
  CheckCircle2,
  Lock,
  Phone,
  MessageCircle,
  Send,
  Bookmark,
  BookmarkCheck,
  Plus,
  ArrowLeft,
  ArrowRight,
  Handshake,
  Users2,
  Gift,
  Award,
  Layers,
  ChevronRight,
  Clock,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  MerchantCard,
  CreateCardInput,
  JobReferralInput,
  MerchantSectorCategory,
  IncomingCardRequest,
} from '@/features/merchant-referral/types/merchant-referral.types';
import {
  INITIAL_MERCHANT_CARDS,
  MERCHANT_SECTOR_TABS,
} from '@/features/merchant-referral/data/merchant-referral-catalog';
import { ClassicBusinessCard } from '@/features/merchant-referral/components/ClassicBusinessCard';
import { LeaveCardModal } from '@/features/merchant-referral/components/LeaveCardModal';
import { LeaveCardToMerchantModal } from '@/features/merchant-referral/components/LeaveCardToMerchantModal';
import { ReferWorkModal } from '@/features/merchant-referral/components/ReferWorkModal';
import {
  MerchantAuthRequiredModal,
  type MerchantAuthModalMode,
} from '@/features/merchant-referral/components/MerchantAuthRequiredModal';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import {
  USER_PROFILE_OPTIONS,
  prioritizeCardsByProfile,
} from '@/features/merchant-referral/utils/merchant-matching';
import { TURKISH_CITIES } from '@/features/shared/constants/turkish-cities';
import { getDistrictsForCity } from '@/features/shared/constants/turkish-districts';
import { cn } from '@/lib/utils';

export function MerchantReferansBrowseView() {
  const [cards, setCards] = useState<MerchantCard[]>(INITIAL_MERCHANT_CARDS);
  
  // Filtre durumları
  const [userProfile, setUserProfile] = useState<string>('all');
  const [targetSector, setTargetSector] = useState<string>('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [district, setDistrict] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('smart');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Dinamik İlçe Listesi (Seçilen ile göre otomatik güncellenir)
  const availableDistricts = useMemo(() => {
    if (selectedCity === 'all') {
      const set = new Set<string>();
      cards.forEach((c) => {
        if (c.district) set.add(c.district);
      });
      return Array.from(set).sort((a, b) => a.localeCompare(b, 'tr-TR'));
    }
    const districts = getDistrictsForCity(selectedCity);
    return districts.filter((d) => d !== 'Diğer');
  }, [selectedCity, cards]);

  const handleCityChange = (newCity: string) => {
    setSelectedCity(newCity);
    setDistrict('all');
  };

  // Kabul edilen kartvizitler (karşılıklı onaylanıp profilde sıralananlar)
  const [acceptedCardIds, setAcceptedCardIds] = useState<string[]>([
    'card-sigorta-guven',
    'card-oto-elit',
    'card-emlak-vadi',
  ]);

  // Bırakılan ve karşı taraftan onay bekleyen kartvizitler
  const [pendingCardIds, setPendingCardIds] = useState<string[]>([
    'card-nakliyat-lider',
  ]);

  // Cüzdanda saklanan kartvizitler (Profilde sıralı liste)
  const [savedCardIds, setSavedCardIds] = useState<string[]>([
    'card-sigorta-guven',
    'card-oto-elit',
    'card-emlak-vadi',
  ]);

  // Gelen kartvizit istekleri (komşu esnafların bıraktığı istekler)
  const [incomingRequests, setIncomingRequests] = useState<IncomingCardRequest[]>([
    {
      id: 'req-1',
      senderCard: INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-ekspertiz-protest') || INITIAL_MERCHANT_CARDS[2],
      note: 'Ekspertiz sonrasında kasko ve araç sigortalarında paslaşmak için kartvizitimi bırakıyorum.',
      createdAt: '15 dakika önce',
    },
    {
      id: 'req-2',
      senderCard: INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-cilingir-kale') || INITIAL_MERCHANT_CARDS[12],
      note: 'Kasa açma ve kilit işlerinde müşterilerimize sizi önermek için kartvizitimi bırakıyorum.',
      createdAt: 'Bugün',
    },
  ]);

  // Auth Durumu ve Kapısı
  const { user, isAuthenticated } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<MerchantAuthModalMode>('publish');
  const [authTargetMerchant, setAuthTargetMerchant] = useState<string | undefined>(undefined);

  // Kullanıcının kendi kartviziti
  const [myCard, setMyCard] = useState<MerchantCard | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('girisimbee_user_merchant_card');
        if (stored) return JSON.parse(stored);
      } catch (err) {
        console.error(err);
      }
    }
    return null;
  });

  const searchParams = useSearchParams();
  useEffect(() => {
    const action = searchParams.get('action');
    if (action === 'leave-card' && isAuthenticated) {
      setIsLeaveModalOpen(true);
    }
  }, [searchParams, isAuthenticated]);

  const handleOpenLeaveModal = () => {
    if (!isAuthenticated) {
      setAuthModalMode('publish');
      setAuthTargetMerchant(undefined);
      setIsAuthModalOpen(true);
      return;
    }
    setIsLeaveModalOpen(true);
  };

  const handleLeaveCardToMerchantClick = (targetCard: MerchantCard) => {
    if (!isAuthenticated) {
      setAuthModalMode('request');
      setAuthTargetMerchant(targetCard.businessName);
      setIsAuthModalOpen(true);
      return;
    }
    setSelectedTargetCard(targetCard);
    setIsLeaveToMerchantOpen(true);
  };

  const handleReferWorkClick = (targetCard: MerchantCard) => {
    if (!isAuthenticated) {
      setAuthModalMode('refer');
      setAuthTargetMerchant(targetCard.businessName);
      setIsAuthModalOpen(true);
      return;
    }
    setSelectedReferCard(targetCard);
  };

  // Modallar
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isWalletOpen, setIsWalletOpen] = useState(false);
  const [selectedReferCard, setSelectedReferCard] = useState<MerchantCard | null>(null);
  const [selectedTargetCard, setSelectedTargetCard] = useState<MerchantCard | null>(null);
  const [isLeaveToMerchantOpen, setIsLeaveToMerchantOpen] = useState(false);

  // Toast bildirimleri
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Bir esnafa kartvizit bırakma
  const handleLeaveCardToMerchant = (targetCardId: string, note: string) => {
    if (!pendingCardIds.includes(targetCardId)) {
      setPendingCardIds((prev) => [...prev, targetCardId]);
    }
    showToast('🤝 Kartvizitiniz iletildi! Karşı işletmeye bilgi gönderildi. Kabul edildiğinde profilinizde yer alacak.');
  };

  // Gelen kartviziti kabul etme
  const handleAcceptIncomingRequest = (requestId: string) => {
    const req = incomingRequests.find((r) => r.id === requestId);
    if (req) {
      setAcceptedCardIds((prev) => [...prev, req.senderCard.id]);
      setSavedCardIds((prev) => [...prev, req.senderCard.id]);
      setIncomingRequests((prev) => prev.filter((r) => r.id !== requestId));
      showToast(`✅ ${req.senderCard.businessName} kartviziti kabul edildi! Profilinize eklendi.`);
    }
  };

  // Gelen kartviziti reddetme
  const handleRejectIncomingRequest = (requestId: string) => {
    setIncomingRequests((prev) => prev.filter((r) => r.id !== requestId));
    showToast('Kartvizit isteği reddedildi.');
  };

  // Cüzdana ekle / çıkar
  const handleToggleWallet = (cardId: string) => {
    setSavedCardIds((prev) => {
      const exists = prev.includes(cardId);
      if (exists) {
        showToast('Kartvizit cüzdanınızdan çıkarıldı.');
        return prev.filter((id) => id !== cardId);
      } else {
        showToast('Kartvizit dijital cüzdanınıza eklendi! 🤝');
        return [...prev, cardId];
      }
    });
  };

  // Yeni kartvizit bırakma
  const handleCreateCard = (data: CreateCardInput) => {
    const newCard: MerchantCard = {
      id: `card-${Date.now()}`,
      businessName: data.businessName,
      ownerName: data.ownerName,
      ownerTitle: data.ownerTitle || 'İşletme Sahibi',
      sectorCategory: data.sectorCategory,
      sectorTitle: 'Yerel Esnaf',
      profession: data.profession || 'Esnaf ve Zanaatkar',
      city: data.city,
      district: data.district,
      addressSummary: `${data.district}, ${data.city}`,
      addressFull: `${data.district}, ${data.city}`,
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

    setCards((prev) => [newCard, ...prev]);
    setAcceptedCardIds((prev) => [...prev, newCard.id]);
    setSavedCardIds((prev) => [...prev, newCard.id]);
    setMyCard(newCard);

    // Kullanıcının profilinde/dashboard'unda anında görüntülenmesi için kaydet
    try {
      localStorage.setItem('girisimbee_user_merchant_card', JSON.stringify(newCard));
    } catch {}

    showToast(`🎉 "${data.businessName}" kartvizitiniz esnaf ağına başarıyla eklendi!`);
  };

  // İş paslama
  const handleReferLead = (lead: JobReferralInput) => {
    setCards((prev) =>
      prev.map((c) =>
        c.id === lead.targetCardId ? { ...c, referralCount: c.referralCount + 1 } : c,
      ),
    );
    showToast('İş yönlendirmesi başarıyla iletildi! +1 Lonca Puanı kazandınız.');
  };

  // Filtreleri sıfırlama
  const handleResetFilters = () => {
    setUserProfile('all');
    setTargetSector('all');
    setSelectedCity('all');
    setDistrict('all');
    setSortBy('smart');
    setSearchQuery('');
  };

  // Akıllı Önceliklendirilmiş Kartvizitler
  const prioritizedResults = useMemo(() => {
    return prioritizeCardsByProfile(
      cards,
      userProfile,
      targetSector,
      selectedCity,
      district,
      searchQuery,
      sortBy,
    );
  }, [cards, userProfile, targetSector, selectedCity, district, searchQuery, sortBy]);

  const prioritizedCount = useMemo(() => {
    return prioritizedResults.filter((r) => r.isPrioritized).length;
  }, [prioritizedResults]);

  const selectedProfileLabel = useMemo(() => {
    return USER_PROFILE_OPTIONS.find((p) => p.value === userProfile)?.label || '';
  }, [userProfile]);

  return (
    <div className="gc-header-offset min-w-0 overflow-x-hidden border-b border-[#EEF0F4] bg-[#FAFBFC] dark:border-border dark:bg-background pb-24">
      
      {/* Toast Bildirimi */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[110] flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold text-xs sm:text-sm shadow-2xl border border-amber-500/30 animate-slide-up">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="mx-auto min-w-0 max-w-[1280px] px-5 py-8 lg:px-8 lg:py-10">
        
        {/* Üst Geri Dön Bağlantısı & Aksiyon Butonu */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-zinc-400 transition-colors hover:text-slate-950 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Ana Sayfaya Dön
          </Link>

          <button
            type="button"
            onClick={handleOpenLeaveModal}
            className="inline-flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold transition-all shadow-xs hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Kartvizit Yayınla</span>
          </button>
        </div>

        {/* Başlık Alanı (Birebir Trend İş Fikirleri ile Aynı Yapı) */}
        <div className="mb-8 max-w-2xl">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground sm:text-3xl">
            Kartvizitleri İncele
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-400 sm:text-[15px]">
            Bölgenizdeki esnaf ve işletmecilerin dijital kartvizitlerini inceleyin. Komşu işletmelere kartvizitinizi bırakın; kabul edildiğinde karşılıklı iletişim bilgileri açılarak profilinizde sıralanır.
          </p>
        </div>

        {/* ========================================================================= */}
        {/* 2. AKILLI FİLTRELEME & COMBOBOX KONTROL PANELİ                             */}
        {/* ========================================================================= */}
        <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 p-5 sm:p-6 shadow-sm space-y-4">
          
          {/* Üst Combobox Satırı: 5 Akıllı Seçici (Sektör, Hedef Sektör, İl, İlçe, Sıralama) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-3.5">
            
            {/* Combobox 1: KULLANICININ KENDİ PROFİLİ (Akıllı Önceliklendirme) */}
            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 block mb-1.5 flex items-center gap-1 truncate">
                <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
                <span>Kendi Sektörünüz (Eşleşme)</span>
              </label>
              <Select value={userProfile} onValueChange={setUserProfile}>
                <SelectTrigger className="w-full bg-amber-50/50 dark:bg-amber-950/20 border-amber-500/30 font-bold text-xs sm:text-sm">
                  <SelectValue placeholder="Profilinizi Seçin..." />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  {USER_PROFILE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Combobox 2: HEDEF SEKTÖR */}
            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1.5 truncate">
                Hedef Kategori / Sektör
              </label>
              <Select value={targetSector} onValueChange={setTargetSector}>
                <SelectTrigger className="w-full text-xs sm:text-sm">
                  <SelectValue placeholder="Tüm Sektörler" />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  <SelectItem value="all">Tüm Sektörler ({cards.length})</SelectItem>
                  {MERCHANT_SECTOR_TABS.filter((t) => t.id !== 'all').map((tab) => (
                    <SelectItem key={tab.id} value={tab.id}>
                      {tab.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Combobox 3: İL (ŞEHİR) */}
            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1.5 truncate">
                İl (Şehir)
              </label>
              <Select value={selectedCity} onValueChange={handleCityChange}>
                <SelectTrigger className="w-full text-xs sm:text-sm font-semibold">
                  <SelectValue placeholder="Tüm İller" />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  <SelectItem value="all">Tüm İller (81 İl)</SelectItem>
                  <SelectItem value="İstanbul">İstanbul</SelectItem>
                  <SelectItem value="Ankara">Ankara</SelectItem>
                  <SelectItem value="İzmir">İzmir</SelectItem>
                  <SelectItem value="Bursa">Bursa</SelectItem>
                  <SelectItem value="Antalya">Antalya</SelectItem>
                  {TURKISH_CITIES.filter((c) => !['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya'].includes(c)).map((city) => (
                    <SelectItem key={city} value={city}>
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Combobox 4: İLÇE */}
            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1.5 truncate">
                {selectedCity === 'all' ? 'İlçe' : `${selectedCity} / İlçe`}
              </label>
              <Select value={district} onValueChange={setDistrict}>
                <SelectTrigger className="w-full text-xs sm:text-sm">
                  <SelectValue placeholder={selectedCity === 'all' ? 'Tüm İlçeler' : `${selectedCity} İlçeleri`} />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  <SelectItem value="all">Tüm İlçeler</SelectItem>
                  {availableDistricts.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Combobox 5: SIRALAMA */}
            <div>
              <label className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400 block mb-1.5 truncate">
                Sıralama Ölçütü
              </label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full text-xs sm:text-sm">
                  <SelectValue placeholder="Sıralama..." />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  <SelectItem value="smart">⭐ Profile Göre Akıllı Öncelik</SelectItem>
                  <SelectItem value="referrals">En Çok Referans Alanlar</SelectItem>
                  <SelectItem value="rating">En Yüksek Puanlılar</SelectItem>
                  <SelectItem value="name">İsme Göre (A-Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>

          </div>

          {/* Alt Arama Barı ve Filtre Sıfırlama */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Esnaf adı, meslek, ilçe veya aranan komşu türü yazın..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/60 dark:bg-zinc-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {(userProfile !== 'all' || targetSector !== 'all' || selectedCity !== 'all' || district !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Filtreleri Temizle</span>
              </button>
            )}
          </div>

          {/* Akıllı Eşleşme Bilgilendirme Notu */}
          {userProfile !== 'all' && (
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-900 dark:text-amber-200 text-xs font-semibold animate-fade-in">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <span>
                <strong>{selectedProfileLabel}</strong> profiliniz seçildi. Sizinle karşılıklı iş paslaşacak <strong>{prioritizedCount} öncelikli esnaf ortağı</strong> listenin en başına taşındı.
              </span>
            </div>
          )}

        </div>

        {/* Sonuç Sayacı */}
        <div className="pt-6 pb-4 flex items-center justify-between text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
          <div>
            <strong className="text-slate-900 dark:text-white font-bold">
              {prioritizedResults.length} Kartvizit
            </strong>{' '}
            listeleniyor
            {prioritizedCount > 0 && userProfile !== 'all' && (
              <span className="ml-2 font-bold text-amber-600 dark:text-amber-400">
                ({prioritizedCount} Öncelikli Eşleşme)
              </span>
            )}
          </div>
          <span>Girişimbee Onaylı Esnaf Ağı</span>
        </div>

        {/* ========================================================================= */}
        {/* 3. KARTVİZİT GRID'İ (İLAN SAYFASI YAPISINDA KLASİK KARTVİZİTLER)           */}
        {/* ========================================================================= */}
        {prioritizedResults.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center justify-center space-y-4 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-8">
            <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-400">
              <Layers className="w-8 h-8" />
            </div>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Bu Kriterlere Uygun Kartvizit Bulunamadı
            </h3>
            <p className="text-sm text-slate-500 dark:text-zinc-400 max-w-md">
              Filtrelerinizi temizleyebilir veya bölgenize ilk kartviziti siz bırakarak paslaşma çemberini başlatabilirsiniz.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
            >
              Filtreleri Sıfırla
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {prioritizedResults.map(({ card, isPrioritized, matchReason }) => {
              const isAccepted = acceptedCardIds.includes(card.id);
              const isPending = pendingCardIds.includes(card.id);
              const isSaved = savedCardIds.includes(card.id);

              return (
                <div
                  key={card.id}
                  className={cn(
                    'group flex flex-col justify-between rounded-[2rem] bg-white dark:bg-zinc-900',
                    'border shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden',
                    isPrioritized
                      ? 'border-amber-500/50 dark:border-amber-500/40 ring-1 ring-amber-500/20'
                      : 'border-slate-200/90 dark:border-zinc-800',
                  )}
                >
                  {/* Akıllı Öncelik Rozeti (Eğer profile uyumlu ise) */}
                  {isPrioritized && (
                    <div className="bg-gradient-to-r from-amber-500/15 via-amber-500/20 to-teal-500/15 border-b border-amber-500/25 px-4 py-1.5 flex items-center justify-between text-[11px] font-black text-amber-900 dark:text-amber-200">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>⭐ Sizinle Öncelikli Paslaşma Ortağı</span>
                      </div>
                      <span className="text-[10px] bg-amber-500 text-slate-950 px-2 py-0.2 rounded-full font-black">
                        %95 Uyum
                      </span>
                    </div>
                  )}

                  {/* KLASİK KARTVİZİT GÖRÜNTÜSÜ (NET VE GÖRÜNÜR MASA YÜZEYİ) */}
                  <div className="p-3 sm:p-3.5 flex justify-center items-center bg-slate-100/70 dark:bg-zinc-800/40">
                    <ClassicBusinessCard
                      card={card}
                      isAccepted={isAccepted}
                      isPending={isPending}
                    />
                  </div>

                  {/* KARTVİZİT ALT KONTROL VE AKSİYON ALANI */}
                  <div className="p-4 sm:p-5 space-y-3 border-t border-slate-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                    
                    {/* Durum & Buton: Kabul Edildi / Onay Bekleniyor / Kartvizit Bırak */}
                    {isAccepted ? (
                      <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/20 border border-emerald-500/25 text-xs animate-fade-in">
                        <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 text-[11.5px] font-bold min-w-0">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">Kabul Edildi • Profilde Sıralı</span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <a
                            href={`tel:${(card.phoneUnmasked || card.phoneMasked).replace(/[^0-9+]/g, '')}`}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700 flex items-center gap-1"
                            title="Hemen Ara"
                          >
                            <Phone className="w-3 h-3" />
                            <span>Ara</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleReferWorkClick(card)}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-bold text-xs"
                          >
                            İş Pasla
                          </button>
                        </div>
                      </div>
                    ) : isPending ? (
                      <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-sky-50/80 dark:bg-sky-950/20 border border-sky-500/25 text-xs animate-fade-in">
                        <div className="flex items-center gap-1.5 text-sky-900 dark:text-sky-300 text-[11.5px] font-medium min-w-0">
                          <Clock className="w-3.5 h-3.5 text-sky-600 shrink-0 animate-pulse" />
                          <span className="truncate">Kartvizitiniz iletildi, onay bekliyor</span>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-200 text-[10.5px] font-black shrink-0">
                          Onay Bekliyor
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/20 border border-amber-500/25 text-xs">
                        <div className="flex items-center gap-1.5 text-amber-900 dark:text-amber-300 text-[11.5px] font-medium min-w-0">
                          <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="truncate">Kişisel cep no ve e-posta korumalı</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleLeaveCardToMerchantClick(card)}
                          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shrink-0 shadow-xs transition-all hover:scale-105 cursor-pointer"
                        >
                          <Send className="w-3 h-3" />
                          <span>Kartvizit Bırak</span>
                        </button>
                      </div>
                    )}

                    {/* Paslaşma & Jest Detayı */}
                    <div className="space-y-1.5 text-[11.5px]">
                      <div className="flex items-center gap-1.5 text-slate-600 dark:text-zinc-300 truncate">
                        <Users2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="truncate">
                          <strong>Paslaşma: </strong>
                          {card.symbioticPartners.join(', ')}
                        </span>
                      </div>

                      {card.specialNeighborOffer && (
                        <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium truncate">
                          <Gift className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span className="truncate">{card.specialNeighborOffer}</span>
                        </div>
                      )}
                    </div>

                    {/* Alt Çubuk: Referans Sayısı */}
                    <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center gap-1.5 font-bold">
                        <Award className="w-3.5 h-3.5 text-amber-500" />
                        <span>{card.referralCount} Esnaf Referansı</span>
                      </div>
                      <span className="text-amber-600 dark:text-amber-400 font-bold">⭐ {card.rating}</span>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* MODALLAR */}
      <LeaveCardModal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        onSubmit={handleCreateCard}
      />

      <LeaveCardToMerchantModal
        isOpen={isLeaveToMerchantOpen}
        targetCard={selectedTargetCard}
        userCard={myCard}
        onClose={() => {
          setIsLeaveToMerchantOpen(false);
          setSelectedTargetCard(null);
        }}
        onSubmit={handleLeaveCardToMerchant}
        onCreateCardClick={() => {
          setIsLeaveToMerchantOpen(false);
          setIsLeaveModalOpen(true);
        }}
      />

      <ReferWorkModal
        card={selectedReferCard}
        isOpen={!!selectedReferCard}
        onClose={() => setSelectedReferCard(null)}
        onSubmit={handleReferLead}
      />

      {/* Üyelik / Giriş Zorunluluğu Modalı */}
      <MerchantAuthRequiredModal
        isOpen={isAuthModalOpen}
        mode={authModalMode}
        targetMerchantName={authTargetMerchant}
        onClose={() => setIsAuthModalOpen(false)}
      />

    </div>
  );
}
export default MerchantReferansBrowseView;
