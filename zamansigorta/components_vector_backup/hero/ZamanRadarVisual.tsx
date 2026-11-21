'use client';

import React from 'react';
import {
  Car,
  Home,
  HeartPulse,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ZamanRadarVisualProps {
  className?: string;
  onSelectNode?: (categoryId: string) => void;
}

/** 4 Ana Güvence Branşı: Araç, Konut, Sağlık, Hayat & BES */
const NODES: {
  id: string;
  label: string;
  Icon: LucideIcon;
  className: string;
  color: string;
}[] = [
  {
    id: 'arac',
    label: 'Kasko & Trafik',
    Icon: Car,
    className: 'left-1/2 top-[1%] -translate-x-1/2',
    color: '#0284C7', // Sky blue
  },
  {
    id: 'konut',
    label: 'Yuvam & DASK',
    Icon: Home,
    className: 'right-[1%] top-1/2 -translate-y-1/2',
    color: '#D97706', // Amber
  },
  {
    id: 'saglik',
    label: 'Tamamlayıcı TSS',
    Icon: HeartPulse,
    className: 'bottom-[1%] left-1/2 -translate-x-1/2',
    color: '#E11D48', // Rose
  },
  {
    id: 'hayat',
    label: 'Allianz BES & Hayat',
    Icon: ShieldCheck,
    className: 'left-[1%] top-1/2 -translate-y-1/2',
    color: '#4F46E5', // Indigo
  },
];

/**
 * Zaman Sigorta 360° Güvence Radarı
 * Girisimbee HeroNetworkVisual mimarisiyle birebir aynı matematiksel hizalama,
 * hafif ışık taraması ve merkezde 2. görseldeki orijinal Kalkan & Saat logosu.
 */
export function ZamanRadarVisual({ className, onSelectNode }: ZamanRadarVisualProps) {
  return (
    <div
      className={cn(
        'relative mx-auto aspect-square w-full max-w-[380px] lg:max-w-[430px] select-none',
        className,
      )}
    >
      {/* 1. Arka Plan Yumuşak Mavi Difüz Işıltısı */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[55%] w-[55%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500/[0.06] blur-2xl" />
      <div className="pointer-events-none absolute right-[6%] top-[6%] h-24 w-24 rounded-full bg-blue-500/[0.08] blur-xl" />

      {/* 2. Teknolojik Arka Plan Altıgen Izgarası (Girisimbee Dokusu) */}
      <svg
        className="pointer-events-none absolute inset-[10%] h-[80%] w-[80%] opacity-[0.05]"
        viewBox="0 0 280 280"
        fill="none"
        aria-hidden
      >
        <defs>
          <pattern id="zaman-hex-light" width="20" height="34" patternUnits="userSpaceOnUse">
            <path d="M10 1 L18 7 V19 L10 25 L2 19 V7 Z" stroke="#64748B" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="280" height="280" fill="url(#zaman-hex-light)" />
      </svg>

      {/* 3. Sabit Kılavuz Çemberler ve Canlı Dönen Radar Işığı */}
      <div className="pointer-events-none absolute inset-[4%]" aria-hidden>
        <svg className="h-full w-full" viewBox="0 0 300 300" fill="none">
          {/* Sabit Kılavuz Çemberler */}
          <circle cx="150" cy="150" r="86" stroke="#E8EAF0" strokeWidth="1.35" />
          <circle
            cx="150"
            cy="150"
            r="118"
            stroke="#BAE6FD"
            strokeWidth="1.1"
            strokeDasharray="3 9"
            opacity="0.85"
          />

          {/* 4 Branşa Giden Zarif İnce Bağlantı Çizgileri */}
          <line x1="150" y1="150" x2="150" y2="36" stroke="#0284C7" strokeWidth="1.1" strokeDasharray="2 4" opacity="0.35" />
          <line x1="150" y1="150" x2="264" y2="150" stroke="#D97706" strokeWidth="1.1" strokeDasharray="2 4" opacity="0.35" />
          <line x1="150" y1="150" x2="150" y2="264" stroke="#E11D48" strokeWidth="1.1" strokeDasharray="2 4" opacity="0.35" />
          <line x1="150" y1="150" x2="36" y2="150" stroke="#4F46E5" strokeWidth="1.1" strokeDasharray="2 4" opacity="0.35" />
        </svg>
      </div>

      {/* 4. Merkez: Kullanıcının İlettiği Orijinal Dairesel Kalkan & Saat Rozeti (Z-Index 10) */}
      <div className="absolute left-1/2 top-1/2 z-10 flex h-[7.25rem] w-[7.25rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_10px_28px_-6px_rgba(14,165,233,0.24),0_8px_18px_-6px_rgba(15,23,42,0.12)] ring-[3.5px] ring-[#38BDF8] sm:h-[8rem] sm:w-[8rem] group cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-[0_14px_34px_-6px_rgba(14,165,233,0.32),0_10px_22px_-6px_rgba(15,23,42,0.14)] p-5 sm:p-5.5 overflow-hidden">
        <img
          src="/images/zaman-shield-logo-clean-trans.png"
          alt="Zaman Sigorta Kalkan & Saat Logosu"
          className="w-full h-full object-contain select-none pointer-events-none transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* 5. Dış 4 Navigasyon Branş Rozetleri (Girisimbee Stili) */}
      {NODES.map((node) => (
        <button
          key={node.id}
          type="button"
          onClick={() => onSelectNode?.(node.id)}
          className={cn(
            'group absolute z-20 flex flex-col items-center gap-1.5 cursor-pointer transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/40 rounded-full',
            node.className,
          )}
          aria-label={node.label}
        >
          <div className="relative">
            <span
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white shadow-xs transition-shadow duration-200 group-hover:shadow-md sm:h-11 sm:w-11"
              style={{ backgroundColor: `${node.color}15`, color: node.color }}
            >
              <node.Icon className="h-[18px] w-[18px] sm:h-5 sm:w-5" strokeWidth={1.85} />
            </span>
          </div>
          <span className="whitespace-nowrap rounded-full border border-[#E8EAF0] bg-white px-3 py-1.5 text-[12px] sm:text-[12.5px] font-bold tracking-tight text-[#0B1220] shadow-xs transition-colors group-hover:border-slate-300 group-hover:text-sky-600 flex items-center gap-1 font-allianz">
            {node.label}
          </span>
        </button>
      ))}
    </div>
  );
}




