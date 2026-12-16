'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Briefcase, 
  Users2, 
  Store, 
  Wrench,
  Sparkles, 
  ArrowUpRight 
} from 'lucide-react';
import { PlatformHero } from '@/components/girisimco/hero/PlatformHero';
import { useHeroStats } from '@/features/home/hooks/use-hero-stats';
import { HomeMarketSection } from '@/components/girisimco/home/HomeMarketSection';
import { HomeUnifiedCockpitSection } from '@/components/girisimco/home/HomeUnifiedCockpitSection';
import { HomeGirisimbeeReferansSection } from '@/components/girisimco/home/HomeGirisimbeeReferansSection';
import { UnifiedCockpitProvider } from '@/features/common/context/UnifiedCockpitContext';
import { HomeTrendBusinessIdeasSection } from '@/components/girisimco/home/HomeTrendBusinessIdeasSection';
import { HomeFullPageDeck, HomeSceneSlide } from '@/components/girisimco/home/HomeFullPageDeck';
import {
  GC_PAGE_CONTAINER_CLASS,
  GC_BENTO_TITLE_SIZE_CLASS,
  GC_BENTO_DESC_SIZE_CLASS,
} from '@/components/girisimco/home/layout-scale.config';
import { cn } from '@/lib/utils';

export function PlatformHome() {
  const { counts, isLoading } = useHeroStats();

  return (
    <HomeFullPageDeck className="gc-header-offset relative bg-slate-50/50 dark:bg-background">
        
        {/* ========================================================================= */}
        {/* 1. EKRAN / HERO BÖLÜMÜ (STANDART 1280PX GRID İLE MÜKEMMEL HİZALANMIŞ)     */}
        {/* ========================================================================= */}
        <HomeSceneSlide index={0} sceneId="hero">
        <div id="hero-section" className="relative min-h-[calc(100dvh-var(--gc-header-height,3.75rem))] flex flex-col justify-between overflow-hidden py-6 sm:py-8 lg:py-10">
          
          {/* ARKA PLAN RENK IŞIMALARI (GPU DOSTU RADIAL GRADIENT MESH — 60FPS KAYDIRMA) */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
            {/* Sol Üst Kehribar Glow */}
            <div 
              className="absolute -top-44 left-1/4 w-[760px] h-[760px] rounded-full" 
              style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.11) 0%, rgba(251,191,36,0.04) 40%, transparent 72%)' }} 
            />
            {/* Sağ Orta Mor/Mavi Glow */}
            <div 
              className="absolute top-1/4 -right-16 w-[700px] h-[700px] rounded-full" 
              style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.09) 0%, rgba(96,165,250,0.05) 42%, transparent 72%)' }} 
            />
            {/* Alt Orta Yumuşak Yeşil/Turkuaz Glow */}
            <div 
              className="absolute -bottom-24 left-1/3 w-[700px] h-[440px] rounded-full" 
              style={{ background: 'radial-gradient(circle, rgba(52,211,153,0.10) 0%, rgba(52,211,153,0.03) 45%, transparent 72%)' }} 
            />
          </div>

          {/* 1. ÜST ALAN: BÜYÜTÜLMÜŞ HERO ALANI (BAŞLIK, ÇEMBER/YÖRÜNGE, SAYAÇLAR) */}
          <div className="relative z-10 shrink-0 my-auto w-full">
            <PlatformHero className="min-h-0" />
          </div>

          {/* 2. ALT ALAN: 4'LÜ BENTO KARTLARI (TAM STANDART GRID ÇİZGİSİNE HİZALI & SOLA GÖRE ORTALANMIŞ) */}
          <div className={cn("relative z-10 mx-auto w-full px-4 sm:px-6 lg:px-8 shrink-0 mt-8 sm:mt-10 lg:mt-12 mb-3 sm:mb-5", GC_PAGE_CONTAINER_CLASS)}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Kariyer */}
              <div className="group relative overflow-hidden bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-sm hover:shadow-lg hover:border-emerald-500/40 hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col justify-between">
                <Link
                  href="/ilan/olustur?hub=career"
                  aria-label="Kariyer ve İş Fırsatları — İlan Ver"
                  className="group/create flex-1 px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-4 block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500/40"
                >
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover/create:scale-105 transition-transform duration-300"><Briefcase className="w-5 h-5" /></span>
                    <span aria-hidden className="inline-flex">
                      <ArrowUpRight className="w-4.5 h-4.5 text-zinc-400 group-hover/create:text-emerald-500 transition-transform group-hover/create:translate-x-0.5 group-hover/create:-translate-y-0.5 duration-300" />
                    </span>
                  </div>
                  <div>
                    <h4 className={cn("font-bold text-zinc-900 dark:text-zinc-100 group-hover/create:text-emerald-600 dark:group-hover/create:text-emerald-400 transition-colors duration-200", GC_BENTO_TITLE_SIZE_CLASS)}>Kariyer ve İş Fırsatları</h4>
                    <p className={cn("text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed min-h-[38px]", GC_BENTO_DESC_SIZE_CLASS)}>Yeteneklerinizi sergileyin, doğru iş fırsatlarıyla buluşun.</p>
                  </div>
                </Link>
                <Link
                  href="/is"
                  aria-label="Kariyer ve İş Fırsatları aktif ilanlarını gör"
                  className="group/browse px-5 pt-3 pb-5 sm:px-6 sm:pt-3 sm:pb-6 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[12.5px] text-zinc-400 hover:bg-emerald-50/50 dark:hover:bg-emerald-500/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500/40"
                >
                  <span className="font-semibold text-zinc-600 dark:text-zinc-300 group-hover/browse:text-emerald-600 dark:group-hover/browse:text-emerald-400 transition-colors">● {isLoading ? '—' : counts.jobs} Aktif İlan</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 opacity-0 -translate-x-1 group-hover/browse:opacity-100 group-hover/browse:translate-x-0 group-hover/browse:text-emerald-600 dark:group-hover/browse:text-emerald-400 transition-all duration-200" aria-hidden />
                </Link>
              </div>

              {/* Ortaklık ve Devir */}
              <div className="group relative overflow-hidden bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-sm hover:shadow-lg hover:border-amber-500/40 hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col justify-between">
                <Link
                  href="/ilan/olustur?hub=venture"
                  aria-label="Ortaklık ve Devir — İlan Ver"
                  className="group/create flex-1 px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-4 block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500/40"
                >
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 group-hover/create:scale-105 transition-transform duration-300"><Users2 className="w-5 h-5" /></span>
                    <span aria-hidden className="inline-flex">
                      <ArrowUpRight className="w-4.5 h-4.5 text-zinc-400 group-hover/create:text-amber-500 transition-transform group-hover/create:translate-x-0.5 group-hover/create:-translate-y-0.5 duration-300" />
                    </span>
                  </div>
                  <div>
                    <h4 className={cn("font-bold text-zinc-900 dark:text-zinc-100 group-hover/create:text-amber-600 dark:group-hover/create:text-amber-400 transition-colors duration-200", GC_BENTO_TITLE_SIZE_CLASS)}>Ortaklık ve Devir</h4>
                    <p className={cn("text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed min-h-[38px]", GC_BENTO_DESC_SIZE_CLASS)}>Ortaklık ve işletme devri fırsatlarını keşfedin veya kendi fırsatınızı yayınlayın.</p>
                  </div>
                </Link>
                <Link
                  href="/girisim-ortaklik"
                  aria-label="Ortaklık ve Devir aktif ilanlarını gör"
                  className="group/browse px-5 pt-3 pb-5 sm:px-6 sm:pt-3 sm:pb-6 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[12.5px] text-zinc-400 hover:bg-amber-50/50 dark:hover:bg-amber-500/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500/40"
                >
                  <span className="font-semibold text-zinc-600 dark:text-zinc-300 group-hover/browse:text-amber-600 dark:group-hover/browse:text-amber-400 transition-colors">● {isLoading ? '—' : counts.partners} Aktif İlan</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 opacity-0 -translate-x-1 group-hover/browse:opacity-100 group-hover/browse:translate-x-0 group-hover/browse:text-amber-600 dark:group-hover/browse:text-amber-400 transition-all duration-200" aria-hidden />
                </Link>
              </div>

              {/* Franchise ve Bayilik */}
              <div className="group relative overflow-hidden bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-sm hover:shadow-lg hover:border-rose-500/40 hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col justify-between">
                <Link
                  href="/ilan/olustur?category=franchise"
                  aria-label="Franchise ve Bayilik — İlan Ver"
                  className="group/create flex-1 px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-4 block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-500/40"
                >
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 group-hover/create:scale-105 transition-transform duration-300"><Store className="w-5 h-5" /></span>
                    <span aria-hidden className="inline-flex">
                      <ArrowUpRight className="w-4.5 h-4.5 text-zinc-400 group-hover/create:text-rose-500 transition-transform group-hover/create:translate-x-0.5 group-hover/create:-translate-y-0.5 duration-300" />
                    </span>
                  </div>
                  <div>
                    <h4 className={cn("font-bold text-zinc-900 dark:text-zinc-100 group-hover/create:text-rose-600 dark:group-hover/create:text-rose-400 transition-colors duration-200", GC_BENTO_TITLE_SIZE_CLASS)}>Franchise ve Bayilik</h4>
                    <p className={cn("text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed min-h-[38px]", GC_BENTO_DESC_SIZE_CLASS)}>Kanıtlanmış iş modelleriyle kendi işletmenizi kurun veya markanızı büyütün.</p>
                  </div>
                </Link>
                <Link
                  href="/franchise/buy"
                  aria-label="Franchise ve Bayilik aktif fırsatlarını gör"
                  className="group/browse px-5 pt-3 pb-5 sm:px-6 sm:pt-3 sm:pb-6 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[12.5px] text-zinc-400 hover:bg-rose-50/50 dark:hover:bg-rose-500/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-500/40"
                >
                  <span className="font-semibold text-zinc-600 dark:text-zinc-300 group-hover/browse:text-rose-600 dark:group-hover/browse:text-rose-400 transition-colors">● {isLoading ? '—' : counts.franchise} Aktif Fırsat</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 opacity-0 -translate-x-1 group-hover/browse:opacity-100 group-hover/browse:translate-x-0 group-hover/browse:text-rose-600 dark:group-hover/browse:text-rose-400 transition-all duration-200" aria-hidden />
                </Link>
              </div>

              {/* Ustalar ve Hizmetler */}
              <div className="group relative overflow-hidden bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 rounded-2xl shadow-sm hover:shadow-lg hover:border-indigo-500/40 hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col justify-between">
                <Link
                  href="/ilan/olustur?category=hizmetler"
                  aria-label="Ustalar ve Hizmetler — İlan Ver"
                  className="group/create flex-1 px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-4 block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500/40"
                >
                  <div className="flex items-center justify-between mb-3.5">
                    <span className="p-3 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 group-hover/create:scale-105 transition-transform duration-300">
                      <Wrench className="w-5 h-5" />
                    </span>
                    <span aria-hidden className="inline-flex">
                      <ArrowUpRight className="w-4.5 h-4.5 text-zinc-400 group-hover/create:text-indigo-500 transition-transform group-hover/create:translate-x-0.5 group-hover/create:-translate-y-0.5 duration-300" />
                    </span>
                  </div>
                  <div>
                    <h4 className={cn("font-bold text-zinc-900 dark:text-zinc-100 group-hover/create:text-indigo-600 dark:group-hover/create:text-indigo-400 transition-colors duration-200", GC_BENTO_TITLE_SIZE_CLASS)}>
                      Ustalar ve Hizmetler
                    </h4>
                    <p className={cn("text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed min-h-[38px]", GC_BENTO_DESC_SIZE_CLASS)}>
                      Temizlikten tesisata, nakliyeden tadilata aradığınız tüm yerel usta ve hizmetleri keşfedin.
                    </p>
                  </div>
                </Link>
                <Link
                  href="/kategori/hizmetler"
                  aria-label="Ustalar ve Hizmetler aktif hizmetlerini gör"
                  className="group/browse px-5 pt-3 pb-5 sm:px-6 sm:pt-3 sm:pb-6 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[12.5px] text-zinc-400 hover:bg-indigo-50/50 dark:hover:bg-indigo-500/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500/40"
                >
                  <span className="font-semibold text-zinc-600 dark:text-zinc-300 group-hover/browse:text-indigo-600 dark:group-hover/browse:text-indigo-400 transition-colors">
                    ● {isLoading ? '—' : (counts.services ?? 0)} Aktif Hizmet
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 opacity-0 -translate-x-1 group-hover/browse:opacity-100 group-hover/browse:translate-x-0 group-hover/browse:text-indigo-600 dark:group-hover/browse:text-indigo-400 transition-all duration-200" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </div>
        </HomeSceneSlide>

        {/* ========================================================================= */}
        {/* 2-5. EKRANLAR / TAM SAYFA GEÇİŞLİ KOKPİT & VİTRİN SAHNELERİ               */}
        {/* ========================================================================= */}
        <div className="relative z-10 pt-4 pb-10 sm:pb-16 lg:pt-0 lg:pb-0 overflow-hidden">
          
          {/* 2. SAYFA DOĞAL GEÇİŞLİ AMBİYANS IŞIMA KATMANI (GPU DOSTU RADIAL MESH) */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
            {/* Market Alanı / Sağ Üst: Çok Hafif Ilık Şeftali & Kehribar */}
            <div 
              className="absolute top-0 -right-16 w-[700px] h-[600px] rounded-full" 
              style={{ background: 'radial-gradient(circle, rgba(251,146,60,0.06) 0%, rgba(245,158,11,0.03) 48%, transparent 72%)' }} 
            />

            {/* Öne Çıkanlar / Sol Orta: Çok Hafif Mint & Zümrüt Yeşili */}
            <div 
              className="absolute top-[440px] -left-16 w-[680px] h-[640px] rounded-full" 
              style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.06) 0%, rgba(16,185,129,0.02) 45%, transparent 72%)' }} 
            />

            {/* Alt Bölümler: Çok Hafif Pastel Lavanta & Gök Mavisi */}
            <div 
              className="absolute bottom-10 -right-10 w-[660px] h-[600px] rounded-full" 
              style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.05) 0%, rgba(14,165,233,0.03) 45%, transparent 72%)' }} 
            />
          </div>

          {/* İÇERİK BİLEŞENLERİ (1. BİRLEŞİK KOKPİT, 2. BENİM REFERANSIM, 3. MARKET, 4. TREND & YENİ NESİL İŞ FİKİRLERİ) */}
          <UnifiedCockpitProvider>
            <div className="relative z-10 space-y-10 sm:space-y-16 lg:space-y-0">
              <HomeSceneSlide
                index={1}
                sceneId="cockpit-1"
                className="lg:min-h-[calc(100dvh-var(--gc-header-height,3.75rem))] lg:flex lg:flex-col lg:justify-center lg:py-0"
              >
                <HomeUnifiedCockpitSection />
              </HomeSceneSlide>
              <HomeSceneSlide
                index={2}
                sceneId="cockpit-2"
                className="lg:min-h-[calc(100dvh-var(--gc-header-height,3.75rem))] lg:flex lg:flex-col lg:justify-center lg:py-0"
              >
                <HomeGirisimbeeReferansSection />
              </HomeSceneSlide>
              <HomeSceneSlide
                index={3}
                sceneId="market"
                className="lg:min-h-[calc(100dvh-var(--gc-header-height,3.75rem))] lg:flex lg:flex-col lg:justify-center lg:py-4"
              >
                <HomeMarketSection />
              </HomeSceneSlide>
              <HomeSceneSlide
                index={4}
                sceneId="trend-ideas"
                className="lg:min-h-[calc(100dvh-var(--gc-header-height,3.75rem))] lg:flex lg:flex-col lg:justify-center lg:py-4"
              >
                <HomeTrendBusinessIdeasSection />
              </HomeSceneSlide>
            </div>
          </UnifiedCockpitProvider>
        </div>
      </HomeFullPageDeck>
  );
}

export default PlatformHome;
