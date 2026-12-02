'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Sparkles, Store } from 'lucide-react';
import { PracticalBusinessIdea } from '@/lib/data/monthly-trend-ideas';
import { cn } from '@/lib/utils';

/**
 * Sadeleştirilmiş Trend İş Fikri kartı:
 * Görsel, kategori etiketi, başlık, kısa özet ve sade İncele aksiyonu.
 * Sermaye, net kâr ve amortisman verileri detay sayfasında sunulur.
 */
export function TrendIdeaCard({ item, index }: { item: PracticalBusinessIdea; index?: number }) {
  const detailHref = `/trend-fikirler/${item.id}`;

  return (
    <Link href={detailHref} prefetch={true} className="block h-full">
      <article
        className={cn(
          'group relative flex h-full flex-col justify-between overflow-hidden',
          'rounded-[1.75rem] bg-white dark:bg-zinc-900',
          'border border-slate-200/90 dark:border-zinc-800',
          'shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] transition-all duration-300 ease-out',
          'hover:border-amber-500/50 hover:shadow-[0_12px_32px_-6px_rgba(0,0,0,0.12)] hover:-translate-y-1',
          'cursor-pointer',
        )}
      >
        {/* 1. Üst Görsel Alanı (16:10) */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-zinc-800">
          {item.imageUrl ? (
            <Image
              src={item.imageUrl}
              alt={item.title}
              fill
              loading="lazy"
              className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 280px"
              unoptimized
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <Store className="h-9 w-9 opacity-30" />
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/15" />

          {/* Sol Üst: Sade Niş Numarası */}
          <div className="pointer-events-none absolute top-3 left-3 z-10">
            <span className="inline-flex items-center gap-1 rounded-xl bg-slate-950/70 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-white shadow-sm border border-white/15">
              <Sparkles className="h-3 w-3 text-amber-400 shrink-0" />
              <span>{index !== undefined ? `NİŞ #${index + 1}` : 'İş Fikri'}</span>
            </span>
          </div>
        </div>

        {/* 2. Sade Kart Gövdesi */}
        <div className="flex flex-1 flex-col p-4">
          {/* Kategori Etiketi */}
          <div>
            <span className="inline-flex items-center rounded-lg bg-amber-500/10 px-2.5 py-0.5 text-[11.5px] font-bold tracking-wide text-amber-700 dark:text-amber-300">
              {item.category}
            </span>
          </div>

          {/* Başlık */}
          <h3 className="mt-2.5 line-clamp-2 font-display text-[15px] font-bold leading-snug text-slate-900 dark:text-white transition-colors group-hover:text-amber-600 dark:group-hover:text-amber-400">
            {item.title}
          </h3>

          {/* 2 Satır Kısa Özet */}
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-zinc-400">
            {item.tagline}
          </p>

          {/* 3. Sade Alt Aksiyon Çubuğu */}
          <div className="mt-auto pt-4 mt-4 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between gap-2">
            <span className="truncate text-[11.5px] font-medium text-slate-500 dark:text-zinc-400">
              {item.businessModelBadge}
            </span>

            <span className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-[#0F172A] group-hover:bg-amber-500 dark:bg-amber-500 dark:group-hover:bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-white group-hover:text-slate-950 dark:text-slate-950 shadow-xs transition-all group-hover:scale-105">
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
