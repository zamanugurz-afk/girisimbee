'use client';

import React from 'react';
import { LemonadeSceneLeft } from './LemonadeSceneLeft';
import { LemonadeSceneRight } from './LemonadeSceneRight';
import { InsuranceWheelCarousel } from './InsuranceWheelCarousel';
import { SkyAirplaneAnimation } from './SkyAirplaneAnimation';
import { CenterFamilyScene } from './CenterFamilyScene';


interface LemonadeHeroProps {
  onStartQuote?: (branch?: string) => void;
  onOpenHotline?: () => void;
}

export function LemonadeHero({ onStartQuote }: LemonadeHeroProps) {
  return (
    <section 
      className="relative w-full pt-20 sm:pt-28 lg:pt-[calc(10rem+2cm)] pb-0 overflow-hidden transition-colors duration-300"
      style={{
        background: 'linear-gradient(180deg, #E0F2FE 0%, #EAF4FB 30%, #F1F7FC 60%, #FAF8F2 82%, #FAF5EB 100%)'
      }}
    >
      {/* GÖKYÜZÜNDE SÜZÜLEN YOLCU UÇAĞI (Seyahat Sigortası & Canlı Gökyüzü Atmosferi) */}
      <SkyAirplaneAnimation />
      {/* ------------------------------------------------------------- */}
      {/* LEMONADE HERO ALANI (ZAMAN SİGORTA İLLÜSTRASYON & HERO ALANI) */}
      {/* Sol: Ev & Elektrikli Araç | Orta: 20+ Şirket Çarkı & CTA | Sağ: Hastane */}
      {/* ------------------------------------------------------------- */}
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        <div 
          id="lemonade-hero-flex" 
          className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-end relative h-[400px] xl:h-[430px] 2xl:h-[455px] max-h-[455px] w-full"
        >
          
          {/* KESİNTİSİZ TÜM SOKAK KALDIRIM HATTI (Birebir İllüstrasyon Uyumlu) */}
          <svg 
            id="sidewalk-overlay-svg"
            className="w-full h-full absolute inset-0 pointer-events-none z-10 hidden lg:block"
            viewBox="0 0 1640 472"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="pastelWarmSidewalkUnder" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FEFCE8" stopOpacity="0.75" />
                <stop offset="45%" stopColor="#FAF5EB" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#FAF5EB" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="sidewalkDepthShadow" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0F172A" stopOpacity="0.16" />
                <stop offset="45%" stopColor="#0F172A" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Kaldırım Altındaki Belirsiz Pastel Sarı Zemin Geçişi */}
            <rect x="0" y="439" width="1640" height="33" fill="url(#pastelWarmSidewalkUnder)" />

            {/* Kaldırım Bordür Gövdesi */}
            <rect x="0" y="424" width="1640" height="15" fill="#E2E8F0" />
            {/* Üst Zemin Çizgisi */}
            <line x1="0" y1="424" x2="1640" y2="424" stroke="#334155" strokeWidth="2" />
            {/* Alt Bordür Kenar Çizgisi */}
            <line x1="0" y1="439" x2="1640" y2="439" stroke="#334155" strokeWidth="1.8" />
            {/* 3D Bordür Alt Zemin Derinlik & Kot Farkı Gölgesi */}
            <rect x="0" y="440" width="1640" height="12" fill="url(#sidewalkDepthShadow)" />
            {/* Dikey Taş Derz Çizgileri */}
            <path d="M 45 424 L 45 439 M 95 424 L 95 439 M 145 424 L 145 439 M 195 424 L 195 439 M 245 424 L 245 439 M 295 424 L 295 439 M 345 424 L 345 439 M 395 424 L 395 439 M 445 424 L 445 439 M 495 424 L 495 439 M 545 424 L 545 439 M 595 424 L 595 439 M 645 424 L 645 439 M 695 424 L 695 439 M 745 424 L 745 439 M 795 424 L 795 439 M 845 424 L 845 439 M 895 424 L 895 439 M 945 424 L 945 439 M 995 424 L 995 439 M 1045 424 L 1045 439 M 1095 424 L 1095 439 M 1145 424 L 1145 439 M 1195 424 L 1195 439 M 1245 424 L 1245 439 M 1295 424 L 1295 439 M 1345 424 L 1345 439 M 1395 424 L 1395 439 M 1445 424 L 1445 439 M 1495 424 L 1495 439 M 1545 424 L 1545 439 M 1595 424 L 1595 439 M 1645 424 L 1645 439" stroke="#CBD5E1" strokeWidth="1.2" />
            {/* Üst Pah Işık Çizgisi */}
            <line x1="0" y1="425.5" x2="1640" y2="425.5" stroke="#FFFFFF" strokeWidth="1" opacity="0.6" />
          </svg>

          {/* SOL SÜTUN: Özel Tasarım Ev ve TOGG T10X Otomobil */}
          <div className="w-full h-full flex justify-center lg:justify-start items-end order-2 lg:order-1 relative z-20 min-w-0">
            <LemonadeSceneLeft className="h-full max-w-full" />
          </div>

          {/* ORTA SÜTUN: 20+ ŞİRKETLİ DÖNEN ÇARK (Doğal Nefes Payı ile Yukarı Konumlandırıldı) */}
          <div className="w-full shrink-0 flex items-center justify-center px-2 sm:px-4 order-1 lg:order-2 z-20 self-center -translate-y-12 sm:-translate-y-18 lg:-translate-y-28 xl:-translate-y-32">
            <div className="shrink-0 flex items-center justify-center">
              <InsuranceWheelCarousel />
            </div>
          </div>

          {/* ORTA KALDIRIM ALANI: Kaldırımda Oturan Neşeli Çocuklar & Kedi & Köpek */}
          <div 
            className="absolute left-1/2 -translate-x-1/2 z-30 pointer-events-auto hidden lg:flex justify-center items-end w-full max-w-[440px] px-2"
            style={{ bottom: 'calc(10.17% - 37px)' }}
          >
            <CenterFamilyScene />
          </div>

          {/* SAĞ SÜTUN: Modern Hastane, Sağlık Merkezi */}
          <div className="w-full h-full flex justify-center lg:justify-end items-end order-3 relative z-20 min-w-0">
            <LemonadeSceneRight className="h-full max-w-full" />
          </div>

        </div>
      </div>
    </section>
  );
}