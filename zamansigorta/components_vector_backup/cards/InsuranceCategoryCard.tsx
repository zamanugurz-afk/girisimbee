'use client';

import React from 'react';
import {
  Car,
  Home,
  HeartPulse,
  ShieldCheck,
  Plane,
  PawPrint,
  ShieldAlert,
  Building2,
  Smartphone,
  Scale,
  ArrowUpRight,
  Check,
  Sparkles,
} from 'lucide-react';
import { InsuranceCategory, ThemeAccent } from '../../lib/types';

interface InsuranceCategoryCardProps {
  category: InsuranceCategory;
  onSelectQuote?: (categoryId: string, subProductId?: string) => void;
  className?: string;
}

// İkon Eşleştirici
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Car,
  Home,
  HeartPulse,
  ShieldCheck,
  Plane,
  PawPrint,
  ShieldAlert,
  Building2,
  Smartphone,
  Scale,
};

// Renk Teması Paleti (Girisimbee Uyumu)
const themeStyleMap: Record<
  ThemeAccent,
  {
    iconBg: string;
    iconText: string;
    hoverBorder: string;
    hoverText: string;
    dotColor: string;
    pillBg: string;
  }
> = {
  emerald: {
    iconBg: 'bg-emerald-500/10 dark:bg-emerald-500/15',
    iconText: 'text-emerald-600 dark:text-emerald-400',
    hoverBorder: 'hover:border-emerald-500/40',
    hoverText: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400',
    dotColor: 'text-emerald-500',
    pillBg: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300',
  },
  amber: {
    iconBg: 'bg-amber-500/10 dark:bg-amber-500/15',
    iconText: 'text-amber-600 dark:text-amber-400',
    hoverBorder: 'hover:border-amber-500/40',
    hoverText: 'group-hover:text-amber-600 dark:group-hover:text-amber-400',
    dotColor: 'text-amber-500',
    pillBg: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300',
  },
  rose: {
    iconBg: 'bg-rose-500/10 dark:bg-rose-500/15',
    iconText: 'text-rose-600 dark:text-rose-400',
    hoverBorder: 'hover:border-rose-500/40',
    hoverText: 'group-hover:text-rose-600 dark:group-hover:text-rose-400',
    dotColor: 'text-rose-500',
    pillBg: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300',
  },
  indigo: {
    iconBg: 'bg-indigo-500/10 dark:bg-indigo-500/15',
    iconText: 'text-indigo-600 dark:text-indigo-400',
    hoverBorder: 'hover:border-indigo-500/40',
    hoverText: 'group-hover:text-indigo-600 dark:group-hover:text-indigo-400',
    dotColor: 'text-indigo-500',
    pillBg: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300',
  },
  teal: {
    iconBg: 'bg-teal-500/10 dark:bg-teal-500/15',
    iconText: 'text-teal-600 dark:text-teal-400',
    hoverBorder: 'hover:border-teal-500/40',
    hoverText: 'group-hover:text-teal-600 dark:group-hover:text-teal-400',
    dotColor: 'text-teal-500',
    pillBg: 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300',
  },
  purple: {
    iconBg: 'bg-purple-500/10 dark:bg-purple-500/15',
    iconText: 'text-purple-600 dark:text-purple-400',
    hoverBorder: 'hover:border-purple-500/40',
    hoverText: 'group-hover:text-purple-600 dark:group-hover:text-purple-400',
    dotColor: 'text-purple-500',
    pillBg: 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300',
  },
  sky: {
    iconBg: 'bg-sky-500/10 dark:bg-sky-500/15',
    iconText: 'text-sky-600 dark:text-sky-400',
    hoverBorder: 'hover:border-sky-500/40',
    hoverText: 'group-hover:text-sky-600 dark:group-hover:text-sky-400',
    dotColor: 'text-sky-500',
    pillBg: 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300',
  },
  blue: {
    iconBg: 'bg-blue-500/10 dark:bg-blue-500/15',
    iconText: 'text-blue-600 dark:text-blue-400',
    hoverBorder: 'hover:border-blue-500/40',
    hoverText: 'group-hover:text-blue-600 dark:group-hover:text-blue-400',
    dotColor: 'text-blue-500',
    pillBg: 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300',
  },
};

export function InsuranceCategoryCard({
  category,
  onSelectQuote,
  className = '',
}: InsuranceCategoryCardProps) {
  const IconComponent = iconMap[category.iconName] || Sparkles;
  const colors = themeStyleMap[category.themeColor] || themeStyleMap.emerald;

  return (
    <div
      onClick={() => onSelectQuote?.(category.id)}
      className={`group relative bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-lg ${colors.hoverBorder} hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col justify-between cursor-pointer ${className}`}
      role="button"
      tabIndex={0}
      aria-label={`${category.title} teklifi al`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectQuote?.(category.id);
        }
      }}
    >
      {/* 1. Üst Kısım: İkon Kutucuğu ve Sağ Üst Köşe Oku */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <span
            className={`p-3 rounded-xl ${colors.iconBg} ${colors.iconText} group-hover:scale-105 transition-transform duration-300 inline-flex items-center justify-center`}
          >
            <IconComponent className="w-5 h-5" />
          </span>

          <span aria-hidden className="inline-flex">
            <ArrowUpRight
              className={`w-4.5 h-4.5 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 duration-300 ${colors.hoverText}`}
            />
          </span>
        </div>

        {/* Başlık ve Açıklama (Girisimbee 1. Görsel Birebir Yapısı) */}
        <div>
          <h4
            className={`text-[16px] font-bold text-zinc-900 dark:text-zinc-100 ${colors.hoverText} transition-colors duration-200`}
          >
            {category.title}
          </h4>
          <p className="text-[13.5px] text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed min-h-[40px]">
            {category.shortDescription}
          </p>
        </div>

        {/* Popüler Alt Ürün Etiketleri (Örn: Kasko, Trafik, İMM) */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {category.subProducts.slice(0, 3).map((sub) => (
            <span
              key={sub.id}
              className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400"
            >
              {sub.title}
            </span>
          ))}
        </div>
      </div>

      {/* 2. Alt Kısım: Aktif Sayaç / Teklif Durumu Çizgisi */}
      <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[12.5px] text-zinc-400">
        <span
          className={`font-semibold text-zinc-600 dark:text-zinc-300 ${colors.hoverText} transition-colors flex items-center gap-1.5`}
        >
          <span className={`w-2 h-2 rounded-full ${colors.dotColor} bg-current shrink-0 animate-pulse`} />
          {category.activeCountText}
        </span>
        <span className="text-[11px] font-medium text-sky-600 dark:text-sky-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          Hemen Teklif Al →
        </span>
      </div>
    </div>
  );
}
