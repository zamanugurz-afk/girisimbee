'use client';

import React from 'react';

export function LemonadeSceneLeft({ className = '' }: { className?: string }) {
  return (
    <div className={`relative select-none max-w-full h-full flex items-end justify-start ${className}`} >
      {/* 1. MİMARİ EV TABANI (Lemonade'in Gerçek home-left Çizimi - Sıcak Renkler & Gölgeler) */}
      <div className="relative max-w-full h-full aspect-[616/472]">
        <img
          src="/images/home-left-colored.svg"
          alt="Zaman Sigorta Modern Konut"
          className="w-full h-full object-contain block drop-shadow-sm pointer-events-none"
          width={616}
          height={472}
        />

        {/* BACADAN ÇIKAN CANLI DUMAN PUFLARI (Animasyonlu) */}
        <div className="absolute top-[8px] left-[155px] pointer-events-none">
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
              @keyframes pulseChargerGreen {
                0%, 100% { opacity: 0.4; transform: scale(0.9); }
                50% { opacity: 1; transform: scale(1.25); filter: drop-shadow(0 0 5px #22C55E); }
              }
              @keyframes carHeadlightGlow {
                0%, 100% { opacity: 0.45; }
                50% { opacity: 0.75; }
              }
              @keyframes catTailWag {
                0%, 100% { transform: rotate(0deg); }
                50% { transform: rotate(12deg); }
              }
            `}</style>

            <circle cx="20" cy="70" r="7" fill="#CBD5E1" opacity="0.6" style={{ animation: 'smokeRise1 4s ease-out infinite' }} />
            <circle cx="24" cy="55" r="9" fill="#E2E8F0" opacity="0.5" style={{ animation: 'smokeRise2 4.5s ease-out infinite 1.5s' }} />
            <circle cx="28" cy="40" r="11" fill="#F1F5F9" opacity="0.4" style={{ animation: 'smokeRise1 4.2s ease-out infinite 2.8s' }} />
          </svg>
        </div>

        {/* EV ŞARJ İSTASYONU YANIP SÖNEN YEŞİL LED GÖSTERGESİ */}
        <div
          className="absolute w-2.5 h-2.5 rounded-full bg-emerald-400 z-10 pointer-events-none"
          style={{
            bottom: '155px',
            right: '254px',
            animation: 'pulseChargerGreen 2s ease-in-out infinite',
            boxShadow: '0 0 8px #10B981',
          }}
        />

        {/* 2. ELEKTRİKLİ OTOMOBİL (Togg T10X - Anadolu Kırmızısı, Lale Motifli Krom Izgara & LED Farlar) */}
        {/* Lemonade'deki Birebir Pozisyonlama: bottom: -13px, right: -72px */}
        <div
          className="absolute z-20 pointer-events-none"
          style={{
            bottom: '0.56%',
            right: '-8.0%',
            width: '110%',
            maxWidth: '680px',
          }}
        >
          <div className="relative w-full">
            <img
              src="/images/car-togg-red.svg"
              alt="Zaman Sigorta Togg T10X Anadolu Kırmızısı Elektrikli Araç"
              className="w-full h-auto block drop-shadow-md"
              width={680}
              height={245}
            />

            {/* FAR IŞIĞI HUZMESİ (Togg T10X Modern LED Projektör Işığı) */}
            <div
              className="absolute pointer-events-none"
              style={{
                bottom: '48px',
                right: '35px',
                width: '120px',
                height: '45px',
                background: 'radial-gradient(ellipse at left, rgba(240, 249, 255, 0.55) 0%, rgba(186, 230, 253, 0.25) 45%, rgba(186, 230, 253, 0) 80%)',
                transform: 'rotate(-4deg)',
                animation: 'carHeadlightGlow 3s ease-in-out infinite',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
