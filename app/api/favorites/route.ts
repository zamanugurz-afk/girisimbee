import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { getServerContainer } from '@/lib/persistence/container';
import { getServerSession } from '@/features/authentication/lib/get-session';
import { ids } from '@/lib/domain/ids';
import { mapFavoriteListingToAccountCard } from '@/features/account/lib/map-favorite-listing-to-card';
import type { AccountFavoriteCardData } from '@/features/account/types/account-favorites.types';
import type { FavoriteListing } from '@/features/favorites/types/favorite-listing.types';

export const dynamic = 'force-dynamic';

function parseCookieIds(rawCookie: string | undefined): Set<string> {
  const set = new Set<string>();
  if (!rawCookie) return set;
  for (const part of rawCookie.split(',')) {
    const trimmed = decodeURIComponent(part).trim();
    if (trimmed) set.add(trimmed);
  }
  return set;
}

/**
 * GET /api/favorites
 * Returns { ok: true, ids: string[], items: AccountFavoriteCardData[] }
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const requestedIdsParam = searchParams.get('ids');

    const cookieStore = cookies();
    const cookieFavIds = parseCookieIds(cookieStore.get('girisimbee_fav_ids')?.value);

    const user = await getServerSession().catch(() => null);
    const supabase = createClient();
    const container = getServerContainer(supabase);

    const allIds = new Set<string>(cookieFavIds);

    if (user?.id) {
      try {
        const dbFavorites = await container.favoriteListingService.getFavorites(ids.user(user.id));
        for (const fav of dbFavorites) {
          allIds.add(fav.listingId);
        }
      } catch {
        // Fallback silently if DB or RLS errors
      }
    }

    if (requestedIdsParam) {
      for (const id of requestedIdsParam.split(',')) {
        const trimmed = id.trim();
        if (trimmed) allIds.add(trimmed);
      }
    }

    const cards: AccountFavoriteCardData[] = [];
    for (const listingId of Array.from(allIds)) {
      try {
        const listing = await container.listingRepository.findById(
          ids.listing(listingId),
          { includeDeleted: true },
        );
        if (!listing) continue;

        let coverImageUrl: string | null = null;
        try {
          const images = await container.listingImageRepository.findByListingId(ids.listing(listingId));
          const sorted = [...images].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
          coverImageUrl = sorted[0]?.url ?? null;
        } catch {
          coverImageUrl = null;
        }

        const favRecord: FavoriteListing = {
          userId: ids.user(user?.id ?? '00000000-0000-0000-0000-000000000001'),
          listingId: ids.listing(listingId),
          createdAt: new Date().toISOString(),
        };

        cards.push(mapFavoriteListingToAccountCard(favRecord, listing, coverImageUrl));
      } catch {
        // Continue if single listing load fails
      }
    }

    return NextResponse.json({
      ok: true,
      ids: Array.from(allIds),
      items: cards,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Favoriler yüklenemedi' },
      { status: 500 },
    );
  }
}

/**
 * POST /api/favorites
 * Body: { listingId: string, action?: 'toggle' | 'add' | 'remove' }
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const listingId = typeof body?.listingId === 'string' ? body.listingId.trim() : '';
    const action = body?.action as 'toggle' | 'add' | 'remove' | undefined;

    if (!listingId) {
      return NextResponse.json({ ok: false, error: 'listingId is required' }, { status: 400 });
    }

    const cookieStore = cookies();
    const cookieFavIds = parseCookieIds(cookieStore.get('girisimbee_fav_ids')?.value);
    const user = await getServerSession().catch(() => null);

    const supabase = createClient();
    const container = getServerContainer(supabase);

    const allIds = new Set<string>(cookieFavIds);

    if (user?.id) {
      try {
        const dbFavorites = await container.favoriteListingService.getFavorites(ids.user(user.id));
        for (const fav of dbFavorites) {
          allIds.add(fav.listingId);
        }
      } catch {
        // Silent fallback
      }
    }

    const isCurrentlyFav = allIds.has(listingId);
    let nowFavorited: boolean;

    if (action === 'remove') {
      nowFavorited = false;
    } else if (action === 'add') {
      nowFavorited = true;
    } else {
      nowFavorited = !isCurrentlyFav;
    }

    if (nowFavorited) {
      allIds.add(listingId);
      if (user?.id) {
        try {
          await container.favoriteListingService.addFavorite({
            userId: ids.user(user.id),
            listingId: ids.listing(listingId),
          });
        } catch {
          // Ignore RLS / duplicate key errors
        }
      }
    } else {
      allIds.delete(listingId);
      if (user?.id) {
        try {
          await container.favoriteListingService.removeFavorite(
            ids.user(user.id),
            ids.listing(listingId),
          );
        } catch {
          // Ignore RLS errors
        }
      }
    }

    const res = NextResponse.json({
      ok: true,
      favorited: nowFavorited,
      listingId,
      ids: Array.from(allIds),
    });

    res.cookies.set('girisimbee_fav_ids', Array.from(allIds).join(','), {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    });

    return res;
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'İşlem başarısız oldu' },
      { status: 500 },
    );
  }
}
