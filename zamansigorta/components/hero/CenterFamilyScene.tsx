'use client';

import React, { useState } from 'react';

export function CenterFamilyScene({ className = '' }: { className?: string }) {
  const [isHovered, setIsHovered] = useState(false);

  // Renk Paleti Geçişleri:
  // Normalde: #FFFFFF, #334155, #1E293B, #94A3B8 (Siyah-Beyaz Line Art)
  // Hover'da: Sevimli, sıcak ve canlı çocuk & evcil hayvan renkleri
  const skinFill = isHovered ? '#FEF3C7' : '#FFFFFF';
  const catBodyFill = isHovered ? '#F59E0B' : '#FFFFFF';
  const catTailFill = isHovered ? '#D97706' : '#1E293B';
  const catEarFill = isHovered ? '#FDA4AF' : '#FFFFFF';
  const boyShirtFill = isHovered ? '#0284C7' : '#FFFFFF';
  const boyStripeStroke = isHovered ? '#BAE6FD' : '#94A3B8';
  const boyShortsFill = isHovered ? '#1E3A8A' : '#334155';
  const boySneakerFill = isHovered ? '#EF4444' : '#FFFFFF';
  
  const girlDressFill = isHovered ? '#FB7185' : '#FFFFFF';
  const girlHairRibbon = isHovered ? '#06B6D4' : '#1E293B';
  const girlShoesFill = isHovered ? '#E11D48' : '#334155';
  const girlHairFill = '#1E293B';

  const dogFurFill = isHovered ? '#F59E0B' : '#FFFFFF';
  const dogEarFill = isHovered ? '#B45309' : '#F8FAFC';
  const dogTailFill = isHovered ? '#D97706' : '#1E293B';
  const dogCollarStroke = isHovered ? '#EF4444' : '#334155';
  const dogTagFill = isHovered ? '#FACC15' : '#F1F5F9';

  return (
    <div 
      className={`relative select-none flex items-end justify-center pointer-events-auto cursor-pointer group transition-transform duration-300 ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      title="Neşeli Çocuklar & Sevimli Evcil Dostlar"
    >
      <style>{`
        /* KÖPEK KUYRUĞU DOĞAL SALLANMA ANİMASYONU */
        @keyframes dogTailWagAnim {
          0%, 100% {
            transform: rotate(-6deg);
          }
          50% {
            transform: rotate(12deg);
          }
        }

        /* KEDİ KUYRUK KIVRILMA ANİMASYONU */
        @keyframes catTailSwayAnim {
          0%, 100% {
            transform: rotate(0deg);
          }
          50% {
            transform: rotate(-10deg);
          }
        }

        .dog-tail-wag {
          transform-origin: 342px 93px;
          animation: dogTailWagAnim 1.2s ease-in-out infinite;
        }

        .cat-tail-sway {
          transform-origin: 75px 95px;
          animation: catTailSwayAnim 3.2s ease-in-out infinite;
        }
      `}</style>

      <svg
        width="440"
        height="137"
        viewBox="0 0 440 137"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto max-w-[440px] drop-shadow-[0_8px_16px_rgba(15,23,42,0.10)] overflow-visible transition-all duration-500"
        aria-label="Kaldırımda Oturan Neşeli Çocuklar ve Evcil Hayvanlar"
      >
        <defs>
          <radialGradient id="curbContactShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0F172A" stopOpacity="0.22" />
            <stop offset="60%" stopColor="#0F172A" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* 1. ZEMİN TEMAS GÖLGELERİ (Birbirine Yanaştırılmış Grup) */}
        <ellipse cx="134" cy="101" rx="14" ry="3.5" fill="url(#curbContactShadow)" />
        <ellipse cx="185" cy="101" rx="20" ry="4" fill="url(#curbContactShadow)" />
        <ellipse cx="243" cy="101" rx="20" ry="4" fill="url(#curbContactShadow)" />
        <ellipse cx="296" cy="101" rx="16" ry="3.5" fill="url(#curbContactShadow)" />

        {/* 2. EVCİL DOST 1: KEDİ (ERKEK ÇOCUĞUN HEMEN YANINDA) */}
        <g id="sidewalkCat" transform="translate(68, 0)" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="transition-all duration-500">
          {/* Kuyruk */}
          <g className="cat-tail-sway">
            <path d="M 75 95 C 83 94, 87 86, 84 78 C 83 76, 80 77, 81 79 C 83 84, 80 91, 76 93" fill={catTailFill} strokeWidth="0.8" className="transition-colors duration-500" />
          </g>

          {/* Kedi Gövdesi */}
          <path d="M 58 99 C 56 86, 60 76, 66 76 C 72 76, 76 86, 74 99 Z" fill={catBodyFill} strokeWidth="1.7" className="transition-colors duration-500" />
          {/* Ön Patiler */}
          <line x1="63" y1="88" x2="63" y2="100" strokeWidth="1.5" />
          <line x1="68" y1="88" x2="68" y2="100" strokeWidth="1.5" />

          {/* Kedi Baş & Kulaklar */}
          <circle cx="66" cy="70" r="7" fill={catBodyFill} strokeWidth="1.6" className="transition-colors duration-500" />
          <polygon points="60,66 58,58 64,63" fill={catEarFill} strokeWidth="1.3" className="transition-colors duration-500" />
          <polygon points="72,66 74,58 68,63" fill={catEarFill} strokeWidth="1.3" className="transition-colors duration-500" />
          {/* Gözler, Burun ve Bıyıklar */}
          <circle cx="63.5" cy="69.5" r="1" fill={isHovered ? '#059669' : '#1E293B'} />
          <circle cx="68.5" cy="69.5" r="1" fill={isHovered ? '#059669' : '#1E293B'} />
          <polygon points="65.5,72 66.5,72 66,73" fill={isHovered ? '#FDA4AF' : '#1E293B'} />
          <line x1="58" y1="71" x2="62" y2="71.5" strokeWidth="0.8" />
          <line x1="74" y1="71" x2="70" y2="71.5" strokeWidth="0.8" />
        </g>

        {/* 3. ÇOCUKLAR - 1: KALDIRIMDA OTURAN ERKEK ÇOCUK (RESİM 1 SÜRÜCÜ BİREBİR EDİTÖRYAL ÇİZGİ TARZI) */}
        <g id="curbSittingBoy" transform="translate(114, 0)" strokeLinecap="round" strokeLinejoin="round" className="transition-all duration-500">
          
          {/* Bacaklar & Sneakers */}
          <path d="M 58 87 C 57 93, 56 100, 56 104 L 64 104 C 65 100, 66 93, 66 87 Z" fill={skinFill} stroke="#1E293B" strokeWidth="1.6" className="transition-colors duration-500" />
          <path d="M 56 104 L 57 117 L 63 117 L 64 104 Z" fill={skinFill} stroke="#1E293B" strokeWidth="1.6" className="transition-colors duration-500" />
          <line x1="57" y1="115" x2="63" y2="115" stroke="#94A3B8" strokeWidth="1" />
          <path d="M 52 123 C 51 119, 55 117, 60 117 L 65 117 C 68 119, 70 121, 70 123 L 52 123 Z" fill={boySneakerFill} stroke="#1E293B" strokeWidth="1.5" className="transition-colors duration-500" />
          <rect x="51" y="123" width="20" height="3.5" rx="1.2" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.3" />
          <line x1="56" y1="119" x2="61" y2="119" stroke="#1E293B" strokeWidth="0.9" />

          <path d="M 72 87 C 72 93, 73 100, 73 104 L 81 104 C 81 100, 80 93, 80 87 Z" fill={skinFill} stroke="#1E293B" strokeWidth="1.6" className="transition-colors duration-500" />
          <path d="M 73 104 L 74 117 L 80 117 L 81 104 Z" fill={skinFill} stroke="#1E293B" strokeWidth="1.6" className="transition-colors duration-500" />
          <line x1="74" y1="115" x2="80" y2="115" stroke="#94A3B8" strokeWidth="1" />
          <path d="M 70 123 C 69 119, 73 117, 78 117 L 83 117 C 86 119, 88 121, 88 123 L 70 123 Z" fill={boySneakerFill} stroke="#1E293B" strokeWidth="1.5" className="transition-colors duration-500" />
          <rect x="69" y="123" width="20" height="3.5" rx="1.2" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.3" />
          <line x1="74" y1="119" x2="79" y2="119" stroke="#1E293B" strokeWidth="0.9" />

          {/* Şort */}
          <path d="M 54 78 L 52 92 C 52 94, 67 95, 69 93 L 69 85 L 70 85 L 70 93 C 72 95, 87 94, 87 92 L 85 78 Z" fill={boyShortsFill} stroke="#1E293B" strokeWidth="1.8" className="transition-colors duration-500" />

          {/* Polo Tişört (Sürücü Modeli) */}
          <path d="M 54 51 L 53 79 L 84 79 L 83 51 Z" fill={boyShirtFill} stroke="#1E293B" strokeWidth="1.8" className="transition-colors duration-500" />
          <line x1="53.5" y1="60" x2="83.5" y2="60" stroke={boyStripeStroke} strokeWidth="1.3" />
          <line x1="53" y1="68" x2="84" y2="68" stroke={boyStripeStroke} strokeWidth="1.3" />

          {/* Kollar & Manşetler */}
          <path d="M 54 51 L 46 62 L 53 64 L 56 53" fill={boyShirtFill} stroke="#1E293B" strokeWidth="1.6" className="transition-colors duration-500" />
          <path d="M 48 63 C 46 72, 48 81, 53 87" fill="none" stroke="#1E293B" strokeWidth="2.8" />
          <path d="M 48 63 C 46 72, 48 81, 53 87" fill="none" stroke={skinFill} strokeWidth="1.6" className="transition-colors duration-500" />
          <circle cx="53.5" cy="88" r="2.2" fill={skinFill} stroke="#1E293B" strokeWidth="1.2" className="transition-colors duration-500" />

          <path d="M 83 51 L 91 62 L 84 64 L 81 53" fill={boyShirtFill} stroke="#1E293B" strokeWidth="1.6" className="transition-colors duration-500" />
          <path d="M 89 63 C 91 72, 89 81, 84 87" fill="none" stroke="#1E293B" strokeWidth="2.8" />
          <path d="M 89 63 C 91 72, 89 81, 84 87" fill="none" stroke={skinFill} strokeWidth="1.6" className="transition-colors duration-500" />
          <circle cx="83.5" cy="88" r="2.2" fill={skinFill} stroke="#1E293B" strokeWidth="1.2" className="transition-colors duration-500" />

          {/* Doğal Boyun ve V-Polo Yaka (Resim 1 Sürücü Kesimi) */}
          <path d="M 64 43 L 64 50 L 73 50 L 73 43" fill={skinFill} stroke="#1E293B" strokeWidth="1.6" className="transition-colors duration-500" />
          <path d="M 61 49 L 68.5 56 L 76 49 L 73 46 L 68.5 50 L 64 46 Z" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.4" strokeLinejoin="round" />

          {/* BAŞ & PROFİL (Resim 1 Sürücü Birebir Anatomik Formu) */}
          <g id="boyHead">
            {/* Yüz & Çene (Doğal kavisli insan profili konturu) */}
            <path d="
              M 63 36
              C 62 39, 64 42, 67 42.5
              C 71 43, 74 42, 75.5 40
              C 76.5 38.5, 76.5 37, 76 35.5
              C 77.2 34.3, 77.8 32.5, 77 31
              C 76.5 30, 75.5 29, 75 26
              C 74.5 21.5, 71.5 18, 66.5 18
              C 61.5 18, 58.5 22, 58.5 27.5
              C 58.5 31.5, 61 34, 63 36 Z
            " fill={skinFill} stroke="#1E293B" strokeWidth="1.6" strokeLinejoin="round" className="transition-colors duration-500" />

            {/* Kulak */}
            <path d="M 61 31 C 59.5 31, 58.8 33, 59.8 35 C 60.8 36.5, 62.5 36, 62.8 34.5" fill={skinFill} stroke="#1E293B" strokeWidth="1.3" className="transition-colors duration-500" />
            <path d="M 60.8 32.5 C 60.3 33.3, 60.8 34.3, 61.8 34.3" fill="none" stroke="#1E293B" strokeWidth="0.8" />

            {/* Göz & Kaş (Resim 1 Sürücü Badem Gözü) */}
            <path d="M 69.5 26 Q 72 25.3 74.2 26.5" fill="none" stroke="#1E293B" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M 70.5 28.7 Q 72.8 27.7 74.8 29" fill="none" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="73" cy="29.3" r="1" fill="#1E293B" />
            <circle cx="73.3" cy="29" r="0.3" fill="#FFFFFF" />

            {/* Sevimli Burun Eğrisi */}
            <path d="M 74 28 L 76.5 31 L 74.8 32" fill="none" stroke="#1E293B" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />

            {/* Gülümseyen Dudak */}
            <path d="M 71 35.7 Q 73 36.7 74.8 35.3" fill="none" stroke="#1E293B" strokeWidth="1.3" strokeLinecap="round" />

            {/* Hacimli, Dalgalı Saç (Resim 1 Sürücü ile Birebir Çizgiler) */}
            <path d="
              M 61 30.5
              C 59 27.5, 58 20.5, 63 16
              C 67 12, 73 12, 76.5 15
              C 79.5 17.5, 80 21.5, 77 25
              C 75.5 24, 74 23, 72 23
              C 68.5 22, 65.5 24, 63.8 27
              C 63 28.5, 62 30, 61 30.5 Z
            " fill="#1E293B" stroke="#1E293B" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M 76.5 15 C 78.5 17.5, 78.5 20.5, 76.5 23.5 C 75 22, 73.5 21, 71.5 21" fill="#1E293B" stroke="#1E293B" strokeWidth="1.1" />
            <path d="M 64 16 C 68 14, 73 14, 75 17" fill="none" stroke="#94A3B8" strokeWidth="0.9" strokeLinecap="round" />
          </g>
        </g>

        {/* 4. ÇOCUKLAR - 2: KALDIRIMDA OTURAN KIZ ÇOCUK (RESİM 1 SÜRÜCÜ BİREBİR EDİTÖRYAL ÇİZGİ TARZI) */}
        <g id="curbSittingGirl" transform="translate(216, 0)" strokeLinecap="round" strokeLinejoin="round" className="transition-all duration-500">
          
          {/* Bacaklar & Mary Jane Ayakkabılar */}
          <path d="M 16 87 C 15 93, 14 100, 14 104 L 22 104 C 23 100, 24 93, 24 87 Z" fill={skinFill} stroke="#1E293B" strokeWidth="1.6" className="transition-colors duration-500" />
          <path d="M 14 104 L 15 117 L 21 117 L 22 104 Z" fill={skinFill} stroke="#1E293B" strokeWidth="1.6" className="transition-colors duration-500" />
          <line x1="15" y1="115" x2="21" y2="115" stroke="#94A3B8" strokeWidth="1" />
          <path d="M 11 123 C 11 119, 14 117, 18 117 L 23 117 C 26 119, 27 121, 27 123 L 11 123 Z" fill={girlShoesFill} stroke="#1E293B" strokeWidth="1.4" className="transition-colors duration-500" />
          <line x1="14" y1="119" x2="22" y2="119" stroke="#1E293B" strokeWidth="1.1" />
          <rect x="11" y="123" width="16" height="2.5" rx="1" fill="#334155" stroke="#1E293B" strokeWidth="1" />

          <path d="M 28 87 C 28 93, 29 100, 29 104 L 37 104 C 38 100, 37 93, 36 87 Z" fill={skinFill} stroke="#1E293B" strokeWidth="1.6" className="transition-colors duration-500" />
          <path d="M 29 104 L 30 117 L 36 117 L 37 104 Z" fill={skinFill} stroke="#1E293B" strokeWidth="1.6" className="transition-colors duration-500" />
          <line x1="30" y1="115" x2="36" y2="115" stroke="#94A3B8" strokeWidth="1" />
          <path d="M 26 123 C 26 119, 29 117, 33 117 L 38 117 C 41 119, 42 121, 42 123 L 26 123 Z" fill={girlShoesFill} stroke="#1E293B" strokeWidth="1.4" className="transition-colors duration-500" />
          <line x1="29" y1="119" x2="37" y2="119" stroke="#1E293B" strokeWidth="1.1" />
          <rect x="26" y="123" width="16" height="2.5" rx="1" fill="#334155" stroke="#1E293B" strokeWidth="1" />

          {/* Jile Elbise */}
          <path d="M 18 51 L 13 83 C 23 86, 31 86, 41 83 L 36 51 Z" fill={girlDressFill} stroke="#1E293B" strokeWidth="1.8" className="transition-colors duration-500" />
          <line x1="20" y1="51" x2="19" y2="69" stroke={isHovered ? '#BE123C' : '#334155'} strokeWidth="1.3" />
          <line x1="34" y1="51" x2="35" y2="69" stroke={isHovered ? '#BE123C' : '#334155'} strokeWidth="1.3" />
          <path d="M 22 51 C 24 54, 29 54, 31 51" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.2" />

          {/* Kollar & Karpuz Kol Manşetleri */}
          <path d="M 18 51 C 13 54, 14 61, 18 62" fill={girlDressFill} stroke="#1E293B" strokeWidth="1.5" className="transition-colors duration-500" />
          <path d="M 16 62 C 13 70, 17 77, 23 83" fill="none" stroke="#1E293B" strokeWidth="2.8" />
          <path d="M 16 62 C 13 70, 17 77, 23 83" fill="none" stroke={skinFill} strokeWidth="1.6" className="transition-colors duration-500" />
          <circle cx="24" cy="83" r="2" fill={skinFill} stroke="#1E293B" strokeWidth="1.1" className="transition-colors duration-500" />

          <path d="M 36 51 C 41 54, 40 61, 36 62" fill={girlDressFill} stroke="#1E293B" strokeWidth="1.5" className="transition-colors duration-500" />
          <path d="M 38 62 C 41 70, 37 77, 31 83" fill="none" stroke="#1E293B" strokeWidth="2.8" />
          <path d="M 38 62 C 41 70, 37 77, 31 83" fill="none" stroke={skinFill} strokeWidth="1.6" className="transition-colors duration-500" />
          <circle cx="30" cy="83" r="2" fill={skinFill} stroke="#1E293B" strokeWidth="1.1" className="transition-colors duration-500" />

          {/* Zarif Boyun */}
          <path d="M 23 43 L 23 50 L 31 50 L 31 43" fill={skinFill} stroke="#1E293B" strokeWidth="1.5" className="transition-colors duration-500" />

          {/* BAŞ & ŞIK AT KUYRUĞU (Resim 1 Kalitesinde) */}
          <g id="girlHead">
            <path d="
              M 31 36
              C 32 39, 30 42, 27 42.5
              C 23 43, 20 42, 18.5 40
              C 17.5 38.5, 17.5 37, 18 35.5
              C 16.8 34.3, 16.2 32.5, 17 31
              C 17.5 30, 18.5 29, 19 26
              C 19.5 21.5, 22.5 18, 27.5 18
              C 32.5 18, 35.5 22, 35.5 27.5
              C 35.5 31.5, 33 34, 31 36 Z
            " fill={skinFill} stroke="#1E293B" strokeWidth="1.6" strokeLinejoin="round" className="transition-colors duration-500" />

            <path d="M 33 31 C 34.5 31, 35.2 33, 34.2 35 C 33.2 36.5, 31.5 36, 31.2 34.5" fill={skinFill} stroke="#1E293B" strokeWidth="1.3" className="transition-colors duration-500" />
            <path d="M 33.2 32.5 C 33.7 33.3, 33.2 34.3, 32.2 34.3" fill="none" stroke="#1E293B" strokeWidth="0.8" />

            {/* Göz & Kaş */}
            <path d="M 24.5 26 Q 22 25.3 19.8 26.5" fill="none" stroke="#1E293B" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 23.5 28.7 Q 21.2 27.7 19.2 29" fill="none" stroke="#1E293B" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="21" cy="29.3" r="1" fill="#1E293B" />
            <circle cx="20.7" cy="29" r="0.3" fill="#FFFFFF" />

            {/* Fındık Burun */}
            <path d="M 20 28 L 17.5 31 L 19.2 32" fill="none" stroke="#1E293B" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />

            {/* Gülümseme */}
            <path d="M 23 35.7 Q 21 36.7 19.2 35.3" fill="none" stroke="#1E293B" strokeWidth="1.3" strokeLinecap="round" />

            {/* Kâkül & Saç */}
            <path d="
              M 33 30.5
              C 35 27.5, 36 20.5, 31 16
              C 27 12, 21 12, 17.5 15
              C 14.5 17.5, 14 21.5, 17 25
              C 18.5 24, 20 23, 22 23
              C 25.5 22, 28.5 24, 30.2 27
              C 31 28.5, 32 30, 33 30.5 Z
            " fill={girlHairFill} stroke="#1E293B" strokeWidth="1.4" strokeLinejoin="round" className="transition-colors duration-500" />

            {/* Havalı At Kuyruğu & Toka */}
            <ellipse cx="35" cy="20.5" rx="2.5" ry="3.5" fill={girlHairRibbon} stroke="#1E293B" strokeWidth="1.2" className="transition-colors duration-500" />
            <path d="
              M 36 19.5
              C 41 17.5, 46 20.5, 47 25.5
              C 48 30.5, 45 36.5, 43 41.5
              C 42 43.5, 39 42.5, 40 39.5
              C 42 34.5, 44 29.5, 42 25.5
              C 41 22.5, 37 21.5, 35 22.5 Z
            " fill={girlHairFill} stroke="#1E293B" strokeWidth="1.4" strokeLinejoin="round" className="transition-colors duration-500" />
          </g>
        </g>

        {/* 5. EVCİL DOST 2: SADIK KÖPEK (KIZ ÇOCUĞUN HEMEN YANINDA) */}
        <g id="sidewalkDog" transform="translate(-38, 0)" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="transition-all duration-500">
          {/* Kuyruk */}
          <g className="dog-tail-wag">
            <path d="M 342 94 C 350 92, 358 82, 354 74 C 352 73, 350 74, 351 76 C 353 82, 346 89, 342 92" fill={dogTailFill} strokeWidth="0.8" className="transition-colors duration-500" />
          </g>

          {/* Köpek Gövdesi */}
          <path d="M 324 98 C 322 83, 328 74, 336 74 C 344 74, 347 83, 345 98 Z" fill={dogFurFill} strokeWidth="1.8" className="transition-colors duration-500" />
          <line x1="328" y1="85" x2="328" y2="99" strokeWidth="1.7" />
          <line x1="335" y1="85" x2="335" y2="99" strokeWidth="1.7" />

          {/* Tasma & Künye */}
          <path d="M 327 72 L 340 72" stroke={dogCollarStroke} strokeWidth="2.4" className="transition-colors duration-500" />
          <circle cx="334" cy="74.5" r="1.3" fill={dogTagFill} stroke="#1E293B" strokeWidth="0.8" className="transition-colors duration-500" />

          {/* Köpek Baş & Kulaklar */}
          <circle cx="334" cy="64" r="8" fill={dogFurFill} strokeWidth="1.7" className="transition-colors duration-500" />
          <path d="M 328 60 C 323 61, 323 70, 326 72" fill={dogEarFill} strokeWidth="1.3" className="transition-colors duration-500" />
          <path d="M 340 60 C 345 61, 345 70, 342 72" fill={dogEarFill} strokeWidth="1.3" className="transition-colors duration-500" />
          {/* Gözler, Burun ve Neşeli Ağız */}
          <circle cx="331" cy="63" r="1.1" fill="#1E293B" />
          <circle cx="337" cy="63" r="1.1" fill="#1E293B" />
          <ellipse cx="334" cy="66" rx="1.4" ry="1" fill="#1E293B" />
          <path d="M 332.5 68.5 Q 334 70.5 335.5 68.5" stroke="#1E293B" strokeWidth="1" fill="none" />
        </g>
      </svg>
    </div>
  );
}
