'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  BookmarkCheck,
  Search,
  Phone,
  Send,
  Trash2,
  Gift,
  Award,
  Sparkles,
  Layers,
  Inbox,
  CheckCircle2,
  Clock,
  Globe,
  MapPin,
  Mail,
  ShieldCheck,
  Building2,
  Users2,
  ArrowRight,
  Edit3,
  Copy,
  QrCode,
  Eye,
  EyeOff,
  Plus,
  AlertTriangle,
  X,
  CreditCard,
  Check,
} from 'lucide-react';
import {
  MerchantCard,
  MerchantSectorCategory,
  IncomingCardRequest,
  CreateCardInput,
} from '@/features/merchant-referral/types/merchant-referral.types';
import {
  INITIAL_MERCHANT_CARDS,
  MERCHANT_SECTOR_TABS,
} from '@/features/merchant-referral/data/merchant-referral-catalog';
import { ClassicBusinessCard } from '@/features/merchant-referral/components/ClassicBusinessCard';
import { ReferWorkModal } from '@/features/merchant-referral/components/ReferWorkModal';
import { LeaveCardModal } from '@/features/merchant-referral/components/LeaveCardModal';
import { cn } from '@/lib/utils';

export function AccountMerchantCardsView() {
  const [activeTab, setActiveTab] = useState<'my-card' | 'connected' | 'incoming' | 'outgoing'>('my-card');
  const [selectedCategory, setSelectedCategory] = useState<MerchantSectorCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'sector' | 'referrals' | 'rating' | 'name'>('sector');
  const [selectedReferCard, setSelectedReferCard] = useState<MerchantCard | null>(null);

  // Kendi Kartvizitim Durumu (Kullanıcının yayınladığı kartvizit)
  const [myCard, setMyCard] = useState<MerchantCard | null>(null);
  const [isCardActive, setIsCardActive] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // LocalStorage senkronizasyonu
  useEffect(() => {
    try {
      const stored = localStorage.getItem('girisimbee_user_merchant_card');
      if (stored) {
        setMyCard(JSON.parse(stored));
      } else {
        // İlk açılışta demo kullanıcı kartviziti (Kadıköy Güven Sigorta)
        setMyCard(INITIAL_MERCHANT_CARDS[0]);
      }
    } catch {
      setMyCard(INITIAL_MERCHANT_CARDS[0]);
    }
  }, []);

  // Kabul edilen kartvizitler (Profilde sıralı duranlar)
  const [acceptedCardIds, setAcceptedCardIds] = useState<string[]>([
    'card-sigorta-guven',
    'card-oto-elit',
    'card-emlak-vadi',
  ]);

  // Gelen kartvizit istekleri
  const [incomingRequests, setIncomingRequests] = useState<IncomingCardRequest[]>([
    {
      id: 'req-1',
      senderCard: INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-ekspertiz-protest') || INITIAL_MERCHANT_CARDS[2],
      note: 'Komşu esnaf olarak ekspertiz müşterilerimizi kasko ve sigortada yönlendirmek için kartvizitimi bırakıyorum.',
      createdAt: 'Bugün, 11:30',
    },
    {
      id: 'req-2',
      senderCard: INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-cilingir-kale') || INITIAL_MERCHANT_CARDS[12],
      note: 'Hayırlı işler komşum, kasa ve kilit işlerinde karşılıklı paslaşalım.',
      createdAt: 'Dün',
    },
  ]);

  // Giden (Bıraktığım) istekler
  const [pendingCardIds, setPendingCardIds] = useState<string[]>([
    'card-nakliyat-lider',
  ]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Kabul edilen kartvizitler listesi
  const connectedCards = useMemo(() => {
    return INITIAL_MERCHANT_CARDS.filter((c) => acceptedCardIds.includes(c.id));
  }, [acceptedCardIds]);

  // Filtrelenmiş ve sıralanmış kartvizitler
  const sortedCards = useMemo(() => {
    let list = connectedCards.filter((card) => {
      const matchCat = selectedCategory === 'all' || card.sectorCategory === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        card.businessName.toLowerCase().includes(q) ||
        card.ownerName.toLowerCase().includes(q) ||
        card.profession.toLowerCase().includes(q) ||
        card.district.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    if (sortBy === 'sector') {
      list.sort((a, b) => a.sectorTitle.localeCompare(b.sectorTitle, 'tr'));
    } else if (sortBy === 'referrals') {
      list.sort((a, b) => b.referralCount - a.referralCount);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'name') {
      list.sort((a, b) => a.businessName.localeCompare(b.businessName, 'tr'));
    }

    return list;
  }, [connectedCards, selectedCategory, searchQuery, sortBy]);

  // Kendi kartvizitimi güncelle
  const handleUpdateMyCard = (data: CreateCardInput) => {
    const updated: MerchantCard = {
      id: myCard?.id || `card-user-${Date.now()}`,
      businessName: data.businessName,
      ownerName: data.ownerName,
      ownerTitle: data.ownerTitle || 'İşletme Sahibi',
      sectorCategory: data.sectorCategory,
      sectorTitle: MERCHANT_SECTOR_TABS.find((t) => t.id === data.sectorCategory)?.title || 'Yerel Esnaf',
      profession: data.profession || 'Esnaf ve Zanaatkar',
      city: data.city,
      district: data.district,
      addressSummary: `${data.district}, ${data.city}`,
      addressFull: `${data.district}, ${data.city}`,
      phoneMasked: `${data.phone.slice(0, 4)} ••• •• ${data.phone.slice(-2)}`,
      phoneUnmasked: data.phone,
      emailMasked: `${data.ownerName.charAt(0).toLowerCase()}••••••@${(data.businessName.split(' ')[0] || 'isletme').toLowerCase()}.com`,
      emailUnmasked: data.email || `iletisim@${(data.businessName.split(' ')[0] || 'isletme').toLowerCase()}.com`,
      website: data.website || `www.${(data.businessName.split(' ')[0] || 'isletme').toLowerCase()}.com`,
      whatsappAvailable: true,
      isVerified: true,
      verifiedYear: myCard?.verifiedYear || new Date().getFullYear(),
      referralCount: myCard?.referralCount || 0,
      rating: myCard?.rating || 5.0,
      cardTheme: data.cardTheme || 'indigo',
      servicesSummary: data.servicesSummary,
      targetReferrals: data.targetReferrals || 'Komşu esnaflarla karşılıklı iş paslaşması.',
      symbioticPartners: data.targetReferrals ? data.targetReferrals.split(',').map((s) => s.trim()) : ['Komşu Esnaflar'],
      specialNeighborOffer: data.specialNeighborOffer,
    };

    setMyCard(updated);
    try {
      localStorage.setItem('girisimbee_user_merchant_card', JSON.stringify(updated));
    } catch {}
    setIsEditModalOpen(false);
    showToast('✅ Kartvizitiniz başarıyla güncellendi!');
  };

  // Kendi kartvizitimi sil
  const handleDeleteMyCard = () => {
    setMyCard(null);
    try {
      localStorage.removeItem('girisimbee_user_merchant_card');
    } catch {}
    setIsDeleteConfirmOpen(false);
    showToast('🗑️ Kartvizitiniz silindi ve yayından kaldırıldı.');
  };

  // Kartvizit linkini kopyala
  const handleCopyCardLink = () => {
    if (typeof window !== 'undefined' && myCard) {
      navigator.clipboard?.writeText?.(`${window.location.origin}/referans?kart=${myCard.id}`);
      showToast('📋 Kartvizit bağlantısı panoya kopyalandı!');
    }
  };

  // Gelen isteği kabul et
  const handleAcceptRequest = (requestId: string) => {
    const req = incomingRequests.find((r) => r.id === requestId);
    if (req) {
      setAcceptedCardIds((prev) => [...prev, req.senderCard.id]);
      setIncomingRequests((prev) => prev.filter((r) => r.id !== requestId));
      showToast(`✅ ${req.senderCard.businessName} kartviziti kabul edildi! Profilinize eklendi.`);
    }
  };

  // Gelen isteği reddet
  const handleRejectRequest = (requestId: string) => {
    setIncomingRequests((prev) => prev.filter((r) => r.id !== requestId));
    showToast('Kartvizit isteği reddedildi.');
  };

  // Profil kartvizitlerinden kaldır
  const handleRemoveCard = (cardId: string) => {
    setAcceptedCardIds((prev) => prev.filter((id) => id !== cardId));
    showToast('Kartvizit profilinizden kaldırıldı.');
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Bildirimi */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 text-white text-sm font-bold shadow-2xl border border-slate-700 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Üst İstatistik & Bilgi Kartı */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* 1. Benim Kartvizitim Durumu */}
        <div
          onClick={() => setActiveTab('my-card')}
          className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 shadow-xs flex items-center gap-4 cursor-pointer hover:border-amber-500/50 transition-colors"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0">
            <CreditCard className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-black text-slate-900 dark:text-white truncate">
              {myCard ? (isCardActive ? 'Yayında (Aktif)' : 'Pasif (Gizli)') : 'Oluşturulmadı'}
            </div>
            <div className="text-xs font-bold text-slate-500 dark:text-zinc-400">Yayınladığım Kartvizit</div>
          </div>
        </div>

        {/* 2. Profildeki Kartvizitler */}
        <div
          onClick={() => setActiveTab('connected')}
          className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 shadow-xs flex items-center gap-4 cursor-pointer hover:border-emerald-500/50 transition-colors"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{connectedCards.length}</div>
            <div className="text-xs font-bold text-slate-500 dark:text-zinc-400">Profilde Sıralı Kartvizit</div>
          </div>
        </div>

        {/* 3. Gelen İstekler */}
        <div
          onClick={() => setActiveTab('incoming')}
          className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 shadow-xs flex items-center gap-4 cursor-pointer hover:border-amber-500/50 transition-colors"
        >
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0">
            <Inbox className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{incomingRequests.length}</div>
            <div className="text-xs font-bold text-slate-500 dark:text-zinc-400">Gelen Kartvizit İsteği</div>
          </div>
        </div>

        {/* 4. Bıraktıklarım */}
        <div
          onClick={() => setActiveTab('outgoing')}
          className="p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 shadow-xs flex items-center gap-4 cursor-pointer hover:border-sky-500/50 transition-colors"
        >
          <div className="w-12 h-12 rounded-2xl bg-sky-500/15 text-sky-600 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">{pendingCardIds.length}</div>
            <div className="text-xs font-bold text-slate-500 dark:text-zinc-400">Onay Bekleyen Giden</div>
          </div>
        </div>
      </div>

      {/* Sekmeler & Filtreleme Barı */}
      <div className="rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 p-5 sm:p-6 shadow-sm space-y-4">
        
        {/* Üst Sekmeler */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-zinc-800 pb-4">
          <div className="flex flex-wrap items-center gap-2 p-1 bg-slate-100 dark:bg-zinc-800 rounded-2xl">
            
            {/* Sekme 1: Benim Kartvizitim */}
            <button
              type="button"
              onClick={() => setActiveTab('my-card')}
              className={cn(
                'px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2',
                activeTab === 'my-card'
                  ? 'bg-white dark:bg-zinc-900 text-slate-950 dark:text-white shadow-xs font-black'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900',
              )}
            >
              <CreditCard className="w-4 h-4 text-amber-500" />
              <span>Benim Kartvizitim {myCard ? '(Yayında)' : '(Boş)'}</span>
            </button>

            {/* Sekme 2: Profilimdeki Kartvizitler */}
            <button
              type="button"
              onClick={() => setActiveTab('connected')}
              className={cn(
                'px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2',
                activeTab === 'connected'
                  ? 'bg-white dark:bg-zinc-900 text-slate-950 dark:text-white shadow-xs font-black'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900',
              )}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Profilimdeki Kartvizitler ({connectedCards.length})</span>
            </button>

            {/* Sekme 3: Bana Bırakılanlar */}
            <button
              type="button"
              onClick={() => setActiveTab('incoming')}
              className={cn(
                'px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2',
                activeTab === 'incoming'
                  ? 'bg-white dark:bg-zinc-900 text-slate-950 dark:text-white shadow-xs font-black'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900',
              )}
            >
              <Inbox className="w-4 h-4 text-amber-500" />
              <span>Bana Bırakılanlar ({incomingRequests.length})</span>
            </button>

            {/* Sekme 4: Bıraktıklarım */}
            <button
              type="button"
              onClick={() => setActiveTab('outgoing')}
              className={cn(
                'px-4 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2',
                activeTab === 'outgoing'
                  ? 'bg-white dark:bg-zinc-900 text-slate-950 dark:text-white shadow-xs font-black'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900',
              )}
            >
              <Clock className="w-4 h-4 text-sky-500" />
              <span>Bıraktıklarım ({pendingCardIds.length})</span>
            </button>
          </div>

          <Link
            href="/referans"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-xs hover:scale-105 transition-all"
          >
            <span>Yeni Esnaf Kartvizitleri Keşfet</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Profilimdeki Kartvizitler Sekmesi Arama & Sıralama Kontrolleri */}
        {activeTab === 'connected' && (
          <div className="space-y-4 pt-1">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 relative">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Meslek, esnaf veya bölge ara..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/60 dark:bg-zinc-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  aria-label="Profil kartvizitlerini sırala"
                  className="w-full py-2.5 px-3.5 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                >
                  <option value="sector">Sektöre Göre Sırala</option>
                  <option value="referrals">En Çok Referans Alanlar</option>
                  <option value="rating">Puanına Göre (Yüksek)</option>
                  <option value="name">İsme Göre (A-Z)</option>
                </select>
              </div>
            </div>

            {/* Sektör Filtre Butonları */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={cn(
                  'px-3.5 py-1.5 rounded-full font-bold whitespace-nowrap transition-colors shrink-0',
                  selectedCategory === 'all'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200',
                )}
              >
                Tümü ({connectedCards.length})
              </button>
              {MERCHANT_SECTOR_TABS.filter((t) => t.id !== 'all').map((tab) => {
                const count = connectedCards.filter((c) => c.sectorCategory === tab.id).length;
                if (count === 0) return null;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedCategory(tab.id)}
                    className={cn(
                      'px-3.5 py-1.5 rounded-full font-bold whitespace-nowrap transition-colors shrink-0 flex items-center gap-1.5',
                      selectedCategory === tab.id
                        ? 'bg-amber-500 text-slate-950 font-black'
                        : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-200',
                    )}
                  >
                    <span>{tab.title}</span>
                    <span className="opacity-60 text-[10px]">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* ========================================================================= */}
      {/* İÇERİK IZGARASI                                                           */}
      {/* ========================================================================= */}

      {/* ------------------------------------------------------------------------- */}
      {/* 0. SEKME: BENİM KARTVİZİTİM (YAYINDAKİ KENDİ KARTVİZİTİM VE YÖNETİMİ)     */}
      {/* ------------------------------------------------------------------------- */}
      {activeTab === 'my-card' && (
        myCard ? (
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 shadow-sm space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-zinc-800 pb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-bold border border-amber-500/20 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>RESMİ YAYINLANAN KARTVİZİTİNİZ</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  {myCard.businessName}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
                  Bu kartvizit bölgenizdeki komşu esnaf masasında yayınlanmakta ve karşılıklı iş paslaşmalarına açıktır.
                </p>
              </div>

              {/* Durum Göstergesi & Yayını Aç/Kapa */}
              <div className="flex items-center gap-3">
                <div className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5',
                  isCardActive
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-500/30'
                )}>
                  <span className={cn('w-2 h-2 rounded-full', isCardActive ? 'bg-emerald-500 animate-ping' : 'bg-amber-500')} />
                  <span>{isCardActive ? 'Yayında (Aktif)' : 'Pasif (Gizlendi)'}</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsCardActive(!isCardActive);
                    showToast(isCardActive ? 'Kartvizitiniz geçici olarak gizlendi.' : 'Kartvizitiniz tekrar yayına alındı!');
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {isCardActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{isCardActive ? 'Dondur' : 'Yayına Al'}</span>
                </button>
              </div>
            </div>

            {/* Kartvizit & Yönetim Kontrolleri 2 Sütun */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Sol: Canlı Kartvizit Aynası */}
              <div className="lg:col-span-6 flex flex-col items-center justify-center p-6 rounded-2xl bg-slate-50/80 dark:bg-zinc-800/40 border border-slate-200/80 dark:border-zinc-700/80 space-y-3">
                <ClassicBusinessCard
                  card={myCard}
                  isAccepted={true}
                  className="shadow-xl"
                />
                <span className="text-[11px] text-slate-400 text-center font-medium">
                  🔒 Onaylanan komşularınız kartvizitinizi bu şekilde açık bilgilerle görür.
                </span>
              </div>

              {/* Sağ: Hızlı Aksiyonlar & İstatistikler */}
              <div className="lg:col-span-6 space-y-4">
                
                {/* Yönetim Aksiyon Butonları */}
                <div className="p-5 rounded-2xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-200/80 dark:border-zinc-700/80 space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Kartvizit İşlemleri
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {/* Düzenle (Değiştir) Butonu */}
                    <button
                      type="button"
                      onClick={() => setIsEditModalOpen(true)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-xs transition-all cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Kartviziti Düzenle</span>
                    </button>

                    {/* Sil (Yayından Kaldır) Butonu */}
                    <button
                      type="button"
                      onClick={() => setIsDeleteConfirmOpen(true)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 hover:bg-rose-100 font-bold text-xs transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Kartviziti Sil</span>
                    </button>

                    {/* Bağlantıyı Kopyala */}
                    <button
                      type="button"
                      onClick={handleCopyCardLink}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 font-bold text-xs hover:bg-slate-100 dark:hover:bg-zinc-700 transition-all cursor-pointer"
                    >
                      <Copy className="w-4 h-4 text-slate-500" />
                      <span>Linki Kopyala</span>
                    </button>

                    {/* QR Kod Görüntüle */}
                    <button
                      type="button"
                      onClick={() => setIsQrModalOpen(true)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 font-bold text-xs hover:bg-slate-100 dark:hover:bg-zinc-700 transition-all cursor-pointer"
                    >
                      <QrCode className="w-4 h-4 text-amber-500" />
                      <span>Dükkân QR Kodu</span>
                    </button>
                  </div>
                </div>

                {/* Paslaşma & İtibar Bilgileri */}
                <div className="p-5 rounded-2xl bg-white dark:bg-zinc-800 border border-slate-200/80 dark:border-zinc-700/80 space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Ağ ve İtibar Göstergeleri
                  </h4>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
                      <div className="text-slate-400 text-[11px]">Bölge Masası</div>
                      <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                        {myCard.district}, {myCard.city}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
                      <div className="text-slate-400 text-[11px]">Paslaşma Puanı</div>
                      <div className="font-bold text-amber-500 mt-0.5">
                        ⭐ {myCard.rating} (Kusursuz)
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
                      <div className="text-slate-400 text-[11px]">Hedef Komşular</div>
                      <div className="font-bold text-slate-900 dark:text-white mt-0.5 truncate" title={myCard.targetReferrals}>
                        {myCard.targetReferrals || 'Tüm Komşular'}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-100 dark:border-zinc-800">
                      <div className="text-slate-400 text-[11px]">Komşu Jesti</div>
                      <div className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 truncate" title={myCard.specialNeighborOffer}>
                        {myCard.specialNeighborOffer || 'Mevcut Değil'}
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        ) : (
          /* Kartvizit Yoksa Boş Durum */
          <div className="p-12 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-center space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/15 text-amber-600 flex items-center justify-center mx-auto">
              <Sparkles className="w-8 h-8" />
            </div>
            <h3 className="font-display text-xl font-black text-slate-900 dark:text-white">
              Henüz Bir Esnaf Kartviziti Yayınlamadınız
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Bölgenizdeki komşu esnaflarla dijital kartvizit tokuşturmak ve iş paslaşmaya başlamak için 30 saniyede kartvizitinizi oluşturun.
            </p>
            <button
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Kartvizitini Oluştur ve Bırak</span>
            </button>
          </div>
        )
      )}

      {/* ------------------------------------------------------------------------- */}
      {/* 1. SEKME: PROFİLDE SIRALANAN KARTVİZİTLER                                 */}
      {/* ------------------------------------------------------------------------- */}
      {activeTab === 'connected' && (
        sortedCards.length === 0 ? (
          <div className="p-12 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-center space-y-3">
            <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-400 mx-auto">
              <Layers className="w-8 h-8" />
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Profilinizde Henüz Kabul Edilmiş Kartvizit Bulunmuyor
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Komşu işletmelere kartvizit bırakın veya gelen kartvizitleri kabul edin. Onaylanan tüm kartvizitler bu alanda sıralanacaktır.
            </p>
            <Link
              href="/referans"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
            >
              Kartvizitleri İncele ve Kartvizit Bırak
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedCards.map((card) => (
              <div
                key={card.id}
                className="group flex flex-col justify-between rounded-[2rem] bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
              >
                {/* Kartvizit Görünümü */}
                <div className="p-3 sm:p-3.5 flex justify-center items-center bg-slate-100/70 dark:bg-zinc-800/40">
                  <ClassicBusinessCard
                    card={card}
                    isAccepted={true}
                  />
                </div>

                {/* Alt Kontrol & İletişim */}
                <div className="p-4 sm:p-5 space-y-3 border-t border-slate-100 dark:border-zinc-800">
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/20 border border-emerald-500/25 text-xs">
                    <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300 text-[11.5px] font-bold min-w-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">Kabul Edildi • Bilgiler Açık</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`tel:${(card.phoneUnmasked || card.phoneMasked).replace(/[^0-9+]/g, '')}`}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700 flex items-center gap-1"
                        title="Ara"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Ara</span>
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedReferCard(card)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>İş Pasla</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveCard(card.id)}
                      className="p-2 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors cursor-pointer"
                      title="Profilimden Kaldır"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* ------------------------------------------------------------------------- */}
      {/* 2. SEKME: BANA BIRAKILANLAR                                               */}
      {/* ------------------------------------------------------------------------- */}
      {activeTab === 'incoming' && (
        incomingRequests.length === 0 ? (
          <div className="p-12 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-center space-y-3">
            <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-400 mx-auto">
              <Inbox className="w-8 h-8" />
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Gelen Kartvizit İsteği Yok
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Bölgenizdeki komşu esnaflar size kartvizit bıraktığında burada listelenecektir.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {incomingRequests.map((req) => (
              <div
                key={req.id}
                className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md">
                      Yeni Kartvizit Bırakıldı
                    </span>
                    <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-1">
                      {req.senderCard.businessName}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {req.senderCard.ownerName} • {req.senderCard.profession} ({req.senderCard.district})
                    </p>
                  </div>

                  <span className="text-[11px] text-slate-400 shrink-0 font-medium">{req.createdAt}</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-100 dark:border-zinc-700/80 text-xs text-slate-700 dark:text-zinc-300 italic">
                  &ldquo;{req.note}&rdquo;
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleAcceptRequest(req.id)}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Kabul Et ve İletişimi Aç</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRejectRequest(req.id)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-400 font-bold text-xs hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Reddet
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* ------------------------------------------------------------------------- */}
      {/* 3. SEKME: BIRAKTIKLARIM (ONAY BEKLEYENLER)                                 */}
      {/* ------------------------------------------------------------------------- */}
      {activeTab === 'outgoing' && (
        pendingCardIds.length === 0 ? (
          <div className="p-12 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-center space-y-3">
            <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-400 mx-auto">
              <Clock className="w-8 h-8" />
            </div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Henüz Kartvizit Bırakmadınız
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Bölgenizdeki esnaflara kartvizitinizi bırakarak karşılıklı paslaşma ve tanışma başlatabilirsiniz.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pendingCardIds.map((targetId) => {
              const targetCard = INITIAL_MERCHANT_CARDS.find((c) => c.id === targetId);
              if (!targetCard) return null;

              return (
                <div
                  key={targetId}
                  className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {targetCard.businessName}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {targetCard.ownerName} • {targetCard.district}
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 dark:bg-sky-950/40 border border-sky-500/30 text-sky-800 dark:text-sky-300 text-xs font-bold">
                      <Clock className="w-3.5 h-3.5 text-sky-600 animate-pulse" />
                      <span>Onay Bekliyor</span>
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    Kartvizitiniz işletme sahibine iletildi. Karşı taraf kabul ettiğinde karşılıklı iletişim bilgileri açılacak ve profilinizdeki kartvizitler listesinde sıralanacaktır.
                  </p>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* ========================================================================= */}
      {/* MODALLAR (DÜZENLEME, SİLME ONAYI, QR KOD, İŞ PASLAMA)                     */}
      {/* ========================================================================= */}

      {/* 1. Kartvizitimi Düzenle Modalı */}
      {isEditModalOpen && (
        <LeaveCardModal
          isOpen={isEditModalOpen}
          initialCard={myCard}
          isEditMode={Boolean(myCard)}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleUpdateMyCard}
        />
      )}

      {/* 2. Kartviziti Sil Onay Modalı */}
      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl p-6 sm:p-7 space-y-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/15 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div>
              <h3 className="font-display text-lg font-black text-slate-900 dark:text-white">
                Kartvizitinizi Silmek İstediğinize Emin Misiniz?
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
                Kartvizitiniz bölge esnaf masalarından ve arama sonuçlarından kaldırılacaktır. Dilediğiniz zaman tekrar yeni bir kartvizit yayınlayabilirsiniz.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 font-bold text-xs hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Vazgeç
              </button>

              <button
                type="button"
                onClick={handleDeleteMyCard}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-colors cursor-pointer"
              >
                Evet, Sil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Dükkân / Masa QR Kod Modalı */}
      {isQrModalOpen && myCard && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-sm rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl p-6 text-center space-y-4">
            <button
              type="button"
              onClick={() => setIsQrModalOpen(false)}
              aria-label="Kapat"
              className="absolute right-4 top-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="pt-2">
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[10px] font-black uppercase mb-1">
                <QrCode className="w-3 h-3 text-amber-500" />
                Masa ve Tezgâh Karekodu
              </div>
              <h3 className="font-display text-base font-black text-slate-900 dark:text-white">
                {myCard.businessName}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                Komşu esnaflar ve müşteriler telefon kamerasıyla okutarak kartvizitinizi cüzdanlarına ekleyebilir.
              </p>
            </div>

            {/* Simüle Edilmiş Şık QR Kod Görseli */}
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-inner inline-block mx-auto">
              <div className="w-44 h-44 border-4 border-slate-900 rounded-xl p-2 flex flex-col justify-between items-center bg-white">
                <div className="flex justify-between w-full">
                  <div className="w-10 h-10 border-4 border-slate-900 rounded-md p-1">
                    <div className="w-full h-full bg-slate-900 rounded-xs" />
                  </div>
                  <div className="w-10 h-10 border-4 border-slate-900 rounded-md p-1">
                    <div className="w-full h-full bg-slate-900 rounded-xs" />
                  </div>
                </div>

                <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-xs shadow-md">
                  🐝
                </div>

                <div className="flex justify-between w-full">
                  <div className="w-10 h-10 border-4 border-slate-900 rounded-md p-1">
                    <div className="w-full h-full bg-slate-900 rounded-xs" />
                  </div>
                  <div className="text-[9px] font-mono text-slate-500 font-bold self-end">
                    girisimbee
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyCardLink}
              className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Karekod Linkini Kopyala
            </button>
          </div>
        </div>
      )}

      {/* 4. İş Paslama Modalı */}
      <ReferWorkModal
        card={selectedReferCard}
        isOpen={Boolean(selectedReferCard)}
        onClose={() => setSelectedReferCard(null)}
        onSubmit={(lead) => {
          showToast('İş yönlendirmesi başarıyla iletildi!');
          setSelectedReferCard(null);
        }}
      />

    </div>
  );
}
export default AccountMerchantCardsView;
