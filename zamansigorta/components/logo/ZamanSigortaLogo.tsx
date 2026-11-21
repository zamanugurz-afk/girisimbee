'use client';

import React from 'react';

interface ZamanLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'icon-only' | 'stacked';
  theme?: 'auto' | 'light' | 'dark';
}

export function ZamanSigortaLogo({
  className = '',
  size = 'md',
}: ZamanLogoProps) {
  // Dimension scales
  const sizeMap = {
    sm: { iconH: 32, text: 'text-lg', gap: 'gap-2' },
    md: { iconH: 40, text: 'text-xl sm:text-[22px]', gap: 'gap-2.5' },
    lg: { iconH: 48, text: 'text-2xl sm:text-[25px]', gap: 'gap-3' },
    xl: { iconH: 56, text: 'text-3xl', gap: 'gap-3.5' },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`inline-flex items-center ${currentSize.gap} select-none group cursor-pointer ${className}`}>
      {/* 3D Kinetik Z-S Amblemi */}
      <img
        src="/images/logos/zmn_emblem_tight.png"
        alt="ZMN SİGORTA"
        className="shrink-0 drop-shadow-xs transition-transform duration-300 group-hover:scale-105 object-contain"
        style={{
          height: `${currentSize.iconH}px`,
          width: 'auto',
        }}
      />

      {/* Keskin Vektörel Kurumsal Tipografi */}
      <div className="flex items-baseline tracking-tight leading-none">
        <span className={`font-black ${currentSize.text} tracking-tight text-[#0B1E3F] dark:text-white leading-none`}>
          ZMN
        </span>
        <span className={`font-bold ml-1.5 ${currentSize.text} tracking-tight text-[#003781] dark:text-sky-400 leading-none`}>
          SİGORTA
        </span>
      </div>
    </div>
  );
}

export default ZamanSigortaLogo;
