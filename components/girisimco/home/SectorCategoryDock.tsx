'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Search, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

export const UNIFIED_SECTOR_CATEGORIES = [
  { value: 'Finans ve Hizmet', label: 'Finans & Hizmet', emoji: '💼' },
  { value: 'Yeme - İçme', label: 'Yeme - İçme', emoji: '☕' },
  { value: 'Kişisel Bakım ve Sağlık', label: 'Bakım & Sağlık', emoji: '💆' },
  { value: 'Perakende ve Mağazacılık', label: 'Perakende & Zanaat', emoji: '🛍️' },
  { value: 'Otomotiv ve Sanayi', label: 'Oto & Sanayi', emoji: '🚗' },
  { value: 'Dijital & Teknoloji', label: 'Dijital & Teknoloji', emoji: '💻' },
] as const;

export function matchesUnifiedSectorCategory(
  itemCategoryGroup: string,
  itemId: string,
  itemName: string,
  selectedCategoryGroup: string,
): boolean {
  if (selectedCategoryGroup === 'Tümü') return true;
  if (selectedCategoryGroup === 'Dijital & Teknoloji') {
    return /yazilim|dijital|e-ticaret|ajans/i.test(`${itemId} ${itemName}`);
  }
  return itemCategoryGroup === selectedCategoryGroup;
}

export type SectorDockAccent = 'amber' | 'indigo' | 'emerald';

const ACCENT_STYLES: Record<
  SectorDockAccent,
  {
    ring: string;
    allActive: string;
    allInactiveHover: string;
    catActive: string;
  }
> = {
  amber: {
    ring: 'focus:ring-amber-500/40',
    allActive: 'bg-amber-500 text-white shadow-xs shadow-amber-500/20',
    allInactiveHover: 'hover:bg-amber-50 hover:text-amber-700',
    catActive:
      'bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-300 font-bold shadow-2xs ring-1 ring-amber-500/20',
  },
  indigo: {
    ring: 'focus:ring-indigo-500/40',
    allActive: 'bg-indigo-600 text-white shadow-xs shadow-indigo-500/20',
    allInactiveHover: 'hover:bg-indigo-50 hover:text-indigo-700',
    catActive:
      'bg-indigo-500/15 border-indigo-500 text-indigo-800 dark:text-indigo-300 font-bold shadow-2xs ring-1 ring-indigo-500/20',
  },
  emerald: {
    ring: 'focus:ring-emerald-500/40',
    allActive: 'bg-emerald-600 text-white shadow-xs shadow-emerald-500/20',
    allInactiveHover: 'hover:bg-emerald-50 hover:text-emerald-700',
    catActive:
      'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-300 font-bold shadow-2xs ring-1 ring-emerald-500/20',
  },
};

export interface SectorCategoryDockProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategoryGroup: string;
  onCategoryChange: (category: string) => void;
  totalCount: number;
  accent?: SectorDockAccent;
  placeholder?: string;
}

/**
 * Arama çubuğu + Tümü butonu + 3x2 simetrik kategori gridi (Tüm kokpit sekmeleri için ortak standart).
 */
export function SectorCategoryDock({
  searchQuery,
  onSearchChange,
  selectedCategoryGroup,
  onCategoryChange,
  totalCount,
  accent = 'amber',
  placeholder = 'Sektör, NACE kodu veya meslek ara...',
}: SectorCategoryDockProps) {
  const styles = ACCENT_STYLES[accent];

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={placeholder}
            className={cn(
              'h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 pl-8 pr-3 text-xs font-medium focus:outline-none focus:ring-2',
              styles.ring,
            )}
          />
        </div>

        <button
          type="button"
          onClick={() => onCategoryChange('Tümü')}
          className={cn(
            'h-9 px-3.5 rounded-xl font-bold whitespace-nowrap text-xs flex items-center gap-1.5 shrink-0 transition-all cursor-pointer',
            selectedCategoryGroup === 'Tümü'
              ? styles.allActive
              : cn(
                  'bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200/80 dark:border-zinc-700',
                  styles.allInactiveHover,
                ),
          )}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>Tümü ({totalCount})</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pb-1 border-b border-slate-100 dark:border-zinc-800">
        {UNIFIED_SECTOR_CATEGORIES.map((cat, idx) => {
          const isActive = selectedCategoryGroup === cat.value;
          const motionPreset =
            accent === 'amber'
              ? {
                  initial: { opacity: 0, y: 12, scale: 0.94 },
                  animate: { opacity: 1, y: 0, scale: 1 },
                  whileHover: { y: -3, scale: 1.03 },
                  whileTap: { scale: 0.95 },
                  transition: { duration: 0.34, delay: idx * 0.05, ease: 'easeOut' as const },
                }
              : accent === 'indigo'
              ? {
                  initial: { opacity: 0, x: -16 },
                  animate: { opacity: 1, x: 0 },
                  whileHover: { x: 3, scale: 1.02 },
                  whileTap: { scale: 0.96 },
                  transition: { duration: 0.34, delay: idx * 0.05, ease: 'easeOut' as const },
                }
              : {
                  initial: { opacity: 0, scale: 0.85 },
                  animate: { opacity: 1, scale: 1 },
                  whileHover: { scale: 1.04 },
                  whileTap: { scale: 0.95 },
                  transition: { duration: 0.34, delay: idx * 0.05, ease: 'easeOut' as const },
                };

          return (
            <motion.button
              key={cat.value}
              type="button"
              initial={motionPreset.initial}
              animate={motionPreset.animate}
              whileHover={motionPreset.whileHover}
              whileTap={motionPreset.whileTap}
              transition={motionPreset.transition}
              onClick={() => onCategoryChange(cat.value)}
              className={cn(
                'relative h-8 px-2.5 rounded-xl font-semibold text-[11.5px] flex items-center justify-center gap-1.5 truncate transition-colors cursor-pointer border overflow-hidden',
                isActive
                  ? styles.catActive
                  : 'bg-white dark:bg-zinc-900/60 border-slate-200/80 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800/40',
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={`sector-dock-active-${accent}`}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className={cn(
                    'absolute inset-0 pointer-events-none',
                    accent === 'amber'
                      ? 'bg-amber-500/15'
                      : accent === 'indigo'
                      ? 'bg-indigo-500/15'
                      : 'bg-emerald-500/15',
                  )}
                />
              )}
              {isActive && accent === 'indigo' && (
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.3 }}
                  className="absolute bottom-0 inset-x-2 h-0.5 rounded-full bg-indigo-500 origin-left"
                />
              )}
              <span className="relative z-10 text-sm leading-none shrink-0">
                {cat.emoji}
              </span>
              <span className="relative z-10 truncate">{cat.label}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
