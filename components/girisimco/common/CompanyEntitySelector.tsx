'use client';

import React from 'react';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  COMPANY_ENTITY_OPTIONS,
  resolveSectorCompanyRules,
  type CompanyEntityType,
} from '@/features/common/company-entity-type';

interface CompanyEntitySelectorProps {
  sectorId: string;
  value: CompanyEntityType;
  onChange: (next: CompanyEntityType) => void;
  accent?: 'sky' | 'indigo' | 'emerald';
}

const ACTIVE_STYLES = {
  sky: 'bg-sky-600 text-white shadow-2xs',
  indigo: 'bg-indigo-600 text-white shadow-2xs',
  emerald: 'bg-emerald-600 text-white shadow-2xs',
} as const;

export function CompanyEntitySelector({
  sectorId,
  value,
  onChange,
  accent = 'sky',
}: CompanyEntitySelectorProps) {
  const rules = resolveSectorCompanyRules(sectorId);
  const recommendedShort =
    COMPANY_ENTITY_OPTIONS.find((o) => o.id === rules.recommended)?.shortLabel ?? 'Limited';

  return (
    <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 space-y-1.5">
      <div className="flex items-center justify-between gap-1.5">
        <label className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground shrink-0">
          Şirket Türü
        </label>
        <span
          className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 truncate cursor-help"
          title={rules.reason}
        >
          <span className="truncate">Önerilen: {recommendedShort}</span>
          <Info className="w-3 h-3 shrink-0 opacity-75" aria-hidden />
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100/90 dark:bg-zinc-800/70 p-0.5 border border-slate-200/80 dark:border-zinc-700/70">
        {COMPANY_ENTITY_OPTIONS.map((opt) => {
          const isAllowed = rules.allowed.includes(opt.id);
          const isActive = value === opt.id && isAllowed;
          const isRecommended = rules.recommended === opt.id;

          return (
            <button
              key={opt.id}
              type="button"
              disabled={!isAllowed}
              onClick={() => {
                if (isAllowed) onChange(opt.id);
              }}
              title={
                !isAllowed
                  ? `Bu sektör için ${opt.label} uygun değildir — ${rules.reason}`
                  : isRecommended
                    ? `${opt.label} (Önerilen) — ${rules.reason}`
                    : `${opt.label} — ${rules.reason}`
              }
              className={cn(
                'h-7 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1',
                !isAllowed
                  ? 'opacity-40 cursor-not-allowed line-through text-slate-400 dark:text-zinc-500'
                  : isActive
                    ? cn(ACTIVE_STYLES[accent], 'cursor-pointer')
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white cursor-pointer',
              )}
            >
              <span>{opt.shortLabel}</span>
              {isRecommended && isAllowed && !isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" aria-hidden />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
