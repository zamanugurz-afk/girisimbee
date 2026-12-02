'use client';

import { memo } from 'react';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { Header as SiteHeader } from '@/components/girisimco/header';
import { Footer as SiteFooter } from '@/components/girisimco/footer';
import { LEGACY_TOKEN_ROUTE_PATTERN } from '@/features/authentication/constants/routes';
import { cn } from '@/lib/utils';

const AUTH_PAGES = new Set([
  '/giris',
  '/sifremi-unuttum',
  '/sifre-sifirla',
  '/sifre-yenile',
  '/eposta-dogrula',
]);

const NO_FOOTER_PAGES = new Set([
  '/kayit',
]);

function usesSiteChrome(pathname: string): boolean {
  if (pathname.startsWith('/zamansigorta')) return false;
  if (AUTH_PAGES.has(pathname)) return false;
  if (pathname.startsWith('/admin')) return false;
  if (pathname.startsWith('/dashboard')) return false;
  if (pathname.startsWith('/hesabim')) return false;
  if (pathname.startsWith('/auth/')) return false;
  if (LEGACY_TOKEN_ROUTE_PATTERN.test(pathname)) return false;
  return true;
}

/** Mounted once — pathname changes only toggle visibility, never remount header hooks. */
const PersistentSiteHeader = memo(function PersistentSiteHeader() {
  return <SiteHeader />;
});

const PersistentSiteFooter = memo(function PersistentSiteFooter() {
  return <SiteFooter />;
});

/**
 * Persistent site chrome — header/footer stay mounted (hidden on auth/admin)
 * so client navigations do not remount Header hooks/subscriptions.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith('/zamansigorta')) {
    return <>{children}</>;
  }
  const showChrome = usesSiteChrome(pathname);
  const isAuthModalPage = NO_FOOTER_PAGES.has(pathname) || pathname?.startsWith('/kayit');
  const isWizardPage = pathname?.startsWith('/ilan/olustur');
  const hideFooter = isAuthModalPage || isWizardPage;

  return (
    <>
      <div className={cn(!showChrome && 'hidden')} aria-hidden={!showChrome}>
        <PersistentSiteHeader />
      </div>
      <div className={cn(showChrome && (isAuthModalPage ? 'h-screen pt-[var(--gc-header-height,3.75rem)] bg-background flex flex-col justify-center overflow-y-auto' : 'min-h-screen bg-background'))}>
        {children}
      </div>
      <div className={cn((!showChrome || hideFooter) && 'hidden')} aria-hidden={!showChrome || hideFooter}>
        <PersistentSiteFooter />
      </div>
    </>
  );
}
