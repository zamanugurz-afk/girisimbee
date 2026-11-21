'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export type BranchKey =
  | 'kasko'
  | 'trafik'
  | 'tss'
  | 'oss'
  | 'dask'
  | 'konut'
  | 'hayat'
  | 'bes'
  | 'seyahat'
  | 'pati'
  | 'isyeri'
  | 'siber'
  | 'ferdi-kaza'
  | 'sorumluluk';

export interface BranchCardItem {
  id: BranchKey;
  slug: string;
  title: string;
  subTitle: string;
}

interface ZamanProductCardsProps {
  selectedBranch?: BranchKey;
  onSelectBranch?: (branch: BranchKey) => void;
  isNavigational?: boolean;
}

export const BRANCH_LIST: BranchCardItem[] = [
  {
    id: 'kasko',
    slug: 'kasko',
    title: 'Kasko',
    subTitle: 'Kaza & İkame Araç',
  },
  {
    id: 'trafik',
    slug: 'trafik',
    title: 'Trafik Sigortası',
    subTitle: 'Karşı Araç Güvencesi',
  },
  {
    id: 'tss',
    slug: 'tamamlayici-saglik',
    title: 'Tamamlayıcı Sağlık',
    subTitle: 'Anlaşmalı Özel Hastaneler',
  },
  {
    id: 'oss',
    slug: 'ozel-saglik',
    title: 'Özel Sağlık',
    subTitle: 'Dünya Standartlarında',
  },
  {
    id: 'dask',
    slug: 'dask',
    title: 'DASK Deprem',
    subTitle: 'Konut Afet Güvencesi',
  },
];

export const ALL_BRANCHES_LIST: BranchCardItem[] = [
  ...BRANCH_LIST,
  { id: 'konut', slug: 'konut', title: 'Ev & Konut', subTitle: 'Konut & Eşya' },
  { id: 'hayat', slug: 'hayat', title: 'Hayat Sigortası', subTitle: 'Yaşam & Kredi' },
  { id: 'bes', slug: 'bireysel-emeklilik', title: 'Bireysel Emeklilik', subTitle: '%30 Devlet Katkısı' },
  { id: 'seyahat', slug: 'seyahat', title: 'Seyahat Sağlık', subTitle: 'Schengen & Dünya' },
  { id: 'pati', slug: 'pati', title: 'Pati Sigortası', subTitle: 'Evcil Hayvan Sağlığı' },
  { id: 'isyeri', slug: 'isyeri', title: 'İşyeri Sigortası', subTitle: 'KOBİ & Ticari' },
  { id: 'siber', slug: 'siber', title: 'Siber Güvence', subTitle: 'Veri & Kart Koruma' },
  { id: 'ferdi-kaza', slug: 'ferdi-kaza', title: 'Ferdi Kaza', subTitle: 'Kişisel Güvence' },
  { id: 'sorumluluk', slug: 'sorumluluk', title: 'Mesleki Sorumluluk', subTitle: 'Malpraktis & Kefalet' },
];

export function ZamanProductCards({
  selectedBranch,
  onSelectBranch,
  isNavigational = true,
}: ZamanProductCardsProps) {
  const router = useRouter();
  const [hoveredCard, setHoveredCard] = useState<BranchKey | null>(null);

  const handleCardClick = (branch: BranchCardItem) => {
    onSelectBranch?.(branch.id);
    if (isNavigational) {
      router.push(`/zamansigorta/${branch.slug}`);
    }
  };

  return (
    <div className="w-full mx-auto">
      {/* 5 ADET BRANŞ KARTI: Normalde monokrom, hover edilen KUTUCUK KENDİ RENGİYLE CANLANIR */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4.5 lg:gap-5">
        {BRANCH_LIST.map((branch) => {
          const isSelected = selectedBranch === branch.id;
          const isHovered = hoveredCard === branch.id;

          // SADECE HOVER EDİLEN KUTUCUK İÇİN ÖZEL RENK PALETİ
          let cardBg = 'bg-gradient-to-b from-white via-white to-slate-50/70';
          let cardBorder = 'border-slate-200/90 border-b-slate-300';
          let cardShadow = 'shadow-[0_12px_26px_-6px_rgba(15,23,42,0.07),0_0_0_1px_rgba(226,232,240,0.85)]';
          let titleColor = 'text-slate-900';
          let btnStyle = 'bg-slate-50 text-slate-800 border border-slate-200 border-b-[2.5px] border-b-slate-300';

          if (isHovered) {
            if (branch.id === 'kasko') {
              cardBg = 'bg-gradient-to-b from-white via-sky-50/50 to-sky-100/60';
              cardBorder = 'border-sky-400 border-b-sky-600';
              cardShadow = 'shadow-[0_22px_45px_-6px_rgba(2,132,199,0.35),0_0_0_1.5px_rgba(56,189,248,0.5),inset_0_2px_0_rgba(255,255,255,1)]';
              titleColor = 'text-sky-700';
              btnStyle = 'bg-gradient-to-r from-sky-500 to-blue-600 text-white border-sky-600 border-b-sky-800 shadow-[0_4px_16px_rgba(2,132,199,0.45)]';
            } else if (branch.id === 'trafik') {
              cardBg = 'bg-gradient-to-b from-white via-blue-50/50 to-blue-100/60';
              cardBorder = 'border-blue-500 border-b-blue-700';
              cardShadow = 'shadow-[0_22px_45px_-6px_rgba(37,99,235,0.35),0_0_0_1.5px_rgba(59,130,246,0.5),inset_0_2px_0_rgba(255,255,255,1)]';
              titleColor = 'text-blue-700';
              btnStyle = 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-700 border-b-blue-900 shadow-[0_4px_16px_rgba(37,99,235,0.45)]';
            } else if (branch.id === 'tss') {
              cardBg = 'bg-gradient-to-b from-white via-emerald-50/50 to-emerald-100/60';
              cardBorder = 'border-emerald-400 border-b-emerald-600';
              cardShadow = 'shadow-[0_22px_45px_-6px_rgba(16,185,129,0.35),0_0_0_1.5px_rgba(52,211,153,0.5),inset_0_2px_0_rgba(255,255,255,1)]';
              titleColor = 'text-emerald-700';
              btnStyle = 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-emerald-600 border-b-emerald-800 shadow-[0_4px_16px_rgba(16,185,129,0.45)]';
            } else if (branch.id === 'oss') {
              cardBg = 'bg-gradient-to-b from-white via-indigo-50/50 to-indigo-100/60';
              cardBorder = 'border-indigo-400 border-b-indigo-600';
              cardShadow = 'shadow-[0_22px_45px_-6px_rgba(99,102,241,0.35),0_0_0_1.5px_rgba(129,140,248,0.5),inset_0_2px_0_rgba(255,255,255,1)]';
              titleColor = 'text-indigo-700';
              btnStyle = 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-indigo-700 border-b-indigo-900 shadow-[0_4px_16px_rgba(99,102,241,0.45)]';
            } else if (branch.id === 'dask') {
              cardBg = 'bg-gradient-to-b from-white via-amber-50/50 to-amber-100/60';
              cardBorder = 'border-amber-400 border-b-amber-600';
              cardShadow = 'shadow-[0_22px_45px_-6px_rgba(245,158,11,0.35),0_0_0_1.5px_rgba(251,191,36,0.5),inset_0_2px_0_rgba(255,255,255,1)]';
              titleColor = 'text-amber-700';
              btnStyle = 'bg-gradient-to-r from-amber-500 to-orange-600 text-white border-amber-600 border-b-amber-800 shadow-[0_4px_16px_rgba(245,158,11,0.45)]';
            }
          }

          return (
            <div
              key={branch.id}
              role="button"
              tabIndex={0}
              onClick={() => handleCardClick(branch)}
              onMouseEnter={() => setHoveredCard(branch.id)}
              onMouseLeave={() => setHoveredCard(null)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCardClick(branch);
                }
              }}
              className={`group relative rounded-2xl p-4 sm:p-4.5 ${cardBg} border-2 border-b-4 ${cardBorder} ${cardShadow} transition-all duration-300 cursor-pointer flex flex-col justify-between select-none outline-none ${
                isHovered ? '-translate-y-2.5 scale-[1.02]' : isSelected ? '-translate-y-2' : 'hover:-translate-y-1'
              }`}
            >
              {/* 3D Üst Işık Şeridi (Glossy Top Rim) */}
              <div className="absolute inset-x-0 top-0 h-1.5 rounded-t-2xl bg-gradient-to-r from-transparent via-white to-transparent pointer-events-none opacity-90" />

              {/* Vektörel İllüstrasyon Alanı & 3D Sahne Zemin Derinliği */}
              <div className={`w-full h-24 sm:h-26 lg:h-28 flex items-center justify-center my-1 relative transition-transform duration-300 ${
                isHovered ? 'scale-105' : 'scale-100'
              }`}>
                {/* 3D Hafif Gömülü Sahne Podyumu */}
                <div className={`absolute inset-x-1.5 inset-y-0.5 rounded-xl border -z-10 transition-colors duration-300 ${
                  isHovered 
                    ? 'bg-white/80 border-white/80 shadow-[inset_0_2px_6px_rgba(255,255,255,0.8)]' 
                    : 'bg-gradient-to-b from-slate-100/70 via-slate-50/50 to-white/40 border-slate-200/50 shadow-[inset_0_2px_4px_rgba(15,23,42,0.03)]'
                }`} />

                {branch.id === 'kasko' && <KaskoIllustration isSelected={isSelected} isHovered={isHovered} />}
                {branch.id === 'trafik' && <TrafikIllustration isSelected={isSelected} isHovered={isHovered} />}
                {branch.id === 'tss' && <TssIllustration isSelected={isSelected} isHovered={isHovered} />}
                {branch.id === 'oss' && <OssIllustration isSelected={isSelected} isHovered={isHovered} />}
                {branch.id === 'dask' && <DaskIllustration isSelected={isSelected} isHovered={isHovered} />}
              </div>

              {/* Başlık, Kısa Açıklama ve Teklif Al Butonu */}
              <div className="text-center pt-2.5 border-t border-slate-100 flex flex-col justify-between flex-1">
                <div>
                  <h3 className={`font-black text-sm sm:text-base lg:text-[16.5px] ${titleColor} transition-colors duration-300 leading-tight`}>
                    {branch.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-1 font-medium truncate">
                    {branch.subTitle}
                  </p>
                </div>

                {/* 3D Hacimli Teklif Al Butonu (Hover'da Branş Rengine Döner) */}
                <div className={`mt-3.5 py-2 px-3 rounded-xl ${btnStyle} text-xs font-bold transition-all duration-300 flex items-center justify-center gap-1.5 active:translate-y-0.5`}>
                  <span>Teklif Al</span>
                  <span className={`transition-transform duration-200 ${isHovered ? 'translate-x-1' : ''}`}>→</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 5 BRANŞA ÖZEL RENKLENEN VEKTÖREL İLLÜSTRASYONLAR                          */
/* ========================================================================= */

// 1. KASKO İLLÜSTRASYONU (Hover'da Mavi TOGG ve Altın Yıldız ile Canlanır)
export function KaskoIllustration({ isSelected = false, isHovered = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-22 sm:max-h-24 lg:max-h-26 transition-all duration-500">
      <defs>
        <radialGradient id="kaskoGroundShadow3D" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.35" />
          <stop offset="45%" stopColor="#0F172A" stopOpacity="0.12" />
          <stop offset="80%" stopColor="#0F172A" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
        
        {/* Gövde Degradesi: Hover'da Canlı Gökyüzü/Elektrik Mavisi */}
        <linearGradient id="kaskoBodyGrad" x1="0" y1="0" x2="0" y2="1">
          {isHovered ? (
            <>
              <stop offset="0%" stopColor="#7DD3FC" />
              <stop offset="40%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="40%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </>
          )}
        </linearGradient>

        <linearGradient id="kaskoSphereBg" x1="0" y1="0" x2="1" y2="1">
          {isHovered ? (
            <>
              <stop offset="0%" stopColor="#F0F9FF" />
              <stop offset="60%" stopColor="#E0F2FE" />
              <stop offset="100%" stopColor="#BAE6FD" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#F1F5F9" />
              <stop offset="60%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </>
          )}
        </linearGradient>

        <filter id="kaskoElemShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#0F172A" floodOpacity="0.12" />
        </filter>
      </defs>

      {/* Arka Plan Küresi & Zemin Çizgisi */}
      <circle cx="70" cy="52" r="40" fill="url(#kaskoSphereBg)" stroke={isHovered ? '#7DD3FC' : '#E2E8F0'} strokeWidth="1" className="transition-all duration-500" />
      <line x1="12" y1="96" x2="128" y2="96" stroke={isHovered ? '#38BDF8' : '#94A3B8'} strokeWidth="1.6" strokeLinecap="round" />

      {/* Zemin Difüz Gölgesi */}
      <ellipse cx="70" cy="96" rx="52" ry="5.5" fill="url(#kaskoGroundShadow3D)" />
      <ellipse cx="40" cy="95" rx="10" ry="2" fill="#0F172A" opacity="0.6" />
      <ellipse cx="100" cy="95" rx="10" ry="2" fill="#0F172A" opacity="0.6" />
      
      {/* Güvenlik & Kasko Kalkanı */}
      <g filter="url(#kaskoElemShadow)">
        <path
          d="M70 10 L96 21 V46 C96 64 84 76 70 82 C56 76 44 64 44 46 V21 L70 10 Z"
          fill="#FFFFFF"
          stroke={isHovered ? '#0284C7' : '#334155'}
          strokeWidth="1.8"
          strokeLinejoin="round"
          className="transition-colors duration-500"
        />
        <path d="M62 44 L68 50 L78 38" stroke={isHovered ? '#0284C7' : '#0F172A'} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="transition-colors duration-500" />
      </g>

      {/* ARAÇ ÇİZGİ SANATI */}
      <g filter="url(#kaskoElemShadow)">
        <path d="M29 86 A 11 11 0 0 1 51 86" stroke="#0F172A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M89 86 A 11 11 0 0 1 111 86" stroke="#0F172A" strokeWidth="2.4" fill="none" strokeLinecap="round" />

        {/* Tekerlekler */}
        <circle cx="40" cy="85" r="9" fill="#0F172A" />
        <circle cx="40" cy="85" r="5" fill="#FFFFFF" stroke={isHovered ? '#0284C7' : '#475569'} strokeWidth="1.4" />
        <circle cx="40" cy="85" r="1.8" fill="#0F172A" />

        <circle cx="100" cy="85" r="9" fill="#0F172A" />
        <circle cx="100" cy="85" r="5" fill="#FFFFFF" stroke={isHovered ? '#0284C7' : '#475569'} strokeWidth="1.4" />
        <circle cx="100" cy="85" r="1.8" fill="#0F172A" />

        <line x1="51" y1="86" x2="89" y2="86" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />

        {/* GÖVDE PANELİ */}
        <path
          d="M 21 75 
             C 21 72, 23 70, 27 70
             L 35 70
             L 42 50
             C 44 47, 48 46, 54 46
             L 92 46
             C 96 46, 100 48, 102 52
             L 110 65
             L 122 69
             C 126 71, 127 74, 127 78
             L 127 82
             C 127 85, 125 86, 121 86
             L 113 86
             A 11 11 0 0 0 87 86
             L 53 86
             A 11 11 0 0 0 27 86
             L 22 86
             C 21 86, 21 84, 21 82
             Z"
          fill="url(#kaskoBodyGrad)"
          stroke="#0F172A"
          strokeWidth="1.8"
          strokeLinejoin="round"
          className="transition-all duration-500"
        />

        {/* Tavan Çizgisi */}
        <path d="M 40 50 L 52 46 L 93 46 C 96 46 98 48 100 51 L 104 57 L 38 57 Z" fill={isHovered ? '#0369A1' : '#1E293B'} />
        <line x1="54" y1="44.5" x2="90" y2="44.5" stroke={isHovered ? '#7DD3FC' : '#94A3B8'} strokeWidth="1.6" strokeLinecap="round" />

        {/* Yan Camlar */}
        <path d="M 47 52 L 42 57 H 68 V 52 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.2" />
        <path d="M 71 52 H 88 L 98 57 H 71 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />

        <line x1="69" y1="57" x2="69" y2="82" stroke="#475569" strokeWidth="1.2" />

        {/* Ön Farlar */}
        <polygon points="112,68 123,70 120,74 111,73" fill={isHovered ? '#FEF08A' : '#FFFFFF'} stroke="#0F172A" strokeWidth="1" />

        {/* Arka Stop Lambası */}
        <line x1="21" y1="73" x2="26" y2="73" stroke={isHovered ? '#EF4444' : '#0F172A'} strokeWidth="2.2" strokeLinecap="round" />

        {/* TOGG Rozeti */}
        <g transform="translate(24, 78)">
          <rect x="0" y="0" width="16" height="4.5" rx="1" fill={isHovered ? '#0284C7' : '#0F172A'} />
          <text x="8" y="3.5" textAnchor="middle" fill="#FFFFFF" fontSize="2.8" fontWeight="900" letterSpacing="0.3">TOGG</text>
        </g>
      </g>

      {/* Garanti Yıldızı (Hover'da Altın Sarısı) */}
      <path d="M106 14 L108 9 L110 14 L115 16 L110 18 L108 23 L106 18 L101 16 Z" fill={isHovered ? '#F59E0B' : '#475569'} filter="url(#kaskoElemShadow)" className="transition-colors duration-500" />
    </svg>
  );
}

// 2. TRAFİK SİGORTASI İLLÜSTRASYONU (Hover'da Yeşil Işık ve Mavi Araçla Canlanır)
export function TrafikIllustration({ isSelected = false, isHovered = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-22 sm:max-h-24 lg:max-h-26 transition-all duration-500">
      <defs>
        <radialGradient id="trafikGroundShadow3D" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.35" />
          <stop offset="50%" stopColor="#0F172A" stopOpacity="0.12" />
          <stop offset="85%" stopColor="#0F172A" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
        
        <linearGradient id="trafikRoad3D" x1="0" y1="0" x2="0" y2="1">
          {isHovered ? (
            <>
              <stop offset="0%" stopColor="#DBEAFE" />
              <stop offset="100%" stopColor="#93C5FD" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </>
          )}
        </linearGradient>

        <linearGradient id="trafikSphereBg" x1="0" y1="0" x2="1" y2="1">
          {isHovered ? (
            <>
              <stop offset="0%" stopColor="#EFF6FF" />
              <stop offset="60%" stopColor="#DBEAFE" />
              <stop offset="100%" stopColor="#BFDBFE" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#F1F5F9" />
              <stop offset="60%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </>
          )}
        </linearGradient>

        <filter id="trafikElemShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#0F172A" floodOpacity="0.12" />
        </filter>
      </defs>

      <circle cx="70" cy="52" r="40" fill="url(#trafikSphereBg)" stroke={isHovered ? '#60A5FA' : '#E2E8F0'} strokeWidth="1" className="transition-all duration-500" />
      <line x1="12" y1="96" x2="128" y2="96" stroke={isHovered ? '#3B82F6' : '#94A3B8'} strokeWidth="1.6" strokeLinecap="round" />

      {/* Perspektif Karayolu */}
      <polygon points="22,96 118,96 86,54 54,54" fill="url(#trafikRoad3D)" stroke={isHovered ? '#3B82F6' : '#94A3B8'} strokeWidth="1.5" className="transition-all duration-500" />
      <line x1="70" y1="56" x2="70" y2="64" stroke={isHovered ? '#FFFFFF' : '#94A3B8'} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="70" y1="70" x2="70" y2="80" stroke={isHovered ? '#FFFFFF' : '#334155'} strokeWidth="2" strokeLinecap="round" />
      <line x1="70" y1="86" x2="70" y2="96" stroke={isHovered ? '#FFFFFF' : '#334155'} strokeWidth="2.4" strokeLinecap="round" />

      {/* Araç Altı Gölgesi */}
      <ellipse cx="70" cy="88" rx="26" ry="4" fill="url(#trafikGroundShadow3D)" />

      {/* ARAÇ ÖNDEN GÖRÜNÜM */}
      <g transform="translate(45, 58)" filter="url(#trafikElemShadow)">
        <ellipse cx="4" cy="12" rx="3.5" ry="2" fill={isHovered ? '#3B82F6' : '#FFFFFF'} stroke="#0F172A" strokeWidth="1.2" />
        <ellipse cx="46" cy="12" rx="3.5" ry="2" fill={isHovered ? '#3B82F6' : '#FFFFFF'} stroke="#0F172A" strokeWidth="1.2" />

        {/* Tavan ve Ön Cam */}
        <path d="M12 9 L15 1 C16 0 18 0 25 0 C32 0 34 0 35 1 L38 9 Z" fill={isHovered ? '#1E3A8A' : '#1E293B'} stroke="#0F172A" strokeWidth="1.4" />
        <path d="M14 8 L16 2 C17 1 19 1 25 1 C31 1 33 1 34 2 L36 8 Z" fill="#F8FAFC" />

        {/* Ana Gövde (SUV Ön Cephe) */}
        <rect x="7" y="8" width="36" height="18" rx="5" fill={isHovered ? '#2563EB' : '#FFFFFF'} stroke="#0F172A" strokeWidth="1.6" className="transition-colors duration-500" />

        {/* Ön Izgara */}
        <rect x="15" y="12" width="20" height="7" rx="2" fill="#1E293B" stroke="#334155" strokeWidth="0.8" />
        <line x1="17.5" y1="13" x2="17.5" y2="18" stroke="#E2E8F0" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="22.5" y1="13" x2="22.5" y2="18" stroke="#E2E8F0" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="27.5" y1="13" x2="27.5" y2="18" stroke="#E2E8F0" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="32.5" y1="13" x2="32.5" y2="18" stroke="#E2E8F0" strokeWidth="0.9" strokeLinecap="round" />

        {/* Farlar */}
        <rect x="8.5" y="11" width="5.5" height="3" rx="1" fill={isHovered ? '#FEF08A' : '#FFFFFF'} stroke="#0F172A" strokeWidth="0.8" />
        <rect x="36" y="11" width="5.5" height="3" rx="1" fill={isHovered ? '#FEF08A' : '#FFFFFF'} stroke="#0F172A" strokeWidth="0.8" />

        {/* Plaka */}
        <rect x="18" y="20" width="14" height="4" rx="1" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.7" />
        <rect x="18" y="20" width="2.5" height="4" rx="0.5" fill="#2563EB" />
        <text x="25.5" y="23.2" textAnchor="middle" fill="#0F172A" fontSize="2.6" fontWeight="900" letterSpacing="0.2">TR</text>

        {/* Lastikler */}
        <rect x="8" y="23" width="6" height="3" rx="1" fill="#0F172A" />
        <rect x="36" y="23" width="6" height="3" rx="1" fill="#0F172A" />
      </g>

      {/* Trafik Lambası: Hover'da Kırmızı, Sarı, Yeşil Işıklar Yanar! */}
      <g transform="translate(18, 26)" filter="url(#trafikElemShadow)">
        <rect x="2" y="0" width="11" height="28" rx="4" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />
        <line x1="7.5" y1="28" x2="7.5" y2="70" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        {/* Kırmızı Işık */}
        <circle cx="7.5" cy="5.5" r="3.2" fill={isHovered ? '#EF4444' : '#475569'} className="transition-colors duration-500" />
        {/* Sarı Işık */}
        <circle cx="7.5" cy="14" r="3.2" fill={isHovered ? '#F59E0B' : '#475569'} className="transition-colors duration-500" />
        {/* Yeşil Işık (Parlar) */}
        <circle cx="7.5" cy="22.5" r="3.2" fill={isHovered ? '#10B981' : '#E2E8F0'} className="transition-colors duration-500" />
        {isHovered && <circle cx="7.5" cy="22.5" r="5" fill="#10B981" opacity="0.4" />}
      </g>

      {/* Güvence Onay Rozeti (Hover'da Zümrüt Yeşili) */}
      <g transform="translate(100, 20)" filter="url(#trafikElemShadow)">
        <circle cx="14" cy="14" r="12" fill="#FFFFFF" stroke={isHovered ? '#10B981' : '#334155'} strokeWidth="1.8" className="transition-colors duration-500" />
        <path d="M9 14 L13 18 L20 10" stroke={isHovered ? '#10B981' : '#0F172A'} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="transition-colors duration-500" />
      </g>
    </svg>
  );
}

// 3. TAMAMLAYICI SAĞLIK (TSS) (Hover'da Zümrüt Yeşili ve Medikal Teal ile Canlanır)
export function TssIllustration({ isSelected = false, isHovered = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-22 sm:max-h-24 lg:max-h-26 transition-all duration-500">
      <defs>
        <radialGradient id="tssGroundShadow3D" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.35" />
          <stop offset="50%" stopColor="#0F172A" stopOpacity="0.12" />
          <stop offset="85%" stopColor="#0F172A" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
        
        <linearGradient id="tssSphereBg" x1="0" y1="0" x2="1" y2="1">
          {isHovered ? (
            <>
              <stop offset="0%" stopColor="#ECFDF5" />
              <stop offset="60%" stopColor="#D1FAE5" />
              <stop offset="100%" stopColor="#A7F3D0" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#F1F5F9" />
              <stop offset="60%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </>
          )}
        </linearGradient>

        <filter id="tssElemShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#0F172A" floodOpacity="0.12" />
        </filter>
      </defs>

      <circle cx="70" cy="52" r="40" fill="url(#tssSphereBg)" stroke={isHovered ? '#34D399' : '#E2E8F0'} strokeWidth="1" className="transition-all duration-500" />
      <line x1="12" y1="96" x2="128" y2="96" stroke={isHovered ? '#10B981' : '#94A3B8'} strokeWidth="1.6" strokeLinecap="round" />

      {/* Zemin Difüz Gölgesi */}
      <ellipse cx="70" cy="96" rx="44" ry="5" fill="url(#tssGroundShadow3D)" />

      {/* Stetoskop ve Sağlık Kartı */}
      <g filter="url(#tssElemShadow)">
        {/* Stetoskop Borusu */}
        <path d="M40 30 V54 C40 68 53 80 70 80 C87 80 100 68 100 54 V30" stroke={isHovered ? '#059669' : '#334155'} strokeWidth="3" strokeLinecap="round" fill="none" className="transition-colors duration-500" />
        <circle cx="40" cy="28" r="3.5" fill={isHovered ? '#047857' : '#0F172A'} />
        <circle cx="100" cy="28" r="3.5" fill={isHovered ? '#047857' : '#0F172A'} />
        <path d="M70 80 V86 C70 91 76 93 83 93" stroke={isHovered ? '#059669' : '#334155'} strokeWidth="3" strokeLinecap="round" fill="none" className="transition-colors duration-500" />
        <circle cx="87" cy="93" r="7.5" fill="#F8FAFC" stroke={isHovered ? '#059669' : '#0F172A'} strokeWidth="2" />
        <circle cx="87" cy="93" r="3" fill={isHovered ? '#10B981' : '#334155'} />

        {/* Sağlık Kartı */}
        <rect x="52" y="30" width="36" height="40" rx="6" fill="#FFFFFF" stroke={isHovered ? '#059669' : '#0F172A'} strokeWidth="1.8" />
        <path d="M52 36 C52 32.7 54.7 30 58 30 H82 C85.3 30 88 32.7 88 36 V40 H52 Z" fill={isHovered ? '#059669' : '#1E293B'} className="transition-colors duration-500" />
        {/* Sağlık Haçı (Hover'da Zümrüt Yeşili) */}
        <rect x="67" y="47" width="6" height="16" rx="1.5" fill={isHovered ? '#10B981' : '#0F172A'} className="transition-colors duration-500" />
        <rect x="62" y="52" width="16" height="6" rx="1.5" fill={isHovered ? '#10B981' : '#0F172A'} className="transition-colors duration-500" />
      </g>

      {/* SGK+ Güvence Rozeti (Hover'da Zümrüt Yeşili) */}
      <g transform="translate(80, 10)" filter="url(#tssElemShadow)">
        <rect x="0" y="0" width="44" height="22" rx="11" fill={isHovered ? '#059669' : '#1E293B'} stroke="#FFFFFF" strokeWidth="1.8" className="transition-colors duration-500" />
        <text x="22" y="15" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="900" letterSpacing="0.8">SGK+</text>
      </g>
    </svg>
  );
}

// 4. ÖZEL SAĞLIK (ÖSS) (Hover'da Mor/İndigo VIP Kalkanı ve Kırmızı Nabız ile Canlanır)
export function OssIllustration({ isSelected = false, isHovered = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-22 sm:max-h-24 lg:max-h-26 transition-all duration-500">
      <defs>
        <radialGradient id="ossGroundShadow3D" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.35" />
          <stop offset="50%" stopColor="#0F172A" stopOpacity="0.12" />
          <stop offset="85%" stopColor="#0F172A" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
        
        <linearGradient id="ossSphereBg" x1="0" y1="0" x2="1" y2="1">
          {isHovered ? (
            <>
              <stop offset="0%" stopColor="#F5F3FF" />
              <stop offset="60%" stopColor="#EDE9FE" />
              <stop offset="100%" stopColor="#DDD6FE" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#F1F5F9" />
              <stop offset="60%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </>
          )}
        </linearGradient>

        <linearGradient id="ossShield3D" x1="0" y1="0" x2="1" y2="1">
          {isHovered ? (
            <>
              <stop offset="0%" stopColor="#EEF2FF" />
              <stop offset="50%" stopColor="#E0E7FF" />
              <stop offset="100%" stopColor="#C7D2FE" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </>
          )}
        </linearGradient>

        <filter id="ossElemShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#0F172A" floodOpacity="0.12" />
        </filter>
      </defs>

      <circle cx="70" cy="52" r="40" fill="url(#ossSphereBg)" stroke={isHovered ? '#818CF8' : '#E2E8F0'} strokeWidth="1" className="transition-all duration-500" />
      <line x1="12" y1="96" x2="128" y2="96" stroke={isHovered ? '#6366F1' : '#94A3B8'} strokeWidth="1.6" strokeLinecap="round" />

      {/* Zemin Difüz Gölgesi */}
      <ellipse cx="70" cy="96" rx="42" ry="5" fill="url(#ossGroundShadow3D)" />

      {/* VIP Sağlık Kalkanı */}
      <g filter="url(#ossElemShadow)">
        <path
          d="M70 14 L98 26 V52 C98 72 86 86 70 92 C54 86 42 72 42 52 V26 L70 14 Z"
          fill="url(#ossShield3D)"
          stroke={isHovered ? '#4F46E5' : '#0F172A'}
          strokeWidth="2.2"
          strokeLinejoin="round"
          className="transition-colors duration-500"
        />
        <path
          d="M70 20 L92 30 V52 C92 68 82 80 70 85 C58 80 48 68 48 52 V30 L70 20 Z"
          fill="#FFFFFF"
          opacity="0.9"
        />

        {/* Dinamik Nabız / EKG Eğrisi (Hover'da Canlı Kırmızı) */}
        <path
          d="M46 54 H56 L61 42 L66 66 L72 36 L77 60 L81 54 H94"
          stroke={isHovered ? '#EF4444' : '#0F172A'}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-colors duration-500"
        />

        {/* A+ VIP Rozeti (Hover'da Altın/Mor) */}
        <g transform="translate(56, 26)">
          <rect x="0" y="0" width="28" height="12" rx="6" fill={isHovered ? '#F59E0B' : '#1E293B'} className="transition-colors duration-500" />
          <text x="14" y="9" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="900" letterSpacing="0.5">A+ VIP</text>
        </g>

        {/* Kalp İkonu (Hover'da Canlı Kırmızı) */}
        <path
          d="M70 76 C70 76 64 71 61 67 C58 63 60 59 64 59 C67 59 69 61 70 63 C71 61 73 59 76 59 C80 59 82 63 79 67 C76 71 70 76 70 76 Z"
          fill={isHovered ? '#E11D48' : '#334155'}
          stroke={isHovered ? '#BE123C' : '#0F172A'}
          strokeWidth="0.8"
          className="transition-colors duration-500"
        />
      </g>
    </svg>
  );
}

// 5. DASK DEPREM İLLÜSTRASYONU (Hover'da Kiremit Çatı ve Sıcak Duvarlarla Canlanır)
export function DaskIllustration({ isSelected = false, isHovered = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-22 sm:max-h-24 lg:max-h-26 transition-all duration-500">
      <defs>
        <radialGradient id="daskGroundShadow3D" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0F172A" stopOpacity="0.35" />
          <stop offset="50%" stopColor="#0F172A" stopOpacity="0.12" />
          <stop offset="85%" stopColor="#0F172A" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
        </radialGradient>
        
        <linearGradient id="daskSphereBg" x1="0" y1="0" x2="1" y2="1">
          {isHovered ? (
            <>
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="60%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#FDE68A" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#F1F5F9" />
              <stop offset="60%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </>
          )}
        </linearGradient>

        <linearGradient id="daskRoof3D" x1="0" y1="0" x2="0" y2="1">
          {isHovered ? (
            <>
              <stop offset="0%" stopColor="#FB923C" />
              <stop offset="50%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#C2410C" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="50%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </>
          )}
        </linearGradient>

        <filter id="daskElemShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#0F172A" floodOpacity="0.12" />
        </filter>
      </defs>

      <circle cx="70" cy="52" r="40" fill="url(#daskSphereBg)" stroke={isHovered ? '#FBBF24' : '#E2E8F0'} strokeWidth="1" className="transition-all duration-500" />
      <line x1="12" y1="96" x2="128" y2="96" stroke={isHovered ? '#F59E0B' : '#94A3B8'} strokeWidth="1.6" strokeLinecap="round" />

      {/* Zemin Difüz Gölgesi */}
      <ellipse cx="70" cy="96" rx="46" ry="5.5" fill="url(#daskGroundShadow3D)" />

      {/* Konut ve Çatı Yapısı */}
      <g filter="url(#daskElemShadow)">
        {/* Zemin Tablası */}
        <rect x="36" y="86" width="68" height="8" rx="2" fill={isHovered ? '#FDE68A' : '#E2E8F0'} stroke="#0F172A" strokeWidth="1.6" />

        {/* Konut Gövdesi */}
        <rect x="42" y="48" width="56" height="38" rx="2" fill={isHovered ? '#FFFBEB' : '#FFFFFF'} stroke="#0F172A" strokeWidth="1.8" className="transition-colors duration-500" />

        {/* Çatı (Hover'da Kiremit Turuncusu) */}
        <polygon points="32,49 70,18 108,49" fill="url(#daskRoof3D)" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" className="transition-all duration-500" />
        <rect x="84" y="24" width="8" height="14" fill={isHovered ? '#9A3412' : '#334155'} stroke="#0F172A" strokeWidth="1.6" className="transition-colors duration-500" />

        {/* Çatı Penceresi */}
        <circle cx="70" cy="36" r="5" fill={isHovered ? '#FEF08A' : '#FFFFFF'} stroke="#0F172A" strokeWidth="1.2" />
        <line x1="70" y1="31" x2="70" y2="41" stroke="#0F172A" strokeWidth="1" />
        <line x1="65" y1="36" x2="75" y2="36" stroke="#0F172A" strokeWidth="1" />

        {/* Alt Kat Cam ve Kapı */}
        <rect x="48" y="58" width="14" height="14" rx="2" fill={isHovered ? '#FEF08A' : '#F8FAFC'} stroke="#0F172A" strokeWidth="1.2" />
        <line x1="55" y1="58" x2="55" y2="72" stroke="#0F172A" strokeWidth="0.8" />
        <line x1="48" y1="65" x2="62" y2="65" stroke="#0F172A" strokeWidth="0.8" />

        <rect x="74" y="56" width="14" height="30" rx="1.5" fill={isHovered ? '#0284C7' : '#1E293B'} stroke="#0F172A" strokeWidth="1.5" className="transition-colors duration-500" />
        <circle cx="84" cy="72" r="1.5" fill="#FFFFFF" />
      </g>

      {/* Resmi DASK Mührü (Hover'da Lacivert/Altın) */}
      <g transform="translate(16, 18)" filter="url(#daskElemShadow)">
        <path d="M12 2 L22 6 V15 C22 21 17 26 12 28 C7 26 2 21 2 15 V6 L12 2 Z" fill={isHovered ? '#1E3A8A' : '#FFFFFF'} stroke={isHovered ? '#1D4ED8' : '#334155'} strokeWidth="1.6" strokeLinejoin="round" className="transition-colors duration-500" />
        <text x="12" y="17" textAnchor="middle" fill={isHovered ? '#F59E0B' : '#0F172A'} fontSize="6.5" fontWeight="900" className="transition-colors duration-500">DASK</text>
      </g>
    </svg>
  );
}

// 6. BİREYSEL EMEKLİLİK İLLÜSTRASYONU
export function BesIllustration({ isSelected = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-20 sm:max-h-24">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#FEF08A' : '#FEFCE8'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="36" y="80" width="18" height="6" rx="2" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.4" />
      <rect x="36" y="86" width="18" height="6" rx="2" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.4" />
      <rect x="60" y="68" width="20" height="6" rx="2" fill="#FDE68A" stroke="#0F172A" strokeWidth="1.4" />
      <rect x="60" y="74" width="20" height="6" rx="2" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.4" />
      <rect x="60" y="80" width="20" height="6" rx="2" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.4" />
      <rect x="60" y="86" width="20" height="6" rx="2" fill="#D97706" stroke="#0F172A" strokeWidth="1.4" />
      <path d="M70 68 V46" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
      <path d="M70 54 C62 50 60 40 70 42 C70 48 70 54 70 54 Z" fill="#10B981" stroke="#0F172A" strokeWidth="1.4" />
      <path d="M70 48 C78 44 80 34 70 36 C70 42 70 48 70 48 Z" fill="#34D399" stroke="#0F172A" strokeWidth="1.4" />
      <path d="M32 74 C 48 68, 70 48, 104 30" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3 3" />
      <polygon points="104,26 109,32 101,33" fill="#059669" stroke="#0F172A" strokeWidth="1" />
      <g transform="translate(86, 44)">
        <circle cx="16" cy="16" r="14" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
        <circle cx="16" cy="16" r="11" fill="#FCD34D" stroke="#D97706" strokeWidth="0.8" />
        <text x="16" y="20" textAnchor="middle" fill="#78350F" fontSize="8.5" fontWeight="900">%30</text>
      </g>
    </svg>
  );
}

// 7. SEYAHAT SİGORTASI İLLÜSTRASYONU
export function SeyahatIllustration({ isSelected = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-20 sm:max-h-24">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#E0F2FE' : '#F0F9FF'} />
      <ellipse cx="70" cy="52" rx="40" ry="18" stroke="#BAE6FD" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="70" y1="12" x2="70" y2="92" stroke="#BAE6FD" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M42 86 C 54 62, 72 44, 106 28" stroke="#0284C7" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="3 3" />
      <g transform="translate(24, 62)">
        <rect x="0" y="6" width="22" height="26" rx="3" fill="#0284C7" stroke="#0F172A" strokeWidth="1.8" />
        <path d="M7 6 V1 C7 0 15 0 15 1 V6" stroke="#0F172A" strokeWidth="1.8" fill="none" />
        <line x1="6" y1="12" x2="6" y2="26" stroke="#38BDF8" strokeWidth="1.4" />
        <line x1="16" y1="12" x2="16" y2="26" stroke="#38BDF8" strokeWidth="1.4" />
        <circle cx="4" cy="33" r="2" fill="#0F172A" />
        <circle cx="18" cy="33" r="2" fill="#0F172A" />
      </g>
      <g transform="translate(72, 16) rotate(-18)">
        <path d="M2 22 C12 18, 38 16, 48 16 C54 16, 56 20, 50 23 L4 30 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
        <polygon points="26,18 16,2 32,17" fill="#2563EB" stroke="#0F172A" strokeWidth="1.4" />
        <polygon points="22,26 12,38 28,25" fill="#1D4ED8" stroke="#0F172A" strokeWidth="1.4" />
        <polygon points="6,24 0,10 10,22" fill="#2563EB" stroke="#0F172A" strokeWidth="1.4" />
        <circle cx="46" cy="18" r="2" fill="#38BDF8" />
      </g>
      <g transform="translate(94, 60)">
        <circle cx="14" cy="14" r="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.6" />
        <path d="M9 14 L13 18 L19 10" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

// 8. FERDİ KAZA İLLÜSTRASYONU
export function FerdiKazaIllustration({ isSelected = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-20 sm:max-h-24">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#FEE2E2' : '#FEF2F2'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M30 46 C30 24, 110 24, 110 46 C96 44, 84 44, 70 44 C56 44, 44 44, 30 46 Z" fill="#EF4444" stroke="#0F172A" strokeWidth="1.8" />
      <path d="M70 24 V44" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.6" />
      <path d="M50 28 C55 34, 57 40, 57 44" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.5" />
      <path d="M90 28 C85 34, 83 40, 83 44" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.5" />
      <line x1="70" y1="20" x2="70" y2="24" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M70 44 V88 C70 93, 62 93, 62 88" stroke="#0F172A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <g transform="translate(38, 56)">
        <circle cx="10" cy="10" r="6" fill="#FDE047" stroke="#0F172A" strokeWidth="1.5" />
        <path d="M2 30 C2 20, 18 20, 18 30" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.8" />
      </g>
      <g transform="translate(80, 54)">
        <path d="M14 2 L26 7 V18 C26 25 19 30 14 32 C9 30 2 25 2 18 V7 L14 2 Z" fill="#2563EB" stroke="#0F172A" strokeWidth="1.6" strokeLinejoin="round" />
        <rect x="12" y="10" width="4" height="12" rx="1" fill="#FFFFFF" />
        <rect x="8" y="14" width="12" height="4" rx="1" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

// 9. KONUT & EŞYA SİGORTASI İLLÜSTRASYONU
export function KonutIllustration({ isSelected = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-20 sm:max-h-24">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#FEF3C7' : '#FFFBEB'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      {/* Ev Gövdesi */}
      <rect x="42" y="52" width="56" height="42" rx="4" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
      {/* Çatı */}
      <polygon points="70,22 34,52 106,52" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Baca */}
      <rect x="84" y="28" width="10" height="14" fill="#D97706" stroke="#0F172A" strokeWidth="1.6" />
      {/* Kapı */}
      <rect x="62" y="68" width="16" height="26" rx="2" fill="#0284C7" stroke="#0F172A" strokeWidth="1.6" />
      <circle cx="73" cy="82" r="1.5" fill="#FFFFFF" />
      {/* Pencereler */}
      <rect x="48" y="58" width="10" height="10" rx="1.5" fill="#E0F2FE" stroke="#0F172A" strokeWidth="1.2" />
      <rect x="82" y="58" width="10" height="10" rx="1.5" fill="#E0F2FE" stroke="#0F172A" strokeWidth="1.2" />
      {/* Güvenlik & Anahtar Rozeti */}
      <g transform="translate(98, 40)">
        <circle cx="12" cy="12" r="11" fill="#10B981" stroke="#0F172A" strokeWidth="1.4" />
        <path d="M12 6 C9.8 6 8 7.8 8 10 C8 11.5 8.8 12.8 10 13.5 V17 L12 18 L14 17 V13.5 C15.2 12.8 16 11.5 16 10 C16 7.8 14.2 6 12 6 Z" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

// 10. HAYAT SİGORTASI İLLÜSTRASYONU
export function HayatIllustration({ isSelected = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-20 sm:max-h-24">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#FCE7F3' : '#FDF2F8'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      {/* Yaşam Kalkanı */}
      <path d="M70 14 L98 26 V52 C98 72 84 86 70 92 C56 86 42 72 42 52 V26 L70 14 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Kalp */}
      <path d="M70 58 C70 58 52 46 52 36 C52 29 58 26 63 29 C67 31 70 35 70 35 C70 35 73 31 77 29 C82 26 88 29 88 36 C88 46 70 58 70 58 Z" fill="#EC4899" stroke="#BE185D" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Nabız / EKG Hattı */}
      <path d="M48 50 H60 L64 42 L68 56 L72 46 L76 52 L80 50 H92" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      {/* Güvenlik Yıldız Rozeti */}
      <g transform="translate(60, 64)">
        <circle cx="10" cy="10" r="9" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.2" />
        <path d="M10 5 L11.5 8.5 L15 9 L12.5 11.5 L13 15 L10 13.2 L7 15 L7.5 11.5 L5 9 L8.5 8.5 Z" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

// 11. PATİ / EVCİL HAYVAN İLLÜSTRASYONU
export function PatiIllustration({ isSelected = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-20 sm:max-h-24">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#FEF3C7' : '#FFFBEB'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      {/* Kedi & Köpek Gövdesi */}
      <ellipse cx="56" cy="74" rx="18" ry="16" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.8" />
      <circle cx="56" cy="50" r="14" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.8" />
      {/* Kedi Kulakları */}
      <polygon points="45,40 42,26 52,34" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.4" />
      <polygon points="67,40 70,26 60,34" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.4" />
      {/* Yüz Hatları */}
      <circle cx="51" cy="48" r="2" fill="#0F172A" />
      <circle cx="61" cy="48" r="2" fill="#0F172A" />
      <polygon points="56,53 54,51 58,51" fill="#EF4444" />
      <path d="M53 55 Q56 57 59 55" stroke="#0F172A" strokeWidth="1.2" fill="none" />
      {/* Pati Rozeti & Sağlık Artısı */}
      <g transform="translate(78, 38)">
        <circle cx="16" cy="16" r="14" fill="#10B981" stroke="#0F172A" strokeWidth="1.6" />
        {/* Pati İzi */}
        <ellipse cx="16" cy="18" rx="6" ry="4.5" fill="#FFFFFF" />
        <circle cx="11" cy="12" r="2.2" fill="#FFFFFF" />
        <circle cx="16" cy="10" r="2.2" fill="#FFFFFF" />
        <circle cx="21" cy="12" r="2.2" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

// 12. İŞYERİ & TİCARİ SİGORTA İLLÜSTRASYONU
export function IsyeriIllustration({ isSelected = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-20 sm:max-h-24">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#E0E7FF' : '#EEF2FF'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      {/* Mağaza & KOBİ Binası */}
      <rect x="36" y="44" width="68" height="50" rx="3" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
      {/* Tente / Awning */}
      <path d="M32 44 L36 30 H104 L108 44 Z" fill="#2563EB" stroke="#0F172A" strokeWidth="1.6" />
      <path d="M44 44 L46 30 M60 44 L60 30 M76 44 L76 30 M92 44 L90 30" stroke="#FFFFFF" strokeWidth="2.5" />
      {/* Vitrin & Kapı */}
      <rect x="42" y="56" width="24" height="26" rx="2" fill="#E0F2FE" stroke="#0F172A" strokeWidth="1.4" />
      <rect x="74" y="56" width="22" height="38" rx="2" fill="#F1F5F9" stroke="#0F172A" strokeWidth="1.4" />
      <circle cx="78" cy="74" r="1.5" fill="#0F172A" />
      {/* Ticari Güvenlik Kalkanı */}
      <g transform="translate(90, 16)">
        <circle cx="12" cy="12" r="11" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.5" />
        <path d="M12 6 L18 9 V14 C18 18 15 20 12 21 C9 20 6 18 6 14 V9 L12 6 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

// 13. SİBER GÜVENCE İLLÜSTRASYONU
export function SiberIllustration({ isSelected = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-20 sm:max-h-24">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#CFFAFE' : '#ECFEFF'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      {/* Siber Kalkan */}
      <path d="M70 16 L102 28 V56 C102 76 86 90 70 96 C54 90 38 76 38 56 V28 L70 16 Z" fill="#0284C7" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
      {/* İç Kalkan */}
      <path d="M70 24 L94 34 V54 C94 70 82 82 70 86 C58 82 46 70 46 54 V34 L70 24 Z" fill="#0369A1" />
      {/* Devre Çizgileri */}
      <line x1="46" y1="54" x2="60" y2="54" stroke="#38BDF8" strokeWidth="1.5" />
      <circle cx="46" cy="54" r="2.5" fill="#38BDF8" />
      <line x1="94" y1="54" x2="80" y2="54" stroke="#38BDF8" strokeWidth="1.5" />
      <circle cx="94" cy="54" r="2.5" fill="#38BDF8" />
      {/* Asma Kilit */}
      <g transform="translate(60, 42)">
        <rect x="0" y="8" width="20" height="16" rx="3" fill="#FCD34D" stroke="#0F172A" strokeWidth="1.6" />
        <path d="M4 8 V4 C4 1.5 16 1.5 16 4 V8" stroke="#FFFFFF" strokeWidth="2.2" fill="none" />
        <circle cx="10" cy="15" r="2" fill="#0F172A" />
        <path d="M10 17 V20" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

// 14. MESLEKİ SORUMLULUK & KEFALET İLLÜSTRASYONU
export function SorumlulukIllustration({ isSelected = false }: { isSelected?: boolean; isHovered?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-20 sm:max-h-24">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#EDE9FE' : '#F5F3FF'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      {/* Adalet Terazisi */}
      <line x1="70" y1="20" x2="70" y2="90" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="56" y="88" width="28" height="6" rx="2" fill="#4B5563" stroke="#0F172A" strokeWidth="1.6" />
      {/* Terazi Kolu */}
      <line x1="38" y1="36" x2="102" y2="36" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="70" cy="36" r="4" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.4" />
      {/* Sol Kefe */}
      <line x1="42" y1="36" x2="34" y2="56" stroke="#6B7280" strokeWidth="1.2" />
      <line x1="42" y1="36" x2="50" y2="56" stroke="#6B7280" strokeWidth="1.2" />
      <path d="M30 56 Q42 66 54 56 Z" fill="#7C3AED" stroke="#0F172A" strokeWidth="1.5" />
      {/* Sağ Kefe */}
      <line x1="98" y1="36" x2="90" y2="56" stroke="#6B7280" strokeWidth="1.2" />
      <line x1="98" y1="36" x2="106" y2="56" stroke="#6B7280" strokeWidth="1.2" />
      <path d="M86 56 Q98 66 110 56 Z" fill="#7C3AED" stroke="#0F172A" strokeWidth="1.5" />
      {/* Resmi Mühür */}
      <g transform="translate(58, 62)">
        <circle cx="12" cy="12" r="10" fill="#DC2626" stroke="#0F172A" strokeWidth="1.4" />
        <polygon points="12,6 14,10 18,10.5 15,13.5 16,17.5 12,15 8,17.5 9,13.5 6,10.5 10,10" fill="#FFFFFF" />
      </g>
    </svg>
  );
}
