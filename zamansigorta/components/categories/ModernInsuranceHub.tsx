'use client';

import React, { useState } from 'react';
import {
  Car,
  ShieldCheck,
  HeartPulse,
  Home,
  PiggyBank,
  ArrowRight,
  PhoneCall,
  Sparkles,
  Zap,
  CheckCircle2,
  Clock,
  Award,
  Users,
  Plane,
  HeartHandshake,
  Building2,
  Shield,
  HelpCircle,
} from 'lucide-react';

interface ModernInsuranceHubProps {
  onSelectBranch?: (branch?: string) => void;
}

const SMART_NEEDS = [
  {
    id: 'kasko-need',
    label: '🚗 Aracıma Kasko & Trafik Lazım',
    branchKey: 'kasko',
    badge: 'En Popüler',
  },
  {
    id: 'tss-need',
    label: '🏥 0 TL Farklı Özel Hastane (TSS)',
    branchKey: 'tss',
    badge: 'Avantajlı',
  },
  {
    id: 'dask-need',
    label: '🏠 Deprem (DASK) & Konut Sigortası',
    branchKey: 'dask',
    badge: 'Zorunlu',
  },
  {
    id: 'seyahat-need',
    label: '✈️ Vize İçin Seyahat Sağlık (30.000€)',
    branchKey: 'seyahat',
    badge: 'Schengen Uyumlu',
  },
  {
    id: 'bes-need',
    label: '📈 %30 Devlet Katkılı BES & Birikim',
    branchKey: 'bes',
    badge: 'Yüksek Getiri',
  },
];

export function ModernInsuranceHub({ onSelectBranch }: ModernInsuranceHubProps) {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const handleBranchClick = (branchKey: string) => {
    if (onSelectBranch) {
      onSelectBranch(branchKey);
    }
  };

  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      {/* 1. ÜST BAŞLIK ALANI (Clean, Modern Insurtech Header) */}
      <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-200/80 text-sky-700 text-xs sm:text-sm font-semibold mb-4 shadow-sm">
          <Sparkles className="w-4 h-4 text-sky-500 animate-pulse" />
          <span>AKILLI SİGORTACILIK PLATFORMU</span>
        </div>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Tüm Güvenceleriniz <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600">Tek Ekranda</span>, Saniyeler İçinde
        </h2>
        <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
          Türkiye&apos;nin lider 20+ sigorta şirketinden anında canlı teklifleri karşılaştırın, bütçenize ve ihtiyaçlarınıza en uygun poliçeyi güvenle başlatın.
        </p>
      </div>

      {/* 2. AKILLI İHTİYAÇ SEÇİCİ (Quick Need Finder Pills) */}
      <div className="mb-12 sm:mb-16">
        <div className="flex items-center justify-center gap-2 mb-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          <span>Hızlı İhtiyaç Rehberi (Tek Tıkla Teklife Ulaşın)</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {SMART_NEEDS.map((item) => (
            <button
              key={item.id}
              onClick={() => handleBranchClick(item.branchKey)}
              className="group relative inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium hover:border-sky-400 hover:text-sky-700 hover:shadow-md transition-all duration-200 cursor-pointer shadow-sm active:scale-95"
            >
              <span>{item.label}</span>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-600 group-hover:bg-sky-100 group-hover:text-sky-800 transition-colors">
                {item.badge}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-0.5 transition-all" />
            </button>
          ))}
        </div>
      </div>

      {/* 3. BENTO-GRID SİGORTA KATEGORİLERİ (4 Ana Branş Kartı) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 mb-16">
        
        {/* KART 1: OTO SİGORTALARI (GÖK MAVİSİ) */}
        <div
          onMouseEnter={() => setHoveredCard('oto')}
          onMouseLeave={() => setHoveredCard(null)}
          className="group relative bg-white rounded-3xl border border-slate-200/90 hover:border-sky-400/80 p-6 sm:p-8 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-sky-500/10 flex flex-col justify-between overflow-hidden"
        >
          {/* Arka Plan Atmosfer Gradyanı */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-sky-400/15 via-blue-500/5 to-transparent rounded-full blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-500" />
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 to-blue-600 opacity-80 group-hover:opacity-100 transition-opacity" />

          <div>
            {/* Üst Başlık & İkon */}
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600 shadow-sm group-hover:scale-105 group-hover:bg-sky-600 group-hover:text-white transition-all duration-300">
                <Car className="w-6 h-6" />
              </div>
              <span className="px-3 py-1 rounded-full bg-sky-100/70 text-sky-800 text-xs font-bold uppercase tracking-wider">
                Oto Grubu
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Kasko &amp; Zorunlu Trafik
            </h3>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              Yolda karşılaşabileceğiniz tüm risklere karşı 20+ şirketten fiyat alın; anında ikame araç ve sınırsız İMM kalkanıyla yola güvenle devam edin.
            </p>

            {/* Öne Çıkan Teminat Maddeleri */}
            <ul className="mt-6 space-y-3">
              <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <span><strong>Genişletilmiş Kasko:</strong> Kaza, çalınma, dolu, afet ve anında ikame araç temini.</span>
              </li>
              <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <span><strong>Zorunlu Trafik:</strong> Karşı tarafa ve üçüncü kişilere verilen zararlarda yasal kalkan.</span>
              </li>
              <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <span><strong>Sınırsız İMM:</strong> Trafik sigortası limitini aşan milyonluk hasarlara tam güvence.</span>
              </li>
            </ul>

            {/* Rozetler */}
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                %100 Orijinal Parça
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                7/24 Çekici &amp; Yol Yardım
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                Anında İkame Araç
              </span>
            </div>
          </div>

          {/* Alt Aksiyon Butonları */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => handleBranchClick('kasko')}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-semibold text-sm shadow-md shadow-sky-500/25 transition-all active:scale-95 cursor-pointer"
            >
              <span>Kasko Teklifi Al</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleBranchClick('trafik')}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-sky-300 text-slate-700 font-semibold text-sm transition-all active:scale-95 cursor-pointer"
            >
              <span>Trafik Sigortası</span>
            </button>
          </div>
        </div>

        {/* KART 2: SAĞLIK SİGORTALARI (ZÜMRÜT YEŞİLİ) */}
        <div
          onMouseEnter={() => setHoveredCard('saglik')}
          onMouseLeave={() => setHoveredCard(null)}
          className="group relative bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-400/80 p-6 sm:p-8 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 flex flex-col justify-between overflow-hidden"
        >
          {/* Arka Plan Atmosfer Gradyanı */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-emerald-400/15 via-teal-500/5 to-transparent rounded-full blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-500" />
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-400 to-teal-600 opacity-80 group-hover:opacity-100 transition-opacity" />

          <div>
            {/* Üst Başlık & İkon */}
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-sm group-hover:scale-105 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">
                <HeartPulse className="w-6 h-6" />
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-100/70 text-emerald-800 text-xs font-bold uppercase tracking-wider">
                Sağlık Grubu
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Tamamlayıcı &amp; Özel Sağlık
            </h3>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              SGK anlaşmalı özel hastanelerde 0 TL fark ile tedavi olun; A+ hastane ağında limitsiz yatarak ve ayakta tedavi imkanına kavuşun.
            </p>

            {/* Öne Çıkan Teminat Maddeleri */}
            <ul className="mt-6 space-y-3">
              <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Tamamlayıcı Sağlık (TSS):</strong> SGK fark ücreti ödemeden özel hastanelerde uzman muayenesi.</span>
              </li>
              <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Özel Sağlık (ÖSS):</strong> VIP hastaneler, ameliyat, oda-refakatçi ve limitsiz güvence.</span>
              </li>
              <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Aile Paketleri:</strong> Tek poliçede tüm aile bireylerine özel avantajlı indirimler.</span>
              </li>
            </ul>

            {/* Rozetler */}
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                0 TL Katkı Payı
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                A+ VIP Hastaneler
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                Yatarak + Ayakta Tedavi
              </span>
            </div>
          </div>

          {/* Alt Aksiyon Butonları */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => handleBranchClick('tss')}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-semibold text-sm shadow-md shadow-emerald-500/25 transition-all active:scale-95 cursor-pointer"
            >
              <span>TSS Teklifi Al</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleBranchClick('oss')}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-emerald-300 text-slate-700 font-semibold text-sm transition-all active:scale-95 cursor-pointer"
            >
              <span>Özel Sağlık (ÖSS)</span>
            </button>
          </div>
        </div>

        {/* KART 3: KONUT & YAŞAM SİGORTALARI (KEHRİBAR / SICAK TURUNCU) */}
        <div
          onMouseEnter={() => setHoveredCard('konut')}
          onMouseLeave={() => setHoveredCard(null)}
          className="group relative bg-white rounded-3xl border border-slate-200/90 hover:border-amber-400/80 p-6 sm:p-8 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-amber-500/10 flex flex-col justify-between overflow-hidden"
        >
          {/* Arka Plan Atmosfer Gradyanı */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-amber-400/15 via-orange-500/5 to-transparent rounded-full blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-500" />
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 to-orange-600 opacity-80 group-hover:opacity-100 transition-opacity" />

          <div>
            {/* Üst Başlık & İkon */}
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 shadow-sm group-hover:scale-105 group-hover:bg-amber-600 group-hover:text-white transition-all duration-300">
                <Home className="w-6 h-6" />
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-100/70 text-amber-800 text-xs font-bold uppercase tracking-wider">
                Konut &amp; Yaşam
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              DASK, Evim &amp; Seyahat
            </h3>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              Depremden yangına, su baskınından eşya hırsızlığına kadar evinizi tam güvenceye alın; yurt dışı seyahatlerinizde Schengen uyumlu koruma sağlayın.
            </p>

            {/* Öne Çıkan Teminat Maddeleri */}
            <ul className="mt-6 space-y-3">
              <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Zorunlu Deprem (DASK):</strong> Deprem ve doğal afet hasarlarına karşı resmi devlet güvencesi.</span>
              </li>
              <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Konut &amp; Eşya Paketi:</strong> Yangın, fırtına, su sızıntısı, izolasyon ve çilingir teminatı.</span>
              </li>
              <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Seyahat Sağlık:</strong> 30.000€ vize teminatı, bagaj kaybı ve acil tıbbi nakil kalkanı.</span>
              </li>
            </ul>

            {/* Rozetler */}
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                Resmi DASK Yetkisi
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                Eşya Güvencesi
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                30.000€ Schengen Uyumlu
              </span>
            </div>
          </div>

          {/* Alt Aksiyon Butonları */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => handleBranchClick('dask')}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-semibold text-sm shadow-md shadow-amber-500/25 transition-all active:scale-95 cursor-pointer"
            >
              <span>DASK Teklifi Al</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleBranchClick('konut')}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-amber-300 text-slate-700 font-semibold text-sm transition-all active:scale-95 cursor-pointer"
            >
              <span>Konut Sigortası</span>
            </button>
          </div>
        </div>

        {/* KART 4: GELECEK & EMEKLİLİK (İNDİGO / MOR) */}
        <div
          onMouseEnter={() => setHoveredCard('hayat')}
          onMouseLeave={() => setHoveredCard(null)}
          className="group relative bg-white rounded-3xl border border-slate-200/90 hover:border-indigo-400/80 p-6 sm:p-8 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 flex flex-col justify-between overflow-hidden"
        >
          {/* Arka Plan Atmosfer Gradyanı */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-bl from-indigo-400/15 via-purple-500/5 to-transparent rounded-full blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-500" />
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-400 to-purple-600 opacity-80 group-hover:opacity-100 transition-opacity" />

          <div>
            {/* Üst Başlık & İkon */}
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-sm group-hover:scale-105 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <PiggyBank className="w-6 h-6" />
              </div>
              <span className="px-3 py-1 rounded-full bg-indigo-100/70 text-indigo-800 text-xs font-bold uppercase tracking-wider">
                Gelecek &amp; Birikim
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Bireysel Emeklilik (BES) &amp; Kaza
            </h3>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              Her yatırdığınız tutara ek %30 Net Devlet Katkısı ile geleceğinizi büyütün; ferdi kaza ve hayat sigortasıyla sevdiklerinizin yarınlarını güvenceye alın.
            </p>

            {/* Öne Çıkan Teminat Maddeleri */}
            <ul className="mt-6 space-y-3">
              <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span><strong>Bireysel Emeklilik:</strong> %30 devlet katkısı, fon çeşitliliği ve güvenli getiri imkanı.</span>
              </li>
              <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span><strong>Ferdi Kaza Kalkanı:</strong> 7/24 kaza sonucu vefat, sürekli sakatlık ve tedavi gideri koruması.</span>
              </li>
              <li className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span><strong>Çocuk Eğitim Sigortası:</strong> Beklenmedik risklerde çocuğunuzun eğitim masrafları teminat altında.</span>
              </li>
            </ul>

            {/* Rozetler */}
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                +%30 Devlet Katkısı
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                7/24 Kaza Teminatı
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
                Eğitim Güvencesi
              </span>
            </div>
          </div>

          {/* Alt Aksiyon Butonları */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => handleBranchClick('bes')}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-semibold text-sm shadow-md shadow-indigo-500/25 transition-all active:scale-95 cursor-pointer"
            >
              <span>BES Başlat</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleBranchClick('hayat')}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-300 text-slate-700 font-semibold text-sm transition-all active:scale-95 cursor-pointer"
            >
              <span>Ferdi Kaza</span>
            </button>
          </div>
        </div>

      </div>

      {/* 4. GÜVEN & HIZ ŞERİDİ (Trust, Speed & Comparison Strip) */}
      <div className="bg-gradient-to-b from-slate-50 to-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-sky-100/80 text-sky-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm sm:text-base">2 Dakikada Canlı Teklif</h4>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                Tek bir formla 20+ şirketin en avantajlı fiyatlarını anında görün.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-100/80 text-emerald-600 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm sm:text-base">%100 Bağımsız &amp; Şeffaf</h4>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                Hiçbir şirkete bağlı olmadan yalnızca sizin çıkarınızı gözetiyoruz.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-100/80 text-indigo-600 flex items-center justify-center shrink-0">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm sm:text-base">7/24 Hasar &amp; Asistans</h4>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                Kaza ve hasar anında profesyonel danışmanlarımız daima yanınızda.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-100/80 text-amber-600 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm sm:text-base">50.000+ Mutlu Müşteri</h4>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                %98 memnuniyet oranıyla Türkiye genelinde güvenilir acentelik hizmeti.
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
