'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface AnimatedJobIconProps {
  text: string;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Hizmet kalemi veya alt kategori adına göre o işi anlatan
 * temiz ve statik konu emojisi döndürür (İş Kurma Asistanı kart standardı).
 */
export function AnimatedJobIcon({ text, size = 'md', className }: AnimatedJobIconProps) {
  const q = text.toLowerCase();
  const sizeClass = size === 'sm' ? 'text-sm leading-none' : 'text-xl sm:text-2xl leading-none';

  let emoji = '✨';

  if (q.includes('kaçak akım') || q.includes('elektrik') || q.includes('sigorta') || q.includes('röle') || q.includes('avize') || q.includes('kamera')) {
    emoji = '⚡';
  } else if (q.includes('kaçak') || q.includes('su ') || q.includes('banyo') || q.includes('musluk')) {
    emoji = '💧';
  } else if (q.includes('tıkanıklık') || q.includes('gider') || q.includes('pimaş') || q.includes('robot')) {
    emoji = '🌀';
  } else if (q.includes('kombi') || q.includes('ısıtma') || q.includes('petek') || q.includes('doğalgaz')) {
    emoji = '🔥';
  } else if (q.includes('klima') || q.includes('beyaz eşya') || q.includes('havalandırma')) {
    emoji = '❄️';
  } else if (q.includes('kapı') || q.includes('kilit') || q.includes('barel') || q.includes('çilingir') || q.includes('anahtar')) {
    emoji = '🔑';
  } else if (q.includes('oto') || q.includes('araç') || q.includes('fren') || q.includes('lastik') || q.includes('kaporta') || q.includes('nakliyat')) {
    emoji = '🚗';
  } else if (q.includes('ceza') || q.includes('dava') || q.includes('boşanma') || q.includes('tahliye') || q.includes('icra') || q.includes('hukuk') || q.includes('arabulucu')) {
    emoji = '⚖️';
  } else if (q.includes('vergi') || q.includes('bordro') || q.includes('defter') || q.includes('kuruluş') || q.includes('kdv') || q.includes('tescil') || q.includes('tasdik')) {
    emoji = '🧾';
  } else if (q.includes('ruhsat') || q.includes('mimari') || q.includes('rölöve') || q.includes('statik') || q.includes('harita') || q.includes('ekspertiz') || q.includes('değerleme')) {
    emoji = '📐';
  } else if (q.includes('diş') || q.includes('muayene') || q.includes('aşılama') || q.includes('karma aşı') || q.includes('kısır') || q.includes('diyet') || q.includes('terapi') || q.includes('implant')) {
    emoji = '🩺';
  } else if (q.includes('foto') || q.includes('çekim') || q.includes('düğün') || q.includes('film')) {
    emoji = '📸';
  } else if (q.includes('web') || q.includes('yazılım') || q.includes('seo') || q.includes('e-ticaret') || q.includes('tasarım') || q.includes('logo')) {
    emoji = '💻';
  } else if (q.includes('boya') || q.includes('fayans') || q.includes('marangoz') || q.includes('tadilat') || q.includes('montaj')) {
    emoji = '🔨';
  }

  return (
    <span className={cn('inline-flex items-center justify-center select-none shrink-0', sizeClass, className)}>
      {emoji}
    </span>
  );
}
