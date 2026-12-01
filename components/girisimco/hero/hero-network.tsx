'use client';

import React from 'react';
import Link from 'next/link';
import {
  Compass,
  Calculator,
  Landmark,
  Scale,
  Handshake,
  Sparkles,
  Briefcase,
  Store,
  Wrench,
  Users2,
  type LucideIcon,
} from 'lucide-react';
import { BrandMarkSlot } from '@/components/girisimco/brand-mark-slot';
import { gcCategoryColors } from '@/lib/design-system';
import { cn } from '@/lib/utils';

export interface HeroNetworkNode {
  id: string;
  label: string;
  href: string;
  targetScrollId?: string;
  Icon: LucideIcon;
  className: string;
  style?: React.CSSProperties;
  color: string;
  lineStroke: string;
}

/**
 * 8'li Ekosistem Çemberi (Kullanıcı Talebi: Küçük puntolar, 've' kullanımı, karışık olmayan yapı):
 * 1. Kariyer ve İş       (0°   - Tepe / 12:00)
 * 2. Ortaklık ve Devir   (45°  - Sağ Üst / 01:30)
 * 3. Franchise          (90°  - Sağ / 03:00)
 * 4. Ustalar            (135° - Sağ Alt / 04:30)
 * 5. İş Kurma Asistanı  (180° - Alt / 06:00)
 * 6. Resmi Başvurular   (225° - Sol Alt / 07:30)
 * 7. Hibe ve Teşvik     (270° - Sol / 09:00)
 * 8. Esnaf Referans     (315° - Sol Üst / 10:30)
 */
export const NEW_STRUCTURE_ECOSYSTEM_8_NODES: HeroNetworkNode[] = [
  {
    id: 'career-jobs',
    label: 'Kariyer ve İş',
    href: '/is',
    Icon: Briefcase,
    style: { left: '50%', top: '11.5%', transform: 'translate(-50%, -50%)' },
    className: 'left-1/2 top-[11.5%] -translate-x-1/2 -translate-y-1/2',
    color: '#059669', // Emerald
    lineStroke: '#059669',
  },
  {
    id: 'partner-transfer',
    label: 'Ortaklık ve Devir',
    href: '/girisim-ortaklik',
    Icon: Handshake,
    style: { left: '77%', top: '23%', transform: 'translate(-50%, -50%)' },
    className: 'left-[77%] top-[23%] -translate-x-1/2 -translate-y-1/2',
    color: '#d97706', // Amber / Gold
    lineStroke: '#d97706',
  },
  {
    id: 'franchise-chain',
    label: 'Franchise',
    href: '/franchise/buy',
    Icon: Store,
    style: { left: '88.5%', top: '50%', transform: 'translate(-50%, -50%)' },
    className: 'left-[88.5%] top-1/2 -translate-x-1/2 -translate-y-1/2',
    color: '#e11d48', // Rose
    lineStroke: '#e11d48',
  },
  {
    id: 'craftsmen-services',
    label: 'Ustalar',
    href: '/kategori/hizmetler',
    targetScrollId: '#referans-section',
    Icon: Wrench,
    style: { left: '77%', top: '77%', transform: 'translate(-50%, -50%)' },
    className: 'left-[77%] top-[77%] -translate-x-1/2 -translate-y-1/2',
    color: '#7c3aed', // Violet
    lineStroke: '#7c3aed',
  },
  {
    id: 'setup-assistant',
    label: 'İş Kurma Asistanı',
    href: '#assistant-section',
    targetScrollId: '#assistant-section',
    Icon: Calculator,
    style: { left: '50%', top: '88.5%', transform: 'translate(-50%, -50%)' },
    className: 'left-1/2 top-[88.5%] -translate-x-1/2 -translate-y-1/2',
    color: '#0284c7', // Sky
    lineStroke: '#0284c7',
  },
  {
    id: 'legal-assistant',
    label: 'Resmi Başvurular',
    href: '#legal-section',
    targetScrollId: '#legal-section',
    Icon: Scale,
    style: { left: '23%', top: '77%', transform: 'translate(-50%, -50%)' },
    className: 'left-[23%] top-[77%] -translate-x-1/2 -translate-y-1/2',
    color: '#4f46e5', // Indigo
    lineStroke: '#4f46e5',
  },
  {
    id: 'grants-radar',
    label: 'Hibe ve Teşvik',
    href: '#grants-section',
    targetScrollId: '#grants-section',
    Icon: Landmark,
    style: { left: '11.5%', top: '50%', transform: 'translate(-50%, -50%)' },
    className: 'left-[11.5%] top-1/2 -translate-x-1/2 -translate-y-1/2',
    color: '#0d9488', // Teal
    lineStroke: '#0d9488',
  },
  {
    id: 'referans-network',
    label: 'Esnaf Referans',
    href: '#referans-section',
    targetScrollId: '#referans-section',
    Icon: Users2,
    style: { left: '23%', top: '23%', transform: 'translate(-50%, -50%)' },
    className: 'left-[23%] top-[23%] -translate-x-1/2 -translate-y-1/2',
    color: '#ea580c', // Orange
    lineStroke: '#ea580c',
  },
];

/**
 * Yeni Yapı (Girişim Kokpiti 4 Ana Çekirdek Motor):
 * 1. Lokasyon Radarı (Tepe - Kuzey)
 * 2. İş Kurma Asistanı (Sağ - Doğu)
 * 3. Hibe ve Teşvik Radarı (Alt - Güney)
 * 4. Resmi Başvuru Süreci (Sol - Batı)
 */
export const NEW_STRUCTURE_COCKPIT_4_NODES: HeroNetworkNode[] = [
  {
    id: 'location-radar',
    label: 'Lokasyon Radarı',
    href: '#radar-section',
    targetScrollId: '#radar-section',
    Icon: Compass,
    className: 'left-1/2 top-[1%] -translate-x-1/2',
    color: '#059669', // Emerald
    lineStroke: '#059669',
  },
  {
    id: 'setup-assistant',
    label: 'İş Kurma Asistanı',
    href: '#assistant-section',
    targetScrollId: '#assistant-section',
    Icon: Calculator,
    className: 'right-[1%] top-1/2 -translate-y-1/2',
    color: '#0284c7', // Sky
    lineStroke: '#0284c7',
  },
  {
    id: 'grants-radar',
    label: 'Hibe ve Teşvik Radarı',
    href: '#grants-section',
    targetScrollId: '#grants-section',
    Icon: Landmark,
    className: 'bottom-[1%] left-1/2 -translate-x-1/2',
    color: '#0d9488', // Teal
    lineStroke: '#0d9488',
  },
  {
    id: 'legal-assistant',
    label: 'Resmi Başvuru Süreci',
    href: '#legal-section',
    targetScrollId: '#legal-section',
    Icon: Scale,
    className: 'left-[1%] top-1/2 -translate-y-1/2',
    color: '#6366f1', // Indigo
    lineStroke: '#6366f1',
  },
];

/** 6 Slayt ile 1:1 Eşleşen 6'lı Yörünge Modeli */
export const NEW_STRUCTURE_PILLARS_6_NODES: HeroNetworkNode[] = [
  {
    id: 'location-radar',
    label: 'Lokasyon Radarı',
    href: '#radar-section',
    targetScrollId: '#radar-section',
    Icon: Compass,
    className: 'left-1/2 top-[1%] -translate-x-1/2',
    color: '#059669',
    lineStroke: '#059669',
  },
  {
    id: 'setup-assistant',
    label: 'İş Kurma Asistanı',
    href: '#assistant-section',
    targetScrollId: '#assistant-section',
    Icon: Calculator,
    className: 'right-[2%] top-[18%]',
    color: '#0284c7',
    lineStroke: '#0284c7',
  },
  {
    id: 'legal-assistant',
    label: 'Resmi Başvuru',
    href: '#legal-section',
    targetScrollId: '#legal-section',
    Icon: Scale,
    className: 'right-[2%] bottom-[18%]',
    color: '#6366f1',
    lineStroke: '#6366f1',
  },
  {
    id: 'grants-radar',
    label: 'Hibe ve Teşvik',
    href: '#grants-section',
    targetScrollId: '#grants-section',
    Icon: Landmark,
    className: 'left-1/2 bottom-[1%] -translate-x-1/2',
    color: '#0d9488',
    lineStroke: '#0d9488',
  },
  {
    id: 'referans-network',
    label: 'Benim Referansım',
    href: '#referans-section',
    targetScrollId: '#referans-section',
    Icon: Handshake,
    className: 'left-[2%] bottom-[18%]',
    color: '#f59e0b',
    lineStroke: '#f59e0b',
  },
  {
    id: 'market-partnership',
    label: 'Girişimbee Market',
    href: '#market-section',
    targetScrollId: '#market-section',
    Icon: Sparkles,
    className: 'left-[2%] top-[18%]',
    color: '#8b5cf6',
    lineStroke: '#8b5cf6',
  },
];

/** Eski 4 Kategori Modeli (Geri Dönülebilirlik İçin Korunuyor) */
export const LEGACY_CATEGORY_4_NODES: HeroNetworkNode[] = [
  {
    id: 'job',
    label: 'Kariyer',
    href: '/is',
    Icon: Briefcase,
    className: 'left-1/2 top-[1%] -translate-x-1/2',
    color: gcCategoryColors['ise-al'],
    lineStroke: gcCategoryColors['ise-al'],
  },
  {
    id: 'partner',
    label: 'Ortaklık',
    href: '/girisim-ortaklik',
    Icon: Handshake,
    className: 'right-[1%] top-1/2 -translate-y-1/2',
    color: gcCategoryColors['ortak-bul'],
    lineStroke: gcCategoryColors['ortak-bul'],
  },
  {
    id: 'franchise',
    label: 'Franchise',
    href: '/franchise/buy',
    Icon: Store,
    className: 'bottom-[1%] left-1/2 -translate-x-1/2',
    color: gcCategoryColors.franchise,
    lineStroke: gcCategoryColors.franchise,
  },
  {
    id: 'solutions',
    label: 'Market',
    href: '/market',
    Icon: Sparkles,
    className: 'left-[1%] top-1/2 -translate-y-1/2',
    color: '#F59E0B',
    lineStroke: '#F59E0B',
  },
];

/**
 * Yörünge Modu Konfigürasyonu:
 * 'ecosystem-8' -> Yeni 8'li Ekosistem Çemberi (Kariyer ve İş, Ortaklık ve Devir, Franchise, Ustalar, İş Kurma, Resmi Başvuru, Hibe ve Teşvik, Referans) [VARSAYILAN ve TAVSİYE EDİLEN]
 * 'cockpit-4'   -> Girişim Kokpiti 4 Çekirdek Motor
 * 'pillars-6'   -> 6 Platform Sütunu
 * 'legacy-4'    -> Eski Yapı: Kariyer, Ortaklık, Franchise, Market
 */
export type HeroNetworkNodeMode = 'ecosystem-8' | 'cockpit-4' | 'pillars-6' | 'legacy-4';
export const HERO_NETWORK_NODES_MODE: HeroNetworkNodeMode = 'ecosystem-8';

/**
 * Visual mode toggle:
 * 'radar-sweep'    -> Single rotating radar bar with 360° conic scan sweep around the center bee.
 * 'classic-spokes' -> Fixed colored spoke lines pointing to nodes.
 */
const HERO_NETWORK_MODE: 'radar-sweep' | 'classic-spokes' = 'radar-sweep';

export interface HeroNetworkVisualProps {
  className?: string;
  activeSlideId?: string;
  onNavigate?: (e: React.MouseEvent, href: string, targetScrollId?: string) => void;
  autoplay?: boolean;
}

/** Network visual — sized by parent; synchronized with platform new structure. */
export function HeroNetworkVisual({
  className,
  activeSlideId,
  onNavigate,
}: HeroNetworkVisualProps) {
  const currentNodes =
    HERO_NETWORK_NODES_MODE === 'ecosystem-8'
      ? NEW_STRUCTURE_ECOSYSTEM_8_NODES
      : HERO_NETWORK_NODES_MODE === 'cockpit-4'
      ? NEW_STRUCTURE_COCKPIT_4_NODES
      : HERO_NETWORK_NODES_MODE === 'pillars-6'
      ? NEW_STRUCTURE_PILLARS_6_NODES
      : LEGACY_CATEGORY_4_NODES;

  const nodeCount = currentNodes.length;
  // Kullanıcı Talebi: "biraz daha yavaşlatalım çok az" -> 5.8s (daha sakin, ferah ve akıcı)
  const RADAR_CYCLE_DURATION_SEC = 5.8;

  return (
    <div
      aria-label="Ekosistem Modülleri"
      className={cn(
        'relative mx-auto aspect-square w-full max-w-[390px] lg:max-w-[420px]',
        className,
      )}
    >
      <style>{`
        @keyframes gc-radar-node-sweep {
          0% {
            opacity: 1;
            transform: scale(1.06);
          }
          12% {
            opacity: 1;
            transform: scale(1.06);
          }
          22% {
            opacity: 0.40;
            transform: scale(0.96);
          }
          90% {
            opacity: 0.40;
            transform: scale(0.96);
          }
          100% {
            opacity: 1;
            transform: scale(1.06);
          }
        }
        .gc-radar-node-inner {
          will-change: opacity, transform;
        }
        .group:hover .gc-radar-node-inner {
          opacity: 1 !important;
          transform: scale(1.07) !important;
          animation-play-state: paused !important;
        }
      `}</style>

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[55%] w-[55%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.045] blur-2xl" />
      <div className="pointer-events-none absolute right-[6%] top-[6%] h-24 w-24 rounded-full bg-[#FBBF24]/[0.1] blur-xl" />

      <svg
        className="pointer-events-none absolute inset-[10%] h-[80%] w-[80%] opacity-[0.05] dark:opacity-[0.04]"
        viewBox="0 0 280 280"
        fill="none"
        aria-hidden
      >
        <defs>
          <pattern id="hero-hex-light" width="20" height="34" patternUnits="userSpaceOnUse">
            <path d="M10 1 L18 7 V19 L10 25 L2 19 V7 Z" stroke="#64748B" strokeWidth="0.7" className="dark:stroke-zinc-700" />
          </pattern>
        </defs>
        <rect width="280" height="280" fill="url(#hero-hex-light)" />
      </svg>

      {/* Orbit Rings & Structural Guidelines */}
      <div className="pointer-events-none absolute inset-[4%]" aria-hidden>
        <svg className="h-full w-full" viewBox="0 0 300 300" fill="none">
          <defs>
            <clipPath id="radar-sweep-clip">
              <circle cx="118" cy="118" r="118" />
            </clipPath>
          </defs>

          {/* Sabit Kılavuz Çemberler */}
          <circle cx="150" cy="150" r="70" stroke="#E8EAF0" strokeWidth="1.2" className="dark:stroke-zinc-800/80" />
          <circle
            cx="150"
            cy="150"
            r="105"
            stroke="#C7D2FE"
            strokeWidth="1.1"
            strokeDasharray="3 9"
            opacity="0.85"
            className="dark:stroke-zinc-800/60 dark:opacity-40"
          />

          {/* =========================================================================
              [ESKİ HIZINDA VE KESİNTİSİZ AKIŞINDA RADAR OKU]
              Arı logosunun dışındaki çemberde kesintisiz lineer dönen radar oku (4.2s)
             ========================================================================= */}
          {HERO_NETWORK_MODE === 'radar-sweep' && (
            <g
              className="animate-spin"
              style={{
                transformOrigin: '150px 150px',
                animationDuration: `${RADAR_CYCLE_DURATION_SEC}s`,
                animationTimingFunction: 'linear',
              }}
            >
              {/* Conic Radar Beam Sweep — Yumuşak ve doğal geçişli ışık taraması */}
              <foreignObject x="45" y="45" width="210" height="210">
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    background:
                      'conic-gradient(from 0deg, rgba(245, 158, 11, 0.28) 0deg, rgba(245, 158, 11, 0.08) 25deg, rgba(245, 158, 11, 0.01) 45deg, transparent 55deg, transparent 360deg)',
                    maskImage: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,1) 50%, rgba(0,0,0,0.75) 80%, transparent 100%)',
                    WebkitMaskImage: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,1) 50%, rgba(0,0,0,0.75) 80%, transparent 100%)',
                  }}
                />
              </foreignObject>

              {/* Tek Radar Çubuğu / Oku (Zarif, net ve hedef odaklı) */}
              <line
                x1="150"
                y1="150"
                x2="150"
                y2="45"
                stroke="#F59E0B"
                strokeWidth="1.85"
                strokeLinecap="round"
                style={{
                  filter: 'drop-shadow(0 0 5px rgba(245, 158, 11, 0.85))',
                }}
              />

              {/* Radar ucu hedef tarama noktası (Zarif blip dot) */}
              <circle
                cx="150"
                cy="45"
                r="3.2"
                fill="#F59E0B"
                stroke="#FEF3C7"
                strokeWidth="1.2"
                style={{
                  filter: 'drop-shadow(0 0 6px #F59E0B)',
                }}
              />
            </g>
          )}

          {/* =========================================================================
              [KLASİK ÇUBUKLAR MODU]
              Renkli spoke hatları (İsteğe bağlı klasik mod)
             ========================================================================= */}
          {HERO_NETWORK_MODE === 'classic-spokes' && currentNodes.length >= 4 && (
            <>
              <line x1="150" y1="150" x2="150" y2="45" stroke={currentNodes[0].lineStroke} strokeWidth="1.2" opacity="0.45" />
              <line x1="150" y1="150" x2="255" y2="150" stroke={currentNodes[2].lineStroke} strokeWidth="1.2" opacity="0.45" />
              <line x1="150" y1="150" x2="150" y2="255" stroke={currentNodes[4]?.lineStroke || '#0284c7'} strokeWidth="1.2" opacity="0.45" />
              <line x1="150" y1="150" x2="45" y2="150" stroke={currentNodes[6]?.lineStroke || '#0d9488'} strokeWidth="1.2" opacity="0.45" />
            </>
          )}
        </svg>
      </div>

      {/* Center Bee Avatar (Z-Index 10: radar sweep flows cleanly behind it) */}
      <div className="absolute left-1/2 top-1/2 z-10 flex h-[5.5rem] w-[5.5rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white dark:bg-zinc-900/95 shadow-[0_10px_28px_-10px_rgba(15,23,42,0.25)] dark:shadow-[0_0_30px_rgba(245,158,11,0.22)] ring-[2.5px] ring-[#FBBF24]/80 dark:ring-amber-400/85 dark:border dark:border-amber-500/30 backdrop-blur-xl sm:h-[6.25rem] sm:w-[6.25rem]">
        {/* Subtle ambient radar pulse aura behind the mascot */}
        <div className="pointer-events-none absolute inset-1 rounded-full bg-amber-400/15 dark:bg-amber-400/20 blur-md animate-pulse" />
        <div className="relative flex items-center justify-center h-[62px] w-[62px] sm:h-[72px] sm:w-[72px] gc-bee-hover">
          <BrandMarkSlot size={72} className="relative z-[1] hidden sm:block" />
          <BrandMarkSlot size={62} className="relative z-[1] sm:hidden" />
        </div>
      </div>

      {/* Outer Navigation Nodes — 8'li Ekosistem Çemberi:
          Ok eski akışında lineer dönerken (4.2s), okun üzerine geldiği alan BELİRGİN (opacity-100, scale-106, renkli çerçeve & aura),
          okun olmadığı diğer alanlar SİLİK (opacity-40, scale-96, tamamen yok olmadan arka planda) çalışır. */}
      {currentNodes.map((node, idx) => {
        // 4.2s'lik tam turda her düğümün açısına denk gelen negatif animasyon gecikmesi
        const delaySeconds = ((RADAR_CYCLE_DURATION_SEC - (idx * RADAR_CYCLE_DURATION_SEC / nodeCount)) % RADAR_CYCLE_DURATION_SEC).toFixed(4);

        return (
          <Link
            key={node.id}
            href={node.href}
            onClick={(e) => {
              if (onNavigate) {
                onNavigate(e, node.href, node.targetScrollId);
              }
            }}
            style={node.style}
            className={cn(
              'group absolute z-20 cursor-pointer select-none',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
              node.className,
            )}
            aria-label={node.label}
          >
            <div
              className="gc-radar-node-inner flex flex-col items-center gap-1 transition-all duration-300"
              style={{
                animation: `gc-radar-node-sweep ${RADAR_CYCLE_DURATION_SEC}s linear infinite`,
                animationDelay: `-${delaySeconds}s`,
              }}
            >
              <div className="relative">
                <span
                  className="relative flex h-7 w-7 sm:h-7.5 sm:w-7.5 items-center justify-center rounded-full border border-white/90 dark:border-zinc-700/80 shadow-2xs transition-all duration-300 group-hover:shadow-md"
                  style={{
                    backgroundColor: `${node.color}18`,
                    color: node.color,
                  }}
                >
                  <node.Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 stroke-[2]" />
                </span>
              </div>
              <span
                className="whitespace-nowrap rounded-full border border-slate-200/80 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 px-2 py-0.5 text-[9.5px] sm:text-[10px] md:text-[10.5px] font-bold tracking-tight shadow-2xs dark:shadow-[0_2px_8px_rgba(0,0,0,0.3)] transition-all duration-200 flex items-center gap-0.5 text-slate-800 dark:text-zinc-100 group-hover:border-slate-300 dark:group-hover:border-zinc-700"
                style={{
                  color: node.color,
                }}
              >
                {node.label}
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
