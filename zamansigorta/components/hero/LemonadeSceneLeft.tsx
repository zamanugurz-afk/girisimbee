'use client';

import React, { useState } from 'react';

export function LemonadeSceneLeft({ className = '' }: { className?: string }) {
  const [isHouseHovered, setIsHouseHovered] = useState(false);
  const [isCoupleHovered, setIsCoupleHovered] = useState(false);
  const [isCarHovered, setIsCarHovered] = useState(false);

  return (
    <div className={`relative select-none max-w-full h-full flex items-end justify-start ${className}`} >
      {/* 1. MİMARİ EV TABANI (616/472 aspect ratio) */}
      <div className="relative max-w-full h-full aspect-[616/472]">
        
        {/* KATMAN A: 100% SİYAH-BEYAZ (VARSAYILAN) */}
        <img
          src="/images/house-custom-bnw.svg?v=17891430"
          alt="Zaman Sigorta Modern Konut ve Yaşam"
          className="w-full h-full object-contain block drop-shadow-[0_14px_28px_rgba(15,23,42,0.12)] pointer-events-none"
          width={616}
          height={472}
        />

        {/* KATMAN B: SADECE EV RENKLİ (Mouse Evin Üzerindeyken) */}
        <img
          src="/images/house-colored-only.svg?v=17891430"
          alt="Renkli Konut"
          className={`w-full h-full object-contain block absolute inset-0 transition-opacity duration-500 pointer-events-none ${
            isHouseHovered && !isCoupleHovered ? 'opacity-100' : 'opacity-0'
          }`}
          width={616}
          height={472}
        />

        {/* KATMAN C: SADECE YAŞLILAR RENKLİ (Mouse Yaşlıların Üzerindeyken) */}
        <img
          src="/images/couple-colored-only.svg?v=17891430"
          alt="Renkli Tonton Çift"
          className={`w-full h-full object-contain block absolute inset-0 transition-opacity duration-500 pointer-events-none ${
            !isHouseHovered && isCoupleHovered ? 'opacity-100' : 'opacity-0'
          }`}
          width={616}
          height={472}
        />

        {/* KATMAN D: HEM EV HEM YAŞLILAR RENKLİ */}
        <img
          src="/images/home-left-colored.svg?v=17891430"
          alt="Renkli Konut ve Yaşam"
          className={`w-full h-full object-contain block absolute inset-0 transition-opacity duration-500 pointer-events-none ${
            isHouseHovered && isCoupleHovered ? 'opacity-100' : 'opacity-0'
          }`}
          width={616}
          height={472}
        />

        {/* BACADAN ÇIKAN CANLI DUMAN PUFLARI */}
        <div className="absolute top-[20px] left-[342px] pointer-events-none">
          <svg width="60" height="90" viewBox="0 0 60 90" fill="none" className="overflow-visible">
            <style>{`
              @keyframes smokeRise1 {
                0% { opacity: 0; transform: translateY(0) scale(0.6); }
                40% { opacity: 0.65; transform: translateY(-20px) scale(0.9) translateX(3px); }
                80% { opacity: 0.35; transform: translateY(-45px) scale(1.3) translateX(8px); }
                100% { opacity: 0; transform: translateY(-65px) scale(1.6) translateX(14px); }
              }
              @keyframes smokeRise2 {
                0% { opacity: 0; transform: translateY(0) scale(0.5); }
                35% { opacity: 0.55; transform: translateY(-18px) scale(0.85) translateX(-2px); }
                75% { opacity: 0.25; transform: translateY(-40px) scale(1.2) translateX(4px); }
                100% { opacity: 0; transform: translateY(-60px) scale(1.5) translateX(10px); }
              }
            `}</style>

            <circle cx="20" cy="70" r="6" fill="#CBD5E1" opacity="0.6" style={{ animation: 'smokeRise1 4s ease-out infinite' }} />
            <circle cx="24" cy="55" r="8" fill="#E2E8F0" opacity="0.5" style={{ animation: 'smokeRise2 4.5s ease-out infinite 1.5s' }} />
            <circle cx="28" cy="40" r="10" fill="#F1F5F9" opacity="0.4" style={{ animation: 'smokeRise1 4.2s ease-out infinite 2.8s' }} />
          </svg>
        </div>

        {/* 2. TOGG T10X SUV GÖRSEL KATMANI (Pointer-Events-None: Tıklamaları engellemez) */}
        <div
          className="absolute z-10 pointer-events-none"
          style={{
            bottom: '-2.7%',
            right: '-11.5%',
            width: '110%',
            maxWidth: '680px',
          }}
        >
          <div className="relative w-full">
            {/* Siyah-Beyaz TOGG (Varsayılan) */}
            <img
              src="/images/car-togg-bnw.svg?v=17890486"
              alt="Zaman Sigorta TOGG T10X SUV (Siyah-Beyaz)"
              className={`w-full h-auto block drop-shadow-md transition-opacity duration-500 ${
                isCarHovered ? 'opacity-0' : 'opacity-100'
              }`}
              width={680}
              height={245}
            />

            {/* Kırmızı TOGG (Hover'da Parlayarak Çıkar) */}
            <img
              src="/images/car-togg-red.svg?v=17890486"
              alt="TOGG T10X SUV Anadolu Kırmızısı"
              className={`w-full h-auto block absolute inset-0 transition-all duration-500 ${
                isCarHovered
                  ? 'opacity-100 drop-shadow-[0_16px_32px_rgba(225,29,72,0.45)]'
                  : 'opacity-0'
              }`}
              width={680}
              height={245}
            />
          </div>
        </div>

        {/* ========================================================================= */}
        {/* HASSAS ETKİLEŞİM ALANLARI (HOTSPOTS - BİRBİRİNİ KESMEYEN BAĞIMSIZ BÖLGELER) */}
        {/* ========================================================================= */}

        {/* 1. YAŞLILAR & BANK HOTSPOT: Sol alt köşe (x: 0 - 20%, y: 65% - 100%) */}
        <div
          className="absolute z-40 cursor-pointer rounded-2xl pointer-events-auto"
          style={{
            left: '0%',
            bottom: '0%',
            width: '20%',
            height: '35%',
          }}
          onMouseEnter={() => setIsCoupleHovered(true)}
          onMouseLeave={() => setIsCoupleHovered(false)}
          title="Bankta Oturan Tonton Dede ve Büyükanne"
          aria-label="Tonton Dede ve Büyükanne"
        />

        {/* 2. EV HOTSPOT: Sol-orta bölge (x: 20% - 58%, y: 10% - 100%) */}
        <div
          className="absolute z-20 cursor-pointer rounded-3xl pointer-events-auto"
          style={{
            left: '20%',
            bottom: '0%',
            width: '40%',
            height: '92%',
          }}
          onMouseEnter={() => setIsHouseHovered(true)}
          onMouseLeave={() => setIsHouseHovered(false)}
          title="Zaman Sigorta Modern Konut ve Yaşam"
          aria-label="Modern Konut ve Yaşam"
        />

        {/* 3. TOGG T10X SUV HOTSPOT: Sağ alt bölge (x: 60% - 110%, y: 0% - 50%) */}
        <div
          className="absolute z-30 cursor-pointer pointer-events-auto rounded-3xl"
          style={{
            right: '-10%',
            bottom: '0%',
            width: '52%',
            height: '50%',
          }}
          onMouseEnter={() => setIsCarHovered(true)}
          onMouseLeave={() => setIsCarHovered(false)}
          title="TOGG T10X SUV (Anadolu Kırmızısı)"
          aria-label="TOGG T10X SUV"
        />

      </div>
    </div>
  );
}
