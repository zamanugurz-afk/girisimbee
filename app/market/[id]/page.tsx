import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { MarketAdDetailView } from '@/components/girisimco/market/MarketAdDetailView';
import { getMarketItem } from '@/features/admin/market/lib/market-repository';
import { toPublicMarketItem } from '@/features/admin/market/lib/public-market-item';
import { findPreviewMarketItem } from '@/features/admin/market/lib/market-preview-seed';
import type { MarketItem } from '@/features/admin/market/types/market.types';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: { id: string };
}

async function findMarketItem(id: string): Promise<MarketItem | null> {
  try {
    const supabase = createClient();
    const live = await getMarketItem(supabase, id);
    if (live && live.status === 'published' && !live.deletedAt) {
      return toPublicMarketItem(live);
    }
  } catch {
    // Fall through to local preview check below
  }
  const preview = findPreviewMarketItem(id);
  return preview ? toPublicMarketItem(preview) : null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const item = await findMarketItem(params.id);
  if (!item) {
    return {
      title: 'Fırsat Bulunamadı — Girisimbee MARKET',
      description: 'Girisimbee MARKET fırsatı',
    };
  }
  return {
    title: `${item.title} — Girisimbee MARKET`,
    description: item.description ?? 'Girisimbee MARKET fırsatı',
  };
}

export default async function MarketAdDetailPage({ params }: PageProps) {
  const item = await findMarketItem(params.id);
  if (!item) {
    notFound();
  }
  return <MarketAdDetailView item={item} />;
}
