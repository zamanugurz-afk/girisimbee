'use client';

import React, { useState, useEffect } from 'react';
import { 
  Phone, 
  Check, 
  Car
} from 'lucide-react';

export interface ShowcaseProduct {
  id: string;
  tabTitle: string;
  title: string;
  subtitle: string;
  features: string[];
  badges: { icon: string | React.ReactNode; text: string }[];
  imageSrc: string;
}

export const SHOWCASE_DATA: ShowcaseProduct[] = [
  {
    id: 'kasko',
    tabTitle: 'Kasko',
    title: 'Araç Sigortası (Kasko)',
    subtitle: 'Sizi ve aracınızı en kapsamlı güvenceyle koruyoruz.',
    features: [
      'Çarpışma, devrilme, yanma',
      'Hırsızlık ve hırsızlığa teşebbüs',
      'Doğal afet ve terör zararları',
      'Üçüncü şahıslara karşı sorumluluk'
    ],
    badges: [
      { icon: 'blue-check', text: '30+ Şirket' },
      { icon: '🛠️', text: 'Yol Yardımı' },
      { icon: '💰', text: 'Tasarruf' }
    ],
    imageSrc: '/images/showcase/kasko_illustration.png'
  },
  {
    id: 'trafik',
    tabTitle: 'Trafik Sigortası',
    title: 'Zorunlu Trafik Sigortası',
    subtitle: 'Karşı taraf ve üçüncü şahıslara tam yasal güvence.',
    features: [
      'Karşı araç ve üçüncü şahıs maddi hasarları',
      'Bedeni hasar, tedavi ve sakatlanma tazminatı',
      'Kamu mallarına verilen zararların karşılanması',
      '7/24 ücretsiz çekici ve kaza anında yol yardım'
    ],
    badges: [
      { icon: 'blue-check', text: 'Tavan Fiyat' },
      { icon: '⚖️', text: 'Resmi Onay' },
      { icon: '⚡', text: 'Anında Poliçe' }
    ],
    imageSrc: '/images/showcase/trafik_illustration.jpg'
  },
  {
    id: 'tss',
    tabTitle: 'Sağlık Sigortası',
    title: 'Tamamlayıcı Sağlık Sigortası',
    subtitle: 'SGK anlaşmalı özel hastanelerde VIP sağlık hizmeti.',
    features: [
      '600+ anlaşmalı elit özel hastanede 15 TL katkı payı',
      'Limitsiz yatarak tedavi, ameliyat ve yoğun bakım',
      'Tahlil, MR, tomografi ve röntgen %100 limitsiz',
      'Yılda 1 kez ücretsiz Check-Up ve diş temizliği'
    ],
    badges: [
      { icon: 'blue-check', text: '600+ Hastane' },
      { icon: '🩺', text: '0 TL Fark' },
      { icon: '✨', text: 'Check-Up' }
    ],
    imageSrc: '/images/showcase/saglik_illustration.jpg'
  },
  {
    id: 'dask',
    tabTitle: 'DASK Deprem',
    title: 'Zorunlu Deprem Sigortası (DASK)',
    subtitle: 'Doğal afet ve deprem risklerine karşı devlet güvencesi.',
    features: [
      'Deprem ve deprem kaynaklı yangın & patlama teminatı',
      'Bina temeli, ana taşıyıcı duvarlar ve merdivenler',
      'UAVT adres kodu ile 2 dakikada online tescil',
      'Resmi elektrik ve su aboneliklerinde zorunlu belge'
    ],
    badges: [
      { icon: 'blue-check', text: 'Tam Güvence' },
      { icon: '📍', text: 'Hızlı UAVT' },
      { icon: '🔒', text: 'Resmi Belge' }
    ],
    imageSrc: '/images/showcase/dask_illustration.jpg'
  },
  {
    id: 'konut',
    tabTitle: 'Konut Sigortası',
    title: 'Geniş Kapsamlı Ev & Eşya Sigortası',
    subtitle: 'Evinizi ve tüm değerli eşyalarınızı kazalara karşı koruyun.',
    features: [
      'Yangın, dahili su baskını ve boru patlaması hasarları',
      'Eşyalarınız ve beyaz eşyalarınız için yeni değer ödemesi',
      'Eşyalarınız ve komşuluk mesuliyeti teminatı',
      '7/24 çilingir, tesisat ve acil asistans hizmeti'
    ],
    badges: [
      { icon: 'blue-check', text: 'Deprem Dahil' },
      { icon: '🔑', text: '7/24 Çilingir' },
      { icon: '⚡', text: 'Eşya Koruma' }
    ],
    imageSrc: '/images/showcase/konut_illustration.jpg'
  },
  {
    id: 'bes',
    tabTitle: 'Bireysel Emeklilik',
    title: 'Bireysel Emeklilik (BES)',
    subtitle: 'Birikimlerinizi %30 devlet katkısıyla büyüterek yatırıma dönüştürün.',
    features: [
      'Her 1.000 TL birikiminize 300 TL doğrudan nakit hibe',
      'Altın, döviz ve fonlarda uzman portföy yönetimi',
      'Kredi kartıyla otomatik ve düzenli birikim disiplini',
      '18 yaş altı çocuklarınız için erken emeklilik güvencesi'
    ],
    badges: [
      { icon: 'blue-check', text: '%30 Devlet' },
      { icon: '📈', text: 'Fon Getirisi' },
      { icon: '💳', text: 'Kartla Ödeme' }
    ],
    imageSrc: '/images/showcase/bes_illustration.jpg'
  }
];

// Sekme Üst İkonları (Birebir Referans Tasarım)
function TabIcon({ id, isActive }: { id: string; isActive: boolean }) {
  const strokeColor = isActive ? '#FFFFFF' : '#334155';

  switch (id) {
    case 'kasko':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="1.8" className="w-6 h-6">
          <path d="M5 11l1.5-4.5h11L19 11M3 11h18v6a2 2 0 01-2 2h-1a1 1 0 01-1-1v-1H7v1a1 1 0 01-1 1H5a2 2 0 01-2-2v-6z" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="7.5" cy="14.5" r="1.5" fill={strokeColor} />
          <circle cx="16.5" cy="14.5" r="1.5" fill={strokeColor} />
        </svg>
      );
    case 'trafik':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="1.8" className="w-6 h-6">
          <rect x="7.5" y="2" width="9" height="20" rx="4.5" />
          <circle cx="12" cy="6.5" r="1.5" fill={isActive ? '#FFFFFF' : '#EF4444'} stroke={strokeColor} strokeWidth="0.5" />
          <circle cx="12" cy="12" r="1.5" fill={isActive ? '#FFFFFF' : '#F59E0B'} stroke={strokeColor} strokeWidth="0.5" />
          <circle cx="12" cy="17.5" r="1.5" fill={isActive ? '#FFFFFF' : '#10B981'} stroke={strokeColor} strokeWidth="0.5" />
        </svg>
      );
    case 'tss':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="1.8" className="w-6 h-6">
          <path d="M4 4v5a4 4 0 008 0V4M8 13v4a4 4 0 008 0v-1" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="18" cy="16" r="2" fill={isActive ? '#FFFFFF' : 'none'} />
        </svg>
      );
    case 'dask':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="1.8" className="w-6 h-6">
          <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9.5z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 9l-1.5 2.5h3L11.5 15l2 3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'konut':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="1.8" className="w-6 h-6">
          <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9.5z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 21V12h6v9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'bes':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="1.8" className="w-6 h-6">
          <path d="M3 18l7-7 4 4 7-7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 4h6v6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return <Car className="w-6 h-6" />;
  }
}

interface InsuranceProductShowcaseProps {
  onOpenCallback?: (branchId: string) => void;
  onOpenQuote?: (branchId: string) => void;
}

export function InsuranceProductShowcase({ onOpenCallback }: InsuranceProductShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  const activeProduct = SHOWCASE_DATA[activeIndex];

  // 10 Saniyelik Otomatik Döngü
  useEffect(() => {
    if (isPaused) return;

    const intervalMs = 100;
    const stepIncrement = 100 / (10000 / intervalMs);

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setActiveIndex((current) => (current + 1) % SHOWCASE_DATA.length);
          return 0;
        }
        return prev + stepIncrement;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPaused, activeIndex]);

  const handleSelectTab = (idx: number) => {
    setActiveIndex(idx);
    setProgress(0);
  };

  const handleCallbackClick = () => {
    if (onOpenCallback) {
      onOpenCallback(activeProduct.id);
    }
  };

  return (
    <section 
      id="sigorta-urun-studyo"
      className="w-full py-10 sm:py-14 px-4 sm:px-6 lg:px-8 relative flex flex-col items-center justify-center"
      style={{
        background: 'linear-gradient(135deg, #F0F6FF 0%, #FAF6EE 50%, #FDFBF7 100%)'
      }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="w-full max-w-[1040px] mx-auto flex flex-col items-center">

        {/* 1. ÜST KAPSÜL SEKMELER (Birebir Referans Görsel Formatı) */}
        <div className="w-full max-w-[920px] bg-white rounded-full p-1.5 sm:p-2 shadow-md shadow-slate-200/50 border border-slate-200/70 flex items-center justify-between z-10 overflow-x-auto scrollbar-none">
          {SHOWCASE_DATA.map((item, idx) => {
            const isActive = idx === activeIndex;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(idx)}
                className={`relative flex-1 rounded-full flex flex-col items-center justify-center py-2 px-2 sm:px-3 transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'bg-[#111827] text-white shadow-md'
                    : 'bg-transparent text-slate-700 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="mb-0.5">
                  <TabIcon id={item.id} isActive={isActive} />
                </div>
                <span className={`text-[11px] sm:text-xs font-bold tracking-tight whitespace-nowrap ${isActive ? 'text-white' : 'text-slate-700'}`}>
                  {item.tabTitle}
                </span>

                {/* 10 Saniyelik İlerleme Çizgisi (Aktif Kapsülün Altında) */}
                {isActive && (
                  <div className="absolute bottom-1 left-4 right-4 h-[2px] bg-slate-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-400 transition-all duration-100 ease-linear"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* 2. ANA VİTRİN KARTI: TÜM ÜRÜNLER İÇİN SABİT TEK BOYUT (ZERO LAYOUT SHIFT) */}
        <div className="w-full mt-6 bg-white rounded-[32px] shadow-2xl shadow-slate-300/40 border-2 border-slate-200/90 ring-1 ring-slate-900/5 overflow-hidden grid grid-cols-1 md:grid-cols-2 md:h-[510px]">
          
          {/* SOL YARI: SABİT BOYUTLU ÇERÇEVE, 3D İLLÜSTRASYON & 3 ALT ROZET */}
          <div className="bg-[#DCEBFE] p-5 sm:p-6 lg:p-7 flex flex-col justify-between items-center relative h-full">
            
            {/* Tek Boyutlu Standart Resim Çerçevesi (420x235 Sabit Alan) */}
            <div className="w-full flex-1 flex items-center justify-center my-auto py-1">
              <div className="relative p-2 sm:p-2.5 bg-white rounded-2xl sm:rounded-[24px] border border-blue-100/90 shadow-lg shadow-blue-900/10 w-full max-w-[420px] h-[235px] flex items-center justify-center">
                <div className="w-full h-full rounded-xl sm:rounded-[18px] overflow-hidden bg-[#DCEBFE]">
                  <img 
                    key={activeProduct.id}
                    src={activeProduct.imageSrc} 
                    alt={activeProduct.title} 
                    className="w-full h-full object-cover select-none"
                  />
                </div>
              </div>
            </div>

            {/* Alt Rozetler: Çerçeveyle Birebir Hizalı (max-w-[420px]), 3 Eşit Kapsül (Tek Boyut) */}
            <div className="w-full max-w-[420px] grid grid-cols-3 gap-1.5 z-10 mb-1">
              {activeProduct.badges.map((b, i) => (
                <div 
                  key={i}
                  className="w-full h-9 px-1.5 rounded-full bg-white text-[10.5px] sm:text-[11px] font-bold text-slate-800 shadow-xs border border-white/80 flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap"
                >
                  {b.icon === 'blue-check' ? (
                    <div className="w-3.5 h-3.5 rounded-full bg-[#0066FF] text-white flex items-center justify-center shrink-0">
                      <Check className="w-2 h-2 stroke-[3]" />
                    </div>
                  ) : (
                    <span className="text-xs shrink-0">{b.icon}</span>
                  )}
                  <span className="truncate">{b.text}</span>
                </div>
              ))}
            </div>

          </div>

          {/* SAĞ YARI: SABİT BOYUTLU İÇERİK ALANI, DİKEY ONLİNE LİSTE & BUTON */}
          <div className="p-7 sm:p-8 lg:p-10 flex flex-col justify-between bg-white h-full">
            
            {/* Ürün Başlığı & Açıklama (Sabit Yükseklikli Başlık Alanı - Atlama Yapmaz) */}
            <div className="min-h-[75px] flex flex-col justify-start">
              <h3 className="text-2xl sm:text-[26px] font-black text-slate-900 tracking-tight leading-tight line-clamp-1">
                {activeProduct.title}
              </h3>
              <p className="text-sm sm:text-base text-slate-600 font-medium mt-1.5 leading-relaxed line-clamp-2">
                {activeProduct.subtitle}
              </p>
            </div>

            {/* 4 Maddelik Dikey Onay Listesi (Sabit Aralıklar) */}
            <div className="space-y-3 my-auto py-1">
              {activeProduct.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#0066FF] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                    {feat}
                  </span>
                </div>
              ))}
            </div>

            {/* SİZİ ARAYALIM BUTONU (En Altta Sabit Konumda) */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleCallbackClick}
                className="w-full py-3.5 sm:py-4 px-6 rounded-full bg-[#0066FF] hover:bg-[#0052CC] active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2.5 cursor-pointer group"
              >
                <Phone className="w-5 h-5 fill-white text-white group-hover:rotate-12 transition-transform" />
                <span>Sizi Arayalım</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
