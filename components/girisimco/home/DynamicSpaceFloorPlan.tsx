'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Maximize2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { resolveSpaceVisual } from '@/features/business-setup/data/space-floorplan-catalog';

const ThreeSpaceScene = dynamic(
  () => import('./ThreeSpaceScene').then((mod) => mod.ThreeSpaceScene),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-slate-400">
        3D kat planı hazırlanıyor...
      </div>
    ),
  },
);

export type FitoutQualityTier = 'economic' | 'standard' | 'premium';

export interface DynamicSpaceFloorPlanProps {
  sectorId: string;
  sectorName: string;
  categoryGroup: string;
  m2: number;
  qualityTier: FitoutQualityTier;
}

export function DynamicSpaceFloorPlan({
  sectorId,
  sectorName,
  categoryGroup,
  m2,
}: DynamicSpaceFloorPlanProps) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const visual = resolveSpaceVisual(sectorId, categoryGroup, m2);
  const { archetype, imageSrc, sizeTier, tierLabel, actualUnitCount, approxW, approxD, hasWc } = visual;
  const clampedM2 = Math.max(20, Math.min(450, m2));
  const scaleFactor = (clampedM2 - 20) / 430;

  return (
    <>
      <div
        className="relative rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden"
        role="region"
        aria-label={`${m2} metrekare ${sectorName} 3D dinamik kat planı`}
      >
        {/* Üst Sol m² Rozeti */}
        <div className="absolute top-2.5 left-3 z-10 pointer-events-none flex items-center gap-1.5">
          <span className="px-2.5 py-0.5 rounded-full bg-white/95 dark:bg-zinc-800/95 border border-slate-200/80 dark:border-zinc-700 text-[11px] font-bold text-slate-800 dark:text-zinc-100 shadow-xs">
            {m2} m²
          </span>
        </div>

        {/* Nano Banana Fotogerçekçi 3D Görsel Seti (Henüz görseli üretilmemiş sektörlerde Three.js 3D yedek) */}
        <div
          onClick={() => imageSrc && setIsZoomOpen(true)}
          className={`relative w-full h-72 sm:h-[344px] flex items-center justify-center overflow-hidden bg-white dark:bg-zinc-950 px-1 pt-0 pb-4 ${
            imageSrc ? 'cursor-zoom-in' : ''
          }`}
        >
          {imageSrc ? (
            <AnimatePresence mode="wait">
              <motion.img
                key={`${archetype}-${sizeTier}-${imageSrc}`}
                src={imageSrc}
                alt={`${m2} metrekare ${sectorName} 3D yerleşim planı`}
                decoding="async"
                initial={{ opacity: 0.72, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1.08 + scaleFactor * 0.08 }}
                exit={{ opacity: 0.5 }}
                transition={{ duration: 0.25 }}
                className="w-full h-full object-contain select-none pointer-events-none"
              />
            </AnimatePresence>
          ) : (
            <ThreeSpaceScene
              archetype={archetype}
              m2={m2}
              actualUnitCount={actualUnitCount}
              hasWc={hasWc}
            />
          )}

          {/* Alt Mimari Ölçü Çizgisi (m² ile canlı güncellenir) */}
          <div className="absolute bottom-1.5 inset-x-6 flex items-center justify-center gap-2 pointer-events-none">
            <span className="h-px flex-1 bg-slate-200 dark:bg-zinc-800" />
            <span className="text-[10px] font-bold text-slate-500 dark:text-zinc-400 tabular-nums">
              {approxW.toFixed(1)} m × {approxD.toFixed(1)} m
            </span>
            <span className="h-px flex-1 bg-slate-200 dark:bg-zinc-800" />
          </div>
        </div>

        {/* Alt Bilgi Çubuğu */}
        <div className="px-3.5 py-2 bg-white/95 dark:bg-zinc-900/90 border-t border-slate-200/70 dark:border-zinc-800 flex items-center justify-between gap-2 text-[11px]">
          <span className="font-bold text-slate-800 dark:text-zinc-200 truncate">{sectorName}</span>
          <span className="text-muted-foreground font-semibold shrink-0">{tierLabel}</span>
        </div>
      </div>

      {/* Yüksek Çözünürlüklü Tam Ekran Önizleme Modalı */}
      {isZoomOpen && imageSrc && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setIsZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${sectorName} ${m2} m² yüksek çözünürlüklü 3D plan`}
        >
          <div
            className="relative w-full max-w-4xl rounded-3xl bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200/80 dark:border-zinc-800">
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs font-extrabold text-amber-700 dark:text-amber-300 shrink-0">
                  {m2} m²
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">
                  {sectorName}
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-slate-500 dark:text-zinc-400 shrink-0">
                  · {approxW.toFixed(1)} m × {approxD.toFixed(1)} m · {tierLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label="Kapat"
                className="p-1.5 rounded-full text-slate-500 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="w-full max-h-[80vh] bg-white flex items-center justify-center p-2 sm:p-4">
              <img
                src={imageSrc}
                alt={`${m2} metrekare ${sectorName} tam çözünürlüklü 3D yerleşim planı`}
                className="max-w-full max-h-[74vh] object-contain select-none"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
