'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Megaphone, Store } from 'lucide-react';
import { MarketAdCard } from '@/components/girisimco/home/HomeMarketSection';
import { PageHeroToolbar } from '@/components/girisimco/ui/page-hero-toolbar';
import {
  MarketAdvertiseBanner,
  MarketAdvertiseCta,
} from '@/features/ads';
import type { MarketItem } from '@/features/admin/market/types/market.types';
import { Button } from '@/components/ui/button';
import { toPublicMarketItem } from '@/features/admin/market/lib/public-market-item';
import {
  MARKET_BRAND_NAME,
  MARKET_CATALOG_DESCRIPTION,
  MARKET_CATALOG_TITLE,
  MARKET_EMPTY_BACK_CTA,
  MARKET_EMPTY_DESCRIPTION,
  MARKET_EMPTY_TITLE,
} from '@/features/admin/market/presentation/market-copy';

export function MarketCatalogView() {
  const [items, setItems] = useState<MarketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/market');
        if (!res.ok) throw new Error('load failed');
        const json = (await res.json()) as { data?: { items?: MarketItem[] } };
        const live = json.data?.items ?? [];
        if (!cancelled) {
          setItems(live.map(toPublicMarketItem));
        }
      } catch {
        if (!cancelled) {
          setItems([]);
          setError(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalGridCount = items.length + 1; // +1 for CTA

  return (
    <div className="gc-header-offset min-w-0 overflow-x-hidden bg-slate-50/40 dark:bg-background">
      <PageHeroToolbar
        title={MARKET_CATALOG_TITLE}
        description={MARKET_CATALOG_DESCRIPTION}
        eyebrow={MARKET_BRAND_NAME}
        accentColor="#8B5CF6"
        icon={Store}
        stats={[
          {
            label: 'Aktif Çözüm',
            value: loading ? '—' : `${items.length} Fırsat`,
            accentDot: true,
          },
        ]}
        primaryAction={{
          label: 'Çözümünü Yayınla',
          href: '/reklam',
          icon: Megaphone,
          variant: 'dark',
        }}
      />

      <div className="mx-auto min-w-0 max-w-[1280px] px-5 pt-4 pb-10 lg:px-8 lg:pt-5 lg:pb-12">
        <MarketAdvertiseBanner />

        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="min-h-[16rem] animate-pulse rounded-2xl border border-[#E6E8EE] bg-white dark:border-border dark:bg-card"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-center">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-6 flex flex-col items-start gap-4 rounded-2xl border border-dashed border-[#E6E8EE] bg-white px-5 py-10 sm:flex-row sm:items-center sm:justify-between dark:border-border dark:bg-card">
            <div className="min-w-0">
              <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-foreground">
                {MARKET_EMPTY_TITLE}
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">{MARKET_EMPTY_DESCRIPTION}</p>
            </div>
            <Button asChild className="w-full rounded-lg sm:w-auto">
              <Link href={MARKET_EMPTY_BACK_CTA.href}>{MARKET_EMPTY_BACK_CTA.label}</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 relative">
            {items.map((item, idx) => {
              const isNotLastColLg = (idx + 1) % 3 !== 0 && idx !== totalGridCount - 1;
              const isNotLastColSm = (idx + 1) % 2 !== 0 && idx !== totalGridCount - 1;

              return (
                <div key={item.id} className="relative flex flex-col h-full">
                  <MarketAdCard item={item} />
                  
                  {/* Masaüstü Dikey Ayrım Çizgisi (İki İlan Arasında) */}
                  {isNotLastColLg && (
                    <div className="hidden lg:block absolute -right-3 top-3 bottom-3 w-[1px] bg-slate-200/90 dark:bg-zinc-800 pointer-events-none" />
                  )}

                  {/* Tablet Dikey Ayrım Çizgisi (İki İlan Arasında) */}
                  {isNotLastColSm && (
                    <div className="hidden sm:block lg:hidden absolute -right-3 top-3 bottom-3 w-[1px] bg-slate-200/90 dark:bg-zinc-800 pointer-events-none" />
                  )}
                </div>
              );
            })}

            <div className="relative flex flex-col h-full">
              <MarketAdvertiseCta />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MarketCatalogView;
