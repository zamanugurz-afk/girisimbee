import { cache } from 'react';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { getServerContainer, getSharedMemoryContainer } from '@/lib/persistence/container';
import { aggregateToListingDetail } from '@/features/listings/mappers/listing-detail.mapper';
import type { ListingDetail } from '@/features/listings/types/listing.types';
import type { Listing } from '@/features/listings/types/listing.entity.types';
import type { ListingId, UserId } from '@/lib/domain/ids';
import { uuidSchema } from '@/lib/domain/validation';
import { profileSpan, recordCacheMiss } from '@/lib/perf/navigation-profile';
import { parseListingNumberQuery } from '@/features/listings/utils/listing-number';
import {
  isIdentityGatedListing,
  resolveContactDisclosure,
} from '@/features/contact-requests/lib/contact-disclosure';
import { isAdmin } from '@/features/authorization/rbac.service';
import { createServiceRoleClient, hasRealServiceRoleKey } from '@/lib/supabase/service';
import { isUserDiscoverableListing } from '@/features/listings/config/marketplace-category-map';
import { resolvePersistenceDriver } from '@/lib/persistence/types';
import { readAutoModerationMeta } from '@/features/listings/lib/listing-auto-publish';

/** High-res in-memory cache for listing payloads with 60s TTL (mirrors revalidate = 60). */
const PAYLOAD_CACHE_TTL_MS = 60 * 1000;
interface CachedPayload {
  payload: ListingPagePayload;
  cachedAt: number;
}
const guestPayloadCache = new Map<string, CachedPayload>();

function withTimeout<T>(promise: Promise<T>, timeoutMs = 2500, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), timeoutMs)),
  ]);
}

/** display_name only — never email/phone. Bypasses unpublished-profile RLS for career-card masking. */
async function loadCareerOwnerDisplayName(ownerId: string | null | undefined): Promise<string | null> {
  const id = (ownerId ?? '').trim();
  if (!id) return null;
  try {
    const admin = createServiceRoleClient();
    const query = admin
      .from('marketplace_profiles')
      .select('display_name')
      .eq('user_id', id)
      .is('deleted_at', null)
      .maybeSingle();
    const { data, error } = await withTimeout(query, 2000, { data: null, error: null });
    if (error) return null;
    const name = typeof data?.display_name === 'string' ? data.display_name.trim() : '';
    return name || null;
  } catch {
    return null;
  }
}

export type ListingPagePayload = { kind: 'detail'; listing: ListingDetail };

interface ResolvedListingResult {
  listing: Listing | null;
  activeContainer: ReturnType<typeof getServerContainer>;
}

async function resolveListingRow(
  idOrSlug: string,
  container: ReturnType<typeof getServerContainer>,
  viewerUserId: string | null = null,
  hasAuthCookie = false,
): Promise<ResolvedListingResult> {
  const raw = decodeURIComponent(idOrSlug.trim());
  const isUuid = uuidSchema.safeParse(raw).success;

  // 1. Try primary container with generous timeout guard (prevents cold-start false 404s)
  let listing: Listing | null = null;
  try {
    const findPromise = isUuid
      ? container.listingRepository.findById(raw as ListingId)
      : container.listingRepository.findBySlug(raw);
    listing = await withTimeout(findPromise, 6000, null);
  } catch {
    listing = null;
  }

  if (listing) {
    return { listing, activeContainer: container };
  }

  // 1b. Service-role fallback for newly published / owner-viewed listings if anon/cookie RLS lagged
  try {
    const adminClient = createServiceRoleClient();
    const adminContainer = getServerContainer(adminClient);
    const adminFind = isUuid
      ? adminContainer.listingRepository.findById(raw as ListingId)
      : adminContainer.listingRepository.findBySlug(raw);
    const adminListing = await withTimeout(adminFind, 5000, null);
    const createdRecently =
      adminListing?.createdAt &&
      Date.now() - Date.parse(adminListing.createdAt) < 5 * 60 * 1000;
    if (
      adminListing &&
      !adminListing.deletedAt &&
      (adminListing.status === 'published' ||
        (viewerUserId && String(adminListing.ownerId) === viewerUserId) ||
        (hasAuthCookie &&
          (adminListing.status === 'pending_review' || adminListing.status === 'rejected') &&
          createdRecently))
    ) {
      return { listing: adminListing, activeContainer: adminContainer };
    }
  } catch {
    // ignore service-role unavailability in local mock mode
  }

  // 2. Try numeric query if applicable
  if (parseListingNumberQuery(raw)) {
    try {
      const byNumberPromise = container.listingRepository.findMany(
        { query: raw, status: 'published', includeDeleted: false },
        { page: 1, limit: 1 },
      );
      const byNumber = await withTimeout(byNumberPromise, 2000, { data: [], total: 0 });
      listing = byNumber.data[0] ?? null;
      if (listing) {
        return { listing, activeContainer: container };
      }
    } catch {
      // fallback
    }
  }

  // 3. Fallback to memory container only when memory persistence driver is active
  if (resolvePersistenceDriver() === 'memory') {
    try {
      const memContainer = getSharedMemoryContainer();
      const memRepo = memContainer.listingRepository;
      listing = isUuid
        ? await memRepo.findById(raw as ListingId)
        : await memRepo.findBySlug(raw);
      if (listing) {
        return { listing, activeContainer: memContainer };
      }
    } catch {
      // fallback
    }
  }

  return { listing: null, activeContainer: container };
}

/**
 * Single cached load for /ilan/[id] page + metadata.
 * One listing-row fetch; franchise redirects without tags/images/profile.
 * Detail path loads tags, images, profile, and company in one parallel wave.
 */
export const loadListingPagePayload = cache(
  async (idOrSlug: string): Promise<ListingPagePayload | null> => {
    const raw = idOrSlug.trim();
    if (!raw) return null;

    recordCacheMiss();
    return profileSpan('loadListingPagePayload', async () => {
      try {
        const supabase = createClient();
        const container = getServerContainer(supabase);

        // Check auth cookies
        let viewerUserId: string | null = null;
        let hasAuthCookie = false;
        try {
          const cookieStore = cookies();
          hasAuthCookie = cookieStore
            .getAll()
            .some((c) => c.name.includes('auth-token') || c.name.startsWith('sb-'));
          if (hasAuthCookie) {
            // Fast local session fallback (~1ms) so slow auth RTT never causes false 404 for owners
            const sessionRes = await withTimeout(
              supabase.auth.getSession().catch(() => ({ data: { session: null } })),
              1500,
              { data: { session: null } },
            );
            viewerUserId = sessionRes.data.session?.user?.id ?? null;

            const {
              data: { user: authUser },
            } = await withTimeout(supabase.auth.getUser(), 4500, { data: { user: null }, error: null });
            if (authUser?.id) {
              viewerUserId = authUser.id;
            }
          }
        } catch {
          viewerUserId = null;
        }

        // Check guest cache if user is not authenticated
        const cacheKey = raw.toLowerCase();
        if (!viewerUserId && !hasAuthCookie) {
          const cached = guestPayloadCache.get(cacheKey);
          if (cached && Date.now() - cached.cachedAt < PAYLOAD_CACHE_TTL_MS) {
            return cached.payload;
          }
        }

        const { listing, activeContainer } = await resolveListingRow(
          raw,
          container,
          viewerUserId,
          hasAuthCookie,
        );
        if (!listing || listing.deletedAt) return null;

        // Auto-release scheduled pending_review listings once their 2-3 minute verification window has elapsed
        if (listing.status === 'pending_review') {
          const autoMod = readAutoModerationMeta(
            (listing.customFields ?? {}) as Record<string, unknown>,
          );
          if (
            autoMod?.state === 'scheduled' &&
            autoMod.autoPublishAt &&
            Date.now() >= Date.parse(autoMod.autoPublishAt)
          ) {
            try {
              const releaseClient = hasRealServiceRoleKey() ? createServiceRoleClient() : supabase;
              const releaseContainer = getServerContainer(releaseClient);
              const nowIso = new Date().toISOString();
              const nextMeta = { ...autoMod, state: 'published' as const, publishedAt: nowIso };
              if (resolvePersistenceDriver() === 'memory') {
                await activeContainer.listingRepository.update(listing.id, {
                  status: 'published',
                  publishedAt: listing.publishedAt ?? nowIso,
                  rejectedReason: null,
                  customFields: { ...(listing.customFields ?? {}), _autoModeration: nextMeta },
                } as any);
              } else {
                await releaseClient
                  .from('marketplace_listings')
                  .update({
                    status: 'published',
                    published_at: listing.publishedAt ?? nowIso,
                    rejected_reason: null,
                    custom_fields: { ...(listing.customFields ?? {}), _autoModeration: nextMeta },
                    updated_at: nowIso,
                  })
                  .eq('id', listing.id);
              }
              listing.status = 'published';
              listing.publishedAt = nowIso;
              listing.customFields = { ...(listing.customFields ?? {}), _autoModeration: nextMeta };
              if (listing.ownerId) {
                void releaseContainer.notificationService
                  .send({
                    userId: listing.ownerId,
                    type: 'listing_published',
                    title: 'İlanınız Yayına Alındı!',
                    body: `"${listing.title}" ilanınız otomatik kontrolleri başarıyla geçerek yayına alındı.`,
                    actionUrl: `/ilan/${listing.id}`,
                    entityType: 'listing',
                    entityId: listing.id,
                  })
                  .catch(() => undefined);
              }
            } catch {
              // keep pending_review if update unavailable
            }
          }
        }

        let viewerIsAdmin = false;
        let hasAcceptedContactRequest = false;
        let acceptedOwnerDisplayName: string | null = null;

        if (viewerUserId && isIdentityGatedListing(listing)) {
          const isOwner = Boolean(listing.ownerId && viewerUserId === String(listing.ownerId));
          if (!isOwner) {
            const [accountProfile, mine] = await Promise.all([
              withTimeout(
                activeContainer.accountService
                  .getProfile(viewerUserId as UserId)
                  .catch(() => null),
                2000,
                null,
              ),
              withTimeout(
                activeContainer.contactRequestService
                  .getMineForListing(listing.id, viewerUserId as UserId)
                  .catch(() => null),
                2000,
                null,
              ),
            ]);
            viewerIsAdmin = isAdmin(accountProfile?.role);
            hasAcceptedContactRequest = mine?.effectiveStatus === 'accepted';
            if (hasAcceptedContactRequest) {
              const fromParts = [mine?.ownerFirstName, mine?.ownerLastName]
                .filter((part): part is string => Boolean(part && part.trim()))
                .join(' ')
                .trim();
              acceptedOwnerDisplayName =
                mine?.ownerFullName?.trim()
                || fromParts
                || mine?.ownerDisplayName?.trim()
                || null;
            }
          }
        }

        const disclosure = resolveContactDisclosure({
          listing: {
            moduleKey: listing.moduleKey,
            anonymousMode: listing.anonymousMode,
            ownerId: String(listing.ownerId),
          },
          viewerUserId,
          viewerIsAdmin,
          hasAcceptedContactRequest,
        });

        // Full profile/company only when the viewer may see owner identity.
        // Career cards still need display_name for surname masking (profiles are often draft).
        const loadIdentity = disclosure.canRevealOwnerIdentity;
        const loadCareerDisplayName = listing.moduleKey === 'candidates';

        const [tags, images, profile, company, privilegedDisplayName] = await Promise.all([
          withTimeout(activeContainer.tagRepository.findByListingId(listing.id).catch(() => []), 2000, []),
          withTimeout(activeContainer.listingImageRepository.findByListingId(listing.id).catch(() => []), 2000, []),
          loadIdentity
            ? withTimeout(activeContainer.profileService.getByUserId(listing.ownerId).catch(() => null), 2000, null)
            : Promise.resolve(null),
          loadIdentity && listing.companyId
            ? withTimeout(activeContainer.companyService.getById(listing.companyId).catch(() => null), 2000, null)
            : Promise.resolve(null),
          loadCareerDisplayName
            ? loadCareerOwnerDisplayName(listing.ownerId).catch(() => null)
            : Promise.resolve(null),
        ]);

        const resultPayload: ListingPagePayload = {
          kind: 'detail',
          listing: aggregateToListingDetail(
            {
              listing,
              tags,
              images,
              attachments: [],
              activityHistory: [],
            },
            {
              profile,
              company,
              disclosure,
              ownerDisplayName:
                acceptedOwnerDisplayName
                || privilegedDisplayName
                || profile?.displayName
                || null,
            },
          ),
        };

        if (!viewerUserId) {
          guestPayloadCache.set(cacheKey, { payload: resultPayload, cachedAt: Date.now() });
        }

        return resultPayload;
      } catch (error: unknown) {
        const err = error as { message?: string; details?: string; hint?: string; code?: string };
        console.error('MESSAGE:', err?.message);
        console.error('DETAILS:', err?.details);
        console.error('HINT:', err?.hint);
        console.error('CODE:', err?.code);
        console.error('FULL ERROR:', error);
        throw error;
      }
    });
  },
);

/** Shared loader for callers that only need the detail DTO. */
export const loadListingDetail = cache(async (idOrSlug: string): Promise<ListingDetail | null> => {
  const payload = await loadListingPagePayload(idOrSlug);
  if (!payload || payload.kind !== 'detail') return null;
  return payload.listing;
});
