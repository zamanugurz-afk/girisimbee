import { CURATED_LISTING_TEMPLATES } from '@/features/listings/mock/curated-seed-listings';
import { mockListingRepository, MockListingRepository } from '@/features/listings/repository/mock/listing.repository.mock';
import {
  CATEGORY_SLUG_TO_ID,
  CATEGORY_IDS,
  LISTING_TYPE_CONFIGS,
} from '@/features/listings/config/listing-type-config';
import { BROWSE_CATEGORY_MAP } from '@/features/listings/config/marketplace-category-map';
import { createListing } from '@/features/listings/factories/listing.factory';
import { ids } from '@/lib/domain/ids';

const seededRepos = new WeakSet<MockListingRepository>();
let defaultSeeded = false;

function slugifyTr(title: string, index: number): string {
  const base = title
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
  return `${base || 'ilan'}-${index}`;
}

/** Populate mock listing repository with realistic curated listings for marketplace browse. */
export async function ensureMockListingsSeeded(
  repo: MockListingRepository = mockListingRepository,
): Promise<void> {
  if (repo === mockListingRepository && defaultSeeded) return;
  if (seededRepos.has(repo)) return;

  for (let i = 0; i < CURATED_LISTING_TEMPLATES.length; i += 1) {
    const item = CURATED_LISTING_TEMPLATES[i];
    const categoryId = CATEGORY_SLUG_TO_ID[item.categorySlug] ?? CATEGORY_IDS.genelIlan;
    const browseEntry =
      BROWSE_CATEGORY_MAP[item.categorySlug] ??
      (item.categorySlug === 'is-bul'
        ? BROWSE_CATEGORY_MAP['is-ariyorum']
        : item.categorySlug === 'franchise'
          ? BROWSE_CATEGORY_MAP['bayilik-al']
          : null);
    const listingTypeId =
      browseEntry?.appListingTypeId ??
      LISTING_TYPE_CONFIGS.find((c) => c.categoryId === categoryId)?.listingTypeId ??
      ids.listingType('e0000001-0001-4000-8000-000000000001');
    const index = i + 1;

    const listing = createListing({
      id: ids.listing(`d0000001-0001-4000-8000-${String(index).padStart(12, '0')}`),
      slug: slugifyTr(item.title, index),
      ownerId: ids.user('a0000001-0001-4000-8000-000000000001'),
      companyId: null,
      categoryId,
      listingTypeId,
      title: item.title,
      shortDescription: item.shortDescription,
      longDescription: item.longDescription,
      status: 'published',
      city: item.city,
      district: item.district,
      industry: item.industry,
      country: 'TR',
      remotePolicy: item.remotePolicy as any,
      viewCount: 140 + index * 19,
      applicationCount: 3 + (index % 6),
      isVerified: index % 2 === 0,
      isFeatured: (i % 5 === 0 || i % 5 === 2 || i % 5 === 3),
      isUrgent: (i % 5 === 0 || i % 5 === 1 || i % 5 === 3),
      publishedAt: new Date(Date.now() - (index % 15) * 86400000).toISOString(),
    });

    (listing as any).customFields = item.customFields;
    (listing as any).coverUrl = (item as any).imageUrl || null;
    repo.save(listing);
  }

  seededRepos.add(repo);
  if (repo === mockListingRepository) defaultSeeded = true;
}

export function resetMockListingSeed(): void {
  defaultSeeded = false;
}

const previewSeededRepos = new WeakSet<MockListingRepository>();

/**
 * Temporary design-preview seed: populates exactly 1 listing per distinct listing group
 * in memory mode (non-test only) so every category page has 1 preview card to style/inspect.
 * Easily removable with a single line in lib/persistence/container.ts.
 */
export function ensureOnePreviewListingPerGroup(
  repo: MockListingRepository = mockListingRepository,
): void {
  if (previewSeededRepos.has(repo)) return;

  const seenSlugs = new Set<string>();
  let index = 0;

  for (const item of CURATED_LISTING_TEMPLATES) {
    if (seenSlugs.has(item.categorySlug)) continue;
    seenSlugs.add(item.categorySlug);
    index += 1;

    const categoryId = CATEGORY_SLUG_TO_ID[item.categorySlug] ?? CATEGORY_IDS.genelIlan;
    const browseEntry =
      BROWSE_CATEGORY_MAP[item.categorySlug] ??
      (item.categorySlug === 'is-bul'
        ? BROWSE_CATEGORY_MAP['is-ariyorum']
        : item.categorySlug === 'franchise'
          ? BROWSE_CATEGORY_MAP['bayilik-al']
          : null);
    const listingTypeId =
      browseEntry?.appListingTypeId ??
      LISTING_TYPE_CONFIGS.find((c) => c.categoryId === categoryId)?.listingTypeId ??
      ids.listingType('e0000001-0001-4000-8000-000000000001');

    const listing = createListing({
      id: ids.listing(`d0000001-0001-4000-8000-${String(index).padStart(12, '0')}`),
      slug: slugifyTr(item.title, index),
      ownerId: ids.user('a0000001-0001-4000-8000-000000000001'),
      companyId: null,
      categoryId,
      listingTypeId,
      title: item.title,
      shortDescription: item.shortDescription,
      longDescription: item.longDescription,
      status: 'published',
      city: item.city,
      district: item.district,
      industry: item.industry,
      country: 'TR',
      remotePolicy: item.remotePolicy as any,
      viewCount: 140 + index * 19,
      applicationCount: 3 + (index % 4),
      isVerified: true,
      isFeatured: false,
      isUrgent: false,
      publishedAt: new Date(Date.now() - index * 86400000).toISOString(),
    });

    (listing as any).customFields = item.customFields;
    (listing as any).coverUrl = (item as any).imageUrl || null;
    repo.save(listing);
  }

  previewSeededRepos.add(repo);
}
