'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Store } from 'lucide-react';
import { PracticalBusinessIdea } from '@/lib/data/monthly-trend-ideas';
import { cn } from '@/lib/utils';

/**
 * Girişimbee renk paletinde sade editorial Trend İş Fikri kartı:
 * Üstte rafine tipografik kategori + Plus Jakarta Sans başlık,
 * ortada engelsiz saf görsel, altta sıcak kehribar İncele şeridi.
 */
export function TrendIdeaCard({ item }: { item: PracticalBusinessIdea; index?: number }) {
  const detailHref = `/trend-fikirler/${item.id}`;
  const cleanTitle = item.title.replace(/\s*\([^)]*\)\s*$/, '').trim();

  return (
    <Link href={detailHref} prefetch={true} className="block h-full">
      <article
        className={cn(
          'group flex h-full flex-col justify-between overflow-hidden rounded-2xl',
          'border border-slate-200/95 dark:border-zinc-800 bg-white dark:bg-zinc-900',
          'ring-1 ring-slate-900/[0.03] dark:ring-white/[0.04]',
          'shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_20px_-6px_rgba(15,23,42,0.09),0_18px_34px_-16px_rgba(15,23,42,0.08)]',
          'dark:shadow-[0_2px_6px_rgba(0,0,0,0.35),0_14px_28px_-10px_rgba(0,0,0,0.5)]',
          'transition-all duration-300 ease-out',
          'hover:border-amber-400/80 dark:hover:border-amber-500/60 hover:-translate-y-1.5',
          'hover:shadow-[0_4px_10px_rgba(15,23,42,0.06),0_18px_36px_-8px_rgba(15,23,42,0.14),0_24px_46px_-14px_rgba(245,158,11,0.22)]',
          'cursor-pointer',
        )}
      >
        {/* 1. ÜST BAŞLIK BLOĞU (Rafine Editorial Tipografi — Büyük Harf Karmaşası Yok) */}
        <div className="px-5 pt-4 pb-4 min-h-[96px] flex flex-col justify-center bg-gradient-to-b from-amber-50/35 via-white to-white dark:from-amber-500/[0.05] dark:via-zinc-900 dark:to-zinc-900">
          <span className="text-[10.5px] font-semibold tracking-[0.04em] text-amber-700/80 dark:text-amber-400/90 truncate">
            {item.category}
          </span>
          <h3 className="mt-1 font-display text-[15px] font-semibold tracking-[-0.015em] leading-[1.35] text-[#0F172A] dark:text-zinc-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors line-clamp-2 [text-wrap:balance]">
            {cleanTitle}
          </h3>
        </div>

        {/* 2. ORTA SAF GÖRSEL ALANI */}
        <div className="relative aspect-[4/3.4] w-full overflow-hidden bg-slate-100 dark:bg-zinc-800 border-t border-slate-100 dark:border-zinc-800/80">
          {item.imageUrl ? (
            <Image
              src={item.imageUrl}
              alt={cleanTitle}
              fill
              loading="lazy"
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 300px"
              unoptimized
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <Store className="h-9 w-9 opacity-30" />
            </div>
          )}
        </div>

        {/* 3. ALT TAM GENİŞLİK GİRİŞİMBEE RENK PALETİ AKSİYON ŞERİDİ (Hover'da Yanıp Söner) */}
        <div className="gc-incele-hover-pulse w-full bg-amber-50/90 group-hover:bg-amber-500 dark:bg-amber-500/15 dark:group-hover:bg-amber-500 border-t border-amber-200/75 group-hover:border-amber-500 dark:border-amber-500/25 py-3 px-4 flex items-center justify-center transition-colors duration-200">
          <span className="font-display text-[13px] font-semibold tracking-[0.02em] text-amber-950 group-hover:text-slate-950 dark:text-amber-300 dark:group-hover:text-slate-950 transition-colors duration-200">
            İncele
          </span>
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
        'group flex h-full min-h-[19rem] flex-col items-center justify-center p-6 text-center rounded-2xl',
        'border border-dashed border-amber-400/70 dark:border-amber-500/40 bg-amber-50/30 dark:bg-zinc-900 transition-colors duration-300',
        'hover:border-amber-500 hover:bg-amber-50/60',
      )}
    >
      <span className="text-[11px] font-semibold tracking-[0.04em] text-amber-600 dark:text-amber-400">
        Yeni Nesil İş Modelleri
      </span>
      <h3 className="mt-1.5 font-display text-[15px] font-semibold tracking-[-0.015em] text-[#0F172A] dark:text-white">
        Yeni Niş Fikirleri Keşfet
      </h3>
    </Link>
  );
}
