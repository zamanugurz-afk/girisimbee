'use client';

import React, { useState } from 'react';

export function LemonadeSceneRight({ className = '' }: { className?: string }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className={`relative select-none max-w-full h-full flex items-end justify-end ${className}`}>
      {/* 1. HASTANE VE SAĞLIK MERKEZİ TABANI (Hover'da Medikal Mavi ve Acil Kırmızı ile Canlanır) */}
      <div 
        className="relative max-w-full h-full aspect-[616/472] cursor-pointer pointer-events-auto group transition-transform duration-300"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        title="Modern Hastane ve Acil Sağlık Merkezi"
        aria-label="Modern Hastane ve Acil Sağlık Merkezi"
      >
        {/* Siyah-Beyaz Hastane (Varsayılan) */}
        <img
          src="/images/hospital-custom-bnw.svg?v=17891670"
          alt="Zaman Sigorta Amerikan Hastanesi ve Sağlık Merkezi (Siyah-Beyaz)"
          className={`w-full h-full object-contain object-bottom block drop-shadow-[0_14px_28px_rgba(15,23,42,0.12)] pointer-events-none transition-opacity duration-500 ${
            isHovered ? 'opacity-0' : 'opacity-100'
          }`}
          width={616}
          height={472}
        />

        {/* Renkli Hastane (Hover'da Mavi Camlar, Kırmızı Acil Tabelası ve Zümrüt Ağaçla Canlanır) */}
        <img
          src="/images/hospital-custom-colored.svg?v=17891670"
          alt="Zaman Sigorta Amerikan Hastanesi ve Acil Servis (Renkli)"
          className={`w-full h-full object-contain object-bottom block absolute inset-0 drop-shadow-[0_18px_36px_rgba(2,132,199,0.22)] pointer-events-none transition-all duration-500 ${
            isHovered ? 'opacity-100 scale-[1.008]' : 'opacity-0 scale-100'
          }`}
          width={616}
          height={472}
        />
      </div>
    </div>
  );
}
