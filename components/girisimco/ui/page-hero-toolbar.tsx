'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PageHeroAction {
  label: string;
  href: string;
  icon?: LucideIcon;
  variant?: 'dark' | 'emerald' | 'amber';
}

interface PageHeroToolbarProps {
  title: string;
  description?: string;
  countLabel?: string;
  accentColor?: string;
  icon?: LucideIcon;
  backHref?: string;
  backLabel?: string;
  primaryAction?: PageHeroAction;
  /** Single-row unified search + filter bar docked cleanly at the bottom of the card. */
  toolbar?: ReactNode;
  className?: string;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return `rgba(245, 158, 11, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(245, 158, 11, ${alpha})`;
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function PageHeroToolbar({
  title,
  description,
  countLabel,
  accentColor = '#F59E0B',
  icon: Icon,
  backHref,
  backLabel,
  primaryAction,
  toolbar,
  className,
}: PageHeroToolbarProps) {
  const PrimaryIcon = primaryAction?.icon;

  return (
    <div className={cn('mx-auto w-full max-w-[1280px] px-5 pt-5 pb-2 lg:px-8 lg:pt-6', className)}>
      <section
        className="relative overflow-hidden rounded-3xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-[0_6px_26px_-14px_rgba(15,23,42,0.08)] dark:shadow-[0_10px_32px_-14px_rgba(0,0,0,0.45)]"
        aria-label={title}
      >
        {/* Tek Köşe Çok Hafif Ambiyans Geçişi */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full"
          style={{
            background: `radial-gradient(circle, ${hexToRgba(accentColor, 0.11)} 0%, transparent 70%)`,
          }}
          aria-hidden="true"
        />

        {/* 1. SADE ÜST BAŞLIK SATIRI (Sıfır Rozet Kalabalığı, Tek Başlık) */}
        <div className="relative z-10 px-5 py-4 sm:px-6 sm:py-5">
          {backHref && (
            <div className="mb-2">
              <Link
                href={backHref}
                className="group inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                <span>{backLabel ?? 'Geri Dön'}</span>
              </Link>
            </div>
          )}

          <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
            {/* Sol: İkon + Başlık + Opsiyonel Sade Sayaç + Açıklama */}
            <div className="flex items-center gap-3.5 min-w-0">
              {Icon && (
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border"
                  style={{
                    backgroundColor: hexToRgba(accentColor, 0.09),
                    borderColor: hexToRgba(accentColor, 0.2),
                    color: accentColor,
                  }}
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" />
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white leading-tight">
                    {title}
                  </h1>
                  {countLabel && (
                    <span className="text-xs font-semibold text-slate-400 dark:text-zinc-500 tabular-nums">
                      · {countLabel}
                    </span>
                  )}
                </div>

                {description && (
                  <p className="mt-0.5 text-xs sm:text-[13.5px] leading-relaxed text-slate-500 dark:text-zinc-400 line-clamp-1">
                    {description}
                  </p>
                )}
              </div>
            </div>

            {/* Sağ: Tek Zarif Birincil Aksiyon */}
            {primaryAction && (
              <Link
                href={primaryAction.href}
                className={cn(
                  'inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-xs sm:text-[13px] font-semibold shadow-2xs transition-all duration-200 whitespace-nowrap',
                  primaryAction.variant === 'emerald'
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                    : primaryAction.variant === 'amber'
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                      : 'bg-[#0F172A] text-white hover:bg-amber-500 hover:text-slate-950 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400',
                )}
              >
                {PrimaryIcon && <PrimaryIcon className="h-3.5 w-3.5 shrink-0" />}
                <span>{primaryAction.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-75" />
              </Link>
            )}
          </div>
        </div>

        {/* 2. TEK SATIR NİZAMİ KOMUT VE FİLTRE ÇUBUĞU */}
        {toolbar && (
          <div className="relative z-10 border-t border-slate-200/75 dark:border-zinc-800/80 bg-slate-50/70 dark:bg-zinc-950/50 px-4 py-2.5 sm:px-6 sm:py-3">
            {toolbar}
          </div>
        )}
      </section>
    </div>
  );
}

export default PageHeroToolbar;
