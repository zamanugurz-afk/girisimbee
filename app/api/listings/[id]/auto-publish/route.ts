import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createServiceRoleClient, hasRealServiceRoleKey } from '@/lib/supabase/service';
import { getServerContainer } from '@/lib/persistence/container';
import { resolvePersistenceDriver } from '@/lib/persistence/types';
import { ids, type ListingId, type UserId } from '@/lib/domain/ids';
import { analyzeListingCategoryFit } from '@/features/listings/lib/listing-category-fit';
import { scanContentForProhibitedMaterial } from '@/features/trust-safety/services/automated-moderation.service';
import {
  AUTO_PUBLISH_DELAY_MS,
  readAutoModerationMeta,
  type ListingAutoModerationMeta,
} from '@/features/listings/lib/listing-auto-publish';

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Oturum açmanız gerekiyor.' }, { status: 401 });
  }

  let body: { action?: 'schedule' | 'finalize' } = {};
  try {
    body = (await request.json()) as { action?: 'schedule' | 'finalize' };
  } catch {
    body = {};
  }
  const action = body.action === 'finalize' ? 'finalize' : 'schedule';

  const listingId = ids.listing(params.id) as ListingId;
  const userId = ids.user(user.id) as UserId;

  // Only use service-role client when a real service key is configured;
  // otherwise use the authenticated user's session client so RLS allows owner reads/updates.
  const dbClient = hasRealServiceRoleKey() ? createServiceRoleClient() : supabase;
  const container = getServerContainer(dbClient);
  const listing = await container.listingRepository.findById(listingId);

  if (!listing) {
    return NextResponse.json({ error: 'İlan bulunamadı.' }, { status: 404 });
  }

  if (String(listing.ownerId) !== String(userId)) {
    return NextResponse.json({ error: 'Bu ilan üzerinde işlem yapma yetkiniz yok.' }, { status: 403 });
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const existingCustomFields = (listing.customFields ?? {}) as Record<string, unknown>;

  async function applyListingModerationStatus(
    nextStatus: 'pending_review' | 'rejected' | 'published',
    nextCustomFields: Record<string, unknown>,
    rejectedReason?: string | null,
  ) {
    if (resolvePersistenceDriver() === 'memory') {
      await container.listingRepository.update(listingId, {
        status: nextStatus,
        publishedAt: nextStatus === 'published' ? (listing.publishedAt ?? nowIso) : null,
        rejectedReason: nextStatus === 'rejected' ? (rejectedReason ?? 'Otomatik kontrolde reddedildi.') : null,
        customFields: nextCustomFields,
      } as any);
      return;
    }

    const patch: Record<string, unknown> = {
      status: nextStatus,
      custom_fields: nextCustomFields,
      updated_at: nowIso,
    };
    if (nextStatus === 'published') {
      patch.published_at = listing.publishedAt ?? nowIso;
      patch.rejected_reason = null;
    } else if (nextStatus === 'pending_review') {
      patch.published_at = null;
      patch.rejected_reason = null;
    } else if (nextStatus === 'rejected') {
      patch.published_at = null;
      patch.rejected_reason = rejectedReason ?? 'Otomatik kontrolde reddedildi.';
    }

    const { error } = await dbClient
      .from('marketplace_listings')
      .update(patch)
      .eq('id', listingId);
    if (!error) return;
    console.warn('[auto-publish] direct supabase status update failed, falling back:', error.message);

    await container.listingRepository.update(listingId, {
      customFields: nextCustomFields,
    });
    if (listing.status !== nextStatus) {
      try {
        await container.listingRepository.transitionStatus(
          listingId,
          nextStatus,
          rejectedReason ?? undefined,
        );
      } catch (err) {
        console.warn('[auto-publish] transitionStatus fallback skipped:', err);
      }
    }
  }

  if (action === 'schedule') {
    const safetyScan = scanContentForProhibitedMaterial({
      title: listing.title,
      shortDescription: listing.shortDescription,
      longDescription: listing.longDescription,
      customFields: existingCustomFields,
    });

    if (!safetyScan.passed) {
      const moderation: ListingAutoModerationMeta = {
        state: 'safety_rejected',
        checkedAt: nowIso,
        reason:
          safetyScan.summaryReason ??
          'İlan içeriği güvenlik politikalarına uymadığı için yayına alınmadı.',
      };

      await applyListingModerationStatus(
        'rejected',
        { ...existingCustomFields, _autoModeration: moderation },
        moderation.reason,
      );

      try {
        await container.notificationService.send({
          userId,
          type: 'system',
          title: 'İlanınız Güvenlik Kontrolünden Geçemedi',
          body: `"${listing.title}" ilanınız güvenlik kurallarına uymadığı için yayına alınmadı. ${moderation.reason ?? ''}`,
          actionUrl: `/dashboard/ilanlarim/${listing.id}/durum`,
          entityType: 'listing',
          entityId: listing.id,
          metadata: { reason: moderation.reason, state: 'safety_rejected' },
        });
      } catch (err) {
        console.warn('[auto-publish] notification send failed:', err);
      }

      return NextResponse.json({
        state: 'safety_rejected',
        status: 'rejected',
        moderation,
      });
    }

    const fit = analyzeListingCategoryFit({
      categoryId: String(listing.categoryId),
      title: listing.title,
      shortDescription: listing.shortDescription,
      longDescription: listing.longDescription,
      customFields: existingCustomFields,
    });

    if (fit.verdict === 'mismatch_block') {
      const moderation: ListingAutoModerationMeta = {
        state: 'category_mismatch',
        checkedAt: nowIso,
        reason: fit.reason,
        selectedCategoryId: fit.selectedCategoryId,
        selectedCategoryLabel: fit.selectedCategoryLabel,
        detectedCategoryId: fit.detectedCategoryId,
        detectedCategoryLabel: fit.detectedCategoryLabel,
        suggestedCreateUrl: fit.suggestedCreateUrl,
        matchedSignals: fit.matchedSignals,
      };

      await applyListingModerationStatus(
        'rejected',
        { ...existingCustomFields, _autoModeration: moderation },
        fit.reason ?? 'Kategori uyumsuzluğu tespit edildi.',
      );

      try {
        await container.notificationService.send({
          userId,
          type: 'system',
          title: 'İlanınız Kategori Uyumsuzluğu Nedeniyle Yayınlanmadı',
          body: `"${listing.title}" ilanınız "${fit.selectedCategoryLabel}" kategorisi yerine "${fit.detectedCategoryLabel}" kategorisine uygun göründüğü için yayına alınmadı. İlanınızı düzenleyebilir veya önerilen kategoride oluşturabilirsiniz.`,
          actionUrl: `/dashboard/ilanlarim/${listing.id}/durum`,
          entityType: 'listing',
          entityId: listing.id,
          metadata: {
            state: 'category_mismatch',
            detectedCategoryId: fit.detectedCategoryId,
            detectedCategoryLabel: fit.detectedCategoryLabel,
            suggestedCreateUrl: fit.suggestedCreateUrl,
          },
        });
      } catch (err) {
        console.warn('[auto-publish] mismatch notification send failed:', err);
      }

      return NextResponse.json({
        state: 'category_mismatch',
        status: 'rejected',
        moderation,
      });
    }

    // Passed initial checks — hold in pending_review for 2.5 minutes before auto-publishing to public listings
    const autoPublishAt = new Date(now.getTime() + AUTO_PUBLISH_DELAY_MS).toISOString();
    const moderation: ListingAutoModerationMeta = {
      state: 'scheduled',
      checkedAt: nowIso,
      scheduledAt: nowIso,
      autoPublishAt,
      selectedCategoryId: fit.selectedCategoryId,
      selectedCategoryLabel: fit.selectedCategoryLabel,
      reason: null,
    };

    await applyListingModerationStatus(
      'pending_review',
      { ...existingCustomFields, _autoModeration: moderation },
      null,
    );

    try {
      await container.notificationService.send({
        userId,
        type: 'system',
        title: 'İlanınız Otomatik Kontrole Alındı',
        body: `"${listing.title}" ilanınız oluşturuldu ve kategori/kalite kontrolüne alındı. Sorun bulunmazsa 2-3 dakika içinde otomatik olarak yayına alınacaktır.`,
        actionUrl: `/ilan/${listing.id}`,
        entityType: 'listing',
        entityId: listing.id,
        metadata: { state: 'scheduled', autoPublishAt },
      });
    } catch (err) {
      console.warn('[auto-publish] scheduled notification send failed:', err);
    }

    return NextResponse.json({
      state: 'scheduled',
      status: 'pending_review',
      autoPublishAt,
      moderation,
    });
  }

  // action === 'finalize'
  if (listing.status === 'published') {
    return NextResponse.json({ state: 'published', status: 'published' });
  }

  const currentMeta = readAutoModerationMeta(existingCustomFields);
  if (listing.status !== 'pending_review' || currentMeta?.state !== 'scheduled') {
    return NextResponse.json({
      state: currentMeta?.state ?? listing.status,
      status: listing.status,
      moderation: currentMeta,
    });
  }

  const targetMs = currentMeta.autoPublishAt ? Date.parse(currentMeta.autoPublishAt) : 0;
  const remainingMs = Math.max(0, targetMs - now.getTime());
  if (remainingMs > 1500) {
    return NextResponse.json({
      state: 'scheduled',
      status: 'pending_review',
      remainingMs,
      autoPublishAt: currentMeta.autoPublishAt,
      moderation: currentMeta,
    });
  }

  // Final re-verification before releasing into public listings
  const finalFit = analyzeListingCategoryFit({
    categoryId: String(listing.categoryId),
    title: listing.title,
    shortDescription: listing.shortDescription,
    longDescription: listing.longDescription,
    customFields: existingCustomFields,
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

    await applyListingModerationStatus(
      'rejected',
      { ...existingCustomFields, _autoModeration: rejectedMeta },
      finalFit.reason ?? 'Kategori uyumsuzluğu tespit edildi.',
    );

    try {
      await container.notificationService.send({
        userId,
        type: 'system',
        title: 'İlanınız Kategori Uyumsuzluğu Nedeniyle Yayınlanmadı',
        body: `"${listing.title}" ilanınız "${finalFit.detectedCategoryLabel}" kategorisine uygun göründüğü için yayına alınmadı.`,
        actionUrl: `/dashboard/ilanlarim/${listing.id}/durum`,
        entityType: 'listing',
        entityId: listing.id,
      });
    } catch {
      // ignore
    }

    return NextResponse.json({
      state: 'category_mismatch',
      status: 'rejected',
      moderation: rejectedMeta,
    });
  }

  const publishedMeta: ListingAutoModerationMeta = {
    ...currentMeta,
    state: 'published',
    publishedAt: nowIso,
    checkedAt: nowIso,
  };

  await applyListingModerationStatus(
    'published',
    { ...existingCustomFields, _autoModeration: publishedMeta },
    null,
  );

  try {
    await container.notificationService.send({
      userId,
      type: 'listing_published',
      title: 'İlanınız Yayına Alındı!',
      body: `"${listing.title}" ilanınız otomatik kontrolleri başarıyla geçerek yayına alındı.`,
      actionUrl: `/ilan/${listing.id}`,
      entityType: 'listing',
      entityId: listing.id,
      metadata: { state: 'published', publishedAt: nowIso },
    });
  } catch (err) {
    console.warn('[auto-publish] published notification send failed:', err);
  }

  return NextResponse.json({
    state: 'published',
    status: 'published',
    moderation: publishedMeta,
  });
}
