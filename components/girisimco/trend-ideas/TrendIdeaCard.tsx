'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  Store,
  Globe2,
  Users2,
  Coins,
  TrendingUp,
  Clock,
} from 'lucide-react';
import { PracticalBusinessIdea } from '@/lib/data/monthly-trend-ideas';
import { cn } from '@/lib/utils';

function formatTryCompact(amount: number): string {
  return `₺${amount.toLocaleString('tr-TR')}`;
}

export function TrendIdeaCard({ item, index }: { item: PracticalBusinessIdea; index?: number }) {
  const detailHref = `/trend-fikirler/${item.id}`;
  const spaceLabel =
    item.setupProfile.minimumSpaceM2 > 0
      ? `${item.setupProfile.minimumSpaceM2} m² Alan`
      : 'Dükkansız / Mobil';

  return (
    <Link href={detailHref} prefetch={true} className="block h-full">
      <article
        className={cn(
          'group relative flex h-full flex-col justify-between overflow-hidden',
          'rounded-[1.75rem] bg-white dark:bg-zinc-900',
          'border border-slate-200/90 dark:border-zinc-800',
          'shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] transition-all duration-300 ease-out',
          'hover:border-amber-500/50 hover:shadow-[0_14px_34px_-6px_rgba(0,0,0,0.12)] hover:-translate-y-1',
          'cursor-pointer',
        )}
      >
        {/* 1. Tam Genişlik Üst Görsel (İlan Kartı Anatomisi — Dengeli Panoramik Oran) */}
        <div className="relative h-[200px] sm:h-[220px] w-full overflow-hidden bg-slate-100 dark:bg-zinc-800">
          {item.imageUrl ? (
            <Image
              src={item.imageUrl}
              alt={item.title}
              fill
              loading="lazy"
              className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 1024px) 100vw, 600px"
              unoptimized
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <Store className="h-10 w-10 opacity-30" />
            </div>
          )}

          {/* Çok hafif üst-alt kenar kontrastı */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/25" />

          {/* Sol Üst: Niş Sıra Hapı */}
          <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950/75 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-white shadow-md border border-white/15">
              <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>{index !== undefined ? `NİŞ #${index + 1}` : 'NİŞ FİKİR'}</span>
            </span>
          </div>

          {/* Sağ Üst: İş Modeli Rozeti */}
          <div className="pointer-events-none absolute top-3.5 right-3.5 z-10">
            <span className="inline-flex items-center rounded-xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-slate-900 dark:text-white shadow-md border border-slate-200/80 dark:border-zinc-700">
              {item.businessModelBadge}
            </span>
          </div>
        </div>

        {/* 2. Kart Gövdesi (İlan Kartı Hiyerarşisi: Rozetler → Başlık → Açıklama → Metrikler → Alt Bar) */}
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          {/* Rozet Satırı */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-lg bg-amber-50 dark:bg-amber-500/15 border border-amber-200/70 dark:border-amber-500/25 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:text-amber-300">
              {item.category}
            </span>

            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-900 dark:bg-zinc-800 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-2xs">
              <ShieldCheck className="h-3 w-3 text-emerald-400 shrink-0" />
              <span>Fizibilite Doğrulandı</span>
            </span>

            {item.profitMarginBadge && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-500/20">
                <TrendingUp className="h-3 w-3 shrink-0" />
                <span>{item.profitMarginBadge}</span>
              </span>
            )}
          </div>

          {/* Net ve Eksiksiz Başlık */}
          <h3 className="mt-2.5 font-display text-base sm:text-[17.5px] font-bold leading-snug text-slate-900 dark:text-white transition-colors group-hover:text-amber-600 dark:group-hover:text-amber-400 line-clamp-2">
            {item.title}
          </h3>

          {/* 2 Satır Açıklama */}
          <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-zinc-400 line-clamp-2">
            {item.tagline}
          </p>

          {/* 3 Sütunlu Finansal Özet Şeridi */}
          <div className="mt-3.5 grid grid-cols-3 divide-x divide-slate-200/80 dark:divide-zinc-800 overflow-hidden rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/40">
            <div className="px-2.5 py-2 text-center">
              <div className="inline-flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                <Coins className="h-3 w-3 text-amber-500 shrink-0" />
                <span>Sermaye</span>
              </div>
              <div className="mt-0.5 text-sm font-extrabold tabular-nums text-slate-900 dark:text-white">
                {formatTryCompact(item.financials.minCapital)}
              </div>
            </div>

            <div className="bg-emerald-50/80 dark:bg-emerald-500/10 px-2.5 py-2 text-center">
              <div className="inline-flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                <TrendingUp className="h-3 w-3 shrink-0" />
                <span>Aylık Net Kâr</span>
              </div>
              <div className="mt-0.5 text-sm font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                {formatTryCompact(item.financials.monthlyNetProfit)}/ay
              </div>
            </div>

            <div className="px-2.5 py-2 text-center">
              <div className="inline-flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                <Clock className="h-3 w-3 text-slate-400 shrink-0" />
                <span>Amortisman</span>
              </div>
              <div className="mt-0.5 text-sm font-extrabold tabular-nums text-slate-900 dark:text-white">
                {item.financials.paybackPeriodMonths} Ay
              </div>
            </div>
          </div>

          {/* 3. Alt Metadata ve İlan Kartı Tarzı Siyah İncele Butonu */}
          <div className="mt-auto pt-3.5 mt-3.5 flex items-center justify-between gap-3 border-t border-slate-100 dark:border-zinc-800/80">
            <div className="min-w-0 flex-1 flex flex-col gap-1 text-[11.5px] font-medium text-slate-500 dark:text-zinc-400">
              {item.sourceRegion && (
                <span className="inline-flex items-center gap-1.5 truncate text-slate-700 dark:text-zinc-300 font-semibold">
                  <Globe2 className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  <span className="truncate">{item.sourceRegion}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 truncate">
                <Users2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="truncate">
                  {spaceLabel} · {item.setupProfile.requiredStaffCount} Kişi
                </span>
              </span>
            </div>

            <span className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#0F172A] group-hover:bg-amber-500 dark:bg-amber-500 dark:group-hover:bg-amber-400 px-4 py-2 text-xs font-bold text-white group-hover:text-slate-950 dark:text-slate-950 shadow-xs transition-all duration-200 group-hover:scale-[1.03]">
              <span>İncele</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

export function TrendIdeaAdvertiseCta() {
  return (
    <Link
      href="/trend-fikirler"
      className={cn(
        'group relative flex h-full min-h-[19rem] flex-col items-center justify-center p-6 text-center',
        'rounded-[1.75rem] border-2 border-dashed border-amber-400/90 bg-amber-500/[0.04] dark:bg-amber-950/20 transition-all duration-300',
        'hover:border-amber-500 hover:bg-amber-500/[0.09] hover:shadow-md hover:-translate-y-0.5',
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 text-slate-950 shadow-sm transition-transform duration-300 group-hover:scale-110">
        <Sparkles className="h-6 w-6 fill-slate-950" />
      </div>
      <span className="text-[11px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
        YENİ NESİL İŞ MODELLERİ
      </span>
      <h3 className="mt-1 text-base sm:text-lg font-bold text-slate-900 dark:text-white">
        Yeni Niş Fikirleri Keşfet
      </h3>
      <p className="mt-1.5 text-xs text-slate-600 dark:text-zinc-300 max-w-xs leading-relaxed">
        Her ay güncellenen fizibiliteli, düşük sermayeli ve yüksek marjlı iş modellerini inceleyin.
      </p>
    </Link>
  );
}
