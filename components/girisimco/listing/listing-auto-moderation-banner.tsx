'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { readAutoModerationMeta } from '@/features/listings/lib/listing-auto-publish';
import type { ListingDetail } from '@/features/listings';

interface ListingAutoModerationBannerProps {
  listing: ListingDetail;
  isOwner: boolean;
}

/**
 * Headless background watcher (renders nothing).
 * Silently finalizes scheduled 2-3 minute auto-publish once the verification window
 * elapses, then notifies the owner via toast & in-app notification (Sahibinden-style).
 */
export function ListingAutoModerationBanner({
  listing,
  isOwner,
}: ListingAutoModerationBannerProps) {
  const router = useRouter();
  const meta = readAutoModerationMeta(
    (listing.customFields ?? {}) as Record<string, unknown>,
  );

  const isScheduled = listing.status === 'pending_review' && meta?.state === 'scheduled';

  useEffect(() => {
    if (!isOwner || !isScheduled || !meta?.autoPublishAt) return;

    const targetMs = Date.parse(meta.autoPublishAt);
    const delayMs = Math.max(0, targetMs - Date.now());
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      if (cancelled) return;
      try {
        const res = await fetch(`/api/listings/${listing.id}/auto-publish`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'finalize' }),
        });
        if (cancelled || !res.ok) return;
        const data = (await res.json()) as { state?: string; status?: string };
        if (data.status === 'published' || data.state === 'published') {
          toast.success('İlanınız yayına alındı.');
          window.dispatchEvent(new CustomEvent('Girisimbee:notifications-changed'));
          router.refresh();
        } else if (data.status === 'rejected' || data.state === 'category_mismatch') {
          toast.error('İlanınız kategori uyumsuzluğu nedeniyle yayına alınmadı. Detaylar bildirimlerinize gönderildi.');
          window.dispatchEvent(new CustomEvent('Girisimbee:notifications-changed'));
          router.refresh();
        }
      } catch {
        // silent fallback — server loader will finalize on next visit
      }
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isOwner, isScheduled, meta?.autoPublishAt, listing.id, router]);

  return null;
}
