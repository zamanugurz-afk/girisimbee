'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Phone,
  MessageCircle,
  Share2,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
  Send,
  Building2,
  ArrowRight,
  RotateCw,
  Award,
  Users2,
  Gift,
  QrCode,
} from 'lucide-react';
import { MerchantCard } from '@/features/merchant-referral/types/merchant-referral.types';
import { cn } from '@/lib/utils';

interface MerchantCardViewProps {
  card: MerchantCard;
  isSaved?: boolean;
  onToggleWallet?: (cardId: string) => void;
  onReferLead?: (card: MerchantCard) => void;
}

export function MerchantCardView({
  card,
  isSaved = false,
  onToggleWallet,
  onReferLead,
}: MerchantCardViewProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  // Theme borders and subtle accent badges
  const themeStyles = {
    amber: {
      badgeBg: 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/30',
      accentGlow: 'from-amber-500/15 via-transparent to-transparent',
      chipBg: 'bg-amber-400 text-slate-950',
      activeBorder: 'hover:border-amber-400/60',
    },
    slate: {
      badgeBg: 'bg-slate-500/10 text-slate-800 dark:text-slate-300 border-slate-500/30',
      accentGlow: 'from-slate-500/15 via-transparent to-transparent',
      chipBg: 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-950',
      activeBorder: 'hover:border-slate-400/60',
    },
    emerald: {
      badgeBg: 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/30',
      accentGlow: 'from-emerald-500/15 via-transparent to-transparent',
      chipBg: 'bg-emerald-500 text-slate-950 font-bold',
      activeBorder: 'hover:border-emerald-400/60',
    },
    indigo: {
      badgeBg: 'bg-indigo-500/10 text-indigo-800 dark:text-indigo-300 border-indigo-500/30',
      accentGlow: 'from-indigo-500/15 via-transparent to-transparent',
      chipBg: 'bg-indigo-600 text-white',
      activeBorder: 'hover:border-indigo-400/60',
    },
    rose: {
      badgeBg: 'bg-rose-500/10 text-rose-800 dark:text-rose-300 border-rose-500/30',
      accentGlow: 'from-rose-500/15 via-transparent to-transparent',
      chipBg: 'bg-rose-500 text-white',
      activeBorder: 'hover:border-rose-400/60',
    },
    sky: {
      badgeBg: 'bg-sky-500/10 text-sky-800 dark:text-sky-300 border-sky-500/30',
      accentGlow: 'from-sky-500/15 via-transparent to-transparent',
      chipBg: 'bg-sky-500 text-slate-950',
      activeBorder: 'hover:border-sky-400/60',
    },
  }[card.cardTheme || 'amber'];

  return (
    <div
      className={cn(
        'group relative flex flex-col justify-between rounded-[1.75rem] bg-white dark:bg-zinc-900',
        'border border-slate-200/90 dark:border-zinc-800 shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.2)]',
        'hover:shadow-[0_12px_36px_rgba(0,0,0,0.08)] transition-all duration-300',
        themeStyles.activeBorder,
        'p-5 sm:p-6 min-h-[380px]',
      )}
    >
      {/* Subtle Card Ambient Glow */}
      <div
        className={cn(
          'pointer-events-none absolute inset-0 rounded-[1.75rem] bg-gradient-to-br opacity-60 transition-opacity group-hover:opacity-100',
          themeStyles.accentGlow,
        )}
        aria-hidden
      />

      {!isFlipped ? (
        /* ========================================================================= */
        /* KARTVİZİT ÖN YÜZÜ                                                         */
        /* ========================================================================= */
        <div className="relative z-10 flex flex-col justify-between h-full space-y-4">
          
          {/* Üst Başlık & Rozetler */}
          <div>
            <div className="flex items-start justify-between gap-2 mb-2.5">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border',
                  themeStyles.badgeBg,
                )}
              >
                <span>{card.sectorTitle}</span>
                <span className="opacity-40">•</span>
                <span>{card.district}</span>
              </span>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsFlipped(true)}
                  title="Kartviziti Çevir (QR ve İletişim)"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWallet?.(card.id)}
                  title={isSaved ? 'Kartvizitliğimden Çıkar' : 'Kartvizitliğime / Cüzdanıma Ekle'}
                  className={cn(
                    'p-1.5 rounded-lg transition-all',
                    isSaved
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold'
                      : 'text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800',
                  )}
                >
                  {isSaved ? (
                    <BookmarkCheck className="w-4 h-4 text-amber-500 fill-amber-500" />
                  ) : (
                    <Bookmark className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Dükkan / İşletme Adı */}
            <h3 className="font-display text-[17px] sm:text-[18px] font-black text-slate-900 dark:text-white leading-snug tracking-tight line-clamp-1">
              {card.businessName}
            </h3>

            {/* İşletme Sahibi ve Mesleği */}
            <div className="flex items-center gap-2 mt-1 text-[12.5px] text-slate-600 dark:text-zinc-400">
              <span className="font-bold text-slate-800 dark:text-zinc-200 truncate">
                {card.ownerName}
              </span>
              <span className="text-slate-300 dark:text-zinc-600">•</span>
              <span className="truncate">{card.profession}</span>
            </div>
          </div>

          {/* Orta Alan: Ne Yaparız & Paslaşma Konusu */}
          <div className="space-y-2.5 text-[12px] sm:text-[12.5px] leading-relaxed">
            
            {/* Ne Yaparız */}
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-100 dark:border-zinc-800/80">
              <span className="font-bold text-slate-800 dark:text-zinc-200 block mb-0.5">
                📌 Uzmanlık Alanı:
              </span>
              <p className="text-slate-600 dark:text-zinc-400 line-clamp-2">
                {card.servicesSummary}
              </p>
            </div>

            {/* Paslaşma / Aradığı Müşteri */}
            <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-500/20">
              <span className="font-bold text-amber-900 dark:text-amber-300 block mb-0.5 flex items-center gap-1.5">
                <Users2 className="w-3.5 h-3.5 text-amber-600" />
                <span>Paslaşabileceği Komşular:</span>
              </span>
              <p className="text-slate-700 dark:text-zinc-300 line-clamp-2">
                {card.targetReferrals}
              </p>
            </div>

            {/* Komşu Esnafa Jest / İndirim Teklifi */}
            {card.specialNeighborOffer && (
              <div className="flex items-center gap-2 text-[11.5px] text-emerald-800 dark:text-emerald-300 font-semibold px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <Gift className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                <span className="truncate">{card.specialNeighborOffer}</span>
              </div>
            )}
          </div>

          {/* Alt Alan: Referans İstatistikleri & Hızlı Aksiyonlar */}
          <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2">
            
            {/* Referans Sayısı Rozeti */}
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-zinc-400 shrink-0">
              <Award className="w-4 h-4 text-amber-500" />
              <span>{card.referralCount} Esnaf Referansı</span>
            </div>

            {/* Butonlar */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onReferLead?.(card)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 text-xs font-bold shadow-xs hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>İş Pasla</span>
              </button>
            </div>

          </div>
        </div>
      ) : (
        /* ========================================================================= */
        /* KARTVİZİT ARKA YÜZÜ (QR KOD, ADRES, HIZLI İLETİŞİM)                        */
        /* ========================================================================= */
        <div className="relative z-10 flex flex-col justify-between h-full text-center space-y-4">
          
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-zinc-400">
              Kartvizit Detayı
            </span>
            <button
              type="button"
              onClick={() => setIsFlipped(false)}
              className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
            >
              <span>Ön Yüze Dön</span>
              <RotateCw className="w-3 h-3" />
            </button>
          </div>

          {/* QR Kod Görünümü */}
          <div className="my-auto flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/80 border border-slate-200/80 dark:border-zinc-700">
            <div className="p-3 bg-white rounded-xl shadow-xs border border-slate-200">
              <QrCode className="w-20 h-20 text-slate-900" />
            </div>
            <span className="mt-2 text-[11px] font-bold text-slate-600 dark:text-zinc-300">
              Masanıza Kartvizit Olarak Ekleyin
            </span>
            <span className="text-[10px] text-slate-400">
              {card.businessName} • {card.city}
            </span>
          </div>

          {/* İletişim & Adres */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-center gap-1.5 text-slate-700 dark:text-zinc-300 font-semibold">
              <Phone className="w-3.5 h-3.5 text-emerald-600" />
              <span>{card.phoneMasked}</span>
              <span className="text-[10px] text-slate-400">(Tokalaşınca Açılır)</span>
            </div>
            {card.addressSummary && (
              <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                📍 {card.addressSummary}, {card.district}/{card.city}
              </p>
            )}
          </div>

          {/* Alt Buton: Cüzdana Ekle / Tokuş */}
          <button
            type="button"
            onClick={() => {
              onToggleWallet?.(card.id);
              setIsFlipped(false);
            }}
            className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-sm transition-all"
          >
            {isSaved ? 'Kartvizitliğimde Kayıtlı ✓' : '🤝 Kartviziti Cüzdanıma Ekle'}
          </button>
        </div>
      )}
    </div>
  );
}
