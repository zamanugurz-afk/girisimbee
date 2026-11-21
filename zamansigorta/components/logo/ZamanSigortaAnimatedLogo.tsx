'use client';

import React, { useState } from 'react';

interface AnimatedLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showBadge?: boolean;
  speed?: 'normal' | 'fast' | 'gentle';
}

export function ZamanSigortaAnimatedLogo({
  className = '',
  size = 'md',
}: AnimatedLogoProps) {
  const [isHovered, setIsHovered] = useState(false);

  const sizeMap = {
    xs: { iconH: 26, text: 'text-sm', gap: 'gap-1.5' },
    sm: { iconH: 32, text: 'text-lg', gap: 'gap-2' },
    md: { iconH: 40, text: 'text-xl sm:text-[22px]', gap: 'gap-2.5' },
    lg: { iconH: 48, text: 'text-2xl sm:text-[25px]', gap: 'gap-3' },
    xl: { iconH: 56, text: 'text-3xl', gap: 'gap-3.5' },
  };

  const currentSize = sizeMap[size];

  return (
    <div
      className={`inline-flex items-center ${currentSize.gap} select-none group cursor-pointer ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      title="ZMN Sigorta"
    >
      <div className="relative shrink-0 flex items-center justify-center">
        {/* Canlı Difüz Işıma Efekti (Pulsing Halo on Hover) */}
        <div
          className={`absolute -inset-1.5 rounded-full bg-cyan-400/30 filter blur-xs transition-all duration-300 pointer-events-none ${
            isHovered ? 'scale-110 opacity-100' : 'opacity-0'
          }`}
        />

        {/* Onaylanan 3D Kinetik Z-S Amblemi */}
        <img
          src="/images/logos/zmn_emblem_tight.png"
          alt="ZMN SİGORTA"
          className="relative z-10 shrink-0 drop-shadow-xs transition-transform duration-300 group-hover:scale-105 object-contain"
          style={{
            height: `${currentSize.iconH}px`,
            width: 'auto',
          }}
        />
      </div>

      {/* Keskin Tipografi */}
      <div className="flex items-baseline tracking-tight leading-none">
        <span className={`font-black ${currentSize.text} tracking-tight text-[#0B1E3F] dark:text-white leading-none transition-colors group-hover:text-blue-900`}>
          ZMN
        </span>
        <span className={`font-bold ml-1.5 ${currentSize.text} tracking-tight text-[#003781] dark:text-sky-400 leading-none transition-colors group-hover:text-blue-700`}>
          SİGORTA
        </span>
      </div>
    </div>
  );
}

export default ZamanSigortaAnimatedLogo;
