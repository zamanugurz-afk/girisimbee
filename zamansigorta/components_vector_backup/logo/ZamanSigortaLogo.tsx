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
  variant = 'full',
  theme = 'auto',
}: ZamanLogoProps) {
  // Dimension scales
  const sizeMap = {
    sm: { icon: 28, text: 'text-base', sub: 'text-[9px]', gap: 'gap-2' },
    md: { icon: 38, text: 'text-xl', sub: 'text-[10px]', gap: 'gap-3' },
    lg: { icon: 48, text: 'text-2xl', sub: 'text-[11px]', gap: 'gap-3.5' },
    xl: { icon: 64, text: 'text-3xl', sub: 'text-[13px]', gap: 'gap-4' },
  };

  const currentSize = sizeMap[size];

  // Colors
  const textColor =
    theme === 'dark'
      ? 'text-white'
      : theme === 'light'
      ? 'text-slate-900'
      : 'text-slate-900 dark:text-white';

  const subTextColor =
    theme === 'dark'
      ? 'text-cyan-400'
      : theme === 'light'
      ? 'text-cyan-600'
      : 'text-cyan-600 dark:text-cyan-400';

  return (
    <div className={`inline-flex items-center ${currentSize.gap} select-none ${className}`}>
      {/* 2. Örnekteki Birebir Dairesel Kalkan & Saat Rozeti */}
      <img
        src="/images/zaman-shield-circle-badge.png"
        alt="Zaman Sigorta Logosu"
        className="shrink-0 drop-shadow-xs transition-transform duration-300 hover:scale-105 object-contain"
        style={{ width: currentSize.icon, height: currentSize.icon }}
      />

      {/* Tipografi / İsim Alanı */}
      {variant !== 'icon-only' && (
        <div className={`flex ${variant === 'stacked' ? 'flex-col items-center text-center' : 'flex-col text-left'}`}>
          <div className="flex items-center tracking-tight leading-none">
            <span className={`font-black ${currentSize.text} tracking-tight ${textColor}`}>
              ZAMAN
            </span>
            <span className={`font-light ml-1.5 ${currentSize.text} text-sky-500 dark:text-sky-400 tracking-wide`}>
              SİGORTA
            </span>
            <span className="ml-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              .com
            </span>
          </div>
          <span className={`font-medium ${currentSize.sub} ${subTextColor} tracking-wider uppercase mt-0.5`}>
            Zamanında Güvence • 7/24
          </span>
        </div>
      )}
    </div>
  );
}
