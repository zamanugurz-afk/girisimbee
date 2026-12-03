import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ADS_ROUTES } from '@/features/ads/constants/ad-inquiry.constants';

export const metadata: Metadata = {
  title: 'Ödeme Sonucu — Girisimbee',
  robots: { index: false, follow: false },
};

export default function ReklamOdemeSonucPage({
  searchParams,
}: {
  searchParams: { status?: string; itemId?: string; message?: string };
}) {
  const ok = searchParams.status === 'ok';
  const itemId = searchParams.itemId;
  const message = searchParams.message;

  return (
    <main className="gc-header-offset min-h-[75svh] flex items-center justify-center px-4 py-12 bg-slate-100/45 dark:bg-background">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/95 dark:border-zinc-800 ring-1 ring-slate-900/[0.03] shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_20px_-6px_rgba(15,23,42,0.09),0_18px_34px_-16px_rgba(15,23,42,0.08)]">
        <div className="px-6 pt-8 pb-6 text-center bg-gradient-to-b from-amber-50/40 via-white to-white dark:from-amber-500/[0.06] dark:via-zinc-900 dark:to-zinc-900">
          {ok ? (
            <>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-6 w-6" aria-hidden />
              </div>
              <h1 className="mt-4 font-display text-xl font-semibold tracking-[-0.015em] text-[#0F172A] dark:text-zinc-100">
                Reklamınız Yayınlandı
              </h1>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-600 dark:text-zinc-400">
                5.000 TL ödemeniz alındı. Kartınız Girişimbee Market vitrininde yayında.
              </p>
            </>
          ) : (
            <>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <XCircle className="h-6 w-6" aria-hidden />
              </div>
              <h1 className="mt-4 font-display text-xl font-semibold tracking-[-0.015em] text-[#0F172A] dark:text-zinc-100">
                Ödeme Tamamlanamadı
              </h1>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-600 dark:text-zinc-400">
                {message || 'Ödeme doğrulanamadı. Tekrar deneyebilir veya destek ekibimizle iletişime geçebilirsiniz.'}
              </p>
            </>
          )}
        </div>

        <div className="h-px mx-5 bg-slate-200/90 dark:bg-zinc-700/80" aria-hidden="true" />

        <div className="p-5 flex flex-wrap items-center justify-center gap-2.5">
          {ok ? (
            <>
              {itemId ? (
                <Link href={`/market/${itemId}`} className="group">
                  <div className="gc-incele-hover-pulse rounded-xl bg-amber-50/95 group-hover:bg-amber-500 border border-amber-200/80 group-hover:border-amber-500 py-2.5 px-4 flex items-center gap-1.5 transition-colors duration-200">
                    <span className="font-display text-[12.5px] font-semibold text-amber-950 group-hover:text-slate-950">
                      Kartı Görüntüle
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-amber-950 group-hover:text-slate-950" aria-hidden />
                  </div>
                </Link>
              ) : null}
              <Button asChild variant="outline" className="rounded-xl font-display text-[12.5px]">
                <Link href={ADS_ROUTES.market}>Market Vitrinine Git</Link>
              </Button>
            </>
          ) : (
            <>
              <Link href={ADS_ROUTES.public} className="group">
                <div className="gc-incele-hover-pulse rounded-xl bg-amber-50/95 group-hover:bg-amber-500 border border-amber-200/80 group-hover:border-amber-500 py-2.5 px-4 flex items-center gap-1.5 transition-colors duration-200">
                  <span className="font-display text-[12.5px] font-semibold text-amber-950 group-hover:text-slate-950">
                    Tekrar Dene
                  </span>
                </div>
              </Link>
              <Button asChild variant="outline" className="rounded-xl font-display text-[12.5px]">
                <Link href={ADS_ROUTES.market}>Market Vitrinine Dön</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
