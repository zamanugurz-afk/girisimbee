'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Car,
  Home,
  HeartPulse,
  ShieldCheck,
  Plane,
  PawPrint,
  ShieldAlert,
  Building2,
  Smartphone,
  Scale,
  Sparkles,
  Zap,
  ArrowUpRight,
  PhoneCall,
  type LucideIcon,
} from 'lucide-react';
import { ZamanRadarVisual } from './ZamanRadarVisual';

export interface ZamanHeroSlide {
  id: string;
  badge: string;
  badgeColor: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  description: string;
  primaryBtn: { label: string; actionId: string; icon: LucideIcon; style: string };
  secondaryBtn: { label: string; actionId: string };
}

export const ZAMAN_HERO_SLIDES: ZamanHeroSlide[] = [
  {
    id: 'arac',
    badge: '🚗 Allianz Kapsamlı Kasko & Trafik',
    badgeColor: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60',
    titlePrefix: 'Yolda Geçen Her Saniyen, ',
    titleHighlight: 'Allianz Kasko & Trafik ile',
    titleSuffix: ' Güvende.',
    description: 'Allianz Kapsamlı Kasko, Elektrikli Araç Kaskosu ve Zorunlu Trafik Sigortası ile sınırsız İMM, 7/24 ikame araç ve orijinal parça garantisiyle yola çıkın.',
    primaryBtn: { label: 'Kasko & Trafik Teklifi Al', actionId: 'arac', icon: Zap, style: 'bg-sky-600 hover:bg-sky-700 text-white shadow-xs' },
    secondaryBtn: { label: '0850 300 ZAMAN', actionId: 'hotline' },
  },
  {
    id: 'konut',
    badge: '🏠 Allianz Yuvam & DASK Kalkanı',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
    titlePrefix: 'Evin ve Ailen, ',
    titleHighlight: 'Allianz Yuvam Paketiyle',
    titleSuffix: ' Koruma Altında.',
    description: 'Allianz Yuvam Konut Sigortası, resmi DASK ve Güvenli Evim paketleri ile bina ve eşyalarınız deprem, yangın ve hırsızlığa karşı 7/24 çilingir-tesisat asistansıyla korumada.',
    primaryBtn: { label: 'Yuvam Konut Teklifi Al', actionId: 'konut', icon: Home, style: 'bg-amber-500 hover:bg-amber-600 text-white shadow-xs' },
    secondaryBtn: { label: 'DASK Sorgula', actionId: 'konut' },
  },
  {
    id: 'saglik',
    badge: '🩺 Allianz TSS & Modüler Sağlık',
    badgeColor: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
    titlePrefix: 'Sağlığında Sırada Bekleme, ',
    titleHighlight: 'Özel Hastanelerde',
    titleSuffix: ' VIP Tedavi Gör.',
    description: 'Allianz Tamamlayıcı Sağlık (TSS), Özel Sağlık (ÖSS) ve Dijital Doktorum ile 1.800+ seçkin hastanede 0 TL fark ücretiyle anında muayene ve ameliyat imkânı.',
    primaryBtn: { label: 'Sağlık Teklifi Al', actionId: 'saglik', icon: HeartPulse, style: 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs' },
    secondaryBtn: { label: 'Hastane Ağını Gör', actionId: 'saglik' },
  },
  {
    id: 'hayat',
    badge: '🛡️ %30 Devlet Katkılı Allianz BES',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60',
    titlePrefix: 'Yarınlarını Şansa Bırakma, ',
    titleHighlight: 'Allianz BES & Hayat ile',
    titleSuffix: ' Geleceğini Büyüt.',
    description: 'Allianz Kişiye Özel BES, Çocuğumla Büyüyen BES (%30 devlet katkılı) ve Yaşamaya Değer prim iadeli hayat poliçeleriyle tasarruflarınızı enflasyona karşı büyütün.',
    primaryBtn: { label: 'BES & Hayat Başlat', actionId: 'hayat', icon: ShieldCheck, style: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs' },
    secondaryBtn: { label: 'Getiri Hesapla', actionId: 'hayat' },
  },
];

/** 2. GÖRSELDEKİ ALAN: POPÜLER ALLIANZ SİGORTALARI YAN MODÜLLERİ */
const ZAMAN_SIDEBAR_MODULES: {
  id: string;
  title: string;
  subtitle: string;
  categoryKey: string;
  Icon: LucideIcon;
  iconClass: string;
  boxClass: string;
  hoverBorderClass: string;
}[] = [
  {
    id: 'seyahat-sigortasi',
    title: 'Seyahat Sağlık (Schengen)',
    subtitle: '30.000 € Vize Teminatı',
    categoryKey: 'seyahat',
    Icon: Plane,
    iconClass: 'text-teal-600 dark:text-teal-400',
    boxClass: 'bg-teal-50 dark:bg-teal-950/50 text-teal-600',
    hoverBorderClass: 'hover:border-teal-500/60 dark:hover:border-teal-500/60',
  },
  {
    id: 'pati-sigortasi',
    title: 'Sevimli Dostum (Evcil Hayvan)',
    subtitle: 'Acil Tedavi & Aşı Teminatı',
    categoryKey: 'pati',
    Icon: PawPrint,
    iconClass: 'text-amber-600 dark:text-amber-400',
    boxClass: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600',
    hoverBorderClass: 'hover:border-amber-500/60 dark:hover:border-amber-500/60',
  },
  {
    id: 'isyeri-kobi',
    title: 'Allianz İş Yerim Sigortası',
    subtitle: 'KOBİ, Ofis, Dükkan & Yangın',
    categoryKey: 'isyeri',
    Icon: Building2,
    iconClass: 'text-sky-600 dark:text-sky-400',
    boxClass: 'bg-sky-50 dark:bg-sky-950/50 text-sky-600',
    hoverBorderClass: 'hover:border-sky-500/60 dark:hover:border-sky-500/60',
  },
  {
    id: 'siber-guvenlik',
    title: 'Siber Güvence Sigortası',
    subtitle: 'Dolandırıcılık & Veri Kalkanı',
    categoryKey: 'siber',
    Icon: ShieldAlert,
    iconClass: 'text-purple-600 dark:text-purple-400',
    boxClass: 'bg-purple-50 dark:bg-purple-950/50 text-purple-600',
    hoverBorderClass: 'hover:border-purple-500/60 dark:hover:border-purple-500/60',
  },
  {
    id: 'ferdi-kaza',
    title: 'Ferdi Kaza & Güvence',
    subtitle: '7/24 Kaza & Maluliyet Zırhı',
    categoryKey: 'ferdi-kaza',
    Icon: ShieldCheck,
    iconClass: 'text-indigo-600 dark:text-indigo-400',
    boxClass: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600',
    hoverBorderClass: 'hover:border-indigo-500/60 dark:hover:border-indigo-500/60',
  },
  {
    id: 'kefalet-mesleki',
    title: 'Kefalet & Malpraktis',
    subtitle: 'İhale Senedi & Hekim Güvencesi',
    categoryKey: 'sorumluluk',
    Icon: Scale,
    iconClass: 'text-blue-600 dark:text-blue-400',
    boxClass: 'bg-blue-50 dark:bg-blue-950/50 text-blue-600',
    hoverBorderClass: 'hover:border-blue-500/60 dark:hover:border-blue-500/60',
  },
];

interface ZamanHeroProps {
  onStartQuote?: (branch?: string) => void;
  onOpenHotline?: () => void;
}

export function ZamanHero({ onStartQuote, onOpenHotline }: ZamanHeroProps) {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  const SLIDE_DURATION_MS = 5000;
  const TICK_INTERVAL_MS = 50;

  // Otomatik Slider Döngüsü
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setProgress((prev) => {
        const nextProgress = prev + (TICK_INTERVAL_MS / SLIDE_DURATION_MS) * 100;
        if (nextProgress >= 100) {
          setActiveSlideIndex((current) => (current + 1) % ZAMAN_HERO_SLIDES.length);
          return 0;
        }
        return nextProgress;
      });
    }, TICK_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [isPaused]);

  const handleSelectSlide = (index: number) => {
    setActiveSlideIndex(index);
    setProgress(0);
  };

  const activeSlide = ZAMAN_HERO_SLIDES[activeSlideIndex];

  // Renk Sınıfı Eşleştirmeleri
  const getHighlightColor = (id: string) => {
    switch (id) {
      case 'arac':
        return 'text-sky-600 dark:text-sky-400 font-extrabold';
      case 'konut':
        return 'text-amber-600 dark:text-amber-400 font-extrabold';
      case 'saglik':
        return 'text-rose-600 dark:text-rose-400 font-extrabold';
      case 'hayat':
        return 'text-indigo-600 dark:text-indigo-400 font-extrabold';
      default:
        return 'text-blue-600 dark:text-blue-400 font-extrabold';
    }
  };

  const getBorderColor = (id: string) => {
    switch (id) {
      case 'arac':
        return 'border-sky-500';
      case 'konut':
        return 'border-amber-500';
      case 'saglik':
        return 'border-rose-500';
      case 'hayat':
        return 'border-indigo-500';
      default:
        return 'border-blue-500';
    }
  };

  return (
    <div
      className="relative w-full max-w-[1280px] mx-auto px-5 lg:px-8 py-2 sm:py-3 lg:py-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* 3 SÜTUNLU GİRİSİMBEE HERO IZGARASI: SOL SLIDER | ORTA 12 SAAT KADRANI | SAĞ HAP BUTONLAR */}
      <div className="grid w-full items-center gap-4 py-2 sm:py-3 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.3fr)_auto] lg:gap-8 lg:py-2.5">
        
        {/* ========================================================================= */}
        {/* 1. SOL SÜTUN: DİNAMİK HERO SLIDER ALANI                                   */}
        {/* ========================================================================= */}
        <div className="flex max-w-[36rem] flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="space-y-4"
            >
              {/* Başlık */}
              <h1 className="font-allianz text-[2rem] font-extrabold leading-[1.15] tracking-tight text-[#0B1220] dark:text-white sm:text-[2.35rem] lg:text-[2.65rem] min-h-[5.5rem] sm:min-h-[6rem]">
                {activeSlide.titlePrefix}
                <span className={getHighlightColor(activeSlide.id)}>
                  {activeSlide.titleHighlight}
                </span>
                <br />
                {activeSlide.titleSuffix}
              </h1>

              {/* Sol Çizgili Açıklama Kutusu */}
              <div
                className={`max-w-[34rem] border-l-2 pl-4 sm:pl-4.5 min-h-[4.25rem] flex items-center ${getBorderColor(
                  activeSlide.id,
                )}`}
              >
                <p className="text-[14.5px] leading-[1.6] text-[#475569] dark:text-zinc-300 sm:text-[15.5px]">
                  {activeSlide.description}
                </p>
              </div>

              {/* Aksiyon Butonları */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onStartQuote?.(activeSlide.primaryBtn.actionId)}
                  className={`h-10 gap-2 rounded-xl px-5 text-sm font-semibold transition-all duration-200 flex items-center justify-center cursor-pointer ${activeSlide.primaryBtn.style}`}
                >
                  <activeSlide.primaryBtn.icon className="w-4 h-4" />
                  <span>{activeSlide.primaryBtn.label}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenHotline}
                  className="h-10 rounded-xl border border-[#D5D8E0] bg-white px-5 text-sm font-semibold shadow-2xs hover:bg-[#F7F8FA] dark:bg-zinc-800 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 flex items-center gap-2 cursor-pointer"
                >
                  <PhoneCall className="w-4 h-4 text-emerald-500" />
                  <span>{activeSlide.secondaryBtn.label}</span>
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* İlerleme Çubuğu & Slayt Göstergeleri */}
          <div className="flex items-center gap-2 pt-5">
            {ZAMAN_HERO_SLIDES.map((slide, index) => {
              const isActive = index === activeSlideIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => handleSelectSlide(index)}
                  className="relative h-1.5 rounded-full overflow-hidden bg-slate-200 dark:bg-zinc-800 transition-all duration-300 cursor-pointer"
                  style={{ width: isActive ? '2.75rem' : '1rem' }}
                  aria-label={`Slayt ${index + 1}: ${slide.badge}`}
                >
                  {isActive && (
                    <div
                      className="absolute inset-0 bg-sky-600 dark:bg-sky-400 rounded-full transition-all ease-linear"
                      style={{ width: `${progress}%` }}
                    />
                  )}
                </button>
              );
            })}
            <span className="text-[11px] font-bold text-zinc-400 ml-1.5 tabular-nums">
              0{activeSlideIndex + 1} / 0{ZAMAN_HERO_SLIDES.length}
            </span>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. ORTA SÜTUN: ETKİLEŞİMLİ ZAMAN RADAR YÖRÜNGESİ & MERKEZ ÇARK               */}
        {/* ========================================================================= */}
        <div className="hidden min-w-0 items-center justify-center sm:flex">
          <ZamanRadarVisual
            className="w-[min(380px,38dvh)] lg:w-[400px] xl:w-[420px] max-w-none"
            onSelectNode={(catId) => onStartQuote?.(catId)}
          />
        </div>

        {/* ========================================================================= */}
        {/* 3. SAĞ SÜTUN: 2. GÖRSELDEKİ POPÜLER SİGORTALAR YAN MODÜLLERİ              */}
        {/* ========================================================================= */}
        <div className="hidden justify-end xl:flex">
          <ul
            className="flex w-[18rem] flex-col gap-2"
            aria-label="Popüler sigorta branşları"
          >
            {ZAMAN_SIDEBAR_MODULES.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onStartQuote?.(item.categoryKey)}
                  className={`group w-full flex items-center justify-between gap-3 rounded-2xl border border-[#E6E8EE] bg-white/95 px-3.5 py-2.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] backdrop-blur-xs cursor-pointer transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 dark:border-zinc-800 dark:bg-zinc-900 ${item.hoverBorderClass}`}
                  aria-label={item.title}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${item.boxClass}`}
                      aria-hidden
                    >
                      <item.Icon className={`h-4 w-4 ${item.iconClass}`} strokeWidth={2} />
                    </span>
                    <div className="min-w-0 flex-1 text-left">
                      <span className="block font-allianz text-[13px] font-bold leading-tight text-[#0B1220] transition-colors dark:text-zinc-100 group-hover:text-sky-600 dark:group-hover:text-sky-400">
                        {item.title}
                      </span>
                      <span className="block text-[10.5px] font-medium text-zinc-400 dark:text-zinc-500 leading-tight mt-0.5">
                        {item.subtitle}
                      </span>
                    </div>
                  </div>

                  <ArrowUpRight className="h-4 w-4 text-slate-300 dark:text-zinc-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-600 dark:group-hover:text-sky-400 shrink-0" />
                </button>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </div>
  );
}
