'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Store } from 'lucide-react';
import { PracticalBusinessIdea } from '@/lib/data/monthly-trend-ideas';
import { cn } from '@/lib/utils';

/**
 * Editorial minimalist Trend İş Fikri kartı:
 * Üstte sade tipografik başlık, ortada engelsiz temiz görsel,
 * altta tam genişlik mat siyah İNCELE çubuğu.
 */
export function TrendIdeaCard({ item }: { item: PracticalBusinessIdea; index?: number }) {
  const detailHref = `/trend-fikirler/${item.id}`;
  // Parantez içi İngilizce alt ekleri kart başlığından temizleyerek sadeleştir (detayda tam başlık kalır)
  const cleanTitle = item.title.replace(/\s*\([^)]*\)\s*$/, '').trim();
  const uppercaseTrTitle = cleanTitle.toLocaleUpperCase('tr-TR');

  return (
    <Link href={detailHref} prefetch={true} className="block h-full">
      <article
        className={cn(
          'group flex h-full flex-col justify-between overflow-hidden',
          'border border-neutral-200 dark:border-zinc-800 bg-[#F8F8F7] dark:bg-zinc-900',
          'transition-colors duration-300 hover:border-neutral-400 dark:hover:border-zinc-600',
          'cursor-pointer',
        )}
      >
        {/* 1. ÜST BAŞLIK BLOĞU (Yalnızca Sade Editorial Başlık — Rozet/Etiket Yok) */}
        <div className="px-5 pt-5 pb-4 min-h-[82px] flex items-start">
          <h3 className="text-[13.5px] font-medium tracking-[0.04em] leading-[1.4] text-[#161616] dark:text-zinc-100 line-clamp-2">
            {uppercaseTrTitle}
          </h3>
        </div>

        {/* 2. ORTA GÖRSEL ALANI (Sıfır Rozet, Sıfır Karartma — Saf Görsel) */}
        <div className="relative aspect-[4/3.5] w-full overflow-hidden bg-[#F2F2F0] dark:bg-zinc-800">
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
            <div className="flex h-full w-full items-center justify-center text-neutral-400">
              <Store className="h-9 w-9 opacity-30" />
            </div>
          )}
        </div>

        {/* 3. ALT TAM GENİŞLİK MAT SİYAH AKSİYON ŞERİDİ */}
        <div className="w-full bg-[#161616] group-hover:bg-black dark:bg-zinc-100 dark:group-hover:bg-white py-3.5 px-4 text-center transition-colors duration-200">
          <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-white dark:text-zinc-950">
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
        'group flex h-full min-h-[19rem] flex-col items-center justify-center p-6 text-center',
        'border border-dashed border-neutral-300 dark:border-zinc-700 bg-[#F8F8F7] dark:bg-zinc-900 transition-colors duration-300',
        'hover:border-neutral-500',
      )}
    >
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
        YENİ NESİL İŞ MODELLERİ
      </span>
      <h3 className="mt-2 text-sm font-medium uppercase tracking-[0.04em] text-[#161616] dark:text-white">
        YENİ NİŞ FİKİRLERİ KEŞFET
      </h3>
    </Link>
  );
}
