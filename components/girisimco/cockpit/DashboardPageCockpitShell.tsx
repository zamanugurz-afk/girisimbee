'use client';

import React from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CockpitNavItem {
  id: string;
  label: string;
  sub?: string;
  icon?: LucideIcon | React.ComponentType<{ className?: string }>;
  count?: number;
  badgeText?: string;
  isActive?: boolean;
  onClick?: () => void;
}

export interface CockpitCategoryPill {
  id: string;
  label: string;
  count?: number;
  isActive: boolean;
  onClick: () => void;
}

export interface DashboardPageCockpitShellProps {
  className?: string;

  // SOL SÜTUN (lg:col-span-3)
  leftTopContext?: React.ReactNode;
  leftNavTitle?: string;
  leftNavBadge?: string;
  leftNavItems?: CockpitNavItem[];
  leftBottomCard?: React.ReactNode;
  customLeftColumn?: React.ReactNode;

  // ORTA SÜTUN (lg:col-span-9)
  children?: React.ReactNode;
  centerHeaderTabs?: CockpitCategoryPill[];
  centerSearchPlaceholder?: string;
  centerSearchValue?: string;
  onCenterSearchChange?: (val: string) => void;
  centerTopAction?: React.ReactNode;
  centerChildren?: React.ReactNode;
  centerPagination?: {
    currentPage: number;
    totalPages: number;
    totalCountText?: string;
    onPrev?: () => void;
    onNext?: () => void;
  };
  centerFooterAction?: React.ReactNode;

  // İsteğe bağlı özel sağ sütun (Değerlendirme kartları kaldırılmıştır)
  customRightColumn?: React.ReactNode;
}

/**
 * DashboardPageCockpitShell
 * 
 * Girişimbee mimarisini tüm kullanıcı profili ve CRM sayfalarına
 * standartlaştıran, sağ değerlendirme kalabalığından arındırılmış,
 * ferah ve geniş 2 sütunlu ana kokpit konteyneri.
 */
export function DashboardPageCockpitShell({
  className,
  children,
  leftTopContext,
  leftNavTitle,
  leftNavBadge,
  leftNavItems,
  leftBottomCard,
  customLeftColumn,
  centerHeaderTabs,
  centerSearchPlaceholder,
  centerSearchValue,
  onCenterSearchChange,
  centerTopAction,
  centerChildren,
  centerPagination,
  centerFooterAction,
  customRightColumn,
}: DashboardPageCockpitShellProps) {
  const hasRightColumn = Boolean(customRightColumn);

  return (
    <div
      className={cn(
        'relative rounded-3xl border-2 border-slate-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/90 p-4 sm:p-5 lg:p-6 shadow-xl backdrop-blur-md overflow-hidden ring-1 ring-slate-100 dark:ring-white/5 flex flex-col justify-between',
        className,
      )}
    >
      {/* Arka Plan Yumuşak Ambiyans Işıması */}
      <div
        className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-teal-500/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* ===================================================================== */}
        {/* A. SOL SÜTUN: KONTEKST, FİLTRE VE DİKEY NAVİGASYON (lg:col-span-3)    */}
        {/* ===================================================================== */}
        <div className="lg:col-span-3 flex flex-col justify-between space-y-3 border-b lg:border-b-0 lg:border-r border-slate-200/70 dark:border-zinc-800/80 pb-5 lg:pb-0 lg:pr-5">
          {customLeftColumn ? (
            customLeftColumn
          ) : (
            <>
              <div className="space-y-3">
                {/* 1. Üst Kontekst Kartı / Seçici */}
                {leftTopContext}

                {/* 2. Dikey Navigasyon / Stepper / Filtreler */}
                {leftNavItems && leftNavItems.length > 0 && (
                  <div className="space-y-1">
                    {(leftNavTitle || leftNavBadge) && (
                      <div className="flex items-center justify-between pb-0.5 px-0.5">
                        {leftNavTitle && (
                          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            {leftNavTitle}
                          </span>
                        )}
                        {leftNavBadge && (
                          <span className="text-[10.5px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                            {leftNavBadge}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="space-y-1">
                      {leftNavItems.map((item) => {
                        const Icon = item.icon;
                        const isSelected = !!item.isActive;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={item.onClick}
                            className={cn(
                              'w-full flex items-center justify-between p-2 rounded-xl text-left transition-all text-xs border cursor-pointer relative group',
                              isSelected
                                ? 'bg-amber-500/15 border-amber-500/50 text-slate-900 dark:text-white shadow-2xs font-bold'
                                : 'bg-white/80 dark:bg-zinc-800/60 border-slate-200/80 dark:border-zinc-700/80 text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800/80',
                            )}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              {Icon && (
                                <div
                                  className={cn(
                                    'w-5 h-5 rounded-lg flex items-center justify-center shrink-0 transition-all',
                                    isSelected
                                      ? 'bg-amber-500 text-white shadow-xs shadow-amber-500/30'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 group-hover:text-slate-900',
                                  )}
                                >
                                  <Icon className="w-3 h-3" />
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="truncate text-xs font-semibold leading-tight">
                                  {item.label}
                                </div>
                                {item.sub && (
                                  <div className="text-[10px] text-muted-foreground truncate leading-tight">
                                    {item.sub}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              {item.badgeText && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-700 dark:text-amber-300">
                                  {item.badgeText}
                                </span>
                              )}
                              {item.count !== undefined && (
                                <span
                                  className={cn(
                                    'text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums',
                                    isSelected
                                      ? 'bg-amber-500 text-white'
                                      : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400',
                                  )}
                                >
                                  {item.count}
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Sol Alt Bilgi / Güvenlik / Mevzuat Notu */}
              {leftBottomCard ? (
                <div className="pt-3">{leftBottomCard}</div>
              ) : (
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/80 space-y-1 text-[10px] text-muted-foreground">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-zinc-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>2026 Resmi Güvenlik ve Gizlilik</span>
                  </div>
                  <p className="leading-tight">
                    Tüm işlemler Girişimbee KVKK ve yasal güvence kalkanı altında korunmaktadır.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* ===================================================================== */}
        {/* B. ORTA SÜTUN: ANA ÇALIŞMA ALANI & LİSTE (lg:col-span-6 / 9)          */}
        {/* ===================================================================== */}
        <div
          className={cn(
            'flex flex-col justify-between space-y-3 min-w-0',
            hasRightColumn ? 'lg:col-span-6' : 'lg:col-span-9',
          )}
        >
          <div className="space-y-3 flex-1">
            {/* 1. Üst Filtre Hapları (Tabs) & Hızlı Aksiyon */}
            {(centerHeaderTabs && centerHeaderTabs.length > 0) || centerTopAction ? (
              <div className="flex items-center justify-between gap-2 flex-wrap">
                {centerHeaderTabs && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {centerHeaderTabs.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={tab.onClick}
                        className={cn(
                          'px-2.5 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5',
                          tab.isActive
                            ? 'bg-amber-500 text-white shadow-xs'
                            : 'bg-slate-100 dark:bg-zinc-800/80 text-slate-600 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-zinc-700',
                        )}
                      >
                        <span>{tab.label}</span>
                        {tab.count !== undefined && (
                          <span
                            className={cn(
                              'text-[10px] px-1 py-0.2 rounded-full tabular-nums',
                              tab.isActive ? 'bg-white/30 text-white' : 'bg-slate-200 text-slate-700 dark:bg-zinc-700 dark:text-zinc-300',
                            )}
                          >
                            {tab.count}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
                {centerTopAction && <div>{centerTopAction}</div>}
              </div>
            ) : null}

            {/* 2. Kompakt Arama Çubuğu */}
            {centerSearchPlaceholder && (
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={centerSearchValue || ''}
                  onChange={(e) => onCenterSearchChange?.(e.target.value)}
                  placeholder={centerSearchPlaceholder}
                  className="w-full h-8.5 pl-9 pr-3 rounded-xl bg-slate-50/80 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700 text-xs placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-amber-500/40 font-medium"
                />
              </div>
            )}

            {/* 3. Ana Çocuk Bileşenler (Grid / Cards / Workspace) */}
            <div className="flex-1">{centerChildren ?? children}</div>
          </div>

          {/* 4. Alt Bar: Sayfalama & Aksiyon */}
          {(centerPagination || centerFooterAction) && (
            <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-3 text-xs">
              {centerPagination ? (
                <div className="flex items-center gap-2 text-muted-foreground font-medium text-xs">
                  <span>
                    {centerPagination.totalCountText ||
                      `Sayfa ${centerPagination.currentPage} / ${centerPagination.totalPages}`}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={centerPagination.currentPage <= 1}
                      onClick={centerPagination.onPrev}
                      className="p-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 disabled:opacity-40 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={centerPagination.currentPage >= centerPagination.totalPages}
                      onClick={centerPagination.onNext}
                      className="p-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 disabled:opacity-40 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div />
              )}

              {centerFooterAction && <div>{centerFooterAction}</div>}
            </div>
          )}
        </div>

        {/* ===================================================================== */}
        {/* C. SAĞ SÜTUN (Sadece özel içerik geçildiğinde render edilir)          */}
        {/* ===================================================================== */}
        {hasRightColumn && (
          <div className="lg:col-span-3 flex flex-col justify-between space-y-3 border-t lg:border-t-0 lg:border-l border-slate-200/70 dark:border-zinc-800/80 pt-5 lg:pt-0 lg:pl-5">
            {customRightColumn}
          </div>
        )}
      </div>
    </div>
  );
}
