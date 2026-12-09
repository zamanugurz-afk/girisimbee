/**
 * Pre-publish automated moderation & 2-3 minute scheduled auto-publish metadata.
 *
 * Stored under `listing.customFields._autoModeration` so no DB schema migration
 * is required and both Supabase & Mock repositories persist it seamlessly.
 */

export const AUTO_PUBLISH_DELAY_MS = 150_000; // 2 minutes 30 seconds (2-3 minute window)

export type AutoModerationState =
  | 'scheduled'
  | 'published'
  | 'category_mismatch'
  | 'safety_rejected';

export interface ListingAutoModerationMeta {
  state: AutoModerationState;
  checkedAt: string;
  scheduledAt?: string;
  autoPublishAt?: string;
  publishedAt?: string;
  reason?: string | null;
  selectedCategoryId?: string;
  selectedCategoryLabel?: string;
  detectedCategoryId?: string | null;
  detectedCategoryLabel?: string | null;
  suggestedCreateUrl?: string | null;
  matchedSignals?: string[];
}

export function readAutoModerationMeta(
  customFields: Record<string, unknown> | null | undefined,
): ListingAutoModerationMeta | null {
  if (!customFields || typeof customFields !== 'object') return null;
  const raw = customFields._autoModeration;
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const state = obj.state;
  if (
    state !== 'scheduled' &&
    state !== 'published' &&
    state !== 'category_mismatch' &&
    state !== 'safety_rejected'
  ) {
    return null;
  }
  return {
    state,
    checkedAt: typeof obj.checkedAt === 'string' ? obj.checkedAt : new Date().toISOString(),
    scheduledAt: typeof obj.scheduledAt === 'string' ? obj.scheduledAt : undefined,
    autoPublishAt: typeof obj.autoPublishAt === 'string' ? obj.autoPublishAt : undefined,
    publishedAt: typeof obj.publishedAt === 'string' ? obj.publishedAt : undefined,
    reason: typeof obj.reason === 'string' ? obj.reason : null,
    selectedCategoryId: typeof obj.selectedCategoryId === 'string' ? obj.selectedCategoryId : undefined,
    selectedCategoryLabel: typeof obj.selectedCategoryLabel === 'string' ? obj.selectedCategoryLabel : undefined,
    detectedCategoryId: typeof obj.detectedCategoryId === 'string' ? obj.detectedCategoryId : null,
    detectedCategoryLabel: typeof obj.detectedCategoryLabel === 'string' ? obj.detectedCategoryLabel : null,
    suggestedCreateUrl: typeof obj.suggestedCreateUrl === 'string' ? obj.suggestedCreateUrl : null,
    matchedSignals: Array.isArray(obj.matchedSignals)
      ? obj.matchedSignals.filter((s): s is string => typeof s === 'string')
      : undefined,
  };
}
