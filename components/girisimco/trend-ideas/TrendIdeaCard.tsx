'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Store } from 'lucide-react';
import { PracticalBusinessIdea } from '@/lib/data/monthly-trend-ideas';
import { cn } from '@/lib/utils';

/**
 * Girişimbee renk paletinde editorial minimalist Trend İş Fikri kartı:
 * Üstte sade lacivert başlık (hafif kehribar geçişli beyaz zemin),
 * ortada engelsiz saf görsel, altta tam genişlik Girişimbee lacivert (#0F172A)
 * ve hover'da kehribar (#F59E0B) İNCELE şeridi.
 */
export function TrendIdeaCard({ item }: { item: PracticalBusinessIdea; index?: number }) {
  const detailHref = `/trend-fikirler/${item.id}`;
  const cleanTitle = item.title.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const uppercaseTrTitle = cleanTitle.toLocaleUpperCase('tr-TR');

  return (
    <Link href={detailHref} prefetch={true} className="block h-full">
      <article
        className={cn(
          'group flex h-full flex-col justify-between overflow-hidden rounded-xl',
          'border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900',
          'shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)] transition-all duration-300 ease-out',
          'hover:border-amber-400/80 dark:hover:border-amber-500/60 hover:shadow-[0_14px_30px_-10px_rgba(245,158,11,0.18)] hover:-translate-y-0.5',
          'cursor-pointer',
        )}
      >
        {/* 1. ÜST BAŞLIK BLOĞU (Girişimbee Lacivert Tipografi + Çok Hafif Kehribar Üst Ton) */}
        <div className="px-5 pt-4 pb-3.5 min-h-[78px] flex items-start bg-gradient-to-b from-amber-50/45 via-white to-white dark:from-amber-500/[0.05] dark:via-zinc-900 dark:to-zinc-900">
          <h3 className="text-[13px] sm:text-[13.5px] font-semibold tracking-[0.035em] leading-[1.4] text-[#0F172A] dark:text-zinc-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors line-clamp-2">
            {uppercaseTrTitle}
          </h3>
        </div>

        {/* 2. ORTA GÖRSEL ALANI (Sıfır Rozet, Sıfır Karartma — Saf Görsel) */}
        <div className="relative aspect-[4/3.4] w-full overflow-hidden bg-slate-100 dark:bg-zinc-800 border-y border-slate-100 dark:border-zinc-800/80">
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

        {/* 3. ALT TAM GENİŞLİK GİRİŞİMBEE LACİVERT -> KEHRİBAR AKSİYON ŞERİDİ */}
        <div className="w-full bg-[#0F172A] group-hover:bg-[#F59E0B] dark:bg-zinc-800 dark:group-hover:bg-amber-500 py-3.5 px-4 text-center transition-colors duration-200">
          <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-white group-hover:text-[#0F172A] dark:text-zinc-100 dark:group-hover:text-slate-950 transition-colors duration-200">
            İNCELE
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
        'group flex h-full min-h-[19rem] flex-col items-center justify-center p-6 text-center rounded-xl',
        'border border-dashed border-amber-400/70 dark:border-amber-500/40 bg-amber-50/30 dark:bg-zinc-900 transition-colors duration-300',
        'hover:border-amber-500 hover:bg-amber-50/60',
      )}
    >
      <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-600 dark:text-amber-400">
        YENİ NESİL İŞ MODELLERİ
      </span>
      <h3 className="mt-2 text-sm font-semibold uppercase tracking-[0.04em] text-[#0F172A] dark:text-white">
        YENİ NİŞ FİKİRLERİ KEŞFET
      </h3>
    </Link>
  );
}
