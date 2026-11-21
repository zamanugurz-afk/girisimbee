'use client';

import React from 'react';
import {
  Plane,
  PawPrint,
  ShieldAlert,
  Building2,
  Smartphone,
  Scale,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import { POPULAR_INSURANCE_PILLS } from '../../data/insurance-catalog';
import { InsuranceCategory, ThemeAccent } from '../../lib/types';

interface ZamanPopularPillsProps {
  onSelectQuote?: (categoryId: string) => void;
  className?: string;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Plane,
  PawPrint,
  ShieldAlert,
  Building2,
  Smartphone,
  Scale,
};

const pillColorMap: Record<
  ThemeAccent,
  {
    boxClass: string;
    iconClass: string;
    hoverBorder: string;
    hoverText: string;
  }
> = {
  teal: {
    boxClass: 'bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400',
    iconClass: 'text-teal-600 dark:text-teal-400',
    hoverBorder: 'hover:border-teal-500/60 dark:hover:border-teal-500/60',
    hoverText: 'group-hover:text-teal-600 dark:group-hover:text-teal-400',
  },
  amber: {
    boxClass: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
    iconClass: 'text-amber-600 dark:text-amber-400',
    hoverBorder: 'hover:border-amber-500/60 dark:hover:border-amber-500/60',
    hoverText: 'group-hover:text-amber-600 dark:group-hover:text-amber-400',
  },
  purple: {
    boxClass: 'bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400',
    iconClass: 'text-purple-600 dark:text-purple-400',
    hoverBorder: 'hover:border-purple-500/60 dark:hover:border-purple-500/60',
    hoverText: 'group-hover:text-purple-600 dark:group-hover:text-purple-400',
  },
  sky: {
    boxClass: 'bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400',
    iconClass: 'text-sky-600 dark:text-sky-400',
    hoverBorder: 'hover:border-sky-500/60 dark:hover:border-sky-500/60',
    hoverText: 'group-hover:text-sky-600 dark:group-hover:text-sky-400',
  },
  emerald: {
    boxClass: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    hoverBorder: 'hover:border-emerald-500/60 dark:hover:border-emerald-500/60',
    hoverText: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400',
  },
  indigo: {
    boxClass: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400',
    iconClass: 'text-indigo-600 dark:text-indigo-400',
    hoverBorder: 'hover:border-indigo-500/60 dark:hover:border-indigo-500/60',
    hoverText: 'group-hover:text-indigo-600 dark:group-hover:text-indigo-400',
  },
  rose: {
    boxClass: 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400',
    iconClass: 'text-rose-600 dark:text-rose-400',
    hoverBorder: 'hover:border-rose-500/60 dark:hover:border-rose-500/60',
    hoverText: 'group-hover:text-rose-600 dark:group-hover:text-rose-400',
  },
  blue: {
    boxClass: 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400',
    iconClass: 'text-blue-600 dark:text-blue-400',
    hoverBorder: 'hover:border-blue-500/60 dark:hover:border-blue-500/60',
    hoverText: 'group-hover:text-blue-600 dark:group-hover:text-blue-400',
  },
};

export function ZamanPopularPills({
  onSelectQuote,
  className = '',
}: ZamanPopularPillsProps) {
  return (
    <div className={`flex flex-col gap-2.5 w-full ${className}`}>
      {/* Üst Küçük Başlık */}
      <div className="flex items-center justify-between px-1 mb-1">
        <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Popüler Özel Güvenceler
        </span>
        <span className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
          6 Niş Branş
        </span>
      </div>

      {/* 2. Görseldeki Dikey Hap Butonlar (Vertical Pill Buttons) */}
      {POPULAR_INSURANCE_PILLS.map((item) => {
        const IconComponent = iconMap[item.iconName] || Sparkles;
        const color = pillColorMap[item.themeColor] || pillColorMap.sky;

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectQuote?.(item.id)}
            className={`group w-full flex items-center justify-between p-3 sm:p-3.5 rounded-2xl bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 shadow-xs hover:shadow-md ${color.hoverBorder} hover:-translate-x-0.5 transition-all duration-200 text-left`}
            aria-label={`${item.title} hızlı teklifi al`}
          >
            {/* Sol: Renkli Kutu İçinde İkon ve Başlık */}
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`p-2.5 rounded-xl ${color.boxClass} shrink-0 group-hover:scale-110 transition-transform duration-200 flex items-center justify-center`}
              >
                <IconComponent className="w-4.5 h-4.5" />
              </span>

              <div className="min-w-0">
                <span
                  className={`block text-[14px] sm:text-[14.5px] font-bold text-zinc-900 dark:text-zinc-100 ${color.hoverText} transition-colors duration-200 truncate`}
                >
                  {item.title}
                </span>
                <span className="block text-[11px] text-zinc-400 dark:text-zinc-500 truncate mt-0.5">
                  {item.activeCountText}
                </span>
              </div>
            </div>

            {/* Sağ: Girisimbee Stili Çapraz Ok */}
            <span
              aria-hidden
              className="ml-3 shrink-0 inline-flex items-center justify-center text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200"
            >
              <ArrowUpRight className="w-4.5 h-4.5" />
            </span>
          </button>
        );
      })}
    </div>
  );
}
