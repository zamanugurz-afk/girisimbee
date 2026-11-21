'use client';

import React, { useState } from 'react';

interface AnimatedLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showBadge?: boolean;
  speed?: 'normal' | 'fast' | 'gentle';
}

export function ZamanSigortaAnimatedLogo({
  className = '',
  size = 'md',
  showBadge = true,
  speed = 'normal',
}: AnimatedLogoProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Boyut eşleştirmeleri
  const sizeMap = {
    sm: { icon: 34, text: 'text-base', sub: 'text-[9px]', badge: 'text-[8px] px-1 py-0.2', gap: 'gap-2.5' },
    md: { icon: 44, text: 'text-xl', sub: 'text-[10px]', badge: 'text-[9px] px-1.5 py-0.5', gap: 'gap-3' },
    lg: { icon: 58, text: 'text-2xl', sub: 'text-[11px]', badge: 'text-[10px] px-2 py-0.5', gap: 'gap-3.5' },
    xl: { icon: 80, text: 'text-3xl', sub: 'text-[13px]', badge: 'text-[11px] px-2.5 py-0.8', gap: 'gap-4' },
  };

  const currentSize = sizeMap[size];

  // Hız belirleme (saniye döngüsü)
  const rotationDuration = isHovered
    ? '2.5s'
    : speed === 'fast'
    ? '4s'
    : speed === 'gentle'
    ? '10s'
    : '6s';

  return (
    <div
      className={`inline-flex items-center ${currentSize.gap} select-none group cursor-pointer ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      title="Zaman Sigorta — 7/24 Kesintisiz Güvence"
    >
      {/* 2. Örnekteki Birebir Dairesel Kalkan & Saat Amblemi */}
      <div className="relative shrink-0 flex items-center justify-center">
        {/* Canlı Radar / Difüz Işıma Efekti (Pulsing Halo on Hover) */}
        <div
          className={`absolute -inset-1 rounded-full bg-sky-400/25 filter blur-xs transition-all duration-500 pointer-events-none ${
            isHovered ? 'scale-120 opacity-100 bg-sky-400/40' : 'opacity-0'
          }`}
        />

        {/* Dairesel Rozet: Beyaz Zemin + Canlı Gök Mavisi Çember + Orijinal Kalkan & Saat */}
        <img
          src="/images/zaman-shield-circle-badge.png"
          alt="Zaman Sigorta Kalkan & Saat Logosu"
          className="relative z-10 drop-shadow-xs transition-transform duration-300 group-hover:scale-105 object-contain"
          style={{ width: currentSize.icon, height: currentSize.icon }}
        />
      </div>

      {/* Tipografi ve Canlı Güvence Rozeti */}
      <div className="flex flex-col text-left">
        <div className="flex items-center tracking-tight leading-none">
          <span className={`font-black ${currentSize.text} tracking-tight text-slate-900 dark:text-white`}>
            ZAMAN
          </span>
          <span className={`font-light ml-1.5 ${currentSize.text} text-sky-600 dark:text-sky-400 tracking-wide`}>
            SİGORTA
          </span>
          <span className="ml-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
            .com
          </span>
        </div>

        <div className="flex items-center gap-1.5 mt-1">
          <span className={`font-medium ${currentSize.sub} text-zinc-500 dark:text-zinc-400 tracking-wider uppercase`}>
            Zamanında Güvence
          </span>

          {showBadge && (
            <span
              className={`inline-flex items-center gap-1 ${currentSize.badge} rounded-full font-semibold transition-all duration-300 ${
                isHovered
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
              {isHovered ? 'Hızlı Teklif Hazır' : '7/24 Aktif'}
            </span>
          )}
        </div>
      </div>

      {/* Global CSS Anahtar Kareleri (Keyframes) */}
      <style jsx>{`
        @keyframes zsSpinHand {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
