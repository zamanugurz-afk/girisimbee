/**
 * Single source of truth for browse UI slugs → app IDs → live DB IDs.
 * Used by filters, persistence mappers, and marketplace config.
 */
import { ids } from '@/lib/domain/ids';
import type { CategoryId, ListingTypeId } from '@/lib/domain/ids';
import { CATEGORY_IDS, LISTING_TYPE_IDS } from '@/features/listings/config/listing-type-config';
import { FRANCHISE_LISTING_TYPE_IDS } from '@/features/shared/constants/ecosystem';

/** marketplace_categories — live DB */
export const MARKETPLACE_CATEGORY_IDS = {
  yatirim: ids.category('e1000001-0001-4000-8000-000000000001'),
  is: ids.category('e1000001-0001-4000-8000-000000000002'),
  ortaklik: ids.category('e1000001-0001-4000-8000-000000000003'),
  franchise: ids.category('c1000001-0001-4000-8000-000000000006'),
  isletmeDevri: ids.category('c1000001-0001-4000-8000-000000000009'),
} as const;

/** marketplace_listing_types — live DB */
export const MARKETPLACE_LISTING_TYPE_IDS = {
  yatirimAriyorum: ids.listingType('e1000001-0001-4000-8000-000000000001'),
  yatirimYapiyorum: ids.listingType('e1000001-0001-4000-8000-000000000002'),
  isAriyorum: ids.listingType('e1000001-0001-4000-8000-000000000003'),
  iseAliyorum: ids.listingType('e1000001-0001-4000-8000-000000000004'),
  ortakAriyorum: ids.listingType('e1000001-0001-4000-8000-000000000005'),
  bayilikAl: ids.listingType('a0000006-0001-4000-8000-000000000006'),
  bayilikVer: ids.listingType('a0000007-0001-4000-8000-000000000007'),
  businessTransferSell: ids.listingType('a0000009-0001-4000-8000-000000000009'),
  businessTransferBuy: ids.listingType('a0000010-0001-4000-8000-000000000010'),
} as const;

export interface BrowseCategoryEntry {
  slug: string;
  label: string;
  listingTypeSlug: string;
  appCategoryId: CategoryId;
  appListingTypeId: ListingTypeId;
  dbCategoryId: CategoryId;
  dbListingTypeId: ListingTypeId;
  /** Extra listing type IDs included when filtering (e.g. franchise variants). */
  filterListingTypeIds: ListingTypeId[];
}

export const BROWSE_CATEGORY_MAP: Record<string, BrowseCategoryEntry> = {
  'yatirim-ara': {
    slug: 'yatirim-ara',
    label: 'Yatırım Arayan Girişimler',
    listingTypeSlug: 'yatirim-ariyorum',
    appCategoryId: CATEGORY_IDS.yatirimBul,
    appListingTypeId: LISTING_TYPE_IDS.yatirimBulDefault,
    dbCategoryId: MARKETPLACE_CATEGORY_IDS.yatirim,
    dbListingTypeId: MARKETPLACE_LISTING_TYPE_IDS.yatirimAriyorum,
    filterListingTypeIds: [
      MARKETPLACE_LISTING_TYPE_IDS.yatirimAriyorum,
      LISTING_TYPE_IDS.yatirimBulDefault,
    ],
  },
  'yatirim-bul': {
    slug: 'yatirim-bul',
    label: 'Yatırım Arıyorum',
    listingTypeSlug: 'yatirim-ariyorum',
    appCategoryId: CATEGORY_IDS.yatirimBul,
    appListingTypeId: LISTING_TYPE_IDS.yatirimBulDefault,
    dbCategoryId: MARKETPLACE_CATEGORY_IDS.yatirim,
    dbListingTypeId: MARKETPLACE_LISTING_TYPE_IDS.yatirimAriyorum,
    filterListingTypeIds: [
      MARKETPLACE_LISTING_TYPE_IDS.yatirimAriyorum,
      LISTING_TYPE_IDS.yatirimBulDefault,
    ],
  },
  'yatirim-yap': {
    slug: 'yatirim-yap',
    label: 'Yatırım Yap',
    listingTypeSlug: 'yatirim-yapiyorum',
    appCategoryId: CATEGORY_IDS.yatirimYap,
    appListingTypeId: LISTING_TYPE_IDS.yatirimYapDefault,
    dbCategoryId: MARKETPLACE_CATEGORY_IDS.yatirim,
    dbListingTypeId: MARKETPLACE_LISTING_TYPE_IDS.yatirimYapiyorum,
    filterListingTypeIds: [
      MARKETPLACE_LISTING_TYPE_IDS.yatirimYapiyorum,
      LISTING_TYPE_IDS.yatirimYapDefault,
    ],
  },
  'ise-al': {
    slug: 'ise-al',
    label: 'İş İlanları',
    listingTypeSlug: 'ise-aliyorum',
    appCategoryId: CATEGORY_IDS.iseAl,
    appListingTypeId: LISTING_TYPE_IDS.iseAlDefault,
    dbCategoryId: MARKETPLACE_CATEGORY_IDS.is,
    dbListingTypeId: MARKETPLACE_LISTING_TYPE_IDS.iseAliyorum,
    /** Unified /is feed: hiring posts + anonymous seeker profiles. */
    filterListingTypeIds: [
      MARKETPLACE_LISTING_TYPE_IDS.iseAliyorum,
      LISTING_TYPE_IDS.iseAlDefault,
      MARKETPLACE_LISTING_TYPE_IDS.isAriyorum,
      LISTING_TYPE_IDS.isBulDefault,
    ],
  },
  'is-ariyorum': {
    slug: 'is-ariyorum',
    label: 'İş Arıyorum',
    listingTypeSlug: 'is-ariyorum',
    appCategoryId: CATEGORY_IDS.isBul,
    appListingTypeId: LISTING_TYPE_IDS.isBulDefault,
    dbCategoryId: MARKETPLACE_CATEGORY_IDS.is,
    dbListingTypeId: MARKETPLACE_LISTING_TYPE_IDS.isAriyorum,
    filterListingTypeIds: [
      MARKETPLACE_LISTING_TYPE_IDS.isAriyorum,
      LISTING_TYPE_IDS.isBulDefault,
    ],
  },
  'ortak-bul': {
    slug: 'ortak-bul',
    label: 'Ortak Arıyorum',
    listingTypeSlug: 'ortak-ariyorum',
    appCategoryId: CATEGORY_IDS.ortakBul,
    appListingTypeId: LISTING_TYPE_IDS.ortakBulDefault,
    dbCategoryId: MARKETPLACE_CATEGORY_IDS.ortaklik,
    dbListingTypeId: MARKETPLACE_LISTING_TYPE_IDS.ortakAriyorum,
    filterListingTypeIds: [
      MARKETPLACE_LISTING_TYPE_IDS.ortakAriyorum,
      LISTING_TYPE_IDS.ortakBulDefault,
    ],
  },
  'bayilik-al': {
    slug: 'bayilik-al',
    label: 'Franchise İlanları',
    listingTypeSlug: 'franchise-ilan-ver',
    appCategoryId: CATEGORY_IDS.bayilikAl,
    appListingTypeId: LISTING_TYPE_IDS.franchiseGiveDefault,
    dbCategoryId: MARKETPLACE_CATEGORY_IDS.franchise,
    dbListingTypeId: MARKETPLACE_LISTING_TYPE_IDS.bayilikVer,
    filterListingTypeIds: [
      FRANCHISE_LISTING_TYPE_IDS.give,
      FRANCHISE_LISTING_TYPE_IDS.buy,
      MARKETPLACE_LISTING_TYPE_IDS.bayilikAl,
      MARKETPLACE_LISTING_TYPE_IDS.bayilikVer,
    ],
  },
  'dijital-ai': {
    slug: 'dijital-ai',
    label: 'Dijital ve AI Çözümleri',
    listingTypeSlug: 'dijital-ai-cozum',
    appCategoryId: CATEGORY_IDS.dijitalAi,
    appListingTypeId: LISTING_TYPE_IDS.dijitalAiDefault,
    dbCategoryId: CATEGORY_IDS.dijitalAi,
    dbListingTypeId: LISTING_TYPE_IDS.dijitalAiDefault,
    filterListingTypeIds: [LISTING_TYPE_IDS.dijitalAiDefault],
  },
  'isletme-devri': {
    slug: 'isletme-devri',
    label: 'İşletme Devri',
    listingTypeSlug: 'isletme-devret',
    appCategoryId: CATEGORY_IDS.isletmeDevri,
    appListingTypeId: LISTING_TYPE_IDS.businessTransferSellDefault,
    dbCategoryId: CATEGORY_IDS.isletmeDevri,
    dbListingTypeId: LISTING_TYPE_IDS.businessTransferSellDefault,
    filterListingTypeIds: [
      LISTING_TYPE_IDS.businessTransferSellDefault,
      LISTING_TYPE_IDS.businessTransferBuyDefault,
    ],
  },
  hizmetler: {
    slug: 'hizmetler',
    label: 'Ustalar ve Hizmetler',
    listingTypeSlug: 'hizmet-ver',
    appCategoryId: CATEGORY_IDS.hizmetler,
    appListingTypeId: LISTING_TYPE_IDS.hizmetVeriyorumDefault,
    dbCategoryId: CATEGORY_IDS.hizmetler,
    dbListingTypeId: LISTING_TYPE_IDS.hizmetVeriyorumDefault,
    filterListingTypeIds: [LISTING_TYPE_IDS.hizmetVeriyorumDefault],
  },
  'genel-ilan': {
    slug: 'genel-ilan',
    label: 'Genel İlanlar',
    listingTypeSlug: 'genel-ilan',
    appCategoryId: CATEGORY_IDS.genelIlan,
    appListingTypeId: LISTING_TYPE_IDS.genelIlanDefault,
    dbCategoryId: CATEGORY_IDS.genelIlan,
    dbListingTypeId: LISTING_TYPE_IDS.genelIlanDefault,
    filterListingTypeIds: [LISTING_TYPE_IDS.genelIlanDefault],
  },
};

/** Alternate slugs → canonical browse slug */
export const BROWSE_CATEGORY_SLUG_ALIASES: Record<string, string> = {
  'yatirim-istiyorum': 'yatirim-ara',
  'yatirimci': 'yatirim-yap',
  ortaklik: 'ortak-bul',
  'ortak-ara': 'ortak-bul',
  'bayilik-ver': 'bayilik-al',
  franchise: 'bayilik-al',
  'calisan-ariyorum': 'ise-al',
  'is-bul': 'is-ariyorum',
  'dijital-ai-cozum': 'dijital-ai',
  'isletme-devret': 'isletme-devri',
  'isletme-devral': 'isletme-devri',
  devret: 'isletme-devri',
  devral: 'isletme-devri',
  'business-transfer': 'isletme-devri',
  hizmet: 'hizmetler',
  'hizmet-ver': 'hizmetler',
  esnaf: 'hizmetler',
  'esnaf-ve-hizmetler': 'hizmetler',
  usta: 'hizmetler',
  general: 'genel-ilan',
  ilan: 'genel-ilan',
  'genel-ilanlar': 'genel-ilan',
};

const APP_CATEGORY_ID_TO_DB: Record<string, CategoryId> = {
  [CATEGORY_IDS.yatirimBul]: MARKETPLACE_CATEGORY_IDS.yatirim,
  [CATEGORY_IDS.yatirimYap]: MARKETPLACE_CATEGORY_IDS.yatirim,
  [CATEGORY_IDS.isBul]: MARKETPLACE_CATEGORY_IDS.is,
  [CATEGORY_IDS.iseAl]: MARKETPLACE_CATEGORY_IDS.is,
  [CATEGORY_IDS.ortakBul]: MARKETPLACE_CATEGORY_IDS.ortaklik,
  [CATEGORY_IDS.bayilikAl]: MARKETPLACE_CATEGORY_IDS.franchise,
  [CATEGORY_IDS.isletmeDevri]: MARKETPLACE_CATEGORY_IDS.ortaklik,
  [CATEGORY_IDS.hizmetler]: CATEGORY_IDS.hizmetler,
  [CATEGORY_IDS.genelIlan]: CATEGORY_IDS.genelIlan,
  [CATEGORY_IDS.dijitalAi]: CATEGORY_IDS.dijitalAi,
  [MARKETPLACE_CATEGORY_IDS.yatirim]: MARKETPLACE_CATEGORY_IDS.yatirim,
  [MARKETPLACE_CATEGORY_IDS.is]: MARKETPLACE_CATEGORY_IDS.is,
  [MARKETPLACE_CATEGORY_IDS.ortaklik]: MARKETPLACE_CATEGORY_IDS.ortaklik,
  [MARKETPLACE_CATEGORY_IDS.franchise]: MARKETPLACE_CATEGORY_IDS.franchise,
  [MARKETPLACE_CATEGORY_IDS.isletmeDevri]: MARKETPLACE_CATEGORY_IDS.ortaklik,
};

const APP_LISTING_TYPE_ID_TO_DB: Record<string, ListingTypeId> = {
  [LISTING_TYPE_IDS.yatirimBulDefault]: MARKETPLACE_LISTING_TYPE_IDS.yatirimAriyorum,
  [LISTING_TYPE_IDS.yatirimYapDefault]: MARKETPLACE_LISTING_TYPE_IDS.yatirimYapiyorum,
  [LISTING_TYPE_IDS.isBulDefault]: MARKETPLACE_LISTING_TYPE_IDS.isAriyorum,
  [LISTING_TYPE_IDS.iseAlDefault]: MARKETPLACE_LISTING_TYPE_IDS.iseAliyorum,
  [LISTING_TYPE_IDS.ortakBulDefault]: MARKETPLACE_LISTING_TYPE_IDS.ortakAriyorum,
  [LISTING_TYPE_IDS.franchiseGiveDefault]: MARKETPLACE_LISTING_TYPE_IDS.bayilikVer,
  [LISTING_TYPE_IDS.franchiseBuyDefault]: MARKETPLACE_LISTING_TYPE_IDS.bayilikAl,
  [LISTING_TYPE_IDS.businessTransferSellDefault]: MARKETPLACE_LISTING_TYPE_IDS.ortakAriyorum,
  [LISTING_TYPE_IDS.businessTransferBuyDefault]: MARKETPLACE_LISTING_TYPE_IDS.ortakAriyorum,
  [LISTING_TYPE_IDS.hizmetVeriyorumDefault]: LISTING_TYPE_IDS.hizmetVeriyorumDefault,
  ['lt000001-0001-4000-8000-000000000009' as ListingTypeId]: MARKETPLACE_LISTING_TYPE_IDS.ortakAriyorum,
  ['lt000001-0001-4000-8000-000000000010' as ListingTypeId]: MARKETPLACE_LISTING_TYPE_IDS.ortakAriyorum,
  [LISTING_TYPE_IDS.genelIlanDefault]: LISTING_TYPE_IDS.genelIlanDefault,
  [LISTING_TYPE_IDS.dijitalAiDefault]: LISTING_TYPE_IDS.dijitalAiDefault,
  [FRANCHISE_LISTING_TYPE_IDS.give]: MARKETPLACE_LISTING_TYPE_IDS.bayilikVer,
  [FRANCHISE_LISTING_TYPE_IDS.buy]: MARKETPLACE_LISTING_TYPE_IDS.bayilikAl,
  [MARKETPLACE_LISTING_TYPE_IDS.yatirimAriyorum]: MARKETPLACE_LISTING_TYPE_IDS.yatirimAriyorum,
  [MARKETPLACE_LISTING_TYPE_IDS.yatirimYapiyorum]: MARKETPLACE_LISTING_TYPE_IDS.yatirimYapiyorum,
  [MARKETPLACE_LISTING_TYPE_IDS.isAriyorum]: MARKETPLACE_LISTING_TYPE_IDS.isAriyorum,
  [MARKETPLACE_LISTING_TYPE_IDS.iseAliyorum]: MARKETPLACE_LISTING_TYPE_IDS.iseAliyorum,
  [MARKETPLACE_LISTING_TYPE_IDS.ortakAriyorum]: MARKETPLACE_LISTING_TYPE_IDS.ortakAriyorum,
  [MARKETPLACE_LISTING_TYPE_IDS.bayilikAl]: MARKETPLACE_LISTING_TYPE_IDS.bayilikAl,
  [MARKETPLACE_LISTING_TYPE_IDS.bayilikVer]: MARKETPLACE_LISTING_TYPE_IDS.bayilikVer,
  [MARKETPLACE_LISTING_TYPE_IDS.businessTransferSell]: MARKETPLACE_LISTING_TYPE_IDS.ortakAriyorum,
  [MARKETPLACE_LISTING_TYPE_IDS.businessTransferBuy]: MARKETPLACE_LISTING_TYPE_IDS.ortakAriyorum,
};

export function resolveBrowseCategorySlug(slug: string): string {
  return BROWSE_CATEGORY_SLUG_ALIASES[slug] ?? slug;
}

export function resolveBrowseCategory(slug: string): BrowseCategoryEntry | null {
  const canonical = resolveBrowseCategorySlug(slug);
  return BROWSE_CATEGORY_MAP[canonical] ?? null;
}

/**
 * Browse/discovery categories hidden from UI (schemas + maps kept for restore).
 * Restore Genel İlanlar: remove 'genel-ilan' from this list.
 */
export const BROWSE_DEFERRED_CATEGORY_SLUGS: readonly string[] = [
  'genel-ilan',
  'yatirim-bul',
];

const BROWSE_DEFERRED_SET = new Set(BROWSE_DEFERRED_CATEGORY_SLUGS);

export function isBrowseCategoryDeferred(slug: string): boolean {
  return BROWSE_DEFERRED_SET.has(resolveBrowseCategorySlug(slug));
}

export function getBrowseCategorySlugs(): string[] {
  return Object.keys(BROWSE_CATEGORY_MAP).filter((slug) => !BROWSE_DEFERRED_SET.has(slug));
}

/** Listing type IDs to use in browse filters (includes app + DB legacy IDs). */
export function resolveListingTypeIdsFromBrowseSlug(slug: string): ListingTypeId[] {
  if (isBrowseCategoryDeferred(slug)) return [];
  const entry = resolveBrowseCategory(slug);
  if (!entry) return [];
  return uniqueIds(entry.filterListingTypeIds.flatMap((id) => expandListingTypeIdFilter(id)));
}

export function resolveDbCategoryId(categoryId: CategoryId): CategoryId {
  return APP_CATEGORY_ID_TO_DB[categoryId] ?? categoryId;
}

export function resolveDbListingTypeId(listingTypeId: ListingTypeId): ListingTypeId {
  return APP_LISTING_TYPE_ID_TO_DB[listingTypeId] ?? listingTypeId;
}

/** @deprecated Use resolveDbCategoryId */
export const toLegacyCategoryId = resolveDbCategoryId;

/** @deprecated Use resolveDbListingTypeId */
export const toPersistedListingTypeId = resolveDbListingTypeId;

/** @deprecated Use resolveDbCategoryId */
export const toPersistedCategoryId = resolveDbCategoryId;

export function expandCategoryIdFilter(categoryId: CategoryId): CategoryId[] {
  const dbId = resolveDbCategoryId(categoryId);
  return dbId === categoryId ? [categoryId] : [categoryId, dbId];
}

const DB_LISTING_TYPE_ID_TO_APP: Record<string, ListingTypeId> = {
  [MARKETPLACE_LISTING_TYPE_IDS.yatirimAriyorum]: LISTING_TYPE_IDS.yatirimBulDefault,
  [MARKETPLACE_LISTING_TYPE_IDS.yatirimYapiyorum]: LISTING_TYPE_IDS.yatirimYapDefault,
  [MARKETPLACE_LISTING_TYPE_IDS.isAriyorum]: LISTING_TYPE_IDS.isBulDefault,
  [MARKETPLACE_LISTING_TYPE_IDS.iseAliyorum]: LISTING_TYPE_IDS.iseAlDefault,
  [MARKETPLACE_LISTING_TYPE_IDS.ortakAriyorum]: LISTING_TYPE_IDS.ortakBulDefault,
  [MARKETPLACE_LISTING_TYPE_IDS.bayilikVer]: LISTING_TYPE_IDS.franchiseGiveDefault,
  [MARKETPLACE_LISTING_TYPE_IDS.bayilikAl]: LISTING_TYPE_IDS.franchiseBuyDefault,
};

export function expandListingTypeIdFilter(listingTypeId: ListingTypeId): ListingTypeId[] {
  const dbId = resolveDbListingTypeId(listingTypeId);
  const appId = DB_LISTING_TYPE_ID_TO_APP[listingTypeId];
  const set = new Set<ListingTypeId>([listingTypeId]);
  if (dbId) set.add(dbId);
  if (appId) set.add(appId);
  return [...set];
}

function uniqueIds(values: ListingTypeId[]): ListingTypeId[] {
  return [...new Set(values)];
}

/** Retired Yatırım Arıyorum — not a live product. */
export const RETIRED_INVESTMENT_SEEKING_SLUGS = ['yatirim-bul'] as const;

/**
 * Hidden from mixed user-facing pickers (ara / keşfet).
 * Includes retired seeking plus Yatırım Yap so mixed search has no yatırım category.
 */
export const USER_DISCOVERY_HIDDEN_CATEGORY_SLUGS = [
  'yatirim-bul',
  'yatirim-yap',
  'dijital-ai',
] as const;

const INVESTMENT_SEEKING_TYPE_IDS = new Set<ListingTypeId>([
  LISTING_TYPE_IDS.yatirimBulDefault,
  MARKETPLACE_LISTING_TYPE_IDS.yatirimAriyorum,
]);

export function isInvestmentSeekingBrowseSlug(slug: string | null | undefined): boolean {
  if (!slug) return false;
  return (RETIRED_INVESTMENT_SEEKING_SLUGS as readonly string[]).includes(
    resolveBrowseCategorySlug(slug),
  );
}

type UserDiscoveryListing = {
  categoryId: CategoryId;
  listingTypeId: ListingTypeId;
  moduleKey?: string | null;
  categorySlug?: string | null;
  listingTypeSlug?: string | null;
};

/** True when a listing may appear on mixed home / keşfet surfaces. */
export function isUserDiscoverableListing(listing: UserDiscoveryListing): boolean {
  if (isInvestmentSeekingBrowseSlug(listing.categorySlug)) return false;
  if (listing.listingTypeSlug === 'yatirim-ariyorum') return false;
  if (listing.moduleKey === 'entrepreneurs') return false;
  if (listing.categoryId === CATEGORY_IDS.yatirimBul) return false;
  return !INVESTMENT_SEEKING_TYPE_IDS.has(listing.listingTypeId);
}
