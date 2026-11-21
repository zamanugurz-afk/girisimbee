'use client';

import React from 'react';
import {
  Car,
  CheckCircle2,
  ShieldCheck,
  HeartPulse,
  Users,
  Sparkles,
  HeartHandshake,
  TrendingUp,
  GraduationCap,
  Home,
  Plane,
  Building2,
  Wrench,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* ========================================================================= */
/* DİNAMİK TEMİNAT VE AVANTAJ ROZETİ BİLEŞENİ                                */
/* ========================================================================= */

interface FloatingCoverageBadgeProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  iconBgClass: string;
  iconBorderClass: string;
  iconTextClass: string;
  pulseColorClass?: string;
}

function FloatingCoverageBadge({
  icon,
  title,
  subtitle,
  iconBgClass,
  iconBorderClass,
  iconTextClass,
  pulseColorClass = 'bg-emerald-500',
}: FloatingCoverageBadgeProps) {
  return (
    <div className="absolute left-4 sm:left-7 top-4 sm:top-5 z-20 flex items-center gap-3 animate-in fade-in slide-in-from-top-1 duration-300">
      <div className="p-2 sm:p-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-md flex items-center gap-2.5">
        <div className={cn('w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 shadow-xs', iconBgClass, iconBorderClass, iconTextClass)}>
          {icon}
        </div>
        <div className="text-left">
          <div className="text-[11px] font-black text-slate-800 tracking-tight flex items-center gap-1.5">
            <span>{title}</span>
            <span className={cn('inline-block w-1.5 h-1.5 rounded-full animate-ping', pulseColorClass)} />
          </div>
          <div className="text-[9.5px] font-bold text-slate-500">{subtitle}</div>
        </div>
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 1. OTO SİGORTALARI VİTRİNİ (TEMİZ MASTER LEMONADE OTOMOBİL & YOL SANATI)   */
/* ========================================================================= */

const OTO_BADGES: FloatingCoverageBadgeProps[] = [
  {
    title: 'İkame Araç Garantisi',
    subtitle: 'Kaza anında kapınızda',
    icon: <Car className="w-4 h-4" />,
    iconBgClass: 'bg-sky-50',
    iconBorderClass: 'border-sky-200',
    iconTextClass: 'text-sky-600',
    pulseColorClass: 'bg-sky-500',
  },
  {
    title: 'Yasal Trafik Güvencesi',
    subtitle: 'Karşı taraf ve 3. şahıslara tam koruma',
    icon: <CheckCircle2 className="w-4 h-4" />,
    iconBgClass: 'bg-emerald-50',
    iconBorderClass: 'border-emerald-200',
    iconTextClass: 'text-emerald-600',
    pulseColorClass: 'bg-emerald-500',
  },
  {
    title: 'Sınırsız İMM Teminatı',
    subtitle: 'Trafik limitlerini aşan hasarlara tam kalkan',
    icon: <span className="font-black text-base leading-none">∞</span>,
    iconBgClass: 'bg-blue-50',
    iconBorderClass: 'border-blue-200',
    iconTextClass: 'text-blue-600',
    pulseColorClass: 'bg-blue-500',
  },
  {
    title: '7/24 Asistans & Çekici',
    subtitle: 'Türkiye genelinde acil yol yardım desteği',
    icon: <Wrench className="w-4 h-4" />,
    iconBgClass: 'bg-amber-50',
    iconBorderClass: 'border-amber-200',
    iconTextClass: 'text-amber-600',
    pulseColorClass: 'bg-amber-500',
  },
];

// Ortak Kaldırım Bordürü ve Zemin
function LemonadeRoadCurb() {
  return (
    <div className="absolute left-0 right-0 bottom-0 h-8 sm:h-9 bg-[#E2E8F0] border-t-2 border-[#334155] z-5 pointer-events-none">
      {/* Dikey Taş Çentikleri */}
      <div
        className="absolute inset-0 opacity-80"
        style={{
          backgroundImage: 'repeating-linear-gradient(to right, transparent, transparent 38px, #334155 38px, #334155 40px)',
        }}
      />
      {/* Bordür Alt Ayrım Çizgisi */}
      <div className="absolute left-0 right-0 bottom-2.5 h-[1.5px] bg-[#334155]" />
      {/* Asfalt Yol Bandı */}
      <div className="absolute left-0 right-0 bottom-0 h-2.5 bg-[#CBD5E1]" />
    </div>
  );
}

// Ortak Şehir Arka Planı (house-custom-bnw.svg İle Birebir Aynı Usta Mimari Çizgiler)
function LemonadeCitySkyline() {
  return (
    <div className="absolute left-4 right-4 sm:left-8 sm:right-8 bottom-8 sm:bottom-9 h-64 sm:h-72 opacity-35 sm:opacity-40 pointer-events-none z-2 flex items-end justify-center">
      <img
        src="/images/city-skyline-hazy.svg"
        alt="Lemonade City Skyline"
        className="w-full h-full object-contain object-bottom select-none pointer-events-none"
        width={420}
        height={410}
      />
    </div>
  );
}

const OTO_SCENES = [
  {
    key: 'kasko',
    src: '/images/oto-scene-kasko-3d.svg',
    alt: 'Genişletilmiş Kasko ve İkame Araç Güvencesi - Modern Konut, Garaj ve 3D SUV',
  },
  {
    key: 'trafik',
    src: '/images/oto-scene-trafik-3d.svg',
    alt: 'Zorunlu Trafik Sigortası - Şehir Bulvarı, Akıllı Sinyal ve Güvenli Seyir',
  },
  {
    key: 'imm',
    src: '/images/oto-scene-imm-3d.svg',
    alt: 'Sınırsız İMM Paketi - Finans Merkezi, 3D Koruma Kubbesi ve Sınırsız Güvence',
  },
  {
    key: 'cekici',
    src: '/images/oto-scene-cekici-3d.svg',
    alt: '7/24 Çekici ve Asistans Hizmeti - 3D Profesyonel Yol Yardım Platformu',
  },
];

export function ModernOtoShowcaseScene({ activeIndex }: { activeIndex: number }) {
  const currentScene = OTO_SCENES[activeIndex] || OTO_SCENES[0];

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none">
      {/* Gökyüzü ve Yumuşak Işık Gradyanı */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#E0F2FE]/50 via-[#F0F9FF] to-[#FAF8F5]" />

      {/* 3D Sahne Ortası Işık Halkası */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-52 bg-white/50 rounded-full blur-2xl pointer-events-none" />

      {/* 3D Sanat Sahnesi */}
      <div className="relative z-10 w-full h-full max-w-[580px] flex items-center justify-center px-4 translate-y-1">
        {/* 3D Zemin Temas Gölgesi */}
        <div
          className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[85%] h-5 rounded-[100%] pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.36) 0%, rgba(15, 23, 42, 0.12) 45%, transparent 75%)',
            filter: 'blur(3px)',
          }}
        />
        <img
          key={currentScene.key}
          src={currentScene.src}
          alt={currentScene.alt}
          className="w-full h-auto max-h-[100%] object-contain block relative z-10 transition-opacity duration-300 animate-in fade-in"
          style={{
            filter: 'drop-shadow(0 20px 25px rgba(15, 23, 42, 0.16)) drop-shadow(0 8px 10px rgba(15, 23, 42, 0.10))',
          }}
          width={616}
          height={472}
        />
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 2. SAĞLIK SİGORTALARI VİTRİNİ (MASTER SAĞLIK & MİMARİ YAŞAM ALANI)         */
/* ========================================================================= */

const SAGLIK_BADGES: FloatingCoverageBadgeProps[] = [
  {
    title: 'Tamamlayıcı Sağlık (TSS)',
    subtitle: 'SGK anlaşmalı özel hastanelerde 0 TL fark',
    icon: <HeartPulse className="w-4 h-4" />,
    iconBgClass: 'bg-emerald-50',
    iconBorderClass: 'border-emerald-200',
    iconTextClass: 'text-emerald-600',
    pulseColorClass: 'bg-emerald-500',
  },
  {
    title: 'Özel Sağlık Sigortası (ÖSS)',
    subtitle: 'A+ VIP hastaneler ve limitsiz yatarak tedavi',
    icon: <ShieldCheck className="w-4 h-4" />,
    iconBgClass: 'bg-teal-50',
    iconBorderClass: 'border-teal-200',
    iconTextClass: 'text-teal-600',
    pulseColorClass: 'bg-teal-500',
  },
  {
    title: 'Aile Sağlık Güvencesi',
    subtitle: 'Tek poliçeyle tüm aileye avantajlı koruma',
    icon: <Users className="w-4 h-4" />,
    iconBgClass: 'bg-emerald-50',
    iconBorderClass: 'border-emerald-200',
    iconTextClass: 'text-emerald-600',
    pulseColorClass: 'bg-emerald-500',
  },
  {
    title: 'Yatarak & Ayakta Tedavi',
    subtitle: 'Ameliyat, muayene, tahlil ve A+ hastanelerde tam koruma',
    icon: <ShieldCheck className="w-4 h-4" />,
    iconBgClass: 'bg-teal-50',
    iconBorderClass: 'border-teal-200',
    iconTextClass: 'text-teal-600',
    pulseColorClass: 'bg-teal-500',
  },
];

// Sekme 1: Özel Sağlık Sigortası (ÖSS) - VIP A+ Hastane Binası ve Girişte Hazır 112 Acil Ambulansı
function SceneSaglikOss() {
  return (
    <div className="relative w-full h-full max-w-[580px] flex items-center justify-center px-4 translate-y-1 animate-in fade-in duration-300">
      <div className="relative w-full h-full aspect-[616/472] flex items-center justify-center">
        {/* A+ Hastane Binası */}
        <img
          src="/images/hospital-custom-bnw.svg"
          alt="A+ VIP Özel Hastane Kompleksi"
          className="w-full h-auto max-h-[100%] object-contain block relative z-10"
          style={{
            filter: 'drop-shadow(0 20px 25px rgba(15, 23, 42, 0.16)) drop-shadow(0 8px 10px rgba(15, 23, 42, 0.10))',
          }}
          width={616}
          height={472}
        />
        {/* Acil Servis Önünde 112 Ambulansı */}
        <div
          className="absolute z-20 pointer-events-none select-none"
          style={{
            bottom: '2.5%',
            right: '2%',
            width: '46%',
            maxWidth: '280px',
          }}
        >
          <img
            src="/images/ambulance-modern-bnw.svg"
            alt="VIP 112 Acil Ambulans"
            className="w-full h-auto block drop-shadow-[0_10px_20px_rgba(15,23,42,0.22)]"
            width={640}
            height={260}
          />
        </div>
      </div>
    </div>
  );
}

const SAGLIK_SCENES = [
  {
    key: 'tss_clinic',
    src: '/images/saglik-tss-clinic.svg',
    alt: 'Tamamlayıcı Sağlık Sigortası (TSS) - SGK Anlaşmalı Özel Tıp Merkezi ve Poliklinik',
    width: 616,
    height: 472,
    className: 'w-full h-auto max-h-[100%] object-contain block relative z-10',
  },
  {
    key: 'oss_campus',
    src: '', // Handled by SceneSaglikOss
    alt: 'Özel Sağlık Sigortası - VIP A+ Hastane ve 112 Acil Ambulans Filosu',
    width: 616,
    height: 472,
    className: 'w-full h-auto max-h-[100%] object-contain block relative z-10',
  },
  {
    key: 'clinic_family',
    src: '/images/clinic-family-modern.svg',
    alt: 'Aile Sağlık Paketi - Modern Aile Sağlığı ve Poliklinik Merkezi',
    width: 616,
    height: 472,
    className: 'w-full h-auto max-h-[100%] object-contain block relative z-10',
  },
  {
    key: 'treatment',
    src: '/images/treatment-inpatient-outpatient.svg',
    alt: 'Yatarak & Ayakta Tedavi - Klinik Muayene, Hasta Yatağı, EKG ve Stetoskop',
    width: 616,
    height: 472,
    className: 'w-full h-auto max-h-[100%] object-contain block relative z-10',
  },
];

export function ModernSaglikShowcaseScene({ activeIndex }: { activeIndex: number }) {
  const currentScene = SAGLIK_SCENES[activeIndex] || SAGLIK_SCENES[0];

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none">
      {/* Yeşil / Sağlık Ambiyansı */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#DCFCE7]/60 via-[#F0FDF4]/50 to-[#FAF8F5]" />

      {/* 3D Sahne Ortası Işık Halkası */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-52 bg-white/45 rounded-full blur-2xl pointer-events-none" />

      {/* EKG Nabız Çizgisi (Monokrom, Minimalist) */}
      <div className="absolute top-3 left-0 right-0 z-10 opacity-20 px-6">
        <svg className="w-full h-6" viewBox="0 0 600 30" fill="none">
          <path d="M0 15 H200 L212 4 L224 26 L236 15 L250 15 L258 9 L266 21 L274 15 H600" stroke="#334155" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* Orijinal Siyah-Beyaz Çizgi Sanatı & 3D Gölge */}
      {activeIndex === 1 ? (
        <SceneSaglikOss key="oss-campus" />
      ) : (
        <div className="relative z-10 w-full h-full max-w-[580px] flex items-center justify-center px-4 translate-y-1">
          {/* 3D Zemin Temas Gölgesi */}
          <div
            className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[84%] h-5 rounded-[100%] pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.36) 0%, rgba(15, 23, 42, 0.12) 45%, transparent 75%)',
              filter: 'blur(3px)',
            }}
          />
          <img
            key={currentScene.key}
            src={currentScene.src}
            alt={currentScene.alt}
            className={`${currentScene.className} transition-opacity duration-300 animate-in fade-in`}
            style={{
              filter: 'drop-shadow(0 20px 25px rgba(15, 23, 42, 0.16)) drop-shadow(0 8px 10px rgba(15, 23, 42, 0.10))',
            }}
            width={currentScene.width}
            height={currentScene.height}
          />
        </div>
      )}
    </div>
  );
}

/* ========================================================================= */
/* 3. HAYAT & FERDİ KAZA VİTRİNİ (ÖZGÜN VEKTÖREL YAŞAM SANATI)               */
/* ========================================================================= */

const HAYAT_BADGES: FloatingCoverageBadgeProps[] = [
  {
    title: 'Ferdi Kaza Güvencesi',
    subtitle: '7/24 kaza, tedavi ve daimi sakatlık koruması',
    icon: <ShieldCheck className="w-4 h-4" />,
    iconBgClass: 'bg-indigo-50',
    iconBorderClass: 'border-indigo-200',
    iconTextClass: 'text-indigo-600',
    pulseColorClass: 'bg-indigo-500',
  },
  {
    title: 'Hayat Sigortası',
    subtitle: 'Sevdiklerinizin yarınlarına finansal güvence',
    icon: <HeartHandshake className="w-4 h-4" />,
    iconBgClass: 'bg-purple-50',
    iconBorderClass: 'border-purple-200',
    iconTextClass: 'text-purple-600',
    pulseColorClass: 'bg-purple-500',
  },
  {
    title: 'Bireysel Emeklilik (BES)',
    subtitle: '%30 devlet katkısıyla güvenli birikim',
    icon: <TrendingUp className="w-4 h-4" />,
    iconBgClass: 'bg-indigo-50',
    iconBorderClass: 'border-indigo-200',
    iconTextClass: 'text-indigo-600',
    pulseColorClass: 'bg-indigo-500',
  },
  {
    title: 'Eğitim Güvencesi',
    subtitle: 'Çocuklarınızın okul hayatına kesintisiz fon',
    icon: <GraduationCap className="w-4 h-4" />,
    iconBgClass: 'bg-violet-50',
    iconBorderClass: 'border-violet-200',
    iconTextClass: 'text-violet-600',
    pulseColorClass: 'bg-violet-500',
  },
];

const HAYAT_SCENES = [
  {
    key: 'ferdi_kaza',
    src: '/images/accident-protection-active.svg',
    alt: 'Ferdi Kaza Sigortası - 7/24 Aktif Yaşam ve Kaza Koruma Kalkanı',
    width: 616,
    height: 472,
  },
  {
    key: 'hayat',
    src: '/images/life-family-protection.svg',
    alt: 'Hayat Sigortası - Huzurlu Aile Yuvası, Hayat Ağacı ve Gelecek Güvencesi',
    width: 616,
    height: 472,
  },
  {
    key: 'bes',
    src: '/images/bes-retirement-growth.svg',
    alt: 'Bireysel Emeklilik (BES) - %30 Devlet Katkısı ve Emeklilik Birikimi',
    width: 616,
    height: 472,
  },
  {
    key: 'egitim',
    src: '/images/education-graduation-future.svg',
    alt: 'Çocuk Eğitim Güvencesi - Mezuniyet Kepi, Kitaplar ve Gelecek Fonu',
    width: 616,
    height: 472,
  },
];

export function ModernHayatShowcaseScene({ activeIndex }: { activeIndex: number }) {
  const currentScene = HAYAT_SCENES[activeIndex] || HAYAT_SCENES[0];

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none">
      {/* İndigo / Mor Yaşam Ambiyansı */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#EEF2FF] via-[#F5F3FF] to-[#FAF8F5]" />

      {/* 3D Sahne Ortası Işık Halkası */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-52 bg-white/45 rounded-full blur-2xl pointer-events-none" />

      {/* Her Sekmeye Özgü Özgün Vektör Çizimi */}
      <div className="relative z-10 w-full h-full max-w-[580px] flex items-center justify-center px-4">
        {/* 3D Zemin Temas Gölgesi */}
        <div
          className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[78%] h-5 rounded-[100%] pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.32) 0%, rgba(15, 23, 42, 0.10) 45%, transparent 75%)',
            filter: 'blur(3px)',
          }}
        />
        <img
          key={currentScene.key}
          src={currentScene.src}
          alt={currentScene.alt}
          className="w-full h-auto max-h-[96%] object-contain block relative z-10 transition-opacity duration-300 animate-in fade-in"
          style={{
            filter: 'drop-shadow(0 16px 20px rgba(15, 23, 42, 0.12)) drop-shadow(0 6px 8px rgba(15, 23, 42, 0.08))',
          }}
          width={currentScene.width}
          height={currentScene.height}
        />
      </div>
    </div>
  );
}

/* ========================================================================= */
/* 4. KONUT VE DİĞER SİGORTALAR VİTRİNİ (MASTER VİLLA & HUZURLU YUVA SANATI)  */
/* ========================================================================= */

const DIGER_BADGES: FloatingCoverageBadgeProps[] = [
  {
    title: 'Zorunlu Deprem (DASK)',
    subtitle: 'Deprem ve doğal afet hasarlarına devlet teminatı',
    icon: <Home className="w-4 h-4" />,
    iconBgClass: 'bg-amber-50',
    iconBorderClass: 'border-amber-200',
    iconTextClass: 'text-amber-600',
    pulseColorClass: 'bg-amber-500',
  },
  {
    title: 'Konut & Eşya Sigortası',
    subtitle: 'Yangın, hırsızlık ve su baskınına tam kalkan',
    icon: <ShieldCheck className="w-4 h-4" />,
    iconBgClass: 'bg-orange-50',
    iconBorderClass: 'border-orange-200',
    iconTextClass: 'text-orange-600',
    pulseColorClass: 'bg-orange-500',
  },
  {
    title: 'Seyahat Sağlık Sigortası',
    subtitle: '30.000€ teminatlı, tüm vizelere tam uyumlu',
    icon: <Plane className="w-4 h-4" />,
    iconBgClass: 'bg-sky-50',
    iconBorderClass: 'border-sky-200',
    iconTextClass: 'text-sky-600',
    pulseColorClass: 'bg-sky-500',
  },
  {
    title: 'İşyeri & KOBİ Sigortası',
    subtitle: 'İşletmenizin demirbaş ve ticari varlıklarına kalkan',
    icon: <Building2 className="w-4 h-4" />,
    iconBgClass: 'bg-amber-50',
    iconBorderClass: 'border-amber-200',
    iconTextClass: 'text-amber-600',
    pulseColorClass: 'bg-amber-500',
  },
];

const DIGER_SCENES = [
  {
    key: 'dask',
    src: '/images/home-right.2fe2559b.svg',
    alt: 'Zorunlu Deprem Sigortası (DASK) - Sağlam Temelli ve Güvenli Çağdaş Konut',
    bgClass: 'bg-gradient-to-b from-[#FEF3C7]/60 via-[#FFFBEB]/50 to-[#FAF8F5]',
    hasSmoke: false,
  },
  {
    key: 'konut',
    src: '/images/home-interior-furniture.svg',
    alt: 'Konut & Eşya Sigortası - Huzurlu Salon, Eşya Güvencesi ve Çelik Kasa',
    bgClass: 'bg-gradient-to-b from-[#FFEDD5]/60 via-[#FFFBEB]/50 to-[#FAF8F5]',
    hasSmoke: false,
  },
  {
    key: 'seyahat',
    src: '/images/travel-luggage-safe.svg',
    alt: 'Yurt Dışı Seyahat Sigortası - 30.000€ Teminatlı Schengen Vize, Bagaj ve Uçuş Güvencesi',
    bgClass: 'bg-gradient-to-b from-[#E0F2FE]/60 via-[#F0F9FF]/50 to-[#FAF8F5]',
    hasSmoke: false,
  },
  {
    key: 'isyeri',
    src: '/images/shop-cafe-artisan.svg',
    alt: 'İşyeri & KOBİ Sigortası - Butik İşletme ve Ticari Varlık Güvencesi',
    bgClass: 'bg-gradient-to-b from-[#FFFDF0]/80 via-[#FFFBEB]/60 to-[#FAF8F5]',
    hasSmoke: false,
  },
];

export function ModernDigerShowcaseScene({ activeIndex }: { activeIndex: number }) {
  const currentScene = DIGER_SCENES[activeIndex] || DIGER_SCENES[0];

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none">
      {/* Dinamik Atmosfer Ambiyansı (Konut için Kehribar/Turuncu, Seyahat için Gök Mavisi, İşyeri için Sıcak Şampanya) */}
      <div className={`absolute inset-0 transition-colors duration-500 ${currentScene.bgClass}`} />

      {/* 3D Sahne Ortası Işık Halkası */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-52 bg-white/45 rounded-full blur-2xl pointer-events-none" />

      {/* Sanat Sahnesi */}
      <div className="relative z-10 w-full h-full max-w-[580px] flex items-center justify-center px-4 translate-y-1">
        {/* 3D Zemin Temas Gölgesi */}
        <div
          className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[85%] h-5 rounded-[100%] pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.36) 0%, rgba(15, 23, 42, 0.12) 45%, transparent 75%)',
            filter: 'blur(3px)',
          }}
        />
        <img
          key={currentScene.key}
          src={currentScene.src}
          alt={currentScene.alt}
          className="w-full h-auto max-h-[100%] object-contain block relative z-10 transition-opacity duration-300 animate-in fade-in"
          style={{
            filter: 'drop-shadow(0 20px 25px rgba(15, 23, 42, 0.16)) drop-shadow(0 8px 10px rgba(15, 23, 42, 0.10))',
          }}
          width={616}
          height={472}
        />
        {/* Minimalist Baca Dumanı (Yalnızca Konut & DASK İçin) */}
        {currentScene.hasSmoke && (
          <div className="absolute top-[8%] left-[24%] pointer-events-none z-10">
            <svg width="40" height="60" viewBox="0 0 50 70" fill="none">
              <circle cx="20" cy="55" r="5" fill="#CBD5E1" opacity="0.6" className="animate-pulse" />
              <circle cx="24" cy="40" r="7" fill="#E2E8F0" opacity="0.5" />
              <circle cx="28" cy="25" r="9" fill="#F1F5F9" opacity="0.4" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
