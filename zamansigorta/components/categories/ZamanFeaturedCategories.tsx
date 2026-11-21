'use client';

import React, { useState, useEffect } from 'react';
import { ArrowUpRight, PhoneCall } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  ModernOtoShowcaseScene,
  ModernSaglikShowcaseScene,
  ModernHayatShowcaseScene,
  ModernDigerShowcaseScene,
} from './ShowcaseScenes';

interface SubProductItem {
  id: string;
  branchKey: string;
  title: string;
  shortTitle: string;
  description: string;
  ctaLabel: string;
}

interface CategoryThemeConfig {
  accentColorClass: string;
  gradientBarClass: string;
  glowTopRight: string;
  glowBottomLeft: string;
  cardBorder: string;
  showcaseBorder: string;
  showcaseBg: string;
  progressBarActive: string;
  badgeBg: string;
  badgeIconFill: string;
  pillNumberActive: string;
  pillNumberHover: string;
  primaryBtn: string;
  secondaryIconColor: string;
  secondaryBtnHover: string;
  showcaseBtn: string;
}

interface CategoryShowcaseData {
  id: string;
  brandTitle: string;
  brandHighlight: string;
  subtitle: string;
  paragraphs: string[];
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  products: SubProductItem[];
  theme: CategoryThemeConfig;
}

const CATEGORIES_DATA: CategoryShowcaseData[] = [
  // =========================================================================
  // 1. KATEGORİ: OTO SİGORTALARI (GÖK MAVİSİ / SKY & ELECTRIC BLUE PALETİ)
  // =========================================================================
  {
    id: 'oto',
    brandTitle: 'Oto',
    brandHighlight: 'Sigortaları',
    subtitle: 'Yollarda Tam Güvenlik: Kasko ve Trafik Çözümleri',
    paragraphs: [
      "Türkiye'nin en seçkin 20+ sigorta şirketinin Kasko ve Trafik tekliflerini saniyeler içinde karşılaştırın, yola güvenle devam edin.",
    ],
    primaryCtaLabel: 'Tüm Oto Teklifleri',
    secondaryCtaLabel: 'Hızlı Kasko Al',
    theme: {
      accentColorClass: 'text-sky-600',
      gradientBarClass: 'from-sky-400 to-blue-600',
      glowTopRight: 'bg-sky-500/12',
      glowBottomLeft: 'bg-blue-600/10',
      cardBorder: 'border-slate-200/90 hover:border-sky-300/80',
      showcaseBorder: 'border-sky-200/90',
      showcaseBg: 'from-[#E0F2FE] via-[#F0F9FF] to-[#FAF8F5]',
      progressBarActive: 'bg-sky-500 shadow-sky-500/50',
      badgeBg: 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-sky-500/30',
      badgeIconFill: 'fill-white',
      pillNumberActive: 'bg-sky-500 text-white shadow-sm shadow-sky-500/40',
      pillNumberHover: 'group-hover:bg-sky-100 group-hover:text-sky-800',
      primaryBtn: 'bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-sky-500/25',
      secondaryIconColor: 'text-sky-500',
      secondaryBtnHover: 'hover:border-sky-300 hover:text-sky-800',
      showcaseBtn: 'bg-sky-600 hover:bg-sky-700 text-white shadow-sky-600/30',
    },
    products: [
      {
        id: 'oto-1',
        branchKey: 'kasko',
        title: 'Genişletilmiş Kasko ve İkame Araç Güvencesi',
        shortTitle: 'Genişletilmiş Kasko',
        description: 'Çarpma, çalınma, doğal afetler ve 7/24 yol yardım. Kaza durumunda anında ikame araç temini ile kesintisiz mobilite.',
        ctaLabel: 'Kasko Teklifi Al',
      },
      {
        id: 'oto-2',
        branchKey: 'trafik',
        title: 'Zorunlu Trafik Sigortası ve Yüksek Koruma',
        shortTitle: 'Zorunlu Trafik',
        description: "Olası bir kaza anında karşı tarafa ve üçüncü şahıslara verilebilecek maddi ve bedeni zararları yasal güvence altına alın.",
        ctaLabel: 'Trafik Teklifi Al',
      },
      {
        id: 'oto-3',
        branchKey: 'kasko',
        title: 'İhtiyari Mali Mesuliyet (İMM) Sınırsız Teminat',
        shortTitle: 'Sınırsız İMM Paketi',
        description: 'Trafik sigortasının yetersiz kaldığı yüksek maliyetli kazalarda sınırsız bütçe koruması sağlayın.',
        ctaLabel: 'İMM Teklifi Al',
      },
      {
        id: 'oto-4',
        branchKey: 'kasko',
        title: 'Mini Kasko ve 7/24 Asistans Çözümleri',
        shortTitle: 'Mini Kasko & Çekici',
        description: 'Bütçe dostu primlerle temel kaza risklerine ve acil çekici/yol yardım ihtiyaçlarına anında ekonomik koruma.',
        ctaLabel: 'Fırsatı İncele',
      },
    ],
  },

  // =========================================================================
  // 2. KATEGORİ: SAĞLIK SİGORTALARI (ZÜMRÜT YEŞİLİ / EMERALD & TEAL PALETİ)
  // =========================================================================
  {
    id: 'saglik',
    brandTitle: 'Sağlık',
    brandHighlight: 'Sigortaları',
    subtitle: 'Sağlığınız İçin Seçkin Hastanelerde Ayrıcalıklı Güvence',
    paragraphs: [
      'Anlaşmalı seçkin özel hastane ağlarında sıra beklemeden, konforlu muayene ve tedavi ayrıcalığıyla sağlığınızı güvenceye alın.',
    ],
    primaryCtaLabel: 'Tüm Sağlık Teklifleri',
    secondaryCtaLabel: 'Sizi Arayalım',
    theme: {
      accentColorClass: 'text-emerald-600',
      gradientBarClass: 'from-emerald-400 to-teal-600',
      glowTopRight: 'bg-emerald-500/12',
      glowBottomLeft: 'bg-teal-600/10',
      cardBorder: 'border-slate-200/90 hover:border-emerald-300/80',
      showcaseBorder: 'border-emerald-200/90',
      showcaseBg: 'from-[#DCFCE7]/70 via-[#F0FDF4] to-[#FAF8F5]',
      progressBarActive: 'bg-emerald-500 shadow-emerald-500/50',
      badgeBg: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-emerald-500/30',
      badgeIconFill: 'fill-white',
      pillNumberActive: 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/40',
      pillNumberHover: 'group-hover:bg-emerald-100 group-hover:text-emerald-800',
      primaryBtn: 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white shadow-emerald-500/25',
      secondaryIconColor: 'text-emerald-500',
      secondaryBtnHover: 'hover:border-emerald-300 hover:text-emerald-800',
      showcaseBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30',
    },
    products: [
      {
        id: 'saglik-1',
        branchKey: 'tss',
        title: 'Tamamlayıcı Sağlık ile Seçkin Hastanelerde Tedavi',
        shortTitle: 'Tamamlayıcı Sağlık',
        description: 'SGK anlaşmalı seçkin özel hastanelerde ek ücret ödemeden muayene, tahlil ve ameliyat ayrıcalığı.',
        ctaLabel: 'TSS Teklifi Al',
      },
      {
        id: 'saglik-2',
        branchKey: 'oss',
        title: 'Özel Sağlık Sigortası (A+ VIP Hastane Ağı)',
        shortTitle: 'Özel Sağlık (ÖSS)',
        description: 'Dünya standartlarında özel hastane zincirlerinde sınırsız yatarak tedavi, doğum ve yurt dışı teminatları.',
        ctaLabel: 'ÖSS Teklifi Al',
      },
      {
        id: 'saglik-3',
        branchKey: 'tss',
        title: 'Aile Sağlık Paketi ve Bütçe Dostu İndirimler',
        shortTitle: 'Aile Sağlık Paketi',
        description: 'Anne, baba ve çocuklar için tek poliçede birleşen kapsamlı güvence ve aile indirimli avantajlı primler.',
        ctaLabel: 'Aileyi Koru',
      },
      {
        id: 'saglik-4',
        branchKey: 'tss',
        title: 'Kapsamlı Yatarak ve Ayakta Tedavi Güvencesi',
        shortTitle: 'Yatarak & Ayakta Tedavi',
        description: 'Ameliyat, yoğun bakım ve yatıştan uzman doktor muayenesi, tahlil ve ileri görüntülemeye kadar tam sağlık koruması.',
        ctaLabel: 'Teminatı İncele',
      },
    ],
  },

  // =========================================================================
  // 3. KATEGORİ: HAYAT & FERDİ KAZA (İNDİGO / ROYAL PURPLE & VIOLET PALETİ)
  // =========================================================================
  {
    id: 'hayat',
    brandTitle: 'Hayat &',
    brandHighlight: 'Ferdi Kaza',
    subtitle: 'Sevdiklerinizin Geleceği ve Yaşam Güvencesi',
    paragraphs: [
      'Hayatın beklenmedik risklerine karşı kendinizi ve sevdiklerinizin yaşam standardını bugünden güvence altına alın.',
    ],
    primaryCtaLabel: 'Tüm Hayat Teklifleri',
    secondaryCtaLabel: 'Danışman Görüşmesi',
    theme: {
      accentColorClass: 'text-indigo-600',
      gradientBarClass: 'from-indigo-400 to-purple-600',
      glowTopRight: 'bg-indigo-500/12',
      glowBottomLeft: 'bg-purple-600/10',
      cardBorder: 'border-slate-200/90 hover:border-indigo-300/80',
      showcaseBorder: 'border-indigo-200/90',
      showcaseBg: 'from-[#EEF2FF] via-[#F5F3FF] to-[#FAF8F5]',
      progressBarActive: 'bg-indigo-600 shadow-indigo-600/50',
      badgeBg: 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-indigo-600/30',
      badgeIconFill: 'fill-white',
      pillNumberActive: 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/40',
      pillNumberHover: 'group-hover:bg-indigo-100 group-hover:text-indigo-800',
      primaryBtn: 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-indigo-600/25',
      secondaryIconColor: 'text-indigo-500',
      secondaryBtnHover: 'hover:border-indigo-300 hover:text-indigo-800',
      showcaseBtn: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/30',
    },
    products: [
      {
        id: 'hayat-1',
        branchKey: 'ferdi-kaza',
        title: 'Kapsamlı Ferdi Kaza Sigortası ve Acil Destek',
        shortTitle: 'Ferdi Kaza Sigortası',
        description: 'Beklenmedik kaza risklerine, tedavi giderlerine ve daimi sakatlık durumlarına karşı yüksek tazminat koruması.',
        ctaLabel: 'Ferdi Kaza Al',
      },
      {
        id: 'hayat-2',
        branchKey: 'hayat',
        title: 'Hayat Sigortası ile Ailenize Sarsılmaz Destek',
        shortTitle: 'Hayat Sigortası',
        description: 'Vefat ve kritik hastalık durumlarında sevdiklerinizin maddi refahını ve yaşam standartlarını kesintisiz koruyun.',
        ctaLabel: 'Hayat Teklifi Al',
      },
      {
        id: 'hayat-3',
        branchKey: 'bes',
        title: 'Bireysel Emeklilik (BES) ve %30 Devlet Katkısı',
        shortTitle: 'Bireysel Emeklilik (BES)',
        description: 'Her ay yatırdığınız birikime devletten net %30 nakit katkı. Profesyonel fon yönetimi ile geleceğinizi büyütün.',
        ctaLabel: 'BES Başlat',
      },
      {
        id: 'hayat-4',
        branchKey: 'hayat',
        title: 'Çocuk Eğitim Güvencesi ve Gelecek Fonu',
        shortTitle: 'Eğitim Güvencesi',
        description: 'Çocuğunuzun anaokulundan üniversiteye kadar tüm eğitim masraflarını her koşulda garanti altına alan özel fon poliçesi.',
        ctaLabel: 'Planı Keşfet',
      },
    ],
  },

  // =========================================================================
  // 4. KATEGORİ: KONUT VE DİĞER SİGORTALAR (KEHRİBAR / WARM GOLD & ORANGE PALETİ)
  // =========================================================================
  {
    id: 'diger',
    brandTitle: 'Konut &',
    brandHighlight: 'Diğer Sigortalar',
    subtitle: 'Konut, Deprem, Seyahat ve İşyeri Paketleri',
    paragraphs: [
      'Depremden konut ve seyahate kadar tüm yaşam alanlarınız için en kapsamlı sigorta teminatları tek ekranda.',
    ],
    primaryCtaLabel: 'Tüm Mülk Paketleri',
    secondaryCtaLabel: 'Fiyat Teklifi İste',
    theme: {
      accentColorClass: 'text-amber-500',
      gradientBarClass: 'from-amber-400 to-orange-500',
      glowTopRight: 'bg-amber-500/12',
      glowBottomLeft: 'bg-orange-600/10',
      cardBorder: 'border-slate-200/90 hover:border-amber-300/80',
      showcaseBorder: 'border-amber-200/90',
      showcaseBg: 'from-[#FEF3C7]/60 via-[#FFFBEB] to-[#FAF8F5]',
      progressBarActive: 'bg-amber-500 shadow-amber-500/50',
      badgeBg: 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-amber-500/30',
      badgeIconFill: 'fill-slate-950',
      pillNumberActive: 'bg-amber-400 text-slate-950 shadow-sm shadow-amber-500/40',
      pillNumberHover: 'group-hover:bg-amber-100 group-hover:text-amber-800',
      primaryBtn: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-amber-500/25',
      secondaryIconColor: 'text-amber-500',
      secondaryBtnHover: 'hover:border-amber-300 hover:text-amber-800',
      showcaseBtn: 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-600/30',
    },
    products: [
      {
        id: 'diger-1',
        branchKey: 'dask',
        title: 'DASK Zorunlu Deprem Sigortası Güvencesi',
        shortTitle: 'DASK Deprem',
        description: 'Deprem ve deprem kaynaklı yangın, patlama, tsunami hasarlarına karşı yasal güvence ve anında tescil.',
        ctaLabel: 'DASK Teklifi Al',
      },
      {
        id: 'diger-2',
        branchKey: 'dask',
        title: 'Kapsamlı Konut ve Eşya Güvence Poliçesi',
        shortTitle: 'Konut & Eşya Paketi',
        description: 'Evinizi yangın, dahili su baskını, hırsızlık, cam kırılması ve çilingir asistans hizmetleri ile tam koruyun.',
        ctaLabel: 'Konut Teklifi Al',
      },
      {
        id: 'diger-3',
        branchKey: 'seyahat',
        title: 'Yurt Dışı Seyahat Sağlık (Schengen & Vize Onaylı)',
        shortTitle: 'Yurt Dışı Seyahat',
        description: 'Tüm konsolosluklar ve Schengen vizeleri için 30.000€ teminatlı, anında teslim resmi poliçe.',
        ctaLabel: 'Seyahat Poliçesi Al',
      },
      {
        id: 'diger-4',
        branchKey: 'dask',
        title: 'KOBİ & İşyeri Paket Sigortası ile Ticari Emniyet',
        shortTitle: 'İşyeri & KOBİ Paket',
        description: 'İşletmenizi yangından iş durmasına, demirbaş hasarından 3. şahıs mali mesuliyetine kadar tek poliçede koruyun.',
        ctaLabel: 'İşyerini Koru',
      },
    ],
  },
];

interface ZamanFeaturedCategoriesProps {
  onSelectBranch?: (branch: string) => void;
}

export function ZamanFeaturedCategories({ onSelectBranch }: ZamanFeaturedCategoriesProps) {
  return (
    <div className="w-full bg-transparent py-8 sm:py-12 lg:py-16">
      <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {CATEGORIES_DATA.map((cat) => {
          let initIdx = 0;
          if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            const val = params.get(cat.id);
            if (val !== null) initIdx = Math.max(0, Math.min(3, parseInt(val, 10) || 0));
          }
          return (
            <ShowcaseCard
              key={cat.id}
              data={cat}
              initialIndex={initIdx}
              onSelectBranch={onSelectBranch}
            />
          );
        })}
      </div>
    </div>
  );
}

/**
 * Her Kategori İçin Özelleştirilmiş Renk Paleti ve Sitenin Bütünleşik Tipografisi
 */
function ShowcaseCard({
  data,
  initialIndex = 0,
  onSelectBranch,
}: {
  data: CategoryShowcaseData;
  initialIndex?: number;
  onSelectBranch?: (branch: string) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isPaused, setIsPaused] = useState(false);
  const theme = data.theme;

  // URL parametresi ile belirli sekmenin açılması (örnek: ?oto=1)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const val = params.get(data.id);
      if (val !== null) {
        const parsed = parseInt(val, 10);
        if (!isNaN(parsed) && parsed >= 0 && parsed < data.products.length) {
          setActiveIndex(parsed);
          setIsPaused(true);
        }
      }
    }
  }, [data.id, data.products.length]);

  // 5 Saniyelik Otomatik Döngü (Hover esnasında duraklar)
  useEffect(() => {
    if (isPaused || data.products.length <= 1) return;

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % data.products.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [data.products.length, isPaused]);

  const activeProduct = data.products[activeIndex] || data.products[0];

  const handleCtaClick = (branchKey: string) => {
    if (onSelectBranch) {
      onSelectBranch(branchKey);
    }
  };

  return (
    <div id={data.id} className={cn(
      'relative overflow-hidden rounded-[2.25rem] bg-white/95 border shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sm:p-10 lg:p-12 mb-12 sm:mb-16 last:mb-0 transition-all duration-300',
      theme.cardBorder
    )}>
      {/* Kategoriye Özel Renk Ambiyansı (Sol ve Sağ Köşeler) */}
      <div
        className={cn('pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full blur-3xl transition-colors duration-500', theme.glowTopRight)}
        aria-hidden="true"
      />
      <div
        className={cn('pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full blur-3xl transition-colors duration-500', theme.glowBottomLeft)}
        aria-hidden="true"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        
        {/* ========================================================================= */}
        {/* SOL ALAN: BÜTÜNLEŞİK YAZI TİPİ, BAŞLIK, VURGULU ÇİZGİ, 4'LÜ ÜRÜN SEÇİCİ */}
        {/* ========================================================================= */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          
          {/* Sitenin Bütünleşik Başlık Tipografisi */}
          <div className="inline-flex items-baseline gap-2 flex-wrap">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 select-none">
              {data.brandTitle} <span className={theme.accentColorClass}>{data.brandHighlight}</span>
            </h2>
          </div>

          {/* Kategoriye Özel Vurgu Çizgisi (Renk Geçişi) */}
          <div className={cn('mt-2.5 mb-5 h-1.5 w-16 rounded-full bg-gradient-to-r', theme.gradientBarClass)} />

          {/* Bütünleşik Alt Başlık */}
          <h3 className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight text-slate-900 leading-snug">
            {data.subtitle}
          </h3>

          {/* Gövde Metinleri */}
          <div className="mt-4 space-y-2.5 text-[14px] sm:text-[15px] leading-relaxed text-slate-600 font-normal">
            {data.paragraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          {/* 4 Seçili Ürün Butonları (Sade ve Modern Seçici) */}
          <div className="mt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {data.products.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      setIsPaused(true);
                      setTimeout(() => setIsPaused(false), 8000);
                    }}
                    className={cn(
                      'group text-left px-3.5 py-2.5 sm:py-3 rounded-2xl text-[12.5px] font-bold transition-all duration-200 flex items-center justify-between border select-none cursor-pointer',
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md scale-[1.01]'
                        : 'bg-slate-50/80 text-slate-700 hover:bg-slate-100/90 border-slate-200/80',
                    )}
                  >
                    <span className="truncate pr-2">{item.shortTitle}</span>
                    <span
                      className={cn(
                        'w-2 h-2 rounded-full shrink-0 transition-transform duration-300',
                        isSelected
                          ? cn('scale-125', theme.progressBarActive)
                          : 'bg-slate-300 group-hover:bg-slate-400',
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Alt Aksiyon: Teklif Al ve Sizi Arayalım Butonları */}
          <div className="mt-7 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleCtaClick(activeProduct.branchKey)}
              className={cn(
                'inline-flex items-center justify-center gap-2 rounded-xl font-bold text-sm sm:text-base px-6 py-3.5 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer select-none shadow-md',
                theme.primaryBtn
              )}
            >
              <span>{activeProduct.ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => handleCtaClick(activeProduct.branchKey)}
              className="inline-flex items-center justify-center gap-2 rounded-xl font-bold text-sm sm:text-base px-5 py-3.5 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all cursor-pointer select-none shadow-xs"
            >
              <PhoneCall className="w-4 h-4 shrink-0 text-slate-500" />
              <span>Sizi Arayalım</span>
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SAĞ ALAN: KATEGORİ RENK TEMALI VİTRİN ŞOVU (HERO VEKTÖR KALİTESİNDE)    */}
        {/* ========================================================================= */}
        <div
          className="lg:col-span-7 flex flex-col justify-center w-full"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className={cn(
            'group relative overflow-hidden rounded-[2.25rem] bg-gradient-to-b border shadow-2xl aspect-[16/10] min-h-[380px] sm:min-h-[440px] lg:min-h-[480px] w-full flex items-center justify-center transition-colors duration-500',
            theme.showcaseBg,
            theme.showcaseBorder
          )}>
            
            {/* HERO VEKTÖREL SAHNE GÖRSELİ (Tam kadraj, kutucuksuz saf sanat) */}
            <div className="absolute inset-0 w-full h-full p-2 sm:p-4 flex items-center justify-center">
              {data.id === 'oto' && <ModernOtoShowcaseScene activeIndex={activeIndex} />}
              {data.id === 'saglik' && <ModernSaglikShowcaseScene activeIndex={activeIndex} />}
              {data.id === 'hayat' && <ModernHayatShowcaseScene activeIndex={activeIndex} />}
              {data.id === 'diger' && <ModernDigerShowcaseScene activeIndex={activeIndex} />}
            </div>

            {/* 4 Segmentli İlerleme Çizgileri (Kategoriye Özel Renkte) */}
            <div className="absolute top-4 left-5 right-5 sm:left-6 sm:right-6 z-20 flex gap-2 pointer-events-none">
              {data.products.map((_, i) => (
                <div
                  key={i}
                  className="h-1.5 flex-1 rounded-full bg-slate-400/25 overflow-hidden backdrop-blur-xs shadow-xs"
                >
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      i === activeIndex
                        ? cn('w-full duration-500 shadow-sm', theme.progressBarActive)
                        : i < activeIndex
                        ? 'w-full bg-slate-600/60'
                        : 'w-0',
                    )}
                  />
                </div>
              ))}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}

