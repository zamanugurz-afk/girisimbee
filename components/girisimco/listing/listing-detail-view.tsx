'use client';

import { AutoFitListingFrame } from '@/components/girisimco/listing/auto-fit-listing-frame';
import { ListingDetailActions } from '@/components/girisimco/listing/listing-detail-actions';
import { ListingDetailGallery } from '@/components/girisimco/listing/listing-detail-gallery';
import { ListingDetailMeta } from '@/components/girisimco/listing/listing-detail-meta';
import { ListingDetailMobileBar } from '@/components/girisimco/listing/listing-detail-mobile-bar';
import { ListingMainContent } from '@/components/girisimco/listing/listing-main-content';
import { ListingOwnerActionsBar } from '@/components/girisimco/listing/listing-owner-actions-bar';
import { ListingSidebar } from '@/components/girisimco/listing/listing-sidebar';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { cn } from '@/lib/utils';
import type { ListingDetail } from '@/features/listings';

interface ListingDetailViewProps {
  listing: ListingDetail;
}

interface CategoryFramePalette {
  outerBorder: string;
  outerShadow: string;
  dividerBorder: string;
}

function resolveCategoryFramePalette(listing: ListingDetail): CategoryFramePalette {
  const catId = String(listing.category.id || '').toLowerCase();

  if (listing.careerCard?.variant === 'seeker' || catId === 'find-job' || catId === 'is-bul') {
    return {
      outerBorder: 'border-sky-400/85 dark:border-sky-600/75',
      outerShadow: 'shadow-[0_12px_36px_-12px_rgba(14,165,233,0.18)]',
      dividerBorder: 'border-sky-300/85 dark:border-sky-700/70',
    };
  }

  if (listing.careerCard?.variant === 'hire' || catId === 'hire' || catId === 'ise-al') {
    return {
      outerBorder: 'border-emerald-400/85 dark:border-emerald-600/75',
      outerShadow: 'shadow-[0_12px_36px_-12px_rgba(16,185,129,0.18)]',
      dividerBorder: 'border-emerald-300/85 dark:border-emerald-700/70',
    };
  }

  if (
    listing.investmentCard ||
    catId === 'find-investment' ||
    catId === 'yatirim-ara' ||
    catId === 'yatirim-bul'
  ) {
    return {
      outerBorder: 'border-emerald-400/85 dark:border-emerald-600/75',
      outerShadow: 'shadow-[0_12px_36px_-12px_rgba(5,150,105,0.18)]',
      dividerBorder: 'border-emerald-300/85 dark:border-emerald-700/70',
    };
  }

  if (listing.partnershipCard || catId === 'find-partner' || catId === 'business-transfer') {
    return {
      outerBorder: 'border-amber-400/85 dark:border-amber-600/75',
      outerShadow: 'shadow-[0_12px_36px_-12px_rgba(245,158,11,0.18)]',
      dividerBorder: 'border-amber-300/85 dark:border-amber-700/70',
    };
  }

  if (listing.franchiseCard || catId === 'franchise') {
    return {
      outerBorder: 'border-rose-400/85 dark:border-rose-600/75',
      outerShadow: 'shadow-[0_12px_36px_-12px_rgba(244,63,94,0.18)]',
      dividerBorder: 'border-rose-300/85 dark:border-rose-700/70',
    };
  }

  if (listing.serviceCard || catId === 'services' || listing.investorCard || catId === 'invest') {
    return {
      outerBorder: 'border-indigo-400/85 dark:border-indigo-600/75',
      outerShadow: 'shadow-[0_12px_36px_-12px_rgba(99,102,241,0.18)]',
      dividerBorder: 'border-indigo-300/85 dark:border-indigo-700/70',
    };
  }

  if (catId === 'digital-ai') {
    return {
      outerBorder: 'border-purple-400/85 dark:border-purple-600/75',
      outerShadow: 'shadow-[0_12px_36px_-12px_rgba(139,92,246,0.18)]',
      dividerBorder: 'border-purple-300/85 dark:border-purple-700/70',
    };
  }

  return {
    outerBorder: 'border-amber-400/85 dark:border-amber-600/75',
    outerShadow: 'shadow-[0_12px_36px_-12px_rgba(245,158,11,0.16)]',
    dividerBorder: 'border-amber-300/85 dark:border-amber-700/70',
  };
}

export function ListingDetailView({ listing }: ListingDetailViewProps) {
  const { user, isLoading } = useAuth();
  const isOwner =
    Boolean(user?.id && listing.ownerUserId && user.id === listing.ownerUserId);
  const isCareerListing = Boolean(listing.careerCard);
  const isPartnershipListing =
    Boolean(listing.partnershipCard) || listing.category.id === 'find-partner';
  const isFranchiseListing =
    Boolean(listing.franchiseCard) || listing.category.id === 'franchise';
  const isServiceListing =
    Boolean(listing.serviceCard) || listing.category.id === 'services';
  const isInvestmentSeekingListing =
    Boolean(listing.investmentCard) ||
    listing.category.id === 'yatirim-ara' ||
    listing.category.id === 'yatirim-bul' ||
    listing.category.id === 'find-investment';
  const isUnifiedCardListing =
    isCareerListing ||
    isPartnershipListing ||
    isFranchiseListing ||
    isServiceListing ||
    isInvestmentSeekingListing;

  const framePalette = resolveCategoryFramePalette(listing);

  return (
    <main className="relative min-h-screen bg-gradient-to-b from-muted/30 via-background to-background dark:from-background dark:via-background pt-[calc(var(--gc-header-height,3.75rem)+1.25rem)] pb-6 lg:pt-[var(--gc-header-height,3.75rem)] lg:pb-0 lg:flex lg:items-center lg:justify-center">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/[0.07] via-transparent to-transparent" />

      <div className="relative w-full mx-auto max-w-[1360px] px-3 sm:px-5 lg:px-6 lg:py-4">
        <div
          className={cn(
            'rounded-3xl border-2 bg-white/95 dark:bg-card/95 p-4 sm:p-5 lg:p-6 transition-colors',
            'lg:h-[min(780px,calc(100vh-var(--gc-header-height,3.75rem)-3.5rem))] lg:min-h-[580px] lg:overflow-hidden flex flex-col',
            framePalette.outerBorder,
            framePalette.outerShadow,
          )}
        >
          <AutoFitListingFrame>
            {isUnifiedCardListing ? (
              <ListingMainContent listing={listing} />
            ) : (
              <div className="flex flex-col gap-4">
                {!isLoading && isOwner && listing.listingId ? (
                  <div id="owner-actions-panel">
                    <ListingOwnerActionsBar
                      listingId={listing.listingId}
                      slug={listing.slug}
                      title={listing.title}
                      views={listing.stats?.views}
                      favorites={listing.stats?.favorites}
                      applications={listing.stats?.inquiries}
                    />
                  </div>
                ) : null}

                <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)] gap-5">
                  <aside
                    className={cn(
                      'space-y-4 pb-4 border-b-2 lg:pb-0 lg:border-b-0 lg:border-r-2 lg:pr-5',
                      framePalette.dividerBorder,
                    )}
                  >
                    <ListingDetailGallery listing={listing} />
                    <ListingDetailMeta listing={listing} />
                    <ListingSidebar listing={listing} />
                  </aside>

                  <div className="min-w-0 space-y-4">
                    <ListingDetailActions listing={listing} className="hidden lg:flex" />
                    <ListingMainContent listing={listing} />
                  </div>
                </div>
              </div>
            )}
          </AutoFitListingFrame>
        </div>
      </div>

      {isUnifiedCardListing ? null : <ListingDetailMobileBar listing={listing} />}
    </main>
  );
}
