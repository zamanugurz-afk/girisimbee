'use client';

import React, { useState, useMemo } from 'react';
import {
  X,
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
  ArrowUpRight,
  Globe,
  MapPin,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import {
  MerchantCard,
  MerchantSectorCategory,
  IncomingCardRequest,
  OutgoingCardRequest,
} from '@/features/merchant-referral/types/merchant-referral.types';
import { MERCHANT_SECTOR_TABS } from '@/features/merchant-referral/data/merchant-referral-catalog';
import { cn } from '@/lib/utils';

interface MerchantWalletDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  savedCardIds: string[];
  pendingCardIds?: string[];
  allCards: MerchantCard[];
  incomingRequests?: IncomingCardRequest[];
  outgoingRequests?: OutgoingCardRequest[];
  onRemoveFromWallet: (cardId: string) => void;
  onReferLead: (card: MerchantCard) => void;
  onAcceptIncomingRequest?: (requestId: string) => void;
  onRejectIncomingRequest?: (requestId: string) => void;
}

export function MerchantWalletDrawer({
  isOpen,
  onClose,
  savedCardIds,
  pendingCardIds = [],
  allCards,
  incomingRequests = [],
  outgoingRequests = [],
  onRemoveFromWallet,
  onReferLead,
  onAcceptIncomingRequest,
  onRejectIncomingRequest,
}: MerchantWalletDrawerProps) {
  const [activeTab, setActiveTab] = useState<'connected' | 'incoming' | 'outgoing'>('connected');
  const [selectedCategory, setSelectedCategory] = useState<MerchantSectorCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'sector' | 'referrals' | 'rating' | 'name'>('sector');

  // Filter saved cards (Profilde yer alan ve sıralanan kartvizitler)
  const savedCards = useMemo(() => {
    return allCards.filter((c) => savedCardIds.includes(c.id));
  }, [allCards, savedCardIds]);

  // Filtered ve sorted saved cards
  const filteredCards = useMemo(() => {
    let list = savedCards.filter((card) => {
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
  }, [savedCards, selectedCategory, searchQuery, sortBy]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl h-full bg-white dark:bg-zinc-900 border-l border-slate-200 dark:border-zinc-800 shadow-2xl flex flex-col justify-between overflow-hidden">
        
        {/* Üst Başlık & Sekmeler */}
        <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/90 shrink-0">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 flex items-center justify-center font-black">
                <BookmarkCheck className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  Dijital Kartvizitliğim ve Profil
                </h2>
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  {savedCards.length} Kartvizit Profilinizde Sıralanıyor
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 3 Ana Sekme: Profil Kartvizitleri / Gelen İstekler / Bıraktıklarım */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-200/60 dark:bg-zinc-800/80 rounded-2xl mb-3">
            <button
              type="button"
              onClick={() => setActiveTab('connected')}
              className={cn(
                'py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5',
                activeTab === 'connected'
                  ? 'bg-white dark:bg-zinc-900 text-slate-950 dark:text-white shadow-xs font-black'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900',
              )}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>Profilim ({savedCards.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('incoming')}
              className={cn(
                'py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 relative',
                activeTab === 'incoming'
                  ? 'bg-white dark:bg-zinc-900 text-slate-950 dark:text-white shadow-xs font-black'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900',
              )}
            >
              <Inbox className="w-3.5 h-3.5 text-amber-500" />
              <span>Gelenler</span>
              {incomingRequests.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black">
                  {incomingRequests.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('outgoing')}
              className={cn(
                'py-2 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5',
                activeTab === 'outgoing'
                  ? 'bg-white dark:bg-zinc-900 text-slate-950 dark:text-white shadow-xs font-black'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900',
              )}
            >
              <Clock className="w-3.5 h-3.5 text-sky-500" />
              <span>Bıraktıklarım ({pendingCardIds.length})</span>
            </button>
          </div>

          {/* Sadece Profil Kartvizitleri Sekmesinde Arama & Sıralama Barı Göster */}
          {activeTab === 'connected' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                <div className="sm:col-span-2 relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Meslek, esnaf veya ilçe ara..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    aria-label="Kartvizitleri sırala"
                    className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 font-bold"
                  >
                    <option value="sector">Sektöre Göre Sırala</option>
                    <option value="referrals">En Çok Referans Alanlar</option>
                    <option value="rating">Puanına Göre (Yüksek)</option>
                    <option value="name">İsme Göre (A-Z)</option>
                  </select>
                </div>
              </div>

              {/* Sektör Filtre Hapları */}
              <div className="flex items-center gap-1.5 overflow-x-auto pt-2.5 pb-0.5 no-scrollbar text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={cn(
                    'px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-colors shrink-0',
                    selectedCategory === 'all'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950'
                      : 'bg-white dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700 hover:bg-slate-100',
                  )}
                >
                  Tümü ({savedCards.length})
                </button>
                {MERCHANT_SECTOR_TABS.filter((t) => t.id !== 'all').map((tab) => {
                  const countInWallet = savedCards.filter((c) => c.sectorCategory === tab.id).length;
                  if (countInWallet === 0) return null;

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSelectedCategory(tab.id)}
                      className={cn(
                        'px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition-colors shrink-0 flex items-center gap-1.5',
                        selectedCategory === tab.id
                          ? 'bg-amber-500 text-slate-950 font-black'
                          : 'bg-white dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-700 hover:bg-slate-100',
                      )}
                    >
                      <span>{tab.title}</span>
                      <span className="opacity-60 text-[10px]">({countInWallet})</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

        </div>

        {/* ========================================================================= */}
        {/* İÇERİK ALANI                                                              */}
        {/* ========================================================================= */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          
          {/* SEKME 1: PROFİLDE YER ALAN KARTVİZİTLER (SIRALI LİSTE) */}
          {activeTab === 'connected' && (
            filteredCards.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
                <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-400">
                  <Layers className="w-8 h-8" />
                </div>
                <h3 className="font-display text-lg font-black text-slate-900 dark:text-white">
                  {savedCards.length === 0
                    ? 'Profilinizde Henüz Kabul Edilmiş Kartvizit Yok'
                    : 'Bu Kriterlere Uygun Kartvizit Bulunamadı'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-xs leading-relaxed">
                  İşletmelere "Kartvizit Bırak" butonu ile kartvizitinizi iletin. Karşı taraf kabul ettiğinde profilinizdeki bu alanda sıralanacaktır.
                </p>
              </div>
            ) : (
              filteredCards.map((card) => (
                <div
                  key={card.id}
                  className="group relative rounded-2xl p-4 sm:p-5 bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 hover:border-amber-400/50 shadow-xs hover:shadow-md transition-all space-y-3"
                >
                  {/* Üst: Dükkan & Sektör */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20">
                          {card.sectorTitle} • {card.district}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[9.5px] font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/30 px-1.5 py-0.2 rounded border border-emerald-500/30">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>Bağlantılı</span>
                        </span>
                      </div>

                      <h4 className="font-display text-[15px] sm:text-[16px] font-black text-slate-900 dark:text-white truncate">
                        {card.businessName}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-zinc-400">
                        {card.ownerName} <span className="opacity-50">•</span> {card.ownerTitle || card.profession}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveFromWallet(card.id)}
                      title="Profilimden Kaldır"
                      className="p-1.5 rounded-lg text-slate-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* İletişim Bilgileri (Açık ve Net) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/50 text-[11px] text-slate-700 dark:text-zinc-300">
                    <div className="flex items-center gap-1.5 truncate">
                      <Phone className="w-3 h-3 text-emerald-600 shrink-0" />
                      <a href={`tel:${(card.phoneUnmasked || card.phoneMasked).replace(/[^0-9+]/g, '')}`} className="font-bold hover:underline truncate">
                        {card.phoneUnmasked || card.phoneMasked}
                      </a>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                      <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{card.emailUnmasked || 'iletisim@girisimbee.com'}</span>
                    </div>
                    {card.addressSummary && (
                      <div className="flex items-center gap-1.5 truncate sm:col-span-2">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{card.addressFull || card.addressSummary}</span>
                      </div>
                    )}
                  </div>

                  {/* Paslaşma Özeti & İndirim Jesti */}
                  <div className="space-y-1.5 text-xs">
                    <p className="text-slate-600 dark:text-zinc-400 line-clamp-2">
                      <strong className="text-slate-800 dark:text-zinc-200">İş Paslaşma: </strong>
                      {card.targetReferrals}
                    </p>

                    {card.specialNeighborOffer && (
                      <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-[11px] font-semibold border border-emerald-500/20">
                        <Gift className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{card.specialNeighborOffer}</span>
                      </div>
                    )}
                  </div>

                  {/* Alt Aksiyon Butonları */}
                  <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                      <Award className="w-3.5 h-3.5 text-amber-500" />
                      <span>{card.referralCount} Referans</span>
                      <span className="opacity-40">•</span>
                      <span className="text-amber-600 dark:text-amber-400">⭐ {card.rating}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={`tel:${(card.phoneUnmasked || card.phoneMasked).replace(/[^0-9+]/g, '')}`}
                        className="px-3 py-1.5 rounded-xl text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/20 hover:bg-emerald-100 font-bold text-xs flex items-center gap-1"
                        title="Hemen Ara"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Ara</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => onReferLead(card)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-bold text-xs shadow-xs hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>İş Pasla</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )
          )}

          {/* SEKME 2: BANA BIRAKILAN KARTVİZİTLER (GELEN İSTEKLER & BİLDİRİMLER) */}
          {activeTab === 'incoming' && (
            incomingRequests.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
                <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-400">
                  <Inbox className="w-8 h-8" />
                </div>
                <h3 className="font-display text-lg font-black text-slate-900 dark:text-white">
                  Bekleyen Gelen Kartvizit Yok
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-xs leading-relaxed">
                  Bölgenizdeki komşu esnaflar size kartvizit bıraktığında burada listelenecektir. Kabul ettiğinizde profilinize eklenir.
                </p>
              </div>
            ) : (
              incomingRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl p-4 sm:p-5 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-500/30 shadow-xs space-y-3 animate-fade-in"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase text-amber-600 tracking-wider">
                        Yeni Kartvizit Bırakıldı
                      </span>
                      <h4 className="font-display text-base font-black text-slate-900 dark:text-white">
                        {req.senderCard.businessName}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-zinc-400">
                        {req.senderCard.ownerName} • {req.senderCard.profession} ({req.senderCard.district})
                      </p>
                    </div>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap">{req.createdAt}</span>
                  </div>

                  {/* Bırakılan Not */}
                  {req.note && (
                    <div className="p-3 rounded-xl bg-white dark:bg-zinc-800 border border-amber-500/20 text-xs text-slate-700 dark:text-zinc-300 italic">
                      "{req.note}"
                    </div>
                  )}

                  {/* Aksiyon Butonları: Kabul Et & Reddet */}
                  <div className="pt-2 flex items-center justify-end gap-2 border-t border-amber-500/20">
                    <button
                      type="button"
                      onClick={() => onRejectIncomingRequest && onRejectIncomingRequest(req.id)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-600 dark:text-zinc-400 hover:bg-slate-100"
                    >
                      Reddet
                    </button>
                    <button
                      type="button"
                      onClick={() => onAcceptIncomingRequest && onAcceptIncomingRequest(req.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-black text-xs shadow-xs hover:scale-105 transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Kabul Et ve Profile Ekle</span>
                    </button>
                  </div>
                </div>
              ))
            )
          )}

          {/* SEKME 3: BIRAKTIĞIM KARTVİZİTLER (GİDEN İSTEKLER - ONAY BEKLEYENLER) */}
          {activeTab === 'outgoing' && (
            pendingCardIds.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
                <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-zinc-800 flex items-center justify-center text-slate-400">
                  <Clock className="w-8 h-8" />
                </div>
                <h3 className="font-display text-lg font-black text-slate-900 dark:text-white">
                  Henüz Kartvizit Bırakmadınız
                </h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-xs leading-relaxed">
                  Bölgenizdeki esnafları inceleyip "Kartvizit Bırak" butonuna tıklayarak ilk tanışma ve iş paslaşma adımını atabilirsiniz.
                </p>
              </div>
            ) : (
              pendingCardIds.map((targetId) => {
                const targetCard = allCards.find((c) => c.id === targetId);
                if (!targetCard) return null;

                return (
                  <div
                    key={targetId}
                    className="rounded-2xl p-4 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xs space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                          {targetCard.businessName}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {targetCard.ownerName} • {targetCard.district}
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/40 border border-sky-500/30 text-sky-800 dark:text-sky-300 text-[10.5px] font-bold">
                        <Clock className="w-3 h-3 text-sky-600 animate-pulse" />
                        <span>Onay Bekliyor</span>
                      </span>
                    </div>

                    <p className="text-[11.5px] text-slate-600 dark:text-zinc-400">
                      Kartvizitiniz işletme sahibine iletildi. Karşı taraf kabul ettiğinde karşılıklı iletişim bilgileri açılacak ve profilinizdeki kartvizitler listesine dahil olacaktır.
                    </p>
                  </div>
                );
              })
            )
          )}

        </div>

        {/* Alt Bilgi Barı */}
        <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-900/90 text-center shrink-0">
          <p className="text-[11.5px] text-slate-500 dark:text-zinc-400">
            🤝 Girişimbee Loncası: Karşılıklı kartvizit paylaşıp kabul eden esnaflar birbirine komşuluk jesti ve güvenli iş paslar.
          </p>
        </div>

      </div>
    </div>
  );
}
export default MerchantWalletDrawer;
