import type { Listing } from '@/features/listings/types/listing.entity.types';
import type { ContentItem, ContentType } from '@/features/categories/types/category.types';
import type { TrustBadges } from '@/features/authentication/types/trust.types';
import { hasAnyTrustBadge } from '@/features/authentication/types/trust.types';
import { categoryRegistry } from '@/features/listings/config/category-registry';
import { CATEGORY_PAGE_CONFIG } from '@/features/listings/config/marketplace.config';
import {
  resolveCareerCoverRole,
  resolveCoverSectorHint,
  resolveListingCoverUrl,
} from '@/features/listings/config/listing-cover.config';
import {
  partnershipIntentLabel,
  resolvePartnershipIntent,
} from '@/features/founders/partnership-intent';
import { resolveListingCardDisplay } from '@/features/listings/utils/listing-card-display';
import { isEmptyDisplayValue, toDisplayValue } from '@/features/listings/utils/display-value';
import { resolveContextualListingImage } from '@/features/listings/services/contextual-listing-image-resolver';

type ListingWithDbMeta = Listing & {
  listingTypeSlug?: string | null;
  categorySlug?: string | null;
};

/** Content type derived from DB listing type slug (marketplace_listing_types.slug). */
const LISTING_TYPE_SLUG_CONTENT_TYPE: Record<string, ContentType> = {
  'yatirim-ariyorum': 'startup',
  'yatirim-yapiyorum': 'person',
  'is-ariyorum': 'person',
  'ise-aliyorum': 'job',
  'ortak-ariyorum': 'startup',
  'franchise-ilan-ver': 'startup',
  'bayilik-al': 'startup',
  'bayilik-ver': 'startup',
};

function formatTimeAgo(isoDate: string | null): string | undefined {
  if (!isoDate) return undefined;
  const diff = Date.now() - new Date(isoDate).getTime();
  const days = Math.floor(diff / 86400000);
  if (days < 1) return 'Bugün';
  if (days === 1) return 'Dün';
  if (days < 7) return `${days} gün önce`;
  if (days < 30) return `${Math.floor(days / 7)} hafta önce`;
  return `${Math.floor(days / 30)} ay önce`;
}

function resolveDbListingTypeSlug(listing: ListingWithDbMeta): string | undefined {
  if (listing.listingTypeSlug) return listing.listingTypeSlug;
  return categoryRegistry.getListingType(listing.listingTypeId)?.slug ?? undefined;
}

function resolveDbCategorySlug(listing: ListingWithDbMeta): string | undefined {
  if (listing.categorySlug) return listing.categorySlug;
  return categoryRegistry.getCategory(listing.categoryId)?.slug ?? undefined;
}

function resolveContentTypeFromDb(listing: ListingWithDbMeta): ContentType {
  const listingTypeSlug = resolveDbListingTypeSlug(listing);
  if (listingTypeSlug && LISTING_TYPE_SLUG_CONTENT_TYPE[listingTypeSlug]) {
    return LISTING_TYPE_SLUG_CONTENT_TYPE[listingTypeSlug];
  }
  return 'startup';
}

/** Map domain Listing → ContentItem for ListingCard (ContentCard). */
export function listingToContentItem(
  listing: Listing,
  trust?: TrustBadges,
  uploadedCoverUrl?: string | null,
): ContentItem {
  const dbListing = listing as ListingWithDbMeta;
  const categorySlug = resolveDbCategorySlug(dbListing);
  const meta = categorySlug ? CATEGORY_PAGE_CONFIG[categorySlug] : undefined;
  const partnershipIntent = resolvePartnershipIntent(listing);
  const contentType =
    categorySlug === 'ortak-bul' && partnershipIntent === 'joining'
      ? 'person'
      : resolveContentTypeFromDb(dbListing);
  const cardDisplay = resolveListingCardDisplay(listing);
  const listingTypeSlug =
    resolveDbListingTypeSlug(dbListing)
    ?? (categorySlug === 'is-bul' || categorySlug === 'is-ariyorum'
      ? 'is-ariyorum'
      : categorySlug === 'ise-al' || categorySlug === 'ise-aliyorum'
        ? 'ise-aliyorum'
        : undefined);

  const locationParts = [listing.city, listing.country === 'TR' ? 'Türkiye' : listing.country]
    .filter((part) => !isEmptyDisplayValue(part));
  const location = locationParts.join(', ') || toDisplayValue(listing.location) || undefined;

  return {
    id: listing.slug,
    listingId: listing.id,
    categorySlug,
    listingTypeSlug,
    type: contentType,
    title: listing.title,
    subtitle:
      categorySlug === 'ortak-bul'
        ? partnershipIntentLabel(partnershipIntent)
        : meta?.label,
    detail: cardDisplay.detail,
    location,
    description: listing.shortDescription.trim() || undefined,
    price: cardDisplay.price,
    listingTypeLabel: cardDisplay.typeLabel,
    listingGroupColor: cardDisplay.groupColor,
    listingGroupLabel: cardDisplay.groupLabel,
    listingIconKey: cardDisplay.iconKey,
    imageUrl: resolveContextualListingImage({
      title: listing.title,
      description: listing.shortDescription || listing.longDescription,
      categorySlug: categorySlug,
      categoryName: cardDisplay.typeLabel,
      sector:
        typeof listing.customFields?.primarySector === 'string' && listing.customFields.primarySector.trim()
          ? listing.customFields.primarySector.trim()
          : typeof listing.customFields?.sector === 'string' && listing.customFields.sector.trim()
            ? listing.customFields.sector.trim()
            : listing.industry || undefined,
      imageUrl:
        uploadedCoverUrl
        || (typeof listing.customFields?.imageUrl === 'string' && listing.customFields.imageUrl.trim()
          ? listing.customFields.imageUrl.trim()
          : null),
      coverUrl:
        typeof listing.customFields?.coverUrl === 'string' && listing.customFields.coverUrl.trim()
          ? listing.customFields.coverUrl.trim()
          : null,
    }),
    coverUrl: resolveContextualListingImage({
      title: listing.title,
      description: listing.shortDescription || listing.longDescription,
      categorySlug: categorySlug,
      categoryName: cardDisplay.typeLabel,
      sector:
        typeof listing.customFields?.primarySector === 'string' && listing.customFields.primarySector.trim()
          ? listing.customFields.primarySector.trim()
          : typeof listing.customFields?.sector === 'string' && listing.customFields.sector.trim()
            ? listing.customFields.sector.trim()
            : listing.industry || undefined,
      imageUrl:
        uploadedCoverUrl
        || (typeof listing.customFields?.imageUrl === 'string' && listing.customFields.imageUrl.trim()
          ? listing.customFields.imageUrl.trim()
          : null),
      coverUrl:
        typeof listing.customFields?.coverUrl === 'string' && listing.customFields.coverUrl.trim()
          ? listing.customFields.coverUrl.trim()
          : null,
    }),
    tag: hasAnyTrustBadge(trust ?? { user: false, company: false, investor: false })
      ? undefined
        : listing.isVerified
          ? 'Doğrulanmış'
          : listing.isUrgent
            ? 'Süper İlan'
            : undefined,
    isUrgent: listing.isUrgent ?? false,
    isShowcase: listing.isFeatured ?? false,
    trust,
    timeAgo: formatTimeAgo(listing.publishedAt ?? listing.createdAt),
    emoji: cardDisplay.typeEmoji,
    initials: contentType === 'person' ? listing.title.slice(0, 2).toUpperCase() : undefined,
    companyName: typeof listing.customFields?.companyName === 'string' && listing.customFields.companyName.trim()
      ? listing.customFields.companyName.trim()
      : undefined,
    sector:
      typeof listing.customFields?.primarySector === 'string' && listing.customFields.primarySector.trim()
        ? listing.customFields.primarySector.trim()
        : typeof listing.customFields?.sector === 'string' && listing.customFields.sector.trim()
          ? listing.customFields.sector.trim()
          : Array.isArray(listing.customFields?.sectors) && listing.customFields.sectors.length > 0 && typeof listing.customFields.sectors[0] === 'string'
            ? (listing.customFields.sectors[0] as string).trim()
            : typeof listing.customFields?.projectSector === 'string' && listing.customFields.projectSector.trim()
              ? listing.customFields.projectSector.trim()
              : typeof listing.customFields?.businessCategory === 'string' && listing.customFields.businessCategory.trim()
                ? listing.customFields.businessCategory.trim()
                : typeof listing.customFields?.businessType === 'string' && listing.customFields.businessType.trim()
                  ? listing.customFields.businessType.trim()
                  : typeof listing.customFields?.solutionType === 'string' && listing.customFields.solutionType.trim()
                    ? listing.customFields.solutionType.trim()
                    : typeof listing.customFields?.industry === 'string' && listing.customFields.industry.trim()
                      ? listing.customFields.industry.trim()
                      : listing.industry || undefined,
    position:
      typeof listing.customFields?.desiredRole === 'string' && listing.customFields.desiredRole.trim()
        ? listing.customFields.desiredRole.trim()
        : typeof listing.customFields?.positionTitle === 'string' && listing.customFields.positionTitle.trim()
          ? listing.customFields.positionTitle.trim()
          : listing.title || undefined,
    experienceLevel:
      typeof listing.customFields?.experienceLevel === 'string' && listing.customFields.experienceLevel.trim()
        ? listing.customFields.experienceLevel.trim()
        : typeof listing.customFields?.employmentType === 'string' && listing.customFields.employmentType.trim()
          ? listing.customFields.employmentType.trim()
          : undefined,
    city:
      listing.city ||
      (typeof listing.customFields?.residenceCity === 'string' && listing.customFields.residenceCity.trim()
        ? listing.customFields.residenceCity.trim()
        : undefined),
    stage:
      typeof listing.customFields?.projectStage === 'string' && listing.customFields.projectStage.trim()
        ? listing.customFields.projectStage.trim()
        : typeof listing.customFields?.startupStage === 'string' && listing.customFields.startupStage.trim()
          ? listing.customFields.startupStage.trim()
          : typeof listing.customFields?.stage === 'string' && listing.customFields.stage.trim()
            ? listing.customFields.stage.trim()
            : undefined,
    partnerType:
      typeof listing.customFields?.partnershipType === 'string' && listing.customFields.partnershipType.trim()
        ? listing.customFields.partnershipType.trim()
        : typeof listing.partnerDetails?.partnerType === 'string' && listing.partnerDetails.partnerType.trim()
          ? listing.partnerDetails.partnerType.trim()
          : typeof listing.customFields?.partnerType === 'string' && listing.customFields.partnerType.trim()
            ? listing.customFields.partnerType.trim()
            : typeof listing.customFields?.expertise === 'string' && listing.customFields.expertise.trim()
              ? listing.customFields.expertise.trim()
              : undefined,
    businessType:
      typeof listing.customFields?.businessType === 'string' && listing.customFields.businessType.trim()
        ? listing.customFields.businessType.trim()
        : typeof listing.customFields?.businessCategory === 'string' && listing.customFields.businessCategory.trim()
          ? listing.customFields.businessCategory.trim()
          : typeof listing.customFields?.category === 'string' && listing.customFields.category.trim()
            ? listing.customFields.category.trim()
            : undefined,
    budgetRange:
      typeof listing.customFields?.budgetRange === 'string' && listing.customFields.budgetRange.trim()
        ? listing.customFields.budgetRange.trim()
        : typeof listing.customFields?.investmentAmount === 'string' && listing.customFields.investmentAmount.trim()
          ? listing.customFields.investmentAmount.trim()
          : undefined,
    solutionType:
      typeof listing.customFields?.solutionType === 'string' && listing.customFields.solutionType.trim()
        ? listing.customFields.solutionType.trim()
        : undefined,
    targetAudience:
      typeof listing.customFields?.targetAudience === 'string' && listing.customFields.targetAudience.trim()
        ? listing.customFields.targetAudience.trim()
        : undefined,
    conceptType:
      typeof listing.customFields?.franchiseModel === 'string' && listing.customFields.franchiseModel.trim()
        ? listing.customFields.franchiseModel.trim()
        : typeof listing.customFields?.conceptType === 'string' && listing.customFields.conceptType.trim()
          ? listing.customFields.conceptType.trim()
          : typeof listing.customFields?.concept === 'string' && listing.customFields.concept.trim()
            ? listing.customFields.concept.trim()
            : typeof listing.customFields?.businessCategory === 'string' && listing.customFields.businessCategory.trim()
              ? listing.customFields.businessCategory.trim()
              : undefined,
  };
}

export function listingsToContentItems(
  listings: Listing[],
  trustByListingId?: Map<string, TrustBadges>,
  coverByListingId?: Map<string, string>,
): ContentItem[] {
  return listings.map((listing) =>
    listingToContentItem(
      listing,
      trustByListingId?.get(listing.id),
      coverByListingId?.get(listing.id),
    ),
  );
}
