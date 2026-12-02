'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Store } from 'lucide-react';
import { PracticalBusinessIdea } from '@/lib/data/monthly-trend-ideas';
import { cn } from '@/lib/utils';

/**
 * Girişimbee renk paletinde yatay 2'li editoryal Trend İş Fikri kartı:
 * Solda engelsiz saf görsel, sağda kesintisiz başlık + kısa özet
 * ve altta hover anında yanıp sönen sıcak kehribar İncele şeridi.
 */
export function TrendIdeaCard({ item }: { item: PracticalBusinessIdea; index?: number }) {
  const detailHref = `/trend-fikirler/${item.id}`;
  const cleanTitle = item.title.replace(/\s*\([^)]*\)\s*$/, '').trim();

  return (
    <Link href={detailHref} prefetch={true} className="block h-full">
      <article
        className={cn(
          'group flex h-full flex-col sm:flex-row sm:h-[304px] overflow-hidden rounded-2xl',
          'border border-slate-200/95 dark:border-zinc-800 bg-white dark:bg-zinc-900',
          'ring-1 ring-slate-900/[0.03] dark:ring-white/[0.04]',
          'shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_20px_-6px_rgba(15,23,42,0.09),0_18px_34px_-16px_rgba(15,23,42,0.08)]',
          'dark:shadow-[0_2px_6px_rgba(0,0,0,0.35),0_14px_28px_-10px_rgba(0,0,0,0.5)]',
          'transition-all duration-300 ease-out',
          'hover:border-amber-400/80 dark:hover:border-amber-500/60 hover:-translate-y-1',
          'hover:shadow-[0_4px_10px_rgba(15,23,42,0.06),0_18px_36px_-8px_rgba(15,23,42,0.14),0_24px_46px_-14px_rgba(245,158,11,0.22)]',
          'cursor-pointer',
        )}
      >
        {/* 1. SOL SAF GÖRSEL ALANI (Temiz Çerçeveli) */}
        <div className="sm:w-[45%] sm:h-full shrink-0 p-3.5 sm:p-4 bg-white dark:bg-zinc-900">
          <div className="relative aspect-[16/10] sm:aspect-auto h-full w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-zinc-800 ring-1 ring-slate-900/[0.04] dark:ring-white/[0.06]">
            {item.imageUrl ? (
              <Image
                src={item.imageUrl}
                alt={cleanTitle}
                fill
                loading="lazy"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 45vw, 320px"
                unoptimized
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-400">
                <Store className="h-9 w-9 opacity-30" />
              </div>
            )}
          </div>
        </div>

        {/* GİRİŞİMBEE AYRIM ÇİZGİSİ (Görsel ile Metin Arasında) */}
        <div
          className="h-px mx-4 sm:mx-0 sm:h-auto sm:w-px sm:my-5 bg-slate-200/90 dark:bg-zinc-700/80 shrink-0"
          aria-hidden="true"
        />

        {/* 2. SAĞ EDİTORYAL İÇERİK VE AKSİYON BLOĞU */}
        <div className="flex flex-1 min-w-0 flex-col justify-between p-5 sm:p-6 bg-gradient-to-br from-amber-50/30 via-white to-white dark:from-amber-500/[0.04] dark:via-zinc-900 dark:to-zinc-900">
          <div className="min-w-0">
            <span className="block text-[11.5px] font-semibold tracking-[0.04em] text-amber-700/90 dark:text-amber-400/90 truncate">
              {item.category}
            </span>
            <h3 className="mt-1.5 font-display text-[19px] font-semibold tracking-[-0.02em] leading-[1.28] text-[#0F172A] dark:text-zinc-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors [text-wrap:balance]">
              {cleanTitle}
            </h3>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-slate-600 dark:text-zinc-400 line-clamp-3">
              {item.tagline}
            </p>
          </div>

          {/* 3. ALT KEHRİBAR İNCELE ÇUBUĞU (Hover'da Yanıp Söner) */}
          <div className="gc-incele-hover-pulse mt-4 w-full rounded-xl bg-amber-50/95 group-hover:bg-amber-500 dark:bg-amber-500/15 dark:group-hover:bg-amber-500 border border-amber-200/80 group-hover:border-amber-500 dark:border-amber-500/25 py-3 px-4 flex items-center justify-center transition-colors duration-200">
            <span className="font-display text-[13.5px] font-semibold tracking-[0.02em] text-amber-950 group-hover:text-slate-950 dark:text-amber-300 dark:group-hover:text-slate-950 transition-colors duration-200">
              İncele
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
