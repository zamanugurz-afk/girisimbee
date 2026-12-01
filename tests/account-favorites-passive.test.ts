import { describe, it, expect } from 'vitest';
import {
  mapFavoriteListingToAccountCard,
  isListingPassive,
  getListingPassiveStatusLabel,
} from '@/features/account/lib/map-favorite-listing-to-card';
import {
  filterAccountFavorites,
  countFavoritesByTab,
} from '@/features/account/lib/filter-account-favorites';
import type { Listing } from '@/features/listings/types/listing.entity.types';
import type { FavoriteListing } from '@/features/favorites/types/favorite-listing.types';
import { ids } from '@/lib/domain/ids';

describe('Account Favorites Passive Listings Category Suite', () => {
  const dummyFav: FavoriteListing = {
    userId: ids.user('user-1'),
    listingId: ids.listing('listing-1'),
    createdAt: '2026-11-28T00:00:00.000Z',
  };

  const activeStartupListing: Listing = {
    id: ids.listing('listing-active-startup'),
    ownerId: ids.user('owner-1'),
    categoryId: 'c1000001-0001-4000-8000-000000000001' as any,
    listingTypeId: 'a0000001-0001-4000-8000-000000000001' as any,
    title: 'AI Tabanlı Hukuk Asistanı',
    slug: 'ai-tabanli-hukuk-asistani-1',
    status: 'published',
    moduleKey: 'entrepreneurs',
    city: 'İstanbul',
    customFields: {},
    viewCount: 150,
    isFeatured: true,
    isUrgent: false,
    createdAt: '2026-11-20T00:00:00.000Z',
    updatedAt: '2026-11-20T00:00:00.000Z',
  } as unknown as Listing;

  const expiredJobListing: Listing = {
    id: ids.listing('listing-expired-job'),
    ownerId: ids.user('owner-2'),
    categoryId: 'c1000001-0001-4000-8000-000000000004' as any,
    listingTypeId: 'a0000004-0001-4000-8000-000000000004' as any,
    title: 'Senior Frontend Developer',
    slug: 'senior-frontend-developer-2',
    status: 'expired',
    moduleKey: 'candidates',
    city: 'Ankara',
    customFields: {},
    viewCount: 40,
    isFeatured: false,
    isUrgent: false,
    createdAt: '2026-10-01T00:00:00.000Z',
    updatedAt: '2026-11-01T00:00:00.000Z',
  } as unknown as Listing;

  const pausedFranchiseListing: Listing = {
    id: ids.listing('listing-paused-franchise'),
    ownerId: ids.user('owner-3'),
    categoryId: 'c1000001-0001-4000-8000-000000000006' as any,
    listingTypeId: 'a0000006-0001-4000-8000-000000000006' as any,
    title: 'Kahve Zinciri Bayilik',
    slug: 'kahve-zinciri-bayilik-3',
    status: 'paused',
    moduleKey: 'franchise',
    city: 'İzmir',
    customFields: {},
    viewCount: 200,
    isFeatured: false,
    isUrgent: true,
    createdAt: '2026-11-10T00:00:00.000Z',
    updatedAt: '2026-11-15T00:00:00.000Z',
  } as unknown as Listing;

  const deletedListing: Listing = {
    id: ids.listing('listing-deleted'),
    ownerId: ids.user('owner-4'),
    categoryId: 'c1000001-0001-4000-8000-000000000001' as any,
    listingTypeId: 'a0000001-0001-4000-8000-000000000001' as any,
    title: 'Devren Kafe ve Restoran',
    slug: 'devren-kafe-4',
    status: 'published',
    deletedAt: '2026-11-25T12:00:00.000Z',
    moduleKey: 'entrepreneurs',
    city: 'Bursa',
    customFields: {},
    viewCount: 50,
    isFeatured: false,
    isUrgent: false,
    createdAt: '2026-11-05T00:00:00.000Z',
    updatedAt: '2026-11-25T12:00:00.000Z',
  } as unknown as Listing;

  it('correctly detects active vs passive listings', () => {
    expect(isListingPassive(activeStartupListing)).toBe(false);
    expect(isListingPassive(expiredJobListing)).toBe(true);
    expect(isListingPassive(pausedFranchiseListing)).toBe(true);
    expect(isListingPassive(deletedListing)).toBe(true);
  });

  it('correctly maps active listing to original category kind', () => {
    const card = mapFavoriteListingToAccountCard(dummyFav, activeStartupListing);
    expect(card.isPassive).toBe(false);
    expect(card.contentKind).toBe('girisimler');
    expect(card.categoryLabel).toBe('Girişim');
    expect(card.statusLabel).toBe('Yayında');
  });

  it('automatically transitions expired listing to pasif contentKind', () => {
    const card = mapFavoriteListingToAccountCard(dummyFav, expiredJobListing);
    expect(card.isPassive).toBe(true);
    expect(card.contentKind).toBe('pasif');
    expect(card.categoryLabel).toBe('Pasif İlan');
    expect(card.statusLabel).toBe('Süresi Doldu');
    expect(card.originalCategory).toBe('is_arayan');
  });

  it('automatically transitions paused franchise listing to pasif contentKind', () => {
    const card = mapFavoriteListingToAccountCard(dummyFav, pausedFranchiseListing);
    expect(card.isPassive).toBe(true);
    expect(card.contentKind).toBe('pasif');
    expect(card.statusLabel).toBe('Duraklatıldı');
  });

  it('automatically transitions soft-deleted listing to pasif contentKind with Yayından Kaldırıldı status', () => {
    const card = mapFavoriteListingToAccountCard(dummyFav, deletedListing);
    expect(card.isPassive).toBe(true);
    expect(card.contentKind).toBe('pasif');
    expect(card.statusLabel).toBe('Yayından Kaldırıldı');
  });

  it('accurately counts favorites across active and passive categories', () => {
    const cards = [
      mapFavoriteListingToAccountCard(dummyFav, activeStartupListing),
      mapFavoriteListingToAccountCard(dummyFav, expiredJobListing),
      mapFavoriteListingToAccountCard(dummyFav, pausedFranchiseListing),
      mapFavoriteListingToAccountCard(dummyFav, deletedListing),
    ];

    const counts = countFavoritesByTab(cards);
    expect(counts.all).toBe(4);
    expect(counts.girisimler).toBe(1); // Only active startup
    expect(counts.sirketler).toBe(0); // Paused franchise moved to pasif!
    expect(counts.ilanlar).toBe(0); // Expired job moved to pasif!
    expect(counts.yatirimcilar).toBe(0);
    expect(counts.pasif).toBe(3); // 3 passive listings!
  });

  it('correctly filters items when pasif tab is selected', () => {
    const cards = [
      mapFavoriteListingToAccountCard(dummyFav, activeStartupListing),
      mapFavoriteListingToAccountCard(dummyFav, expiredJobListing),
      mapFavoriteListingToAccountCard(dummyFav, pausedFranchiseListing),
      mapFavoriteListingToAccountCard(dummyFav, deletedListing),
    ];

    const defaultFilters = { query: '', dateRange: 'all' as const, sort: 'newest' as const };

    const passiveOnly = filterAccountFavorites(cards, 'pasif', defaultFilters);
    expect(passiveOnly).toHaveLength(3);
    expect(passiveOnly.every((c) => c.isPassive)).toBe(true);

    const startupsOnly = filterAccountFavorites(cards, 'girisimler', defaultFilters);
    expect(startupsOnly).toHaveLength(1);
    expect(startupsOnly[0].id).toBe(activeStartupListing.id);

    const allCards = filterAccountFavorites(cards, 'all', defaultFilters);
    expect(allCards).toHaveLength(4);
  });
});
