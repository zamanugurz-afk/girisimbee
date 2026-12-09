import type { SupabaseClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { createServiceRoleClient, hasRealServiceRoleKey } from '@/lib/supabase/service';
import { getServerContainer } from '@/lib/persistence/container';
import { resolvePersistenceDriver } from '@/lib/persistence/types';
import { ids, type ListingId, type UserId } from '@/lib/domain/ids';
import { analyzeListingCategoryFit } from '@/features/listings/lib/listing-category-fit';
import {
  readAutoModerationMeta,
  type ListingAutoModerationMeta,
} from '@/features/listings/lib/listing-auto-publish';

export interface AutoPublishSweepResult {
  publishedIds: string[];
  rejectedIds: string[];
}

/**
 * Finds all `pending_review` listings owned by `userId` whose 2-3 minute
 * `autoPublishAt` timestamp has elapsed, runs final category-fit verification,
 * transitions them to `published` (or `rejected` on mismatch), and sends the
 * user an in-app notification.
 */
export async function sweepDueAutoPublishListingsForUser(
  userId: UserId,
  userSupabase?: SupabaseClient,
): Promise<AutoPublishSweepResult> {
  const publishedIds: string[] = [];
  const rejectedIds: string[] = [];

  const dbClient: SupabaseClient = hasRealServiceRoleKey()
    ? createServiceRoleClient()
    : (userSupabase ?? createClient());

  const container = getServerContainer(dbClient);
  const pendingResult = await container.listingRepository.search(
    {
      ownerId: userId,
      status: ['pending_review'],
    },
    { page: 1, limit: 25 },
  );

  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  for (const listing of pendingResult.data) {
    const cf = (listing.customFields ?? {}) as Record<string, unknown>;
    const meta = readAutoModerationMeta(cf);
    if (!meta || meta.state !== 'scheduled' || !meta.autoPublishAt) continue;

    const targetMs = Date.parse(meta.autoPublishAt);
    if (!Number.isFinite(targetMs) || now < targetMs) continue;

    const finalFit = analyzeListingCategoryFit({
      categoryId: String(listing.categoryId),
      title: listing.title,
      shortDescription: listing.shortDescription,
      longDescription: listing.longDescription,
      customFields: cf,
    });

    if (finalFit.verdict === 'mismatch_block') {
      const rejectedMeta: ListingAutoModerationMeta = {
        state: 'category_mismatch',
        checkedAt: nowIso,
        reason: finalFit.reason,
        selectedCategoryId: finalFit.selectedCategoryId,
        selectedCategoryLabel: finalFit.selectedCategoryLabel,
        detectedCategoryId: finalFit.detectedCategoryId,
        detectedCategoryLabel: finalFit.detectedCategoryLabel,
        suggestedCreateUrl: finalFit.suggestedCreateUrl,
        matchedSignals: finalFit.matchedSignals,
      };

      let updateFailed = false;
      if (resolvePersistenceDriver() === 'memory') {
        await container.listingRepository.update(listing.id as ListingId, {
          status: 'rejected',
          publishedAt: null,
          rejectedReason: finalFit.reason ?? 'Kategori uyumsuzluğu tespit edildi.',
          customFields: { ...cf, _autoModeration: rejectedMeta },
        } as any);
      } else {
        const { error } = await dbClient
          .from('marketplace_listings')
          .update({
            status: 'rejected',
            published_at: null,
            rejected_reason: finalFit.reason ?? 'Kategori uyumsuzluğu tespit edildi.',
            custom_fields: { ...cf, _autoModeration: rejectedMeta },
            updated_at: nowIso,
          })
          .eq('id', listing.id as ListingId);
        updateFailed = Boolean(error);
      }

      if (!updateFailed) {
        rejectedIds.push(listing.id);
        await container.notificationService
          .send({
            userId,
            type: 'system',
            title: 'İlanınız Kategori Uyumsuzluğu Nedeniyle Yayınlanmadı',
            body: `"${listing.title}" ilanınız "${finalFit.detectedCategoryLabel}" kategorisine uygun göründüğü için yayına alınmadı.`,
            actionUrl: finalFit.suggestedCreateUrl ?? `/ilan/${listing.id}`,
            entityType: 'listing',
            entityId: listing.id,
          })
          .catch(() => undefined);
      }
      continue;
    }

    const publishedMeta: ListingAutoModerationMeta = {
      ...meta,
      state: 'published',
      publishedAt: nowIso,
      checkedAt: nowIso,
    };

    let pubUpdateFailed = false;
    if (resolvePersistenceDriver() === 'memory') {
      await container.listingRepository.update(listing.id as ListingId, {
        status: 'published',
        publishedAt: listing.publishedAt ?? nowIso,
        rejectedReason: null,
        customFields: { ...cf, _autoModeration: publishedMeta },
      } as any);
    } else {
      const { error } = await dbClient
        .from('marketplace_listings')
        .update({
          status: 'published',
          published_at: listing.publishedAt ?? nowIso,
          rejected_reason: null,
          custom_fields: { ...cf, _autoModeration: publishedMeta },
          updated_at: nowIso,
        })
        .eq('id', listing.id as ListingId);
      pubUpdateFailed = Boolean(error);
    }

    if (!pubUpdateFailed) {
      publishedIds.push(listing.id);
      await container.notificationService
        .send({
          userId: ids.user(String(userId)) as UserId,
          type: 'listing_published',
          title: 'İlanınız Yayına Alındı!',
          body: `"${listing.title}" ilanınız kontrolleri geçerek yayına alındı.`,
          actionUrl: `/ilan/${listing.id}`,
          entityType: 'listing',
          entityId: listing.id,
          metadata: { state: 'published', publishedAt: nowIso },
        })
        .catch(() => undefined);
    }
  }

  return { publishedIds, rejectedIds };
}
