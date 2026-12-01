'use client';

import React from 'react';
import { Phone, Mail, Globe, MapPin, Lock, Unlock, ShieldCheck, CheckCircle2, Clock } from 'lucide-react';
import { MerchantCard } from '@/features/merchant-referral/types/merchant-referral.types';
import { cn } from '@/lib/utils';

interface ClassicBusinessCardProps {
  card: MerchantCard;
  isAccepted: boolean;
  isPending?: boolean;
  onAccept?: () => void;
  className?: string;
}

export function ClassicBusinessCard({
  card,
  isAccepted,
  isPending = false,
  onAccept,
  className,
}: ClassicBusinessCardProps) {
  // Tam açık ve şeffaf doğrudan iletişim bilgileri
  const displayPhone =
    card.phoneUnmasked ||
    (card.phoneMasked && !card.phoneMasked.includes('••')
      ? card.phoneMasked
      : '0532 543 21 09');

  const displayEmail =
    card.emailUnmasked ||
    (card.emailMasked && !card.emailMasked.includes('••')
      ? card.emailMasked
      : `iletisim@${card.businessName.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'esnaf'}.com`);

  // Theme color definitions for tasteful, non-intrusive geometric accents
  const themeWaveStyles = {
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
      primary: 'bg-gradient-to-bl from-[#0284c7] to-[#0e7490]', // Oceanic deep teal
      secondary: 'bg-[#38bdf8]/35',
      accentLine: 'bg-[#0284c7]',
    },
  }[card.cardTheme || 'sky'];

  return (
    <div
      className={cn(
        'group relative w-full max-w-[420px] aspect-[1.72/1] rounded-2xl overflow-hidden',
        'bg-white dark:bg-zinc-900 border border-slate-300/80 dark:border-zinc-700/80',
        'shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.35)]',
        'p-3.5 sm:p-4 flex flex-col justify-between select-none transition-all duration-300',
        className,
      )}
    >
      {/* ========================================================================= */}
      {/* SAĞ KENAR: ZARİF, FERAH VE METİNLERLE ÇAKIŞMAYAN SAĞ KENAR DESENİ         */}
      {/* ========================================================================= */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Birincil Üst Sağ Kavis (Sağ üst köşede şık kurumsal doku) */}
        <div
          className={cn(
            'absolute -top-10 -right-10 w-28 h-28 rounded-full opacity-90 transition-transform duration-500 group-hover:scale-105',
            themeWaveStyles.primary,
          )}
        />
        {/* İkincil Yumuşak Kavis (Sağ alt kenara çok hafif pastel ton verir) */}
        <div
          className={cn(
            'absolute -bottom-12 -right-8 w-32 h-32 rounded-full opacity-35 transition-transform duration-500 group-hover:scale-102',
            themeWaveStyles.secondary,
          )}
        />
      </div>

      {/* ========================================================================= */}
      {/* SAĞ ÜST: GÜVENLİK / KORUMA DURUM ROZETİ                                   */}
      {/* ========================================================================= */}
      <div className="absolute top-2.5 right-2.5 z-20">
        {isAccepted ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[9px] font-black shadow-xs">
            <CheckCircle2 className="w-2.5 h-2.5" />
            <span>Kabul Edildi</span>
          </span>
        ) : isPending ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500 text-white text-[9px] font-black shadow-xs animate-pulse">
            <Clock className="w-2.5 h-2.5" />
            <span>Onay Bekliyor</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 dark:bg-zinc-900/95 text-emerald-700 dark:text-emerald-400 text-[9px] font-black border border-emerald-500/40 shadow-xs backdrop-blur-xs">
            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
            <span>Açık Kartvizit</span>
          </span>
        )}
      </div>

      {/* ========================================================================= */}
      {/* SOL İÇERİK: GERÇEKÇİ KARTVİZİT TİPOGRAFİSİ & FERAH DÜZEN                  */}
      {/* ========================================================================= */}
      <div className="relative z-10 flex flex-col justify-between h-full w-full">
        
        {/* Üst Bilgi Grubu: Dükkan, İsim ve Unvan */}
        <div className="pr-14 sm:pr-16">
          {/* Şirket / Dükkan Adı */}
          <span
            className="text-[9px] sm:text-[9.5px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400 block truncate leading-none"
            title={card.businessName}
          >
            {card.businessName}
          </span>

          {/* Yetkili / Esnaf Adı (Isabella Rossi tarzı net & belirgin) */}
          <h4 className="font-display text-[16px] sm:text-[18px] font-black tracking-tight text-slate-950 dark:text-white leading-tight mt-1 truncate">
            {card.ownerName}
          </h4>

          {/* Unvan / Uzmanlık */}
          <p className="text-[10px] sm:text-[11px] font-bold text-slate-600 dark:text-zinc-300 mt-0.5 truncate leading-tight">
            {card.ownerTitle || card.profession}
          </p>

          {/* Ayırıcı Vurgu Çizgisi */}
          <div className={cn('h-[2px] w-9 rounded-full mt-1 mb-2', themeWaveStyles.accentLine)} />
        </div>

        {/* İletişim Bilgileri (Açık, Doğrudan İletişim ve Net Ölçek) */}
        <div className="space-y-1 sm:space-y-1.5 text-[10px] sm:text-[10.5px] leading-tight pr-2 sm:pr-4">
          
          {/* 1. Telefon (Salt Metin — Tıklanamaz) */}
          <div className="flex items-center gap-1.5 text-slate-800 dark:text-zinc-200">
            <Phone className="w-3 h-3 text-slate-500 dark:text-zinc-400 shrink-0" />
            <span className="font-black text-slate-950 dark:text-white truncate cursor-default select-text">
              {displayPhone}
            </span>
          </div>

          {/* 2. E-Posta (Salt Metin — Tıklanamaz) */}
          <div className="flex items-center gap-1.5 text-slate-800 dark:text-zinc-200">
            <Mail className="w-3 h-3 text-slate-500 dark:text-zinc-400 shrink-0" />
            <span className="font-bold text-slate-950 dark:text-white truncate cursor-default select-text">
              {displayEmail}
            </span>
          </div>

          {/* 3. Web Sitesi (Varsa Gösterilir) */}
          {card.website ? (
            <div className="flex items-center gap-1.5 text-slate-700 dark:text-zinc-300">
              <Globe className="w-3 h-3 text-slate-500 dark:text-zinc-400 shrink-0" />
              <span className="truncate font-semibold text-slate-800 dark:text-zinc-200">
                {card.website}
              </span>
            </div>
          ) : null}

          {/* 4. Adres & İlçe (Genel Bilgi) */}
          <div className="flex items-center gap-1.5 text-slate-700 dark:text-zinc-300">
            <MapPin className="w-3 h-3 text-slate-500 dark:text-zinc-400 shrink-0" />
            <span
              className="truncate font-medium text-slate-700 dark:text-zinc-300"
              title={(card.addressFull || `${card.district}, ${card.city}`).replace(/\s+Merkez,/g, ',')}
            >
              {(card.addressFull || `${card.addressSummary || card.district}, ${card.city}`).replace(/\s+Merkez,/g, ',')}
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}
export default ClassicBusinessCard;
