import React from 'react';

export interface InsurerBrand {
  id: string;
  name: string;
  shortName: string;
  brandColor: string;
  logo: React.ReactNode;
}

export const ALL_INSURER_BRANDS: InsurerBrand[] = [
  {
    id: 'allianz',
    name: 'Allianz Sigorta',
    shortName: 'Allianz',
    brandColor: '#003781',
    logo: (
      <div className="flex items-center justify-center gap-1 w-full h-full px-0.5">
        <span className="font-black text-[#003781] text-[11px] sm:text-[12px] tracking-tight">Allianz</span>
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#003781] shrink-0" fill="currentColor">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M8.5 7.5v9M12 6.5v11M15.5 7.5v9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
    ),
  },
  {
    id: 'axa',
    name: 'AXA Sigorta',
    shortName: 'AXA',
    brandColor: '#00008F',
    logo: (
      <div className="flex items-center justify-center w-full h-full">
        <div className="bg-[#00008F] px-2 py-1 rounded-[4px] flex flex-col items-center justify-center shadow-sm">
          <span className="font-serif font-black text-white text-[11px] tracking-wider leading-none">AXA</span>
          <div className="w-full h-[2px] bg-[#E01A22] mt-[1.5px] rounded-full" />
        </div>
      </div>
    ),
  },
  {
    id: 'mapfre',
    name: 'Mapfre Sigorta',
    shortName: 'MAPFRE',
    brandColor: '#D81E05',
    logo: (
      <div className="flex flex-col items-center justify-center gap-0.5 w-full h-full">
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-[#D81E05]" fill="currentColor">
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M12 6v12M8 10l4-4 4 4M7 14c2.5-1.5 7.5-1.5 10 0" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </svg>
        <span className="font-extrabold text-[#D81E05] text-[9.5px] tracking-wider leading-none">MAPFRE</span>
      </div>
    ),
  },
  {
    id: 'generali',
    name: 'Generali Sigorta',
    shortName: 'GENERALI',
    brandColor: '#C8102E',
    logo: (
      <div className="flex flex-col items-center justify-center gap-0.5 w-full h-full">
        <svg viewBox="0 0 32 20" className="w-5 h-3 text-[#C8102E]" fill="currentColor">
          <path d="M4 14c2-1 5-1 7 1 1-3 4-5 7-5 3 0 5 2 6 5l3-1v3h-5l-2-2h-3l-1 2H8l-1-2H5v2H2l2-3z M18 7c1-1 3-1 4 0l1 2-2 1z" />
          <circle cx="22" cy="7" r="1" />
        </svg>
        <span className="font-serif font-bold text-[#C8102E] text-[8.5px] tracking-wider leading-none">GENERALI</span>
      </div>
    ),
  },
  {
    id: 'zurich',
    name: 'Zurich Sigorta',
    shortName: 'ZURICH',
    brandColor: '#2167AE',
    logo: (
      <div className="flex flex-col items-center justify-center gap-0.5 w-full h-full">
        <div className="w-4 h-4 rounded-full bg-[#2167AE] flex items-center justify-center text-white font-black text-[9.5px] shadow-sm">
          Z
        </div>
        <span className="font-bold text-[#2167AE] text-[8.5px] tracking-widest leading-none">ZURICH</span>
      </div>
    ),
  },
  {
    id: 'sompo',
    name: 'Sompo Sigorta',
    shortName: 'SOMPO',
    brandColor: '#BE0028',
    logo: (
      <div className="flex flex-col items-center justify-center gap-0.5 w-full h-full">
        <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-[#90001D] via-[#BE0028] to-[#FF4D6A] relative shadow-inner">
          <div className="absolute top-[1.5px] left-[2.5px] w-[4px] h-[2.5px] bg-white/70 rounded-full rotate-[-30deg]" />
        </div>
        <span className="font-black text-[#BE0028] text-[8px] tracking-tight leading-none">SOMPO</span>
        <span className="font-medium text-slate-500 text-[6px] tracking-wider leading-none -mt-0.5">SİGORTA</span>
      </div>
    ),
  },
  {
    id: 'hdi',
    name: 'HDI Sigorta',
    shortName: 'HDI',
    brandColor: '#00693E',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full">
        <span className="font-black text-[#00693E] text-[13px] tracking-tighter leading-none">HDI</span>
        <span className="font-bold text-slate-700 text-[6.5px] tracking-widest leading-none mt-0.5">SİGORTA</span>
      </div>
    ),
  },
  {
    id: 'anadolu-sigorta',
    name: 'Anadolu Sigorta',
    shortName: 'Anadolu',
    brandColor: '#0F2C59',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 text-[#0F2C59] mb-0.5" fill="currentColor">
          <path d="M10 2c1.5 2.5 3 4.5 3 7 0 2.2-1.8 4-4 4s-4-1.8-4-4c0-1.5.8-3 2-4.5 0 1 .5 2 1.5 2.5-.5-1.5 0-3.5 1.5-5z" />
          <circle cx="10" cy="16" r="1.5" />
        </svg>
        <span className="font-bold text-[#0F2C59] text-[8px] leading-tight">Anadolu</span>
        <span className="font-black text-[#0F2C59] text-[7px] leading-tight">Sigorta</span>
      </div>
    ),
  },
  {
    id: 'turkiye-sigorta',
    name: 'Türkiye Sigorta',
    shortName: 'Türkiye',
    brandColor: '#E30613',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <div className="relative w-3.5 h-3.5 mb-0.5">
          <div className="absolute inset-0 rounded-full border-[2px] border-[#E30613] border-r-transparent rotate-[-30deg]" />
          <div className="absolute inset-0.5 rounded-full border-[1.5px] border-[#00A3E0] border-l-transparent rotate-[45deg]" />
        </div>
        <span className="font-black text-[#002B49] text-[7.5px] tracking-tight leading-tight">TÜRKİYE</span>
        <span className="font-extrabold text-[#E30613] text-[6.5px] tracking-tight leading-tight">SİGORTA</span>
      </div>
    ),
  },
  {
    id: 'doga-sigorta',
    name: 'Doğa Sigorta',
    shortName: 'Doğa',
    brandColor: '#2E7D32',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <div className="flex items-center gap-0.5">
          <span className="font-black text-[#2E7D32] text-[11px] tracking-tight">doğa</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#E65100] mb-1.5" />
        </div>
        <span className="font-bold text-[#E65100] text-[6.5px] tracking-wider -mt-0.5">sigorta</span>
      </div>
    ),
  },
  {
    id: 'aksigorta',
    name: 'Aksigorta',
    shortName: 'Aksigorta',
    brandColor: '#D32F2F',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <div className="flex items-baseline">
          <span className="font-black text-[#D32F2F] text-[10.5px] tracking-tighter">AK</span>
          <span className="font-bold text-slate-800 text-[8.5px] tracking-tight">SiGORTA</span>
        </div>
        <span className="text-[5.5px] text-slate-400 font-semibold tracking-wider mt-0.5">SABANCI</span>
      </div>
    ),
  },
  {
    id: 'neova',
    name: 'Neova Katılım Sigorta',
    shortName: 'Neova',
    brandColor: '#C5A059',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <div className="w-2 h-2 bg-[#C5A059] rotate-45 rounded-[1px] mb-0.5" />
        <span className="font-bold text-[#1A2B49] text-[9px] tracking-tight">neova</span>
        <span className="text-[5.5px] font-semibold text-[#C5A059] tracking-widest mt-0.5">KATILIM</span>
      </div>
    ),
  },
  {
    id: 'quick',
    name: 'Quick Sigorta',
    shortName: 'Quick',
    brandColor: '#00A8FF',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <div className="w-4 h-4 rounded-md bg-gradient-to-br from-[#00A8FF] to-[#0077B6] flex items-center justify-center text-white font-black text-[10px] shadow-sm mb-0.5">
          Q
        </div>
        <span className="font-black text-slate-900 text-[8px] tracking-tight">QUICK</span>
      </div>
    ),
  },
  {
    id: 'ray',
    name: 'Ray Sigorta',
    shortName: 'Ray',
    brandColor: '#003056',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <span className="font-black text-[#003056] text-[10.5px] tracking-tight">RAY</span>
        <span className="font-semibold text-slate-500 text-[5.5px] tracking-widest mt-0.5">SİGORTA</span>
      </div>
    ),
  },
  {
    id: 'ethica',
    name: 'Ethica Sigorta',
    shortName: 'Ethica',
    brandColor: '#00875A',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <div className="w-3 h-3 rounded-full border-2 border-[#00875A] border-t-transparent rotate-45 mb-0.5" />
        <span className="font-bold text-[#00875A] text-[8.5px] tracking-tight">ETHİCA</span>
      </div>
    ),
  },
  {
    id: 'unico',
    name: 'UniCo Sigorta',
    shortName: 'UniCo',
    brandColor: '#5B2C6F',
    logo: (
      <div className="flex items-center justify-center gap-0.5 w-full h-full">
        <span className="font-black text-[#5B2C6F] text-[10px]">Uni</span>
        <span className="font-black text-[#E91E63] text-[10px]">Co</span>
      </div>
    ),
  },
  {
    id: 'nippon',
    name: 'Türkiye Nippon Sigorta',
    shortName: 'Nippon',
    brandColor: '#BC002D',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <div className="w-2.5 h-2.5 rounded-full bg-[#BC002D] shadow-sm mb-0.5" />
        <span className="font-extrabold text-[#BC002D] text-[8px] tracking-tight">NIPPON</span>
      </div>
    ),
  },
  {
    id: 'magdeburger',
    name: 'Magdeburger Sigorta',
    shortName: 'Magdeburger',
    brandColor: '#8B1E3F',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <span className="font-serif font-black text-[#8B1E3F] text-[7.5px] tracking-wider">MAGDEBURGER</span>
        <span className="text-[5.5px] font-bold text-slate-500 tracking-widest mt-0.5">1844</span>
      </div>
    ),
  },
  {
    id: 'bupa',
    name: 'Bupa Acıbadem',
    shortName: 'Bupa',
    brandColor: '#009EE2',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <span className="font-bold text-[#009EE2] text-[9.5px] tracking-tight">bupa</span>
        <span className="text-[6.5px] font-medium text-slate-600">acıbadem</span>
      </div>
    ),
  },
  {
    id: 'groupama',
    name: 'Groupama Sigorta',
    shortName: 'Groupama',
    brandColor: '#003882',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <div className="w-2.5 h-2.5 rounded-full bg-[#00A86B] flex items-center justify-center mb-0.5">
          <div className="w-1 h-1 rounded-full bg-[#F58220]" />
        </div>
        <span className="font-bold text-[#003882] text-[8px] tracking-tight">Groupama</span>
      </div>
    ),
  },
  {
    id: 'koru',
    name: 'Koru Sigorta',
    shortName: 'Koru',
    brandColor: '#0D5C3A',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <span className="font-black text-[#0D5C3A] text-[9.5px] tracking-wider">KORU</span>
        <span className="text-[6.5px] font-semibold text-[#10B981]">SİGORTA</span>
      </div>
    ),
  },
  {
    id: 'gulf',
    name: 'Gulf Sigorta',
    shortName: 'Gulf',
    brandColor: '#002D62',
    logo: (
      <div className="flex flex-col items-center justify-center w-full h-full leading-none">
        <span className="font-serif font-black text-[#002D62] text-[9.5px] tracking-wider">GULF</span>
        <div className="w-1.5 h-1.5 bg-[#D4AF37] rotate-45 rounded-[0.5px] mt-0.5" />
      </div>
    ),
  },
];
