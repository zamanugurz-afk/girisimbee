import React from 'react';

export interface InsuranceProductItem {
  id: string;
  name: string;
  shortName: string;
  subTitle: string;
  brandColor: string;
  icon: React.ReactNode;
}

export const ALL_INSURANCE_11_PRODUCTS: InsuranceProductItem[] = [
  {
    id: 'kasko',
    name: 'Kasko Sigortası',
    shortName: 'Kasko',
    subTitle: 'Kaza & İkame',
    brandColor: '#2563EB',
    icon: (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <svg viewBox="0 0 36 24" className="w-7 h-5 text-blue-600" fill="currentColor">
          <path d="M6 14l2-6h20l2 6v6h-3a3 3 0 01-6 0h-10a3 3 0 01-6 0h-3v-6h4z" fill="#2563EB" opacity="0.9" />
          <path d="M10 8l1.5-4h13l1.5 4h-16z" fill="#93C5FD" />
          <circle cx="11" cy="18" r="2.2" fill="#1E293B" />
          <circle cx="25" cy="18" r="2.2" fill="#1E293B" />
        </svg>
        <span className="font-extrabold text-blue-700 text-[9px] tracking-tight leading-none mt-1">Kasko</span>
      </div>
    ),
  },
  {
    id: 'trafik',
    name: 'Trafik Sigortası',
    shortName: 'Trafik',
    subTitle: 'Zorunlu Güvence',
    brandColor: '#D97706',
    icon: (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="5" y="2" width="14" height="20" rx="3" fill="#FEF3C7" stroke="#D97706" />
          <circle cx="12" cy="7" r="2" fill="#EF4444" stroke="none" />
          <circle cx="12" cy="12" r="2" fill="#F59E0B" stroke="none" />
          <circle cx="12" cy="17" r="2" fill="#10B981" stroke="none" />
        </svg>
        <span className="font-extrabold text-amber-700 text-[8.5px] tracking-tight leading-none mt-1">Trafik</span>
      </div>
    ),
  },
  {
    id: 'tss',
    name: 'Tamamlayıcı Sağlık',
    shortName: 'TSS Sağlık',
    subTitle: '0 TL SGK Fark',
    brandColor: '#059669',
    icon: (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <div className="w-5 h-5 rounded-lg bg-emerald-100 flex items-center justify-center border border-emerald-300 shadow-sm">
          <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 text-emerald-600" fill="currentColor">
            <path d="M8 3h4v4h4v4h-4v4H8v-4H4V7h4V3z" />
          </svg>
        </div>
        <span className="font-extrabold text-emerald-700 text-[8px] tracking-tight leading-none mt-1">TSS Sağlık</span>
      </div>
    ),
  },
  {
    id: 'oss',
    name: 'Özel Sağlık',
    shortName: 'Özel Sağlık',
    subTitle: 'A+ VIP Ağ',
    brandColor: '#7C3AED',
    icon: (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#F3E8FF" />
          <path d="M6 10h3l2-3 2 6 2-3h3" stroke="#7C3AED" />
        </svg>
        <span className="font-extrabold text-purple-700 text-[8px] tracking-tight leading-none mt-1">Özel Sağlık</span>
      </div>
    ),
  },
  {
    id: 'dask',
    name: 'DASK Deprem',
    shortName: 'DASK',
    subTitle: 'Zorunlu Afet',
    brandColor: '#EA580C',
    icon: (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 10l9-7 9 7v10a1 1 0 01-1 1H4a1 1 0 01-1-1V10z" fill="#FFEDD5" stroke="#EA580C" />
          <path d="M9 21v-6a1 1 0 011-1h4a1 1 0 011 1v6" fill="#FDBA74" />
        </svg>
        <span className="font-extrabold text-orange-700 text-[8.5px] tracking-tight leading-none mt-1">DASK</span>
      </div>
    ),
  },
  {
    id: 'konut',
    name: 'Konut & Eşya',
    shortName: 'Konut',
    subTitle: 'Ev Güvencesi',
    brandColor: '#0284C7',
    icon: (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <div className="relative">
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-sky-600" fill="currentColor">
            <path d="M12 3L2 12h3v8h14v-8h3L12 3zm0 4.5l5 4.5v6H7v-6l5-4.5z" opacity="0.85" />
          </svg>
          <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border border-white" />
        </div>
        <span className="font-extrabold text-sky-700 text-[8.5px] tracking-tight leading-none mt-1">Konut</span>
      </div>
    ),
  },
  {
    id: 'bes',
    name: 'Bireysel Emeklilik',
    shortName: 'BES',
    subTitle: '%30 Devlet',
    brandColor: '#0D9488',
    icon: (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-teal-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          <circle cx="18" cy="6" r="3" fill="#FEF08A" stroke="#D97706" />
        </svg>
        <span className="font-extrabold text-teal-700 text-[9px] tracking-tight leading-none mt-1">BES</span>
      </div>
    ),
  },
  {
    id: 'seyahat',
    name: 'Seyahat Sigortası',
    shortName: 'Seyahat',
    subTitle: 'Vize & Bagaj',
    brandColor: '#0284C7',
    icon: (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-sky-600" fill="currentColor">
          <path d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0011.5 2 1.5 1.5 0 0010 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
        </svg>
        <span className="font-extrabold text-sky-700 text-[8px] tracking-tight leading-none mt-1">Seyahat</span>
      </div>
    ),
  },
  {
    id: 'ferdi-kaza',
    name: 'Ferdi Kaza',
    shortName: 'Ferdi Kaza',
    subTitle: '7/24 Koruma',
    brandColor: '#E11D48',
    icon: (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-rose-600" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M12 2v20M2 12a10 10 0 0120 0z" fill="#FFE4E6" />
          <path d="M12 17a2 2 0 100 4 2 2 0 000-4z" fill="#E11D48" />
        </svg>
        <span className="font-extrabold text-rose-700 text-[7.5px] tracking-tight leading-none mt-1">Ferdi Kaza</span>
      </div>
    ),
  },
  {
    id: 'isyeri',
    name: 'İşyeri & KOBİ',
    shortName: 'İşyeri',
    subTitle: 'Ticari Paket',
    brandColor: '#4F46E5',
    icon: (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="4" y="4" width="16" height="16" rx="2" fill="#EEF2FF" stroke="#4F46E5" />
          <path d="M9 8h2v2H9z M13 8h2v2h-2z M9 12h2v2H9z M13 12h2v2h-2z M10 16h4v4h-4z" fill="#4F46E5" />
        </svg>
        <span className="font-extrabold text-indigo-700 text-[8.5px] tracking-tight leading-none mt-1">İşyeri</span>
      </div>
    ),
  },
  {
    id: 'pati',
    name: 'Pati Sigortası',
    shortName: 'Pati',
    subTitle: 'Kedi & Köpek',
    brandColor: '#D97706',
    icon: (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <svg viewBox="0 0 24 24" className="w-5 h-5 text-amber-600" fill="currentColor">
          <circle cx="7.5" cy="8.5" r="2.2" />
          <circle cx="16.5" cy="8.5" r="2.2" />
          <circle cx="4.5" cy="13.5" r="1.8" />
          <circle cx="19.5" cy="13.5" r="1.8" />
          <path d="M12 11.5c-3 0-5.5 2-5.5 4.5 0 2 1.5 3.5 3.5 3.5 1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 3.5-1.5 3.5-3.5 0-2.5-2.5-4.5-5.5-4.5z" />
        </svg>
        <span className="font-extrabold text-amber-700 text-[8.5px] tracking-tight leading-none mt-1">Pati</span>
      </div>
    ),
  },
];
