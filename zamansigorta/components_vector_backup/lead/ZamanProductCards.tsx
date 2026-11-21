'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

export type BranchKey =
  | 'kasko'
  | 'trafik'
  | 'tss'
  | 'oss'
  | 'dask'
  | 'bes'
  | 'seyahat'
  | 'ferdi-kaza';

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
    subTitle: 'Özel Hastanede Sıfır Fark',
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

export const BRANCH_STYLES: Record<
  BranchKey,
  {
    border: string;
    bottomBorder: string;
    hoverBorder: string;
    selectedBorder: string;
    shadow: string;
    hoverShadow: string;
    btnStyle: string;
    titleHover: string;
  }
> = {
  kasko: {
    border: 'border-sky-200/90',
    bottomBorder: 'border-b-sky-400/80',
    hoverBorder: 'hover:border-sky-400 hover:border-b-sky-500',
    selectedBorder: 'border-sky-500 border-b-sky-600',
    shadow: 'shadow-[0_12px_28px_-4px_rgba(15,23,42,0.11),0_4px_10px_-2px_rgba(14,165,233,0.10),inset_0_1.5px_0_rgba(255,255,255,1)]',
    hoverShadow: 'hover:shadow-[0_22px_44px_-8px_rgba(14,165,233,0.28),0_10px_18px_-4px_rgba(15,23,42,0.10),inset_0_1.5px_0_rgba(255,255,255,1)]',
    btnStyle: 'bg-gradient-to-b from-sky-50 to-sky-100 text-sky-700 border border-sky-200 border-b-[2.5px] border-b-sky-400 shadow-[0_2px_4px_rgba(14,165,233,0.15),inset_0_1px_0_rgba(255,255,255,1)] group-hover:from-sky-500 group-hover:to-blue-600 group-hover:text-white group-hover:border-transparent group-hover:shadow-[0_4px_14px_rgba(2,132,199,0.38)]',
    titleHover: 'group-hover:text-sky-600',
  },
  trafik: {
    border: 'border-sky-200/90',
    bottomBorder: 'border-b-sky-400/80',
    hoverBorder: 'hover:border-sky-400 hover:border-b-sky-500',
    selectedBorder: 'border-sky-500 border-b-sky-600',
    shadow: 'shadow-[0_12px_28px_-4px_rgba(15,23,42,0.11),0_4px_10px_-2px_rgba(14,165,233,0.10),inset_0_1.5px_0_rgba(255,255,255,1)]',
    hoverShadow: 'hover:shadow-[0_22px_44px_-8px_rgba(14,165,233,0.28),0_10px_18px_-4px_rgba(15,23,42,0.10),inset_0_1.5px_0_rgba(255,255,255,1)]',
    btnStyle: 'bg-gradient-to-b from-sky-50 to-sky-100 text-sky-700 border border-sky-200 border-b-[2.5px] border-b-sky-400 shadow-[0_2px_4px_rgba(14,165,233,0.15),inset_0_1px_0_rgba(255,255,255,1)] group-hover:from-sky-500 group-hover:to-blue-600 group-hover:text-white group-hover:border-transparent group-hover:shadow-[0_4px_14px_rgba(2,132,199,0.38)]',
    titleHover: 'group-hover:text-sky-600',
  },
  tss: {
    border: 'border-cyan-200/90',
    bottomBorder: 'border-b-cyan-400/80',
    hoverBorder: 'hover:border-cyan-400 hover:border-b-cyan-500',
    selectedBorder: 'border-cyan-500 border-b-cyan-600',
    shadow: 'shadow-[0_12px_28px_-4px_rgba(15,23,42,0.11),0_4px_10px_-2px_rgba(6,182,212,0.10),inset_0_1.5px_0_rgba(255,255,255,1)]',
    hoverShadow: 'hover:shadow-[0_22px_44px_-8px_rgba(6,182,212,0.28),0_10px_18px_-4px_rgba(15,23,42,0.10),inset_0_1.5px_0_rgba(255,255,255,1)]',
    btnStyle: 'bg-gradient-to-b from-cyan-50 to-cyan-100 text-cyan-800 border border-cyan-200 border-b-[2.5px] border-b-cyan-400 shadow-[0_2px_4px_rgba(6,182,212,0.15),inset_0_1px_0_rgba(255,255,255,1)] group-hover:from-cyan-500 group-hover:to-cyan-600 group-hover:text-white group-hover:border-transparent group-hover:shadow-[0_4px_14px_rgba(6,182,212,0.38)]',
    titleHover: 'group-hover:text-cyan-600',
  },
  oss: {
    border: 'border-indigo-200/90',
    bottomBorder: 'border-b-indigo-400/80',
    hoverBorder: 'hover:border-indigo-400 hover:border-b-indigo-500',
    selectedBorder: 'border-indigo-500 border-b-indigo-600',
    shadow: 'shadow-[0_12px_28px_-4px_rgba(15,23,42,0.11),0_4px_10px_-2px_rgba(99,102,241,0.10),inset_0_1.5px_0_rgba(255,255,255,1)]',
    hoverShadow: 'hover:shadow-[0_22px_44px_-8px_rgba(99,102,241,0.28),0_10px_18px_-4px_rgba(15,23,42,0.10),inset_0_1.5px_0_rgba(255,255,255,1)]',
    btnStyle: 'bg-gradient-to-b from-indigo-50 to-indigo-100 text-indigo-800 border border-indigo-200 border-b-[2.5px] border-b-indigo-400 shadow-[0_2px_4px_rgba(99,102,241,0.15),inset_0_1px_0_rgba(255,255,255,1)] group-hover:from-indigo-500 group-hover:to-indigo-600 group-hover:text-white group-hover:border-transparent group-hover:shadow-[0_4px_14px_rgba(99,102,241,0.38)]',
    titleHover: 'group-hover:text-indigo-600',
  },
  dask: {
    border: 'border-sky-200/90',
    bottomBorder: 'border-b-sky-400/80',
    hoverBorder: 'hover:border-sky-400 hover:border-b-sky-500',
    selectedBorder: 'border-sky-500 border-b-sky-600',
    shadow: 'shadow-[0_12px_28px_-4px_rgba(15,23,42,0.11),0_4px_10px_-2px_rgba(14,165,233,0.10),inset_0_1.5px_0_rgba(255,255,255,1)]',
    hoverShadow: 'hover:shadow-[0_22px_44px_-8px_rgba(14,165,233,0.28),0_10px_18px_-4px_rgba(15,23,42,0.10),inset_0_1.5px_0_rgba(255,255,255,1)]',
    btnStyle: 'bg-gradient-to-b from-sky-50 to-sky-100 text-sky-700 border border-sky-200 border-b-[2.5px] border-b-sky-400 shadow-[0_2px_4px_rgba(14,165,233,0.15),inset_0_1px_0_rgba(255,255,255,1)] group-hover:from-sky-500 group-hover:to-blue-600 group-hover:text-white group-hover:border-transparent group-hover:shadow-[0_4px_14px_rgba(2,132,199,0.38)]',
    titleHover: 'group-hover:text-sky-600',
  },
  bes: {
    border: 'border-sky-300',
    bottomBorder: 'border-b-sky-400',
    hoverBorder: 'hover:border-sky-500 hover:border-b-sky-600',
    selectedBorder: 'border-sky-700 border-b-sky-800',
    shadow: 'shadow-sky-500/10',
    hoverShadow: 'hover:shadow-sky-500/25',
    btnStyle: 'bg-sky-50/90 text-sky-700 group-hover:bg-sky-600 group-hover:text-white',
    titleHover: 'group-hover:text-sky-600',
  },
  seyahat: {
    border: 'border-blue-200',
    bottomBorder: 'border-b-blue-300',
    hoverBorder: 'hover:border-blue-400 hover:border-b-blue-500',
    selectedBorder: 'border-blue-600 border-b-blue-700',
    shadow: 'shadow-blue-500/10',
    hoverShadow: 'hover:shadow-blue-500/25',
    btnStyle: 'bg-blue-50/90 text-blue-700 group-hover:bg-blue-600 group-hover:text-white',
    titleHover: 'group-hover:text-blue-600',
  },
  'ferdi-kaza': {
    border: 'border-cyan-300',
    bottomBorder: 'border-b-cyan-400',
    hoverBorder: 'hover:border-cyan-500 hover:border-b-cyan-600',
    selectedBorder: 'border-cyan-700 border-b-cyan-800',
    shadow: 'shadow-cyan-500/10',
    hoverShadow: 'hover:shadow-cyan-500/25',
    btnStyle: 'bg-cyan-50/90 text-cyan-700 group-hover:bg-cyan-600 group-hover:text-white',
    titleHover: 'group-hover:text-cyan-600',
  },
};

export function ZamanProductCards({
  selectedBranch,
  onSelectBranch,
  isNavigational = true,
}: ZamanProductCardsProps) {
  const router = useRouter();

  const handleCardClick = (branch: BranchCardItem) => {
    onSelectBranch?.(branch.id);
    if (isNavigational) {
      router.push(`/zamansigorta/${branch.slug}`);
    }
  };

  return (
    <div className="w-full mx-auto">
      {/* 5 ADET ÖZENLE ÖLÇEKLENDİRİLMİŞ, DERİNLİKLİ KALİTELİ SİGORTA KARTI */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4.5 lg:gap-5">
        {BRANCH_LIST.map((branch) => {
          const isSelected = selectedBranch === branch.id;
          const style = BRANCH_STYLES[branch.id];

          return (
            <div
              key={branch.id}
              role="button"
              tabIndex={0}
              onClick={() => handleCardClick(branch)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCardClick(branch);
                }
              }}
              className={`group relative rounded-2xl p-4 sm:p-4.5 bg-gradient-to-b from-white via-white to-slate-50/70 transition-all duration-300 cursor-pointer flex flex-col justify-between select-none outline-none ${
                isSelected
                  ? `border-2 border-b-4 ${style.selectedBorder} ${style.shadow} -translate-y-2`
                  : `border-2 border-b-4 ${style.border} ${style.bottomBorder} ${style.hoverBorder} ${style.shadow} ${style.hoverShadow} hover:-translate-y-2.5`
              }`}
            >
              {/* 3D Üst Işık Şeridi (Glossy Top Rim) */}
              <div className="absolute inset-x-0 top-0 h-1.5 rounded-t-2xl bg-gradient-to-r from-transparent via-white to-transparent pointer-events-none opacity-90" />

              {/* Vektörel İllüstrasyon Alanı & 3D Sahne Zemin Derinliği */}
              <div className="w-full h-24 sm:h-26 lg:h-28 flex items-center justify-center my-1 relative group-hover:scale-105 transition-transform duration-300">
                {/* 3D Hafif Gömülü Sahne Podyumu */}
                <div className="absolute inset-x-1.5 inset-y-0.5 rounded-xl bg-gradient-to-b from-slate-100/70 via-sky-50/25 to-white/40 border border-slate-200/50 shadow-[inset_0_2px_4px_rgba(15,23,42,0.03)] -z-10" />
                {branch.id === 'kasko' && <KaskoIllustration isSelected={isSelected} />}
                {branch.id === 'trafik' && <TrafikIllustration isSelected={isSelected} />}
                {branch.id === 'tss' && <TssIllustration isSelected={isSelected} />}
                {branch.id === 'oss' && <OssIllustration isSelected={isSelected} />}
                {branch.id === 'dask' && <DaskIllustration isSelected={isSelected} />}
              </div>

              {/* Başlık, Kısa Açıklama ve Teklif Al Butonu */}
              <div className="text-center pt-2.5 border-t border-slate-100 flex flex-col justify-between flex-1">
                <div>
                  <h3 className={`font-black text-sm sm:text-base lg:text-[16.5px] text-slate-900 ${style.titleHover} transition-colors leading-tight`}>
                    {branch.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-1 font-medium truncate">
                    {branch.subTitle}
                  </p>
                </div>

                {/* 3D Hacimli Teklif Al Butonu */}
                <div className={`mt-3.5 py-2 px-3 rounded-xl ${style.btnStyle} text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 active:translate-y-0.5`}>
                  <span>Teklif Al</span>
                  <span className="group-hover:translate-x-1 transition-transform duration-200">→</span>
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
/* 8 BRANŞA ÖZEL RENKLİ VE YÜKSEK ÇÖZÜNÜRLÜKLÜ VEKTÖREL İLLÜSTRASYONLAR     */
/* ========================================================================= */

// 1. KASKO İLLÜSTRASYONU (Togg T10X Akıllı C-SUV, Güvenlik Kalkanı & Garanti Yıldızı)
export function KaskoIllustration({ isSelected = false }: { isSelected?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-22 sm:max-h-24 lg:max-h-26">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#DBEAFE' : '#EFF6FF'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="70" cy="95" rx="46" ry="3.5" fill="#CBD5E1" opacity="0.6" />
      
      {/* Güvenlik & Kasko Kalkanı */}
      <path
        d="M70 10 L96 21 V46 C96 64 84 76 70 82 C56 76 44 64 44 46 V21 L70 10 Z"
        fill="#F0F9FF"
        stroke="#38BDF8"
        strokeWidth="1.5"
        strokeLinejoin="round"
        opacity="0.9"
      />
      <path d="M62 44 L68 50 L78 38" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />

      {/* TOGG T10X LASTİKLER & ELMAS KESİM JANTLAR */}
      {/* Siyah SUV Çamurluk Dodikleri */}
      <path d="M29 86 A 11 11 0 0 1 51 86" stroke="#0F172A" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M89 86 A 11 11 0 0 1 111 86" stroke="#0F172A" strokeWidth="2.6" fill="none" strokeLinecap="round" />

      {/* Arka Tekerlek */}
      <circle cx="40" cy="85" r="9" fill="#0F172A" stroke="#1E293B" strokeWidth="1.5" />
      <circle cx="40" cy="85" r="4.8" fill="#E2E8F0" stroke="#0284C7" strokeWidth="1.2" />
      <circle cx="40" cy="85" r="1.8" fill="#0284C7" />

      {/* Ön Tekerlek */}
      <circle cx="100" cy="85" r="9" fill="#0F172A" stroke="#1E293B" strokeWidth="1.5" />
      <circle cx="100" cy="85" r="4.8" fill="#E2E8F0" stroke="#0284C7" strokeWidth="1.2" />
      <circle cx="100" cy="85" r="1.8" fill="#0284C7" />

      {/* Alt Gövde Koruma Marşpiyesi */}
      <line x1="51" y1="86" x2="89" y2="86" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />

      {/* TOGG T10X GÖVDE PANELİ (Gemlik Mavisi) */}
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
        fill="#0284C7"
        stroke="#0F172A"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Togg Siyah Tavan ve Spoiler (Aero Roofline) */}
      <path d="M 40 50 L 52 46 L 93 46 C 96 46 98 48 100 51 L 104 57 L 38 57 Z" fill="#0F172A" />
      <line x1="54" y1="44.5" x2="90" y2="44.5" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />

      {/* Togg Yan Camlar */}
      <path d="M 47 52 L 42 57 H 68 V 52 Z" fill="#BAE6FD" stroke="#0F172A" strokeWidth="1.2" />
      <path d="M 71 52 H 88 L 98 57 H 71 Z" fill="#E0F2FE" stroke="#0F172A" strokeWidth="1.2" />

      {/* Togg Kapı Çizgisi ve Gizli Kapı Kolları */}
      <line x1="69" y1="57" x2="69" y2="82" stroke="#0369A1" strokeWidth="1.4" />
      <rect x="56" y="66" width="6" height="1.5" rx="0.75" fill="#FFFFFF" stroke="#0369A1" strokeWidth="0.6" />
      <rect x="78" y="66" width="6" height="1.5" rx="0.75" fill="#FFFFFF" stroke="#0369A1" strokeWidth="0.6" />

      {/* Togg T10X İkonik Ön Farları: İnce LED Kaş + Alt Bumerang DRL */}
      <polygon points="112,68 123,70 120,74 111,73" fill="#FEF08A" stroke="#0F172A" strokeWidth="1" />
      <path d="M 122 75 L 119 78 L 123 81" stroke="#38BDF8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />

      {/* Togg Kesintisiz Arka Stop Lambası Şeridi */}
      <line x1="21" y1="73" x2="26" y2="73" stroke="#EF4444" strokeWidth="2.6" strokeLinecap="round" />

      {/* Togg Amblemi (<> Çift Çevron) Burun Üzerinde */}
      <g transform="translate(120, 64) scale(0.65)">
        <polygon points="0,3 2,1 3,2 1.5,3.5 3,5 2,6 0,4" fill="#38BDF8" />
        <polygon points="6,3 4,1 3,2 4.5,3.5 3,5 4,6 6,4" fill="#0284C7" />
      </g>

      {/* Togg Rozeti */}
      <g transform="translate(24, 78)">
        <rect x="0" y="0" width="16" height="4.5" rx="1" fill="#0F172A" />
        <text x="8" y="3.5" textAnchor="middle" fill="#38BDF8" fontSize="2.8" fontWeight="900" letterSpacing="0.3">TOGG</text>
      </g>

      {/* Garanti Yıldızı */}
      <path d="M106 14 L108 9 L110 14 L115 16 L110 18 L108 23 L106 18 L101 16 Z" fill="#F59E0B" />
    </svg>
  );
}

// 2. TRAFİK SİGORTASI İLLÜSTRASYONU (Togg T10X Karayolu Ön Görünüm, Trafik Işığı & Yasal Onay)
export function TrafikIllustration({ isSelected = false }: { isSelected?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-22 sm:max-h-24 lg:max-h-26">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#E0F2FE' : '#F0F9FF'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />

      {/* Perspektif Karayolu */}
      <polygon points="22,96 118,96 86,54 54,54" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <line x1="70" y1="56" x2="70" y2="64" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="70" y1="70" x2="70" y2="80" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
      <line x1="70" y1="86" x2="70" y2="96" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />

      {/* TOGG T10X ÖNDEN GÖRÜNÜM */}
      <g transform="translate(45, 58)">
        {/* Togg Aynaları */}
        <ellipse cx="4" cy="12" rx="3.5" ry="2" fill="#0284C7" stroke="#0F172A" strokeWidth="1.2" />
        <ellipse cx="46" cy="12" rx="3.5" ry="2" fill="#0284C7" stroke="#0F172A" strokeWidth="1.2" />

        {/* Togg Tavan ve Ön Cam */}
        <path d="M12 9 L15 1 C16 0 18 0 25 0 C32 0 34 0 35 1 L38 9 Z" fill="#0F172A" stroke="#0F172A" strokeWidth="1.4" />
        <path d="M14 8 L16 2 C17 1 19 1 25 1 C31 1 33 1 34 2 L36 8 Z" fill="#BAE6FD" />
        <rect x="23.5" y="1" width="3" height="1.5" rx="0.5" fill="#64748B" />

        {/* Togg Ana Gövde (SUV Ön Cephe) */}
        <rect x="7" y="8" width="36" height="18" rx="5" fill="#0284C7" stroke="#0F172A" strokeWidth="1.6" />

        {/* Togg İkonik Ön Izgarası (Dikey Çıtalar) */}
        <rect x="15" y="12" width="20" height="7" rx="2" fill="#0F172A" stroke="#334155" strokeWidth="0.8" />
        <line x1="17.5" y1="13" x2="17.5" y2="18" stroke="#E2E8F0" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="20" y1="13" x2="20" y2="18" stroke="#E2E8F0" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="22.5" y1="13" x2="22.5" y2="18" stroke="#E2E8F0" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="25" y1="13" x2="25" y2="18" stroke="#E2E8F0" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="27.5" y1="13" x2="27.5" y2="18" stroke="#E2E8F0" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="30" y1="13" x2="30" y2="18" stroke="#E2E8F0" strokeWidth="0.9" strokeLinecap="round" />
        <line x1="32.5" y1="13" x2="32.5" y2="18" stroke="#E2E8F0" strokeWidth="0.9" strokeLinecap="round" />

        {/* Togg <> Amblemi Izgara Üstünde */}
        <g transform="translate(23.2, 9.8) scale(0.65)">
          <polygon points="0,3 2,1 3,2 1.5,3.5 3,5 2,6 0,4" fill="#38BDF8" />
          <polygon points="6,3 4,1 3,2 4.5,3.5 3,5 4,6 6,4" fill="#0284C7" />
        </g>

        {/* Togg Çift LED Mercekli Ön Farlar */}
        <rect x="8.5" y="11" width="5.5" height="3" rx="1" fill="#FEF08A" stroke="#0F172A" strokeWidth="0.8" />
        <rect x="36" y="11" width="5.5" height="3" rx="1" fill="#FEF08A" stroke="#0F172A" strokeWidth="0.8" />

        {/* TOGG İKONİK DİKEY BUMERANG GÜNDÜZ LEDLERİ */}
        <path d="M10 14.5 L12 14.5 L11.5 22 L9.5 22.5" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M40 14.5 L38 14.5 L38.5 22 L40.5 22.5" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />

        {/* Togg Ön Plaka (TR | TOGG) */}
        <rect x="18" y="20" width="14" height="4" rx="1" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.7" />
        <rect x="18" y="20" width="2.5" height="4" rx="0.5" fill="#0284C7" />
        <text x="25.5" y="23.2" textAnchor="middle" fill="#0F172A" fontSize="2.6" fontWeight="900" letterSpacing="0.2">TOGG</text>

        {/* Ön Lastikler */}
        <rect x="8" y="23" width="6" height="3" rx="1" fill="#0F172A" />
        <rect x="36" y="23" width="6" height="3" rx="1" fill="#0F172A" />

        {/* Alt Difüzör */}
        <line x1="16" y1="24.5" x2="34" y2="24.5" stroke="#CBD5E1" strokeWidth="1.2" strokeLinecap="round" />
      </g>

      {/* Trafik Lambası */}
      <g transform="translate(18, 26)">
        <rect x="2" y="0" width="11" height="28" rx="4" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />
        <line x1="7.5" y1="28" x2="7.5" y2="70" stroke="#64748B" strokeWidth="2.2" />
        <circle cx="7.5" cy="6" r="2.8" fill="#EF4444" opacity="0.35" />
        <circle cx="7.5" cy="14" r="2.8" fill="#F59E0B" opacity="0.35" />
        <circle cx="7.5" cy="22" r="3.2" fill="#10B981" />
      </g>

      {/* Onay Rozeti */}
      <g transform="translate(86, 16)">
        <circle cx="16" cy="16" r="14" fill="#FFFFFF" stroke="#10B981" strokeWidth="1.8" />
        <path d="M10 16 L14 20 L22 12" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

// 3. TAMAMLAYICI SAĞLIK İLLÜSTRASYONU (Klinik Stetoskop, Sağlık Kartı & 0 TL Rozeti)
export function TssIllustration({ isSelected = false }: { isSelected?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-22 sm:max-h-24 lg:max-h-26">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#CFFAFE' : '#ECFEFF'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />

      {/* Stetoskop Borusu */}
      <path d="M40 30 V54 C40 68 53 80 70 80 C87 80 100 68 100 54 V30" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <circle cx="40" cy="28" r="3.2" fill="#0F172A" />
      <circle cx="100" cy="28" r="3.2" fill="#0F172A" />
      <path d="M70 80 V86 C70 91 76 93 83 93" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <circle cx="87" cy="93" r="6.5" fill="#E0F2FE" stroke="#0F172A" strokeWidth="1.8" />
      <circle cx="87" cy="93" r="2.5" fill="#0284C7" />

      {/* Sağlık Kartı */}
      <rect x="52" y="30" width="36" height="40" rx="5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
      <path d="M52 35 C52 32.5 54 30 57 30 H83 C86 30 88 32.5 88 35 V39 H52 Z" fill="#10B981" />
      <rect x="67" y="46" width="6" height="16" rx="1.5" fill="#EF4444" />
      <rect x="62" y="51" width="16" height="6" rx="1.5" fill="#EF4444" />

      {/* 0 TL SGK Rozeti */}
      <g transform="translate(82, 12)">
        <rect x="0" y="0" width="40" height="20" rx="10" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.6" />
        <text x="20" y="14" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="900" letterSpacing="0.5">0 TL</text>
      </g>
    </svg>
  );
}

// 4. ÖZEL SAĞLIK İLLÜSTRASYONU (A+ VIP Kalkanı, Nabız Eğrisi & Tıbbi Kalp)
export function OssIllustration({ isSelected = false }: { isSelected?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-22 sm:max-h-24 lg:max-h-26">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#E0E7FF' : '#EEF2FF'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />

      {/* VIP Sağlık Kalkanı */}
      <path
        d="M70 14 L98 26 V52 C98 72 86 86 70 92 C54 86 42 72 42 52 V26 L70 14 Z"
        fill="#FFFFFF"
        stroke="#4338CA"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M70 20 L92 30 V52 C92 68 82 80 70 85 C58 80 48 68 48 52 V30 L70 20 Z"
        fill="#E0E7FF"
      />

      {/* Dinamik Nabız / EKG Eğrisi */}
      <path
        d="M46 54 H56 L61 42 L66 66 L72 36 L77 60 L81 54 H94"
        stroke="#4338CA"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* A+ VIP Rozeti */}
      <g transform="translate(56, 23)">
        <rect x="0" y="0" width="28" height="15" rx="7.5" fill="#F59E0B" />
        <text x="14" y="11" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">A+ VIP</text>
      </g>

      {/* Kalp İkonu */}
      <g transform="translate(62, 68)">
        <path
          d="M8 2.5 C5.5 -0.5 1.5 1.5 1.5 4.5 C1.5 8.5 8 12.5 8 12.5 C8 12.5 14.5 8.5 14.5 4.5 C14.5 1.5 10.5 -0.5 8 2.5 Z"
          fill="#EF4444"
        />
      </g>
    </svg>
  );
}

// 5. DASK DEPREM İLLÜSTRASYONU (Ege Mimarisi Modern Villa, Sismik Güvence & DASK Mührü)
export function DaskIllustration({ isSelected = false }: { isSelected?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-22 sm:max-h-24 lg:max-h-26">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#DBEAFE' : '#EFF6FF'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />

      {/* Sismik Zemin Titreşim Katmanları */}
      <path d="M16 102 L26 99 L36 103 L46 100 L56 102" stroke="#BAE6FD" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M84 102 L94 99 L104 103 L114 100 L124 102" stroke="#BAE6FD" strokeWidth="1.5" strokeLinecap="round" />

      {/* Konut Zemin Tablası */}
      <rect x="36" y="86" width="68" height="8" rx="2" fill="#E0F2FE" stroke="#0F172A" strokeWidth="1.6" />

      {/* Konut Gövdesi */}
      <rect x="42" y="48" width="56" height="38" rx="1" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />

      {/* Ege Mavisi / Modern Çatı */}
      <polygon points="32,49 70,18 108,49" fill="#0284C7" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="84" y="24" width="8" height="14" fill="#0369A1" stroke="#0F172A" strokeWidth="1.6" />

      {/* Çatı Penceresi */}
      <circle cx="70" cy="36" r="5" fill="#FEF08A" stroke="#0F172A" strokeWidth="1.2" />
      <line x1="70" y1="31" x2="70" y2="41" stroke="#0F172A" strokeWidth="1" />
      <line x1="65" y1="36" x2="75" y2="36" stroke="#0F172A" strokeWidth="1" />

      {/* Alt Kat Cam ve Kapı */}
      <rect x="48" y="58" width="14" height="14" rx="2" fill="#BAE6FD" stroke="#0F172A" strokeWidth="1.2" />
      <line x1="55" y1="58" x2="55" y2="72" stroke="#0F172A" strokeWidth="0.8" />
      <line x1="48" y1="65" x2="62" y2="65" stroke="#0F172A" strokeWidth="0.8" />

      <rect x="74" y="56" width="14" height="30" rx="1.5" fill="#0284C7" stroke="#0F172A" strokeWidth="1.5" />
      <circle cx="84" cy="72" r="1.5" fill="#FEF08A" />

      {/* Resmi DASK Mührü */}
      <g transform="translate(18, 20)">
        <path d="M12 2 L22 6 V15 C22 21 17 26 12 28 C7 26 2 21 2 15 V6 L12 2 Z" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.4" strokeLinejoin="round" />
        <text x="12" y="17" textAnchor="middle" fill="#B45309" fontSize="6.5" fontWeight="900">DASK</text>
      </g>
    </svg>
  );
}

// 6. BİREYSEL EMEKLİLİK İLLÜSTRASYONU (Altın Para Yığınları, Büyüyen Fidan, Trend Eğrisi & %30 Katkı)
export function BesIllustration({ isSelected = false }: { isSelected?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-20 sm:max-h-24">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#FEF08A' : '#FEFCE8'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />

      {/* Altın Para Yığınları */}
      <rect x="36" y="80" width="18" height="6" rx="2" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.4" />
      <rect x="36" y="86" width="18" height="6" rx="2" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.4" />

      <rect x="60" y="68" width="20" height="6" rx="2" fill="#FDE68A" stroke="#0F172A" strokeWidth="1.4" />
      <rect x="60" y="74" width="20" height="6" rx="2" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.4" />
      <rect x="60" y="80" width="20" height="6" rx="2" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.4" />
      <rect x="60" y="86" width="20" height="6" rx="2" fill="#D97706" stroke="#0F172A" strokeWidth="1.4" />

      {/* Paraların Üzerinde Büyüyen Fidan / Ağaç */}
      <path d="M70 68 V46" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
      <path d="M70 54 C62 50 60 40 70 42 C70 48 70 54 70 54 Z" fill="#10B981" stroke="#0F172A" strokeWidth="1.4" />
      <path d="M70 48 C78 44 80 34 70 36 C70 42 70 48 70 48 Z" fill="#34D399" stroke="#0F172A" strokeWidth="1.4" />

      {/* Yukarı Yönlü Fon Büyüme Eğrisi */}
      <path d="M32 74 C 48 68, 70 48, 104 30" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3 3" />
      <polygon points="104,26 109,32 101,33" fill="#059669" stroke="#0F172A" strokeWidth="1" />

      {/* %30 Devlet Katkısı Madalyası */}
      <g transform="translate(86, 44)">
        <circle cx="16" cy="16" r="14" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
        <circle cx="16" cy="16" r="11" fill="#FCD34D" stroke="#D97706" strokeWidth="0.8" />
        <text x="16" y="20" textAnchor="middle" fill="#78350F" fontSize="8.5" fontWeight="900">%30</text>
      </g>
    </svg>
  );
}

// 7. SEYAHAT SİGORTASI İLLÜSTRASYONU (Yerküre, Yolcu Uçağı, Bavul & Schengen Onay)
export function SeyahatIllustration({ isSelected = false }: { isSelected?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-20 sm:max-h-24">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#E0F2FE' : '#F0F9FF'} />
      <ellipse cx="70" cy="52" rx="40" ry="18" stroke="#BAE6FD" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="70" y1="12" x2="70" y2="92" stroke="#BAE6FD" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />

      {/* Uçuş Rotası Eğrisi */}
      <path d="M42 86 C 54 62, 72 44, 106 28" stroke="#0284C7" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="3 3" />

      {/* Modern Seyahat Bavulu */}
      <g transform="translate(24, 62)">
        <rect x="0" y="6" width="22" height="26" rx="3" fill="#0284C7" stroke="#0F172A" strokeWidth="1.8" />
        <path d="M7 6 V1 C7 0 15 0 15 1 V6" stroke="#0F172A" strokeWidth="1.8" fill="none" />
        <line x1="6" y1="12" x2="6" y2="26" stroke="#38BDF8" strokeWidth="1.4" />
        <line x1="16" y1="12" x2="16" y2="26" stroke="#38BDF8" strokeWidth="1.4" />
        <circle cx="4" cy="33" r="2" fill="#0F172A" />
        <circle cx="18" cy="33" r="2" fill="#0F172A" />
      </g>

      {/* Yükselen Yolcu Uçağı */}
      <g transform="translate(72, 16) rotate(-18)">
        <path d="M2 22 C12 18, 38 16, 48 16 C54 16, 56 20, 50 23 L4 30 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.8" />
        <polygon points="26,18 16,2 32,17" fill="#2563EB" stroke="#0F172A" strokeWidth="1.4" />
        <polygon points="22,26 12,38 28,25" fill="#1D4ED8" stroke="#0F172A" strokeWidth="1.4" />
        <polygon points="6,24 0,10 10,22" fill="#2563EB" stroke="#0F172A" strokeWidth="1.4" />
        <circle cx="46" cy="18" r="2" fill="#38BDF8" />
      </g>

      {/* Vize Uyumlu Onay Mührü */}
      <g transform="translate(94, 60)">
        <circle cx="14" cy="14" r="12" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.6" />
        <path d="M9 14 L13 18 L19 10" stroke="#10B981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

// 8. FERDİ KAZA İLLÜSTRASYONU (Koruyucu Şemsiye Kubbesi, Korunan Yaşam & Acil Kalkan)
export function FerdiKazaIllustration({ isSelected = false }: { isSelected?: boolean }) {
  return (
    <svg viewBox="0 0 140 110" fill="none" className="w-full h-full max-h-20 sm:max-h-24">
      <circle cx="70" cy="52" r="40" fill={isSelected ? '#FEE2E2' : '#FEF2F2'} />
      <line x1="12" y1="96" x2="128" y2="96" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />

      {/* Koruyucu Şemsiye Kubbesi */}
      <path d="M30 46 C30 24, 110 24, 110 46 C96 44, 84 44, 70 44 C56 44, 44 44, 30 46 Z" fill="#EF4444" stroke="#0F172A" strokeWidth="1.8" />
      <path d="M70 24 V44" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.6" />
      <path d="M50 28 C55 34, 57 40, 57 44" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.5" />
      <path d="M90 28 C85 34, 83 40, 83 44" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.5" />
      <line x1="70" y1="20" x2="70" y2="24" stroke="#0F172A" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M70 44 V88 C70 93, 62 93, 62 88" stroke="#0F172A" strokeWidth="2.2" fill="none" strokeLinecap="round" />

      {/* Korunan Birey Silüeti */}
      <g transform="translate(38, 56)">
        <circle cx="10" cy="10" r="6" fill="#FDE047" stroke="#0F172A" strokeWidth="1.5" />
        <path d="M2 30 C2 20, 18 20, 18 30" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.8" />
      </g>

      {/* Acil Durum & Yaşam Güvence Kalkanı */}
      <g transform="translate(80, 54)">
        <path d="M14 2 L26 7 V18 C26 25 19 30 14 32 C9 30 2 25 2 18 V7 L14 2 Z" fill="#2563EB" stroke="#0F172A" strokeWidth="1.6" strokeLinejoin="round" />
        <rect x="12" y="10" width="4" height="12" rx="1" fill="#FFFFFF" />
        <rect x="8" y="14" width="12" height="4" rx="1" fill="#FFFFFF" />
      </g>
    </svg>
  );
}
