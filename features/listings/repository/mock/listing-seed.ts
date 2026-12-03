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

const PREVIEW_VARIANT_REGIONS = [
  { city: 'Ankara', district: 'Çankaya', suffix: ' — Ankara Bölgesi' },
  { city: 'İzmir', district: 'Alsancak', suffix: ' — Ege Operasyonu' },
  { city: 'Bursa', district: 'Nilüfer', suffix: ' — Marmara Büyüme' },
  { city: 'Antalya', district: 'Konyaaltı', suffix: ' — Akdeniz Fırsatı' },
  { city: 'Eskişehir', district: 'Tepebaşı', suffix: ' — Yeni Dönem' },
] as const;

/**
 * Temporary design-preview seed: populates 10 listings per distinct listing group
 * (with 4 Super Listings per group) in local memory mode (non-test only) so every
 * category page and Super Vitrin displays a full 4-card (2x2) layout.
 * Easily removable with a single line in lib/persistence/container.ts.
 */
export function ensurePreviewListingsPerGroup(
  repo: MockListingRepository = mockListingRepository,
  perGroup = 10,
): void {
  if (previewSeededRepos.has(repo)) return;

  const bySlug = new Map<string, typeof CURATED_LISTING_TEMPLATES>();
  for (const item of CURATED_LISTING_TEMPLATES) {
    const bucket = bySlug.get(item.categorySlug) ?? [];
    bucket.push(item);
    bySlug.set(item.categorySlug, bucket);
  }

  let globalIndex = 0;

  for (const [slug, templates] of bySlug.entries()) {
    const categoryId = CATEGORY_SLUG_TO_ID[slug] ?? CATEGORY_IDS.genelIlan;
    const browseEntry =
      BROWSE_CATEGORY_MAP[slug] ??
      (slug === 'is-bul'
        ? BROWSE_CATEGORY_MAP['is-ariyorum']
        : slug === 'franchise'
          ? BROWSE_CATEGORY_MAP['bayilik-al']
          : null);
    const listingTypeId =
      browseEntry?.appListingTypeId ??
      LISTING_TYPE_CONFIGS.find((c) => c.categoryId === categoryId)?.listingTypeId ??
      ids.listingType('e0000001-0001-4000-8000-000000000001');

    for (let slot = 0; slot < perGroup; slot += 1) {
      globalIndex += 1;
      const base = templates[slot % templates.length];
      const isSecondWave = slot >= templates.length;
      const region = isSecondWave
        ? PREVIEW_VARIANT_REGIONS[(slot - templates.length) % PREVIEW_VARIANT_REGIONS.length]
        : null;

      const title = region ? `${base.title}${region.suffix}` : base.title;
      const city = region ? region.city : base.city;
      const district = region ? region.district : base.district;
      // Her ilan grubunda 6'şar adet Süper İlan (4'ten fazla olduğu için 10 sn aralıkla otomatik geçiş test edilebilir)
      const isSuper = slot < 6;

      const listing = createListing({
        id: ids.listing(`d0000001-0001-4000-8000-${String(globalIndex).padStart(12, '0')}`),
        slug: slugifyTr(title, globalIndex),
        ownerId: ids.user('a0000001-0001-4000-8000-000000000001'),
        companyId: null,
        categoryId,
        listingTypeId,
        title,
        shortDescription: base.shortDescription,
        longDescription: base.longDescription,
        status: 'published',
        city,
        district,
        industry: base.industry,
        country: 'TR',
        remotePolicy: base.remotePolicy as any,
        viewCount: 160 + globalIndex * 11,
        applicationCount: 4 + (globalIndex % 7),
        isVerified: true,
        isFeatured: isSuper,
        isUrgent: isSuper,
        publishedAt: new Date(Date.now() - globalIndex * 43200000).toISOString(),
      });

      (listing as any).customFields = base.customFields;
      (listing as any).coverUrl = (base as any).imageUrl || null;
      repo.save(listing);
    }
  }

  previewSeededRepos.add(repo);
}

export const ensureOnePreviewListingPerGroup = ensurePreviewListingsPerGroup;
