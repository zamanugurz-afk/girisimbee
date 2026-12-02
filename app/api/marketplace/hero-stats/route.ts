import { createClient } from '@/lib/supabase/server';
import { ok } from '@/lib/api/response';
import type { HeroStatsCounts } from '@/features/home/types/hero-stats.types';
import { countPublishedMarketItems } from '@/features/admin/market/lib/market-repository';
import {
  isLocalMarketPreviewEnabled,
  PREVIEW_MARKET_ITEMS,
} from '@/features/admin/market/lib/market-preview-seed';
import { MockListingRepository } from '@/features/listings/repository/mock/listing.repository.mock';
import { ensurePreviewListingsPerGroup } from '@/features/listings/repository/mock/listing-seed';

export const dynamic = 'force-dynamic';

function isDynamicServerUsageError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'digest' in err &&
    (err as { digest?: unknown }).digest === 'DYNAMIC_SERVER_USAGE'
  );
}

/** GET — accurate published listing counts for homepage hero and bento cards. */
export async function GET() {
  try {
    const supabase = createClient();

    const getOpportunitiesCount = async (): Promise<number> => {
      try {
        return await countPublishedMarketItems(supabase);
      } catch {
        return 0;
      }
    };

    const [listingsRes, oppCount] = await Promise.all([
      supabase
        .from('marketplace_listings')
        .select('id, category_id, listing_type_id, slug, status')
        .eq('status', 'published')
        .is('deleted_at', null),
      getOpportunitiesCount(),
    ]);

    const rawListings = listingsRes.data || [];
    const listings =
      rawListings.length > 0
        ? rawListings
        : isLocalMarketPreviewEnabled()
          ? await (async () => {
              const previewRepo = new MockListingRepository();
              ensurePreviewListingsPerGroup(previewRepo, 10);
              const { data } = await previewRepo.findMany(
                { status: 'published' },
                { page: 1, limit: 200 },
              );
              return data.map((l) => ({
                id: l.id,
                category_id: l.categoryId,
                listing_type_id: l.listingTypeId,
                slug: l.slug,
                status: l.status,
              }));
            })()
          : [];

    const resolvedOppCount =
      oppCount > 0
        ? oppCount
        : isLocalMarketPreviewEnabled()
          ? PREVIEW_MARKET_ITEMS.length
          : 0;

    let jobs = 0;
    let partners = 0;
    let franchise = 0;
    let services = 0;
    let solutions = 0;

    for (const item of listings) {
      const catId = item.category_id || '';
      const typeId = item.listing_type_id || '';
      const slug = (item.slug || '').toLowerCase();

      // 1. Kariyer ve İş Fırsatları (is-bul + ise-al)
      if (
        catId === 'c1000001-0001-4000-8000-000000000003' ||
        catId === 'c1000001-0001-4000-8000-000000000004' ||
        catId === 'e1000001-0001-4000-8000-000000000002' ||
        typeId === 'e1000001-0001-4000-8000-000000000003' ||
        typeId === 'e1000001-0001-4000-8000-000000000004' ||
        typeId === 'lt000001-0001-4000-8000-000000000003' ||
        typeId === 'lt000001-0001-4000-8000-000000000004' ||
        slug.startsWith('is-') ||
        slug.startsWith('ise-') ||
        slug.includes('kariyer')
      ) {
        jobs++;
      }
      // 2. Ortaklık ve Devir
      else if (
        catId === 'c1000001-0001-4000-8000-000000000005' ||
        catId === 'c1000001-0001-4000-8000-000000000009' ||
        catId === 'e1000001-0001-4000-8000-000000000003' ||
        typeId === 'e1000001-0001-4000-8000-000000000005' ||
        typeId === 'a0000009-0001-4000-8000-000000000009' ||
        typeId === 'a0000010-0001-4000-8000-000000000010' ||
        typeId === 'lt000001-0001-4000-8000-000000000005' ||
        typeId === 'lt000001-0001-4000-8000-000000000009' ||
        slug.startsWith('ortak') ||
        slug.startsWith('devir') ||
        slug.includes('isletme-devri')
      ) {
        partners++;
      }
      // 3. Franchise ve Bayilik
      else if (
        catId === 'c1000001-0001-4000-8000-000000000006' ||
        typeId === 'a0000006-0001-4000-8000-000000000006' ||
        typeId === 'a0000007-0001-4000-8000-000000000007' ||
        typeId === 'lt000001-0001-4000-8000-000000000006' ||
        slug.startsWith('franchise') ||
        slug.startsWith('bayilik')
      ) {
        franchise++;
      }
      // 4. Ustalar ve Hizmetler
      else if (
        catId === 'c1000001-0001-4000-8000-000000000010' ||
        catId === 'c1000001-0001-4000-8000-000000000007' ||
        catId === 'hizmetler' ||
        typeId === 'a0000011-0001-4000-8000-000000000011' ||
        typeId === 'lt000001-0001-4000-8000-000000000010' ||
        slug.startsWith('hizmet') ||
        slug.includes('hizmet') ||
        slug.includes('usta') ||
        slug.includes('esnaf')
      ) {
        services++;
      }
      // 5. Dijital ve AI Çözümleri
      else if (
        catId === 'c1000001-0001-4000-8000-000000000008' ||
        typeId === 'd1000001-0001-4000-8000-000000000008' ||
        typeId === 'lt000001-0001-4000-8000-000000000008' ||
        slug.startsWith('dijital') ||
        slug.includes('ai')
      ) {
        solutions++;
      }
    }

    const total = jobs + partners + franchise + services + solutions;

    const stats: HeroStatsCounts = {
      total,
      jobs,
      partners,
      franchise,
      services,
      opportunities: resolvedOppCount,
      solutions,
    };

    const response = ok(stats);
    response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return response;
  } catch (error) {
    if (isDynamicServerUsageError(error)) throw error;
    console.error('[hero-stats]', error);
    return ok({
      total: 0,
      jobs: 0,
      partners: 0,
      franchise: 0,
      services: 0,
      opportunities: 0,
      solutions: 0,
    });
  }
}
