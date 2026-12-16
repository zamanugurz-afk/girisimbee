'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { Sparkles, CheckCircle2, MapPin, Calculator, Scale, Landmark, Loader2 } from 'lucide-react';
import {
  UnifiedCockpitProvider,
  useUnifiedCockpit,
} from '@/features/common/context/UnifiedCockpitContext';
import { getRegulatoryBadgeText } from '@/features/common/config/market-version.config';
import { cn } from '@/lib/utils';
import { GC_PAGE_CONTAINER_CLASS, GC_COCKPIT_CARD_HEIGHT_CLASS } from './layout-scale.config';

function CockpitTabSkeleton({ label }: { label: string }) {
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

const HomeInvestmentRadarSection = dynamic(
  () => import('@/components/girisimco/home/HomeInvestmentRadarSection').then((m) => m.HomeInvestmentRadarSection),
  { ssr: false, loading: () => <CockpitTabSkeleton label="Lokasyon Radarı yükleniyor..." /> },
);
const HomeBusinessSetupAssistantSection = dynamic(
  () => import('@/components/girisimco/home/HomeBusinessSetupAssistantSection').then((m) => m.HomeBusinessSetupAssistantSection),
  { ssr: false, loading: () => <CockpitTabSkeleton label="İş Kurma Asistanı yükleniyor..." /> },
);
const HomeLegalAssistantSection = dynamic(
  () => import('@/components/girisimco/legal-assistant/HomeLegalAssistantSection').then((m) => m.HomeLegalAssistantSection),
  { ssr: false, loading: () => <CockpitTabSkeleton label="Resmi Başvuru Süreci yükleniyor..." /> },
);
const HomeGrantsIncentivesSection = dynamic(
  () => import('@/components/girisimco/grants-incentives/HomeGrantsIncentivesSection').then((m) => m.HomeGrantsIncentivesSection),
  { ssr: false, loading: () => <CockpitTabSkeleton label="Hibe ve Teşvik Radarı yükleniyor..." /> },
);

export type CockpitTab = 'radar' | 'assistant' | 'legal' | 'grants';

interface CockpitTabConfig {
  id: CockpitTab;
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

const COCKPIT_TABS: CockpitTabConfig[] = [
  {
    id: 'radar',
    title: 'Lokasyon Radarı',
    badge: 'CANLI',
    Icon: MapPin,
    activeBorder: 'border-amber-500/80 dark:border-amber-500/80',
    activeGlow: 'shadow-[0_0_16px_rgba(245,158,11,0.22)] ring-1 ring-amber-500/30',
    dotColor: 'bg-amber-500',
    iconBg: 'bg-amber-50 dark:bg-amber-950/60',
    iconColor: 'text-amber-600 dark:text-amber-400',
    badgeActiveStyle: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  },
  {
    id: 'assistant',
    title: 'İş Kurma Asistanı',
    badge: 'BÜTÇE',
    Icon: Calculator,
    activeBorder: 'border-sky-500/80 dark:border-sky-500/80',
    activeGlow: 'shadow-[0_0_16px_rgba(2,132,199,0.22)] ring-1 ring-sky-500/30',
    dotColor: 'bg-sky-500',
    iconBg: 'bg-sky-50 dark:bg-sky-950/60',
    iconColor: 'text-sky-600 dark:text-sky-400',
    badgeActiveStyle: 'bg-sky-500/15 text-sky-800 dark:text-sky-300',
  },
  {
    id: 'legal',
    title: 'Resmi Başvuru Süreci',
    badge: 'MEVZUAT',
    Icon: Scale,
    activeBorder: 'border-indigo-500/80 dark:border-indigo-500/80',
    activeGlow: 'shadow-[0_0_16px_rgba(99,102,241,0.22)] ring-1 ring-indigo-500/30',
    dotColor: 'bg-indigo-500',
    iconBg: 'bg-indigo-50 dark:bg-indigo-950/60',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
    badgeActiveStyle: 'bg-indigo-500/15 text-indigo-800 dark:text-indigo-300',
  },
  {
    id: 'grants',
    title: 'Hibe ve Teşvik Radarı',
    badge: 'TEŞVİK',
    Icon: Landmark,
    activeBorder: 'border-emerald-500/80 dark:border-emerald-500/80',
    activeGlow: 'shadow-[0_0_16px_rgba(16,185,129,0.22)] ring-1 ring-emerald-500/30',
    dotColor: 'bg-emerald-500',
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/60',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    badgeActiveStyle: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300',
  },
];

interface HomeUnifiedCockpitSectionProps {
  defaultTab?: CockpitTab;
}

function UnifiedCockpitInner({ defaultTab = 'radar' }: HomeUnifiedCockpitSectionProps) {
  const [activeTab, setActiveTab] = useState<CockpitTab>(defaultTab);
  const [mountedTabs, setMountedTabs] = useState<Set<CockpitTab>>(() => new Set([defaultTab]));
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { selectedCity, selectedDistrict, selectedSectorId } = useUnifiedCockpit();

  const activateTab = (tab: CockpitTab) => {
    setIsVisible(true);
    setActiveTab(tab);
    setMountedTabs((prev) => {
      if (prev.has(tab)) return prev;
      const next = new Set(prev);
      next.add(tab);
      return next;
    });
  };

  // Defer heavy cockpit bundle & radar map until near viewport (or direct anchor click)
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
      { rootMargin: '900px 0px' },
    );
    observer.observe(el);

    // Hero ilk boyama sonrası boşta ön-ısınma (kaydırma anında React mount takılmasını önler)
    const idleTimer = window.setTimeout(() => {
      setIsVisible(true);
    }, 700);

    return () => {
      observer.disconnect();
      window.clearTimeout(idleTimer);
    };
  }, [isVisible]);

  // Hash / Link dinleyici: #radar-section, #assistant-section, #legal-section veya #grants-section
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#radar-section') {
        activateTab('radar');
      } else if (hash === '#assistant-section') {
        activateTab('assistant');
      } else if (hash === '#legal-section') {
        activateTab('legal');
      } else if (hash === '#grants-section') {
        activateTab('grants');
      }
    };

    handleHashChange();

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Global event dinleyici
  useEffect(() => {
    const handleCustomScroll = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest('a');
      if (!target) return;
      const href = target.getAttribute('href');
      if (href === '#radar-section') {
        activateTab('radar');
      } else if (href === '#assistant-section') {
        activateTab('assistant');
      } else if (href === '#legal-section') {
        activateTab('legal');
      } else if (href === '#grants-section') {
        activateTab('grants');
      }
    };

    document.addEventListener('click', handleCustomScroll);
    return () => document.removeEventListener('click', handleCustomScroll);
  }, []);

  return (
    <div id="cockpit-container" ref={containerRef} className="relative w-full">
      {/* ========================================================================= */}
      {/* 1. ÜST SEGMENTED SEKME ÇUBUĞU (4'LÜ TAM GENİŞLİK — BİRLEŞİK TASARIM)      */}
      {/* ========================================================================= */}
      <div className={cn("mx-auto w-full px-5 lg:px-8 pt-4 pb-1 space-y-2", GC_PAGE_CONTAINER_CLASS)}>
        <div className="w-full p-2 rounded-2xl bg-slate-100/90 dark:bg-zinc-800/90 border border-slate-200/90 dark:border-zinc-700/80 shadow-xs backdrop-blur-md">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-2">
            {COCKPIT_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => activateTab(tab.id)}
                  className={cn(
                    'group relative flex items-center justify-between gap-1.5 py-2.5 sm:py-3 px-2.5 sm:px-3 rounded-xl text-xs sm:text-[13px] font-bold transition-all duration-300 cursor-pointer select-none text-left min-w-0',
                    isActive
                      ? cn('bg-white dark:bg-zinc-900 text-slate-950 dark:text-white border-2', tab.activeBorder, tab.activeGlow)
                      : 'bg-white/60 dark:bg-zinc-900/45 border border-slate-200/90 dark:border-zinc-700/70 shadow-[0_1px_2px_rgba(15,23,42,0.04)] text-slate-700 dark:text-zinc-300 hover:bg-white/95 dark:hover:bg-zinc-900/80 hover:border-slate-300 dark:hover:border-zinc-600 hover:text-slate-950 dark:hover:text-white',
                  )}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={cn(
                        'w-2 h-2 rounded-full shrink-0 transition-opacity',
                        isActive ? cn(tab.dotColor, 'opacity-100 animate-pulse') : 'bg-slate-400 opacity-50 group-hover:opacity-80',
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
                    <span className="truncate tracking-tight font-extrabold text-[12px] sm:text-[13px]">
                      {tab.title}
                    </span>
                  </div>

                  <span
                    className={cn(
                      'hidden xl:inline-block text-[9px] uppercase font-black tracking-wider px-1.5 py-0.5 rounded-full shrink-0 transition-all border',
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
      {/* 2. SEÇİLİ KOKPİT BİLEŞENİ (TEMBEL YÜKLEME + STATE KORUNUMLU GEÇİŞ)         */}
      {/* ========================================================================= */}
      <div className="relative w-full">
        {!isVisible ? (
          <CockpitTabSkeleton label="Girişim Kokpiti hazırlanıyor..." />
        ) : (
          <>
            {mountedTabs.has('radar') && (
              <div className={cn(activeTab === 'radar' ? 'block' : 'hidden')}>
                <HomeInvestmentRadarSection embedded />
              </div>
            )}

            {mountedTabs.has('assistant') && (
              <div className={cn(activeTab === 'assistant' ? 'block' : 'hidden')}>
                <HomeBusinessSetupAssistantSection embedded />
              </div>
            )}

            {mountedTabs.has('legal') && (
              <div className={cn(activeTab === 'legal' ? 'block' : 'hidden')}>
                <HomeLegalAssistantSection embedded />
              </div>
            )}

            {mountedTabs.has('grants') && (
              <div className={cn(activeTab === 'grants' ? 'block' : 'hidden')}>
                <HomeGrantsIncentivesSection embedded />
              </div>
            )}
          </>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 3. ALT BİLGİLENDİRME & AYLIK GÜNCELLEME ONAY SATIRI                      */}
      {/* ========================================================================= */}
      <div className={cn("mx-auto w-full px-5 lg:px-8 pt-3 pb-0", GC_PAGE_CONTAINER_CLASS)}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-2 text-[11.5px] text-muted-foreground font-medium">
          <div className="flex items-center gap-1.5 truncate">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="truncate">
              {activeTab === 'radar' && 'Harita üzerinden rakip yoğunluğunu ve demografiyi analiz edin'}
              {activeTab === 'assistant' && '33 sektörde m², kira, demirbaş maliyeti ve başabaş ciro simülasyonu'}
              {activeTab === 'legal' && 'Resmi kurum izinleri, evrak kontrol listeleri ve 2026 harçlarını inceleyin'}
              {activeTab === 'grants' && 'KOSGEB hibeleri, NACE kodları, genç girişimci vergi muafiyeti ve SGK teşviklerini hesaplayın'}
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

export function HomeUnifiedCockpitSection(props: HomeUnifiedCockpitSectionProps) {
  const { isInsideProvider } = useUnifiedCockpit();
  if (isInsideProvider) {
    return <UnifiedCockpitInner {...props} />;
  }
  return (
    <UnifiedCockpitProvider>
      <UnifiedCockpitInner {...props} />
    </UnifiedCockpitProvider>
  );
}

export default HomeUnifiedCockpitSection;
