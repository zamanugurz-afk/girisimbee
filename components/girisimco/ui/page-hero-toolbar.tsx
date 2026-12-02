'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PageHeroStat {
  label: string;
  value: string;
  accentDot?: boolean;
}

export interface PageHeroAction {
  label: string;
  href: string;
  icon?: LucideIcon;
  variant?: 'dark' | 'emerald' | 'amber';
}

interface PageHeroToolbarProps {
  title: string;
  description?: string;
  eyebrow?: string;
  accentColor?: string;
  icon?: LucideIcon;
  backHref?: string;
  backLabel?: string;
  stats?: PageHeroStat[];
  primaryAction?: PageHeroAction;
  secondaryBadge?: ReactNode;
  /** Integrated filter/search command bar anchored inside the bottom dock of the card. */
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
  eyebrow,
  accentColor = '#F59E0B',
  icon: Icon,
  backHref,
  backLabel,
  stats,
  primaryAction,
  secondaryBadge,
  toolbar,
  className,
}: PageHeroToolbarProps) {
  const PrimaryIcon = primaryAction?.icon;

  return (
    <div className={cn('mx-auto w-full max-w-[1280px] px-5 pt-5 pb-2 lg:px-8 lg:pt-6', className)}>
      <section
        className="relative overflow-hidden rounded-[2rem] border border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 shadow-[0_10px_34px_-14px_rgba(15,23,42,0.09)] dark:shadow-[0_14px_40px_-14px_rgba(0,0,0,0.45)]"
        aria-label={title}
      >
        {/* Çift Köşe Ambiyans Işıması (Kokpit Standardı — GPU Dostu Radial Gradient) */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full"
          style={{
            background: `radial-gradient(circle, ${hexToRgba(accentColor, 0.14)} 0%, ${hexToRgba(accentColor, 0.04)} 45%, transparent 72%)`,
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-24 -bottom-24 h-64 w-64 rounded-full"
          style={{
            background: `radial-gradient(circle, ${hexToRgba(accentColor, 0.09)} 0%, transparent 70%)`,
          }}
          aria-hidden="true"
        />

        {/* 1. ÜST BAŞLIK VE SAĞ AKSİYON ŞERİDİ */}
        <div className="relative z-10 px-5 py-5 sm:px-7 sm:py-6">
          {backHref && (
            <div className="mb-3">
              <Link
                href={backHref}
                className="group inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                <span>{backLabel ?? 'Geri Dön'}</span>
              </Link>
            </div>
          )}

          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            {/* Sol Blok: İkon + Üst Etiket + Başlık + Açıklama */}
            <div className="flex items-start gap-3.5 sm:gap-4 min-w-0">
              {Icon && (
                <div
                  className="mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border shadow-xs"
                  style={{
                    backgroundColor: hexToRgba(accentColor, 0.1),
                    borderColor: hexToRgba(accentColor, 0.24),
                    color: accentColor,
                  }}
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" />
                </div>
              )}

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {eyebrow && (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider"
                      style={{
                        color: accentColor,
                        backgroundColor: hexToRgba(accentColor, 0.1),
                        border: `1px solid ${hexToRgba(accentColor, 0.24)}`,
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: accentColor }}
                      />
                      {eyebrow}
                    </span>
                  )}
                  {secondaryBadge}
                </div>

                <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-[28px] lg:text-[31px] leading-tight">
                  {title}
                </h1>

                {description && (
                  <p className="mt-1.5 max-w-2xl text-xs sm:text-[14px] leading-relaxed text-slate-600 dark:text-zinc-400">
                    {description}
                  </p>
                )}
              </div>
            </div>

            {/* Sağ Blok: İşlevsel Özet Kartçıkları + Birincil Aksiyon Butonu */}
            {(stats?.length || primaryAction) && (
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 lg:shrink-0">
                {stats?.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex flex-col justify-center rounded-2xl border border-slate-200/85 dark:border-zinc-800 bg-slate-50/85 dark:bg-zinc-800/55 px-3.5 py-2 min-w-[104px]"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                      {stat.label}
                    </span>
                    <span className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-extrabold tabular-nums text-slate-950 dark:text-white">
                      {stat.accentDot && (
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: accentColor }}
                        />
                      )}
                      {stat.value}
                    </span>
                  </div>
                ))}

                {primaryAction && (
                  <Link
                    href={primaryAction.href}
                    className={cn(
                      'inline-flex h-11 items-center gap-2 rounded-2xl px-4 sm:px-5 text-xs sm:text-[13px] font-bold shadow-xs transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap',
                      primaryAction.variant === 'emerald'
                        ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                        : primaryAction.variant === 'amber'
                          ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                          : 'bg-[#0F172A] text-white hover:bg-amber-500 hover:text-slate-950 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400',
                    )}
                  >
                    {PrimaryIcon && <PrimaryIcon className="h-4 w-4 shrink-0" />}
                    <span>{primaryAction.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-80" />
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 2. ENTEGRE ALT KOMUT VE FİLTRE ÇUBUĞU (DAĞINIK DIŞ FİLTRELER YERİNE TEK PARÇA DOCK) */}
        {toolbar && (
          <div className="relative z-10 border-t border-slate-200/80 dark:border-zinc-800/80 bg-slate-50/80 dark:bg-zinc-950/50 px-4 py-3.5 sm:px-6 sm:py-4">
            {toolbar}
          </div>
        )}
      </section>
    </div>
  );
}

export default PageHeroToolbar;
