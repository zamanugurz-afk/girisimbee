'use client';

import { useEffect, useRef } from 'react';
import type { ListingFormValues } from '@/features/listings/form/category-listing-form';

interface UseListingFormAutosaveOptions {
  storageKey: string;
  values: ListingFormValues;
  enabled?: boolean;
  onSaved?: (savedAt: Date) => void;
}

/**
 * Ürün kararı: ilan formlarında otomatik taslak tutulmaz.
 * Hook, kullanıldığı yerlerde imza uyumluluğu için duruyor ancak yazma ve geri
 * yükleme tamamen devre dışı; yalnızca eski oturumlardan kalan taslakları
 * ilk açılışta temizler. Formlar her zaman boş açılır.
 */
export function useListingFormAutosave({
  storageKey,
}: UseListingFormAutosaveOptions) {
  const lastWrittenRef = useRef<string | null>(null);

  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
  }, [storageKey]);

  return {
    clearDraft: () => {
      try {
        localStorage.removeItem(storageKey);
        lastWrittenRef.current = null;
      } catch {
        // ignore
      }
    },
    peekDraftMeta: (): { savedAt: number } | null => null,
    restoreDraft: (): ListingFormValues | null => null,
  };
}

export function buildListingDraftStorageKey(
  categoryId: string,
  listingTypeId: string,
  listingId?: string,
): string {
  if (listingId) return `Girisimbee-listing-draft-v2:edit:${listingId}`;
  return `Girisimbee-listing-draft-v2:create:${categoryId}:${listingTypeId}`;
}

export function formatDraftAge(savedAt: number): string {
  const minutes = Math.max(1, Math.round((Date.now() - savedAt) / 60_000));
  if (minutes < 60) return `${minutes} dk önce`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} sa önce`;
  const days = Math.round(hours / 24);
  return `${days} gün önce`;
}
