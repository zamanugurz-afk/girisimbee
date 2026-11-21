'use client';

import React from 'react';

export function UnifiedLivingScene({ className = '' }: { className?: string }) {
  return (
    <div className={`relative w-full max-w-[1560px] mx-auto select-none px-2 sm:px-4 ${className}`}>
      {/* Atmosferik Doğal Işıma Arka Planı */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-50/40 via-amber-50/20 to-transparent dark:from-sky-950/20 dark:via-transparent rounded-3xl -z-10 pointer-events-none" />

      <svg
        viewBox="0 0 1440 480"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto drop-shadow-sm overflow-visible"
        aria-label="Sigorta Yaşam Alanı: Ev, Araba, Park, Evcil Hayvanlar ve Sağlık Merkezi"
      >
        <defs>
          {/* Çatı Gradyanı - Sıcak Kiremit / Terrakotta */}
          <linearGradient id="roofGradUnified" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FB923C" />
            <stop offset="45%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>

          {/* Ev Duvarı Gradyanı - Krem & Fildişi */}
          <linearGradient id="houseWallGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFDF8" />
            <stop offset="100%" stopColor="#FEF3C7" />
          </linearGradient>

          {/* Sıcak Pencere Işığı */}
          <linearGradient id="warmWindow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#FACC15" />
          </linearGradient>

          {/* Gök Mavisi Cam */}
          <linearGradient id="skyGlass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="100%" stopColor="#7DD3FC" />
          </linearGradient>

          {/* Elektrikli Araba Metalik Mavi */}
          <linearGradient id="carBodyUnified" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>

          {/* Hastane Duvarı */}
          <linearGradient id="hospitalWallUnified" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F1F5F9" />
          </linearGradient>

          {/* Hastane Medikal Cam Tint */}
          <linearGradient id="hospitalGlass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#CCFBF1" />
            <stop offset="50%" stopColor="#99F6E4" />
            <stop offset="100%" stopColor="#5EEAD4" />
          </linearGradient>

          {/* Sağlık Kırmızı Haçı */}
          <linearGradient id="medCrossGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F87171" />
            <stop offset="50%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#B91C1C" />
          </linearGradient>

          {/* Botanik Ağaç Yeşili */}
          <linearGradient id="treeGradUnified" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="60%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>

          {/* Ambulans Gövdesi */}
          <linearGradient id="ambBodyUnified" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>
        </defs>

        {/* ============================================================= */}
        {/* 1. GÖKYÜZÜ, GÜNEŞLER, BULUTLAR & EKG NABIZ RİTMİ              */}
        {/* ============================================================= */}
        {/* Sol Güneş */}
        <circle cx="100" cy="70" r="36" fill="#FEF08A" opacity="0.5" />
        <circle cx="100" cy="70" r="22" fill="#FDE047" opacity="0.85" />

        {/* Sol Bulut */}
        <g className="animate-pulse" style={{ animationDuration: '6s' }}>
          <path
            d="M50 100 C 40 100, 32 108, 32 116 C 32 125, 40 132, 50 132 H 120 C 130 132, 136 124, 136 116 C 136 108, 130 101, 120 101 C 117 90, 107 82, 96 82 C 86 82, 78 88, 75 96 C 70 97, 65 98, 60 100 Z"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>

        {/* Sağ Güneş */}
        <circle cx="1340" cy="70" r="36" fill="#FEF08A" opacity="0.5" />
        <circle cx="1340" cy="70" r="22" fill="#FDE047" opacity="0.85" />

        {/* Sağ Bulut */}
        <g className="animate-pulse" style={{ animationDuration: '7s' }}>
          <path
            d="M1290 100 C 1280 100, 1272 108, 1272 116 C 1272 125, 1280 132, 1290 132 H 1360 C 1370 132, 1378 124, 1378 116 C 1378 108, 1370 101, 1360 101 C 1357 90, 1347 82, 1336 82 C 1326 82, 1318 88, 1315 96 C 1310 97, 1305 98, 1300 100 Z"
            fill="#FFFFFF"
            stroke="#CBD5E1"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>

        {/* Ortadaki Açık Gökyüzünde Süzülen EKG Sağlık & Yaşam Nabız Çizgisi */}
        <path
          d="M620 110 H670 L680 85 L692 145 L704 95 L715 110 H765"
          stroke="#10B981"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          opacity="0.65"
          strokeDasharray="6 4"
        />
        {/* Kalp Rozeti */}
        <path
          d="M740 88 C 740 78, 729 72, 722 80 C 715 72, 704 78, 704 88 C 704 101, 722 112, 722 112 C 722 112, 740 101, 740 88 Z"
          fill="#F43F5E"
          stroke="#BE123C"
          strokeWidth="1.8"
          className="animate-bounce"
          style={{ animationDuration: '3s' }}
        />

        {/* Arka Planda Birbirine Bağlanan Kasaba Silüet Çizgileri */}
        <path
          d="M360 310 V250 H410 V310 M420 310 V270 H460 V310 M980 310 V260 H1020 V310 M1030 310 V280 H1065 V310"
          stroke="#E2E8F0"
          strokeWidth="1.8"
          strokeDasharray="4 4"
        />

        {/* ============================================================= */}
        {/* 2. KESİNTİSİZ TABAN, CADDE VE KALDIRIM HATTI (y=420)           */}
        {/* ============================================================= */}
        {/* Cadde Zemin Tabanı */}
        <rect x="0" y="420" width="1440" height="55" fill="#F8FAFC" />
        <line x1="0" y1="420" x2="1440" y2="420" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
        
        {/* Yol Şerit Kesik Çizgileri */}
        <line x1="20" y1="450" x2="1420" y2="450" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="14 14" />
        <line x1="0" y1="472" x2="1440" y2="472" stroke="#CBD5E1" strokeWidth="1.5" />

        {/* ============================================================= */}
        {/* 3. SOL ALAN: MÜSTAKİL EV & YAŞAM (KONUT SİGORTASI)             */}
        {/* ============================================================= */}
        {/* Sol Bahçe Ağacı */}
        <path d="M40 340 C 40 290, 44 260, 48 225 H 58 C 62 260, 66 290, 66 340" fill="#78350F" stroke="#451A03" strokeWidth="2" />
        <circle cx="53" cy="205" r="46" fill="url(#treeGradUnified)" stroke="#065F46" strokeWidth="2.5" />
        <circle cx="30" cy="220" r="28" fill="#10B981" stroke="#065F46" strokeWidth="2" />
        <circle cx="76" cy="218" r="30" fill="#34D399" stroke="#065F46" strokeWidth="2" />

        {/* Bahçe Çiti */}
        <g id="GardenPicketFence" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round">
          <line x1="12" y1="385" x2="85" y2="385" />
          <line x1="12" y1="405" x2="85" y2="405" />
          <path d="M22 418 V375 L25 370 L28 375 V418" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.8" />
          <path d="M42 418 V375 L45 370 L48 375 V418" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.8" />
          <path d="M62 418 V375 L65 370 L68 375 V418" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.8" />
        </g>

        {/* Ev Ana Gövdesi */}
        <rect
          x="85"
          y="200"
          width="240"
          height="220"
          rx="6"
          fill="url(#houseWallGrad)"
          stroke="#1E293B"
          strokeWidth="3.5"
        />

        {/* Taş Zemin Etekliği */}
        <rect x="83" y="398" width="244" height="22" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2.5" />
        <line x1="130" y1="398" x2="130" y2="420" stroke="#94A3B8" strokeWidth="1.5" />
        <line x1="180" y1="398" x2="180" y2="420" stroke="#94A3B8" strokeWidth="1.5" />
        <line x1="230" y1="398" x2="230" y2="420" stroke="#94A3B8" strokeWidth="1.5" />
        <line x1="280" y1="398" x2="280" y2="420" stroke="#94A3B8" strokeWidth="1.5" />

        {/* Çatı Üstü Tuğla Baca */}
        <rect x="255" y="110" width="30" height="65" fill="#EA580C" stroke="#1E293B" strokeWidth="2.5" />
        <rect x="249" y="105" width="42" height="10" rx="2" fill="#C2410C" stroke="#1E293B" strokeWidth="2" />
        {/* Duman Pufu */}
        <path
          d="M265 95 C 256 84, 276 72, 268 62 C 260 52, 278 44, 270 32"
          stroke="#94A3B8"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
          strokeDasharray="4 4"
        />

        {/* Eğimli Renkli Kiremit Çatı */}
        <polygon
          points="68,208 205,95 342,208"
          fill="url(#roofGradUnified)"
          stroke="#1E293B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <line x1="120" y1="165" x2="290" y2="165" stroke="#FDBA74" strokeWidth="2" strokeLinecap="round" />
        <line x1="95" y1="188" x2="315" y2="188" stroke="#FDBA74" strokeWidth="2" strokeLinecap="round" />

        {/* Tavan Arası Yuvarlak Pencere */}
        <circle cx="205" cy="155" r="22" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
        <circle cx="205" cy="155" r="18" fill="url(#warmWindow)" stroke="#1E293B" strokeWidth="1.8" />
        <line x1="205" y1="137" x2="205" y2="173" stroke="#1E293B" strokeWidth="2" />
        <line x1="187" y1="155" x2="223" y2="155" stroke="#1E293B" strokeWidth="2" />

        {/* Üst Kat Sol Pencere ve Mavi Panjurlar */}
        <rect x="105" y="230" width="10" height="52" rx="2" fill="#0284C7" stroke="#1E293B" strokeWidth="1.8" />
        <rect x="161" y="230" width="10" height="52" rx="2" fill="#0284C7" stroke="#1E293B" strokeWidth="1.8" />
        <rect x="115" y="230" width="46" height="52" rx="3" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
        <rect x="119" y="234" width="38" height="44" rx="2" fill="url(#warmWindow)" />
        <line x1="138" y1="234" x2="138" y2="278" stroke="#1E293B" strokeWidth="1.8" />
        <line x1="119" y1="256" x2="157" y2="256" stroke="#1E293B" strokeWidth="1.8" />
        {/* Çiçek Kutusu */}
        <rect x="110" y="282" width="56" height="10" rx="2" fill="#D97706" stroke="#1E293B" strokeWidth="2" />
        <circle cx="120" cy="280" r="4" fill="#EC4899" />
        <circle cx="132" cy="279" r="4" fill="#F59E0B" />
        <circle cx="144" cy="280" r="4" fill="#EC4899" />
        <circle cx="156" cy="279" r="4" fill="#10B981" />

        {/* Alt Kat Geniş Cam Pencere */}
        <rect x="108" y="315" width="58" height="58" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
        <rect x="112" y="319" width="50" height="50" rx="2" fill="url(#skyGlass)" />
        <line x1="137" y1="319" x2="137" y2="369" stroke="#1E293B" strokeWidth="2" />
        <line x1="112" y1="344" x2="162" y2="344" stroke="#1E293B" strokeWidth="2" />
        <line x1="118" y1="325" x2="130" y2="337" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />

        {/* Ön Giriş Kapısı & Veranda */}
        <polygon points="202,285 255,285 264,295 193,295" fill="#0284C7" stroke="#1E293B" strokeWidth="2" />
        <rect x="205" y="295" width="52" height="105" rx="3" fill="#0284C7" stroke="#1E293B" strokeWidth="3" />
        <rect x="211" y="303" width="40" height="34" rx="2" fill="#E0F2FE" stroke="#1E293B" strokeWidth="1.8" />
        <circle cx="245" cy="362" r="4" fill="#F59E0B" stroke="#B45309" strokeWidth="1.5" />
        {/* Basamaklar */}
        <rect x="198" y="400" width="66" height="10" rx="2" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2" />
        <rect x="194" y="410" width="74" height="10" rx="2" fill="#94A3B8" stroke="#1E293B" strokeWidth="2" />

        {/* ============================================================= */}
        {/* 4. SOL-ORTA: ELEKTRİKLİ ARAÇ & ŞARJ ÜNİTESİ (KASKO SİGORTASI) */}
        {/* ============================================================= */}
        {/* Şarj Ünitesi (EV Wallbox) */}
        <rect x="345" y="340" width="16" height="80" rx="3" fill="#F1F5F9" stroke="#1E293B" strokeWidth="2.5" />
        <circle cx="353" cy="356" r="5" fill="#10B981" stroke="#047857" strokeWidth="1.5" />
        {/* Kıvrımlı Yeşil Şarj Kablosu */}
        <path
          d="M353 375 C 375 405, 365 418, 395 410 C 410 405, 405 385, 425 380"
          stroke="#059669"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
        />

        {/* Modern Elektrikli Araç */}
        <g id="UnifiedCar" className="transition-transform duration-300 hover:-translate-y-1">
          {/* Gövde */}
          <path
            d="M380 385 
               C 380 368, 392 360, 420 355 
               L 460 325 
               C 472 314, 495 312, 545 312 
               C 568 312, 580 326, 595 350 
               L 605 365 
               C 612 374, 612 386, 606 398 
               L 600 405 
               H 390 
               C 383 405, 380 396, 380 385 Z"
            fill="url(#carBodyUnified)"
            stroke="#1E293B"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Camlar */}
          <path
            d="M462 330 
               L 432 355 
               H 492 
               V 324 
               C 480 324, 470 326, 462 330 Z"
            fill="url(#skyGlass)"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          <path
            d="M502 324 
               V 355 
               H 568 
               L 555 324 
               C 538 324, 520 324, 502 324 Z"
            fill="url(#skyGlass)"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          <line x1="470" y1="335" x2="452" y2="350" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="520" y1="330" x2="505" y2="350" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />

          {/* Farlar */}
          <path d="M382 372 C 382 368, 388 366, 394 368 L 394 382 H 382 Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2" />
          <path d="M596 368 C 604 372, 608 380, 606 388 L 594 388 Z" fill="#FEF08A" stroke="#1E293B" strokeWidth="2" />
          <polygon points="608,374 642,362 642,402 608,388" fill="#FEF08A" opacity="0.3" />

          {/* Tekerlekler */}
          <circle cx="432" cy="414" r="29" fill="#0F172A" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="432" cy="414" r="16" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />
          <circle cx="432" cy="414" r="7" fill="#0284C7" />

          <circle cx="568" cy="414" r="29" fill="#0F172A" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="568" cy="414" r="16" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />
          <circle cx="568" cy="414" r="7" fill="#0284C7" />

          {/* Şarj Girişi */}
          <circle cx="422" cy="374" r="4.5" fill="#10B981" stroke="#047857" strokeWidth="1.5" />
        </g>

        {/* ============================================================= */}
        {/* 5. MERKEZ ALAN: "ORTASI BOŞ" AÇIK PARK, BANK & EVCİL HAYVANLAR */}
        {/* (Kullanıcı Talebi: "ortası boş olacak ama bütünleşik bir yaşam alanı") */}
        {/* ============================================================= */}
        {/* Park Yeşil Çim Tepesi / Gezinti Alanı */}
        <path
          d="M620 420 C 660 405, 760 405, 820 420 Z"
          fill="#ECFDF5"
        />

        {/* Nostaljik Şık Sokak Lambası */}
        <g id="StreetLamp">
          <rect x="655" y="320" width="6" height="100" fill="#1E293B" rx="2" />
          <polygon points="646,320 670,320 664,305 652,305" fill="#1E293B" />
          <rect x="650" y="310" width="16" height="10" rx="2" fill="#FEF08A" stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="658" cy="315" r="3" fill="#F59E0B" />
          {/* Lamba Işıma Halesi */}
          <circle cx="658" cy="315" r="18" fill="#FEF08A" opacity="0.25" />
        </g>

        {/* Park Bahçe Ahşap Dinlenme Bankı */}
        <g id="CentralParkBench">
          <rect x="675" y="375" width="55" height="6" rx="2" fill="#D97706" stroke="#1E293B" strokeWidth="1.8" />
          <rect x="675" y="384" width="55" height="6" rx="2" fill="#D97706" stroke="#1E293B" strokeWidth="1.8" />
          <rect x="672" y="393" width="60" height="6" rx="2" fill="#B45309" stroke="#1E293B" strokeWidth="1.8" />
          <path d="M678 399 V420 M726 399 V420" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
        </g>

        {/* ------------------------------------------------------------- */}
        {/* EVCİL HAYVANLAR (PETS - PATİ SİGORTASI: KÖPEK VE KEDİ)        */}
        {/* ------------------------------------------------------------- */}
        {/* Sevimli Golden Köpek (Bankın Yanında Oturuyor) */}
        <g id="ParkDog">
          {/* Gövde */}
          <ellipse cx="758" cy="392" rx="18" ry="22" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.5" />
          {/* Kafa */}
          <circle cx="755" cy="362" r="16" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.5" />
          {/* Kulaklar */}
          <path d="M742 355 C 736 362, 738 375, 744 372 Z" fill="#D97706" stroke="#1E293B" strokeWidth="2" />
          <path d="M768 355 C 774 362, 772 375, 766 372 Z" fill="#D97706" stroke="#1E293B" strokeWidth="2" />
          {/* Gözler & Burun */}
          <circle cx="750" cy="360" r="2" fill="#1E293B" />
          <circle cx="760" cy="360" r="2" fill="#1E293B" />
          <ellipse cx="755" cy="366" rx="3.5" ry="2.5" fill="#1E293B" />
          <path d="M753 370 Q 755 373 757 370" stroke="#1E293B" strokeWidth="1.5" strokeLinecap="round" />
          {/* Kırmızı Tasma */}
          <rect x="746" y="375" width="18" height="4.5" rx="2" fill="#EF4444" stroke="#1E293B" strokeWidth="1.2" />
          <circle cx="755" cy="381" r="2.5" fill="#F59E0B" />
          {/* Patiler */}
          <ellipse cx="750" cy="413" rx="5" ry="4" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="764" cy="413" rx="5" ry="4" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
        </g>

        {/* Sevimli Kedi (Köpeğin Yanında Çimlerde) */}
        <g id="ParkCat">
          {/* Kuyruk */}
          <path d="M805 408 C 814 400, 814 380, 807 376" stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          {/* Gövde */}
          <ellipse cx="788" cy="396" rx="14" ry="18" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.5" />
          {/* Kafa */}
          <circle cx="788" cy="372" r="13" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.5" />
          {/* Kulaklar */}
          <polygon points="777,364 780,350 786,362" fill="#FDA4AF" stroke="#1E293B" strokeWidth="2" />
          <polygon points="799,364 796,350 790,362" fill="#FDA4AF" stroke="#1E293B" strokeWidth="2" />
          {/* Zümrüt Gözler */}
          <circle cx="783" cy="370" r="1.8" fill="#10B981" />
          <circle cx="793" cy="370" r="1.8" fill="#10B981" />
          {/* Burun & Bıyıklar */}
          <polygon points="786,375 790,375 788,377" fill="#F43F5E" />
          <line x1="778" y1="375" x2="773" y2="374" stroke="#1E293B" strokeWidth="1" />
          <line x1="798" y1="375" x2="803" y2="374" stroke="#1E293B" strokeWidth="1" />
          {/* Mavi Tasma */}
          <rect x="781" y="383" width="14" height="3.5" rx="1.5" fill="#38BDF8" stroke="#1E293B" strokeWidth="1" />
          {/* Patiler */}
          <ellipse cx="783" cy="413" rx="4.5" ry="3.5" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="793" cy="413" rx="4.5" ry="3.5" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2" />
        </g>

        {/* Sevimli Çiçekler & Çalılar */}
        <circle cx="740" cy="416" r="3" fill="#F43F5E" />
        <circle cx="806" cy="417" r="3" fill="#F59E0B" />

        {/* ============================================================= */}
        {/* 6. SAĞ-ORTA: AMBULANS & ACİL SERVİS NAKLİ                     */}
        {/* ============================================================= */}
        <g id="UnifiedAmbulance" className="transition-transform duration-300 hover:-translate-y-1">
          {/* Tepe Çakar Lambaları */}
          <rect x="915" y="325" width="18" height="8" rx="2" fill="#3B82F6" stroke="#1E293B" strokeWidth="1.8" />
          <rect x="933" y="325" width="18" height="8" rx="2" fill="#EF4444" stroke="#1E293B" strokeWidth="1.8" />
          <line x1="910" y1="320" x2="902" y2="314" stroke="#3B82F6" strokeWidth="2" strokeLinecap="round" />
          <line x1="956" y1="320" x2="964" y2="314" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />

          {/* Ambulans Gövdesi */}
          <path
            d="M835 400 
               V 340 
               C 835 334, 840 330, 848 330 
               H 965 
               L 998 360 
               C 1005 366, 1008 376, 1008 386 
               V 408 
               H 842 
               C 838 408, 835 404, 835 400 Z"
            fill="url(#ambBodyUnified)"
            stroke="#1E293B"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Kırmızı Kuşak */}
          <path d="M835 376 H 1004 V 390 H 835 Z" fill="#EF4444" />
          {/* Kırmızı Medikal Haç */}
          <rect x="888" y="346" width="8" height="22" rx="1.5" fill="#EF4444" />
          <rect x="881" y="353" width="22" height="8" rx="1.5" fill="#EF4444" />

          {/* Ön Cam */}
          <path d="M960 340 H 968 L 994 365 H 960 Z" fill="url(#hospitalGlass)" stroke="#1E293B" strokeWidth="2" />

          {/* Ön Far */}
          <path d="M1004 388 C 1008 390, 1008 396, 1004 400 Z" fill="#FEF08A" stroke="#1E293B" strokeWidth="1.8" />
          <polygon points="1006,392 1036,382 1036,408 1006,398" fill="#FEF08A" opacity="0.3" />

          {/* Tekerlekler */}
          <circle cx="875" cy="414" r="28" fill="#0F172A" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="875" cy="414" r="16" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />
          <circle cx="875" cy="414" r="7" fill="#EF4444" />

          <circle cx="975" cy="414" r="28" fill="#0F172A" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="975" cy="414" r="16" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />
          <circle cx="975" cy="414" r="7" fill="#EF4444" />
        </g>

        {/* ============================================================= */}
        {/* 7. SAĞ ALAN: ÇAĞDAŞ HASTANE & TIP MERKEZİ (SAĞLIK SİGORTASI)  */}
        {/* ============================================================= */}
        {/* Hastane Ana Binası */}
        <rect
          x="1040"
          y="150"
          width="300"
          height="270"
          rx="8"
          fill="url(#hospitalWallUnified)"
          stroke="#1E293B"
          strokeWidth="3.5"
        />

        {/* Çatı Parapeti */}
        <rect x="1030" y="140" width="320" height="16" rx="3" fill="#0284C7" stroke="#1E293B" strokeWidth="2.5" />

        {/* Çatı Üstü Medikal Haç Kulesi */}
        <g id="UnifiedHospitalTower">
          <rect x="1150" y="80" width="70" height="60" rx="5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
          {/* Kırmızı Haç */}
          <rect x="1176" y="92" width="18" height="36" rx="2.5" fill="url(#medCrossGrad)" />
          <rect x="1167" y="101" width="36" height="18" rx="2.5" fill="url(#medCrossGrad)" />
          {/* Işıma Halesi */}
          <circle cx="1185" cy="110" r="26" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
        </g>

        {/* Tabela: "+ SAĞLIK & TIP MERKEZİ" */}
        <rect x="1075" y="170" width="230" height="26" rx="4" fill="#0284C7" stroke="#1E293B" strokeWidth="2" />
        <text x="1190" y="188" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="900" letterSpacing="1.5">
          + MEDİKAL & SAĞLIK
        </text>

        {/* Üst Kat Pencereleri */}
        <g id="UnifiedClinicWindows3">
          <rect x="1060" y="210" width="50" height="45" rx="3" fill="url(#hospitalGlass)" stroke="#1E293B" strokeWidth="2" />
          <rect x="1125" y="210" width="50" height="45" rx="3" fill="url(#hospitalGlass)" stroke="#1E293B" strokeWidth="2" />
          <rect x="1190" y="210" width="50" height="45" rx="3" fill="url(#hospitalGlass)" stroke="#1E293B" strokeWidth="2" />
          <rect x="1255" y="210" width="50" height="45" rx="3" fill="url(#hospitalGlass)" stroke="#1E293B" strokeWidth="2" />
          <line x1="1066" y1="216" x2="1078" y2="234" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <line x1="1131" y1="216" x2="1143" y2="234" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <line x1="1196" y1="216" x2="1208" y2="234" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <line x1="1261" y1="216" x2="1273" y2="234" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Orta Kat Pencereleri */}
        <g id="UnifiedClinicWindows2">
          <rect x="1060" y="270" width="50" height="45" rx="3" fill="url(#hospitalGlass)" stroke="#1E293B" strokeWidth="2" />
          <rect x="1125" y="270" width="50" height="45" rx="3" fill="url(#hospitalGlass)" stroke="#1E293B" strokeWidth="2" />
          <rect x="1190" y="270" width="50" height="45" rx="3" fill="url(#hospitalGlass)" stroke="#1E293B" strokeWidth="2" />
          <rect x="1255" y="270" width="50" height="45" rx="3" fill="url(#hospitalGlass)" stroke="#1E293B" strokeWidth="2" />
        </g>

        {/* Zemin Kat Acil Giriş Saçağı ve Kapısı */}
        <polygon points="1130,335 1230,335 1245,348 1115,348" fill="#0EA5E9" stroke="#1E293B" strokeWidth="2.5" />
        <rect x="1150" y="333" width="60" height="13" rx="2" fill="#EF4444" stroke="#1E293B" strokeWidth="1" />
        <text x="1180" y="343" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">ACİL SERVİS</text>

        <rect x="1135" y="348" width="90" height="72" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2.5" />
        <line x1="1180" y1="348" x2="1180" y2="420" stroke="#1E293B" strokeWidth="2" />
        <circle cx="1180" cy="372" r="8" fill="#FFFFFF" stroke="#EF4444" strokeWidth="1.5" />
        <path d="M1180 367 V377 M1175 372 H1185" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" />

        {/* Sağ Sağlık Parkı Ağacı */}
        <path d="M1365 420 V 300 H 1378 V 420" fill="#78350F" stroke="#451A03" strokeWidth="2" />
        <circle cx="1371" cy="265" r="42" fill="url(#treeGradUnified)" stroke="#065F46" strokeWidth="2.5" />
        <circle cx="1348" cy="285" r="26" fill="#34D399" stroke="#065F46" strokeWidth="2" />
        <circle cx="1395" cy="280" r="26" fill="#10B981" stroke="#065F46" strokeWidth="2" />
      </svg>
    </div>
  );
}
