import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { getServerContainer } from '@/lib/persistence/container';
import { FranchiseListingDetailView } from '@/features/franchise/components/franchise-listing-detail-view';
import { toPublicFranchiseListing } from '@/features/franchise/lib/franchise-listing.mapper';
import { FRANCHISE_BROWSE_TITLE, FRANCHISE_DETAIL_BACK_LABEL } from '@/features/franchise/presentation/franchise-copy';

interface PageProps {
  params: { slug: string };
}

async function loadDetail(slug: string, trackView = false) {
  const supabase = createClient();
  const container = getServerContainer(supabase);
  const data = await container.ecosystem.franchiseService.getListingDetail(slug, { trackView });
  if (!data) return null;

  return {
    ...data,
    listing: toPublicFranchiseListing(data.listing),
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const data = await loadDetail(params.slug);
  if (!data) {
    return { title: 'İlan Bulunamadı — Girisimbee' };
  }

  return {
    title: `${data.listing.title} — ${FRANCHISE_BROWSE_TITLE} | Girisimbee`,
    description: data.listing.shortDescription,
  };
}

export default async function FranchiseBuyDetailPage({ params }: PageProps) {
  const data = await loadDetail(params.slug, true);
  if (!data) notFound();

  // Allow published listings OR pending_review listings viewed by their creator / within verification window
  if (data.listing.status !== 'published') {
    let viewerAllowed = false;
    try {
      const cookieStore = cookies();
      const hasAuthCookie = cookieStore.getAll().some((c) => c.name.includes('auth-token') || c.name.startsWith('sb-'));
      if (hasAuthCookie) {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
        if (user?.id && String(data.listing.ownerId) === user.id) {
          viewerAllowed = true;
        }
      }
    } catch {
      viewerAllowed = false;
    }

    if (!viewerAllowed && data.listing.status !== 'pending_review') {
      notFound();
    }
  }

  return (
    <FranchiseListingDetailView
      data={data}
      backHref="/franchise/buy"
      backLabel={FRANCHISE_DETAIL_BACK_LABEL}
    />
  );
}
