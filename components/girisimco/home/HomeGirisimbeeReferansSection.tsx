'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { Compass, Scale, Zap, Sparkles, CheckCircle2, Loader2, Hexagon } from 'lucide-react';
import { useUnifiedCockpit } from '@/features/common/context/UnifiedCockpitContext';
import { getRegulatoryBadgeText } from '@/features/common/config/market-version.config';
import { GC_PAGE_CONTAINER_CLASS, GC_COCKPIT_CARD_HEIGHT_CLASS } from './layout-scale.config';
import { cn } from '@/lib/utils';

function ReferansTabSkeleton({ label }: { label: string }) {
  return (
    <div className={cn('mx-auto w-full px-5 lg:px-8 pt-2 pb-1', GC_PAGE_CONTAINER_CLASS)}>
      <div
        className={cn(
          'relative flex flex-col items-center justify-center rounded-[2rem] border border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 shadow-sm',
          GC_COCKPIT_CARD_HEIGHT_CLASS,
        )}
      >
        <Loader2 className="h-7 w-7 animate-spin text-amber-500" />
        <p className="mt-3 text-xs font-semibold text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

const HomeReferansimRadarSection = dynamic(
  () => import('./HomeReferansimRadarSection').then((m) => m.HomeReferansimRadarSection),
  { ssr: false, loading: () => <ReferansTabSkeleton label="Benim Referansım yükleniyor..." /> },
);
const HomeProfessionalTariffsSection = dynamic(
  () => import('@/components/girisimco/tariffs/HomeProfessionalTariffsSection').then((m) => m.HomeProfessionalTariffsSection),
  { ssr: false, loading: () => <ReferansTabSkeleton label="Ortalama Mesleki Ücretler yükleniyor..." /> },
);
const HomeIsKovaniSection = dynamic(
  () => import('@/components/girisimco/is-kovani/HomeIsKovaniSection').then((m) => m.HomeIsKovaniSection),
  { ssr: false, loading: () => <ReferansTabSkeleton label="İş Kovanı yükleniyor..." /> },
);
const HomeRequestProposalSection = dynamic(
  () => import('@/components/girisimco/proposals/HomeRequestProposalSection').then((m) => m.HomeRequestProposalSection),
  { ssr: false, loading: () => <ReferansTabSkeleton label="Teklif Al ve Karşılaştır yükleniyor..." /> },
);

export type ReferansCockpitTab = 'radar' | 'kovan' | 'tariffs' | 'proposals';

export interface ReferansTabConfig {
  id: ReferansCockpitTab;
  title: string;
  badge: string;
  Icon: React.ComponentType<{ className?: string }>;
  activeBorder: string;
  activeGlow: string;
  dotColor: string;
  iconBg: string;
  iconColor: string;
  badgeActiveStyle: string;
}

const REFERANS_TABS: ReferansTabConfig[] = [
  {
    id: 'radar',
    title: 'Benim Referansım',
    badge: 'CANLI',
    Icon: Compass,
    activeBorder: 'border-amber-500/80 dark:border-amber-500/80',
    activeGlow: 'shadow-[0_0_16px_rgba(245,158,11,0.22)] ring-1 ring-amber-500/30',
    dotColor: 'bg-amber-500',
    iconBg: 'bg-amber-50 dark:bg-amber-950/60',
    iconColor: 'text-amber-600 dark:text-amber-400',
    badgeActiveStyle: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  },
  {
    id: 'kovan',
    title: 'İş Kovanı',
    badge: 'YENİ',
    Icon: Hexagon,
    activeBorder: 'border-amber-500/80 dark:border-amber-500/80',
    activeGlow: 'shadow-[0_0_16px_rgba(245,158,11,0.22)] ring-1 ring-amber-500/30',
    dotColor: 'bg-amber-500',
    iconBg: 'bg-amber-50 dark:bg-amber-950/60',
    iconColor: 'text-amber-600 dark:text-amber-400',
    badgeActiveStyle: 'bg-amber-500 text-white',
  },
  {
    id: 'tariffs',
    title: 'Ortalama Mesleki Ücretler',
    badge: '2026 TARİFE',
    Icon: Scale,
    activeBorder: 'border-sky-500/80 dark:border-sky-500/80',
    activeGlow: 'shadow-[0_0_16px_rgba(2,132,199,0.22)] ring-1 ring-sky-500/30',
    dotColor: 'bg-sky-500',
    iconBg: 'bg-sky-50 dark:bg-sky-950/60',
    iconColor: 'text-sky-600 dark:text-sky-400',
    badgeActiveStyle: 'bg-sky-500/15 text-sky-800 dark:text-sky-300',
  },
  {
    id: 'proposals',
    title: 'Teklif Al ve Karşılaştır',
    badge: 'TEKLİF',
    Icon: Zap,
    activeBorder: 'border-emerald-500/80 dark:border-emerald-500/80',
    activeGlow: 'shadow-[0_0_16px_rgba(16,185,129,0.22)] ring-1 ring-emerald-500/30',
    dotColor: 'bg-emerald-500',
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/60',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    badgeActiveStyle: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300',
  },
];

export { HomeReferansimRadarSection };

export function HomeGirisimbeeReferansSection({
  fold = false,
  initialTab = 'radar',
}: {
  fold?: boolean;
  initialTab?: ReferansCockpitTab;
}) {
  const {
    isInsideProvider,
    selectedCity: cockpitCity,
    selectedDistrict: cockpitDistrict,
    selectedProfessionId: cockpitProfessionId,
    setSynchronizedSelection,
  } = useUnifiedCockpit();

  const [activeTab, setActiveTab] = useState<ReferansCockpitTab>(initialTab);
  const [isVisible, setIsVisible] = useState(false);
  const [blinkingTab, setBlinkingTab] = useState<ReferansCockpitTab | null>(null);
  const [sharedCity, setSharedCity] = useState<string>('İstanbul');
  const [sharedDistrict, setSharedDistrict] = useState<string>('Kadıköy');
  const [radarProfessionFilter, setRadarProfessionFilter] = useState<string | undefined>(undefined);
  const [proposalProfessionFilter, setProposalProfessionFilter] = useState<string | undefined>(undefined);
  const [proposalJobIds, setProposalJobIds] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const isPausedRef = useRef(false);
  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;

  // Aktif efektif değerler (Cockpit provider mevcutsa oradan senkronize)
  const currentCity = isInsideProvider && cockpitCity ? cockpitCity : sharedCity;
  const currentDistrict = isInsideProvider && cockpitDistrict ? cockpitDistrict : sharedDistrict;
  const currentProfessionId =
    (isInsideProvider && cockpitProfessionId ? cockpitProfessionId : undefined) ||
    radarProfessionFilter ||
    proposalProfessionFilter ||
    'tesisatci';

  const handleSharedCityChange = (city: string) => {
    setSharedCity(city);
    if (isInsideProvider) {
      setSynchronizedSelection({ city });
    }
  };

  const handleSharedDistrictChange = (district: string) => {
    setSharedDistrict(district);
    if (isInsideProvider) {
      setSynchronizedSelection({ district });
    }
  };

  const handleSharedProfessionChange = (professionId: string) => {
    setRadarProfessionFilter(professionId);
    setProposalProfessionFilter(professionId);
    if (isInsideProvider) {
      setSynchronizedSelection({ professionId });
    }
  };

  // Kullanıcı sekmeyi seçtiğinde aktif yap
  const handleSelectTab = (tabId: ReferansCockpitTab) => {
    setIsVisible(true);
    setBlinkingTab(null);
    setActiveTab(tabId);
  };

  // Defer 2nd cockpit chunk & catalog until near viewport
  useEffect(() => {
    if (isVisible) return;
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '1200px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible]);

  // Haritadaki Kartvizitleri Gör butonuna tıklandığında
  const handleNavigateToRadar = (professionId?: string) => {
    if (professionId) {
      handleSharedProfessionChange(professionId);
    }
    handleSelectTab('radar');
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Teklif Al ve Karşılaştır sekmesine veriyle geçiş köprüsü
  const handleNavigateToProposals = (
    professionId: string,
    jobIds: string[] = [],
    city?: string,
    district?: string,
  ) => {
    if (city) handleSharedCityChange(city);
    if (district) handleSharedDistrictChange(district);
    handleSharedProfessionChange(professionId);
    setProposalJobIds(jobIds);
    handleSelectTab('proposals');
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Tarife Motoruna geçiş
  const handleNavigateToTariffs = (professionId?: string) => {
    handleSelectTab('tariffs');
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // 30 saniyede bir diğer sekmelerin sırayla hafifçe yanıp sönmesi (Keşif rehberi)
  useEffect(() => {
    const CYCLE_INTERVAL_MS = 30000;
    const BLINK_DURATION_MS = 1400;

    let timeoutId: NodeJS.Timeout | null = null;
    let endTimeoutId: NodeJS.Timeout | null = null;
    let blinkIndex = 0;

    const runBlink = () => {
      if (isPausedRef.current) return;
      const otherTabs = REFERANS_TABS.map((t) => t.id).filter((id) => id !== activeTabRef.current);
      if (otherTabs.length === 0) return;

      const target = otherTabs[blinkIndex % otherTabs.length];
      blinkIndex++;
      setBlinkingTab(target);

      endTimeoutId = setTimeout(() => {
        setBlinkingTab(null);
      }, BLINK_DURATION_MS);
    };

    const intervalTimer = setInterval(runBlink, CYCLE_INTERVAL_MS);

    return () => {
      clearInterval(intervalTimer);
      if (timeoutId) clearTimeout(timeoutId);
      if (endTimeoutId) clearTimeout(endTimeoutId);
      setBlinkingTab(null);
    };
  }, []);

  // Hash / URL dinleyici
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#referans-section' || hash === '#referans-radar') {
        handleSelectTab('radar');
      } else if (hash === '#is-kovani') {
        handleSelectTab('kovan');
      } else if (
        hash === '#mesleki-ucretler-section' ||
        hash === '#tarife-section' ||
        hash === '#meslek-ucretleri'
      ) {
        handleSelectTab('tariffs');
      } else if (
        hash === '#teklif-al-section' ||
        hash === '#teklif-al' ||
        hash === '#teklif-karsilastir' ||
        hash === '#proposals'
      ) {
        handleSelectTab('proposals');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Global Link dinleyici
  useEffect(() => {
    const handleCustomScroll = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest('a');
      if (!target) return;
      const href = target.getAttribute('href');
      if (href === '#referans-section' || href === '#referans-radar') {
        handleSelectTab('radar');
      } else if (href === '#is-kovani') {
        handleSelectTab('kovan');
      } else if (
        href === '#mesleki-ucretler-section' ||
        hashMatchesTariffs(href)
      ) {
        handleSelectTab('tariffs');
      } else if (
        href === '#teklif-al-section' ||
        href === '#teklif-al' ||
        href === '#teklif-karsilastir'
      ) {
        handleSelectTab('proposals');
      }
    };

    function hashMatchesTariffs(href: string | null) {
      return href === '#tarife-section' || href === '#meslek-ucretleri';
    }

    document.addEventListener('click', handleCustomScroll);
    return () => document.removeEventListener('click', handleCustomScroll);
  }, []);

  return (
    <div id="referans-cockpit-container" ref={containerRef} className="relative w-full scroll-mt-24">
      {/* ========================================================================= */}
      {/* 1. ÜST SEGMENTED SEKME ÇUBUĞU (3'LÜ YAN YANA DÜZEN — KOKPİT STANDARDI)     */}
      {/* ========================================================================= */}
      <div className={cn("mx-auto w-full px-5 lg:px-8 pt-0 pb-1 space-y-2", GC_PAGE_CONTAINER_CLASS)}>
        <div
          className="w-full p-2 rounded-2xl bg-slate-100/90 dark:bg-zinc-800/90 border border-slate-200/90 dark:border-zinc-700/80 shadow-xs backdrop-blur-md"
          onMouseEnter={() => {
            isPausedRef.current = true;
          }}
          onMouseLeave={() => {
            isPausedRef.current = false;
          }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-2">
            {REFERANS_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              const isBlinking = blinkingTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectTab(tab.id)}
                  className={cn(
                    'group relative flex items-center justify-between gap-1.5 sm:gap-2 py-2.5 sm:py-3 px-3 sm:px-4 rounded-xl text-xs sm:text-[13.5px] font-bold transition-all duration-300 cursor-pointer select-none text-left min-w-0',
                    isActive
                      ? cn('bg-white dark:bg-zinc-900 border-2', tab.activeBorder, tab.activeGlow)
                      : isBlinking
                        ? 'bg-amber-500/10 dark:bg-amber-400/10 border-2 border-amber-500/60 dark:border-amber-400/60 text-amber-950 dark:text-amber-100 ring-2 ring-amber-500/30'
                        : 'bg-white/60 dark:bg-zinc-900/45 border border-slate-200/90 dark:border-zinc-700/70 shadow-[0_1px_2px_rgba(15,23,42,0.04)] text-slate-700 dark:text-zinc-300 hover:bg-white/95 dark:hover:bg-zinc-900/80 hover:border-slate-300 dark:hover:border-zinc-600 hover:text-slate-950 dark:hover:text-white',
                  )}
                >
                  <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span
                      className={cn(
                        'w-2 h-2 rounded-full shrink-0 transition-opacity',
                        isActive || isBlinking ? cn(tab.dotColor, 'opacity-100 animate-pulse') : 'bg-slate-400 opacity-50 group-hover:opacity-80',
                      )}
                    />
                    <div
                      className={cn(
                        'w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-105',
                        isActive ? tab.iconBg : 'bg-slate-200/60 dark:bg-zinc-800/60',
                      )}
                    >
                      <tab.Icon
                        className={cn(
                          'w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors',
                          isActive ? tab.iconColor : 'text-slate-500 dark:text-zinc-400 group-hover:text-slate-800 dark:group-hover:text-zinc-200',
                        )}
                      />
                    </div>
                    <span className="truncate tracking-tight font-extrabold text-[12.5px] sm:text-[13.5px]">
                      {tab.title}
                    </span>
                  </div>

                  <span
                    className={cn(
                      'text-[9px] sm:text-[9.5px] uppercase font-black tracking-wider px-2 py-0.5 rounded-full shrink-0 transition-all border',
                      isActive
                        ? cn(tab.badgeActiveStyle, 'border-transparent')
                        : 'bg-slate-200/60 dark:bg-zinc-800/60 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700',
                    )}
                  >
                    {tab.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. AKTİF SEKME İÇERİĞİ                                                    */}
      {/* ========================================================================= */}
      <div className="relative w-full">
        {!isVisible ? (
          <ReferansTabSkeleton label="Benim Referansım hazırlanıyor..." />
        ) : (
          <>
            {activeTab === 'radar' && (
              <HomeReferansimRadarSection
                fold={true}
                externalProfessionFilter={currentProfessionId}
                initialCity={currentCity}
                initialDistrict={currentDistrict}
                initialProfessionId={currentProfessionId}
                onCityChange={handleSharedCityChange}
                onDistrictChange={handleSharedDistrictChange}
                onProfessionChange={handleSharedProfessionChange}
              />
            )}
            {activeTab === 'kovan' && (
              <HomeIsKovaniSection
                initialCity={currentCity}
                initialDistrict={currentDistrict}
                initialProfessionId={currentProfessionId}
                initialJobIds={proposalJobIds}
                onCityChange={handleSharedCityChange}
                onDistrictChange={handleSharedDistrictChange}
                onProfessionChange={handleSharedProfessionChange}
              />
            )}
            {activeTab === 'tariffs' && (
              <HomeProfessionalTariffsSection
                initialCity={currentCity}
                initialDistrict={currentDistrict}
                initialProfessionId={currentProfessionId}
                onCityChange={handleSharedCityChange}
                onDistrictChange={handleSharedDistrictChange}
                onProfessionChange={handleSharedProfessionChange}
                onNavigateToRadar={handleNavigateToRadar}
                onNavigateToProposals={handleNavigateToProposals}
              />
            )}
            {activeTab === 'proposals' && (
              <HomeRequestProposalSection
                initialCity={currentCity}
                initialDistrict={currentDistrict}
                initialProfessionId={currentProfessionId}
                initialJobIds={proposalJobIds}
                onCityChange={handleSharedCityChange}
                onDistrictChange={handleSharedDistrictChange}
                onProfessionChange={handleSharedProfessionChange}
                onNavigateToRadar={handleNavigateToRadar}
                onNavigateToTariffs={handleNavigateToTariffs}
              />
            )}
          </>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 3. ALT BİLGİLENDİRME VE AYLIK GÜNCELLEME ONAY SATIRI (KOKPİT STANDARDI)  */}
      {/* ========================================================================= */}
      <div className={cn("mx-auto w-full px-5 lg:px-8 pt-3 pb-0", GC_PAGE_CONTAINER_CLASS)}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-2 text-[11.5px] text-muted-foreground font-medium">
          <div className="flex items-center gap-1.5 truncate">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="truncate">
              {activeTab === 'radar' && 'Bireysel kullanıcılar için doğrudan hizmet ve teklif alma • Esnaf ve işletmeler için yerel iş paslaşma ağı'}
              {activeTab === 'kovan' && 'Müşteriler işini kovana bırakır • Bölgedeki esnaf açık işleri haritada görür ve iletişim talebi gönderir'}
              {activeTab === 'tariffs' && '81 il ve ilçede meslek odaları, TBB, TÜRMOB ve TESK 2026 güncel hizmet ücret tarifelerini hesaplayın'}
              {activeTab === 'proposals' && 'Bölgenizdeki esnaf ve uzmanlardan fiyat teklifi alın ve karşılaştırın'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>{getRegulatoryBadgeText()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
