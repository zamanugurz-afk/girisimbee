'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { readAutoModerationMeta } from '@/features/listings/lib/listing-auto-publish';
import type { ListingDetail } from '@/features/listings';

interface ListingAutoModerationBannerProps {
  listing: ListingDetail;
  isOwner: boolean;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function ListingAutoModerationBanner({
  listing,
  isOwner,
}: ListingAutoModerationBannerProps) {
  const router = useRouter();
  const meta = readAutoModerationMeta(
    (listing.customFields ?? {}) as Record<string, unknown>,
  );

  const isScheduled = listing.status === 'pending_review' && meta?.state === 'scheduled';
  const isRejectedMismatch =
    listing.status === 'rejected' &&
    (meta?.state === 'category_mismatch' || meta?.state === 'safety_rejected');

  const [remainingMs, setRemainingMs] = useState<number>(() => {
    if (!isScheduled || !meta?.autoPublishAt) return 0;
    return Math.max(0, Date.parse(meta.autoPublishAt) - Date.now());
  });
  const [finalizing, setFinalizing] = useState(false);
  const [justPublished, setJustPublished] = useState(false);

  useEffect(() => {
    if (!isOwner || !isScheduled || !meta?.autoPublishAt || justPublished) return;

    const targetMs = Date.parse(meta.autoPublishAt);
    let triggered = false;

    const triggerFinalize = async () => {
      if (triggered) return;
      triggered = true;
      setFinalizing(true);
      try {
        const res = await fetch(`/api/listings/${listing.id}/auto-publish`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'finalize' }),
        });
        if (res.ok) {
          const data = (await res.json()) as { state?: string; status?: string };
          if (data.status === 'published' || data.state === 'published') {
            setJustPublished(true);
            toast.success('İlanınız otomatik kontrolleri geçerek yayına alındı!');
            router.refresh();
            return;
          }
          if (data.status === 'rejected' || data.state === 'category_mismatch') {
            toast.error('İlanınız kategori uyumsuzluğu nedeniyle yayına alınmadı.');
            router.refresh();
            return;
          }
        }
      } catch {
        // retry on next refresh
      } finally {
        setFinalizing(false);
      }
    };

    const tick = () => {
      const rem = Math.max(0, targetMs - Date.now());
      setRemainingMs(rem);
      if (rem <= 0) {
        void triggerFinalize();
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [isOwner, isScheduled, meta?.autoPublishAt, listing.id, router, justPublished]);

  if (!isOwner) return null;

  if (justPublished) {
    return (
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300/80 bg-emerald-50/90 px-4 py-3 text-emerald-900 dark:border-emerald-700/60 dark:bg-emerald-950/40 dark:text-emerald-200">
        <div className="flex items-center gap-2.5 text-sm font-medium">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>İlanınız otomatik kontrolleri başarıyla geçerek yayına alındı.</span>
        </div>
      </div>
    );
  }

  if (isScheduled) {
    return (
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/80 bg-amber-50/90 px-4 py-3 text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium">
          <Clock className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 animate-pulse" />
          <span>
            İlanınız otomatik kalite ve kategori kontrolünde — herhangi bir sorun bulunmazsa{' '}
            <strong className="tabular-nums font-bold">
              {finalizing ? 'yayınlanıyor…' : formatCountdown(remainingMs)}
            </strong>{' '}
            içinde ilanlar listesinde otomatik olarak yayınlanacaktır.
          </span>
        </div>
        <span className="inline-flex items-center rounded-full border border-amber-300/90 bg-white/80 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-700 dark:bg-zinc-900 dark:text-amber-300">
          Otomatik Kontrol Aşamasında
        </span>
      </div>
    );
  }

  if (isRejectedMismatch && meta) {
    return (
      <div className="mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-300/90 bg-rose-50/95 px-4 py-3.5 text-rose-950 dark:border-rose-700/70 dark:bg-rose-950/40 dark:text-rose-200">
        <div className="flex items-start gap-2.5 text-xs sm:text-sm">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" />
          <div className="space-y-0.5">
            <p className="font-semibold">
              {meta.state === 'category_mismatch'
                ? 'İlanınız Kategori Uyumsuzluğu Nedeniyle Yayına Alınmadı'
                : 'İlanınız Güvenlik Kontrolünden Geçemedi'}
            </p>
            <p className="text-rose-800/90 dark:text-rose-300/90">
              {meta.reason}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button asChild size="sm" variant="outline" className="h-8 text-xs">
            <Link href={`/ilan/duzenle/${listing.id}`}>
              <Pencil className="h-3.5 w-3.5 mr-1.5" />
              İlanı Düzenle
            </Link>
          </Button>
          {meta.suggestedCreateUrl && meta.detectedCategoryLabel ? (
            <Button asChild size="sm" className="h-8 text-xs bg-rose-600 hover:bg-rose-700 text-white">
              <Link href={meta.suggestedCreateUrl}>
                {meta.detectedCategoryLabel} Kategorisine Geç
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    );
  }

  return null;
}
