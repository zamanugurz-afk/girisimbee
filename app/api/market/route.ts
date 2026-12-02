import { createClient } from '@/lib/supabase/server';
import { ok } from '@/lib/api/response';
import { handleApiError } from '@/lib/api/error-handler';
import { listPublishedMarketItems } from '@/features/admin/market/lib/market-repository';
import { toPublicMarketItem } from '@/features/admin/market/lib/public-market-item';

export const dynamic = 'force-dynamic';

function isDynamicServerUsageError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'digest' in err &&
    (err as { digest?: unknown }).digest === 'DYNAMIC_SERVER_USAGE'
  );
}

/** Public — published MARKET cards from live database (no fake fallback). */
export async function GET() {
  try {
    const supabase = createClient();
    const items = await listPublishedMarketItems(supabase);
    const response = ok({ items: items.map(toPublicMarketItem) });
    response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return response;
  } catch (err) {
    if (isDynamicServerUsageError(err)) throw err;
    if (err instanceof Error && /relation|does not exist|schema cache/i.test(err.message)) {
      return ok({ items: [] });
    }
    return handleApiError(err);
  }
}
