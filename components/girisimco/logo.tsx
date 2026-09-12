'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandMarkSlot } from '@/components/girisimco/brand-mark-slot';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  variant?: 'full' | 'mark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZE_CONFIG = {
  sm: {
    mark: 30,
    fullMark: 32,
    markGap: '-mr-0.5',
    text: 'text-[1.05rem] sm:text-[1.15rem]',
  },
  md: {
    mark: 34,
    fullMark: 38,
    markGap: '-mr-1',
    text: 'text-[1.2rem] sm:text-[1.35rem]',
  },
  lg: {
    mark: 42,
    fullMark: 48,
    markGap: '-mr-1.5',
    text: 'text-[1.5rem] sm:text-[1.75rem]',
  },
  xl: {
    mark: 52,
    fullMark: 60,
    markGap: '-mr-2',
    text: 'text-[2.1rem] sm:text-[2.5rem]',
  },
} as const;

/**
 * Agreed lockup: [bee+G] + ir(navy) + isim(emerald) + bee(amber)
 * Existing bee mark is completely untouched.
 */
export function GirisimbeeLogo({ className, variant = 'full', size = 'md' }: LogoProps) {
  const pathname = usePathname();
  const isMark = variant === 'mark';
  const config = SIZE_CONFIG[size] ?? SIZE_CONFIG.md;

  return (
    <Link
      href="/"
      prefetch
      className={cn(
        'group relative z-30 inline-flex shrink-0 items-center gap-0 cursor-pointer select-none',
        className,
      )}
      aria-label="Girişimbee Ana Sayfa"
      onClick={(event) => {
        if (pathname === '/') {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          event.preventDefault();
          window.location.href = '/';
        }
      }}
    >
      {/* Orijinal arı maskotu (Dokunulmadı) */}
      <BrandMarkSlot
        size={isMark ? config.mark : config.fullMark}
        priority
        className={cn(!isMark && config.markGap)}
      />

      {!isMark && (
        <span
          className={cn(
            'font-display font-bold leading-none tracking-tight inline-flex items-baseline',
            config.text,
          )}
        >
          {/* 'ir' kısmı (Lacivert / Dark mode Beyaz) */}
          <span className="text-[#0F172A] dark:text-white transition-colors">ir</span>

          {/* 'isim' kısmı (Zümrüt Yeşili - 's' çengelsiz düz s) */}
          <span className="text-emerald-600 dark:text-emerald-400 transition-colors">isim</span>

          {/* 'bee' kısmı (Altın Sarısı) */}
          <span className="text-[#F59E0B] dark:text-amber-400 transition-colors">bee</span>
        </span>
      )}
    </Link>
  );
}

/** @deprecated Prefer GirisimbeeLogo */
export const GirisimcoLogo = GirisimbeeLogo;
