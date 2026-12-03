'use client';

import React from 'react';
import Link from 'next/link';
import { Mail, ArrowUpRight } from 'lucide-react';
import { GirisimbeeLogo as SiteLogo } from '@/components/girisimco/logo';
import { BRAND_TAGLINE } from '@/features/shared/constants/brand';
import { CONTACT_EMAILS } from '@/features/shared/constants/contact';
import { BrandWordmark } from '@/components/girisimco/brand-wordmark';
import { GC_PAGE_CONTAINER_CLASS } from '@/components/girisimco/home/layout-scale.config';
import {
  FOOTER_AUXILIARY_LINKS,
  FOOTER_NAVIGATION_SECTIONS,
} from '@/components/girisimco/footer.config';
import { cn } from '@/lib/utils';

export { FOOTER_AUXILIARY_LINKS, FOOTER_NAVIGATION_SECTIONS };

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-slate-200/80 dark:border-zinc-800/80 bg-white/85 dark:bg-zinc-950/85 backdrop-blur-xl pt-12 pb-8 sm:pt-14 sm:pb-10">
      <div className={cn('mx-auto w-full px-5 lg:px-8', GC_PAGE_CONTAINER_CLASS)}>
        {/* Üst Ana Izgara */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[290px_minmax(0,1fr)] lg:gap-10">
          {/* Sol Kolon: Marka ve İletişim */}
          <div className="flex flex-col justify-between">
            <div>
              <SiteLogo />
              <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400 font-normal leading-relaxed max-w-xs">
                {BRAND_TAGLINE}
              </p>

              <div className="mt-6 space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-400 dark:text-zinc-500">
                  Destek ve İletişim
                </div>
                <div className="flex flex-col gap-2">
                  <a
                    href={`mailto:${CONTACT_EMAILS.support}`}
                    className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-medium text-zinc-700 dark:text-zinc-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>{CONTACT_EMAILS.support}</span>
                  </a>
                  <a
                    href={`mailto:${CONTACT_EMAILS.ads}`}
                    className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-medium text-zinc-700 dark:text-zinc-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-zinc-400 shrink-0" />
                    <span>{CONTACT_EMAILS.ads}</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200/70 dark:border-zinc-800/70 flex flex-wrap items-center gap-x-3.5 gap-y-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {FOOTER_AUXILIARY_LINKS.map((item, idx) => (
                <React.Fragment key={item.href}>
                  {idx > 0 && <span className="text-slate-300 dark:text-zinc-700">·</span>}
                  <Link
                    href={item.href}
                    className="hover:text-amber-600 dark:hover:text-amber-400 inline-flex items-center gap-1 transition-colors"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-3 h-3 text-zinc-400" />
                  </Link>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Sağ Kolonlar: Keşfet, Araçlar ve Radar, Platform, Yasal ve Güvenlik */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x divide-slate-200/75 dark:divide-zinc-800/75">
            {FOOTER_NAVIGATION_SECTIONS.map((section, idx) => (
              <div
                key={section.title}
                className={cn(
                  'flex flex-col gap-3.5',
                  idx === 0
                    ? 'lg:pr-6 lg:pl-0'
                    : idx === FOOTER_NAVIGATION_SECTIONS.length - 1
                      ? 'lg:pl-6 lg:pr-0'
                      : 'lg:px-6',
                )}
              >
                <h4 className="font-display text-[11px] font-extrabold uppercase tracking-[0.12em] text-slate-900 dark:text-zinc-100">
                  {section.title}
                </h4>
                <ul className="space-y-2.5">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors font-medium inline-block leading-snug"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Alt Bilgi Çubuğu (Bottom Bar) */}
        <div className="mt-10 pt-6 border-t border-slate-200/75 dark:border-zinc-800/75 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">
            &copy; {currentYear} <BrandWordmark />. Tüm hakları saklıdır. KVKK Korumalı Platform.
          </p>

          <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>Güvenli ve Doğrulanmış Ağ</span>
            </span>
            <span className="text-slate-300 dark:text-zinc-700">·</span>
            <span className="text-zinc-400 dark:text-zinc-500">TR</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
