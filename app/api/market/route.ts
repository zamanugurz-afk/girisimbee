import { createClient } from '@/lib/supabase/server';
import { ok } from '@/lib/api/response';
import { handleApiError } from '@/lib/api/error-handler';
import { listPublishedMarketItems } from '@/features/admin/market/lib/market-repository';
import { toPublicMarketItem } from '@/features/admin/market/lib/public-market-item';
import {
  isLocalMarketPreviewEnabled,
  PREVIEW_MARKET_ITEMS,
} from '@/features/admin/market/lib/market-preview-seed';

export const dynamic = 'force-dynamic';

function isDynamicServerUsageError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'digest' in err &&
    (err as { digest?: unknown }).digest === 'DYNAMIC_SERVER_USAGE'
  );
}

/** Public — published MARKET cards from live database (local dev preview fallback when empty). */
export async function GET() {
  try {
    const supabase = createClient();
    const items = await listPublishedMarketItems(supabase);
    const resolved =
      items.length > 0
        ? items
        : isLocalMarketPreviewEnabled()
          ? PREVIEW_MARKET_ITEMS
          : [];
    const response = ok({ items: resolved.map(toPublicMarketItem) });
    response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return response;
  } catch (err) {
    if (isDynamicServerUsageError(err)) throw err;
    if (isLocalMarketPreviewEnabled()) {
      return ok({ items: PREVIEW_MARKET_ITEMS.map(toPublicMarketItem) });
    }
    if (err instanceof Error && /relation|does not exist|schema cache/i.test(err.message)) {
      return ok({ items: [] });
    }
    return handleApiError(err);
  }
}
