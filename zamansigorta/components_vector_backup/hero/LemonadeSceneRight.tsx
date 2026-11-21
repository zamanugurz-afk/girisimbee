'use client';

import React from 'react';

export function LemonadeSceneRight({ className = '' }: { className?: string }) {
  return (
    <div className={`relative select-none max-w-full h-full flex items-end justify-end ${className}`} >
      {/* 1. SAĞ SAĞLIK VE TIP MERKEZİ TABANI (Sol taraf ile birebir mimari bütünlük) */}
      <div className="relative max-w-full h-full aspect-[616/472]">
        <img
          src="/images/clinic-right-unified.svg"
          alt="Zaman Sigorta Özel Sağlık Merkezi ve Yaşam Alanı"
          className="w-full h-full object-contain block drop-shadow-sm pointer-events-none"
          width={616}
          height={472}
        />

        {/* BACADAN ÇIKAN CANLI DUMAN PUFLARI (Sol Ev ile Birebir Uyumlu) */}
        <div className="absolute top-[8px] right-[145px] pointer-events-none">
          <svg width="60" height="90" viewBox="0 0 60 90" fill="none" className="overflow-visible">
            <style>{`
              @keyframes clinicSmokeRise1 {
                0% { opacity: 0; transform: translateY(0) scale(0.6); }
                40% { opacity: 0.65; transform: translateY(-20px) scale(0.9) translateX(-3px); }
                80% { opacity: 0.35; transform: translateY(-45px) scale(1.3) translateX(-8px); }
                100% { opacity: 0; transform: translateY(-65px) scale(1.6) translateX(-14px); }
              }
              @keyframes clinicSmokeRise2 {
                0% { opacity: 0; transform: translateY(0) scale(0.5); }
                35% { opacity: 0.55; transform: translateY(-18px) scale(0.85) translateX(2px); }
                75% { opacity: 0.25; transform: translateY(-40px) scale(1.2) translateX(-4px); }
                100% { opacity: 0; transform: translateY(-60px) scale(1.5) translateX(-10px); }
              }
              @keyframes ambFarLightGlow {
                0%, 100% { opacity: 0.3; }
                50% { opacity: 0.65; }
              }
            `}</style>

            <circle cx="28" cy="70" r="7" fill="#CBD5E1" opacity="0.6" style={{ animation: 'clinicSmokeRise1 4s ease-out infinite' }} />
            <circle cx="24" cy="55" r="9" fill="#E2E8F0" opacity="0.5" style={{ animation: 'clinicSmokeRise2 4.5s ease-out infinite 1.5s' }} />
            <circle cx="20" cy="40" r="11" fill="#F1F5F9" opacity="0.4" style={{ animation: 'clinicSmokeRise1 4.2s ease-out infinite 2.8s' }} />
          </svg>
        </div>

        {/* AMBULANS FAR IŞIĞI HUZMESİ (Sol taraftaki Togg LED ışığı ile simetrik) */}
        <div
          className="absolute pointer-events-none"
          style={{
            bottom: '13.1%',
            left: '17.5%',
            width: '16.2%',
            height: '8.5%',
            background: 'radial-gradient(ellipse at right, rgba(254, 240, 138, 0.45) 0%, rgba(254, 240, 138, 0.15) 50%, rgba(254, 240, 138, 0) 80%)',
            transform: 'rotate(5deg)',
            animation: 'ambFarLightGlow 3s ease-in-out infinite',
          }}
        />
      </div>
    </div>
  );
}

