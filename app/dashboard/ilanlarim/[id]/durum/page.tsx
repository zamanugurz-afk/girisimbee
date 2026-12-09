import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Clock, Pencil, ShieldAlert } from 'lucide-react';
import { getServerSession } from '@/features/authentication/lib/get-session';
import { AUTH_ROUTES } from '@/features/authentication/constants/routes';
import { createClient } from '@/lib/supabase/server';
import { createServiceRoleClient, hasRealServiceRoleKey } from '@/lib/supabase/service';
import { getServerContainer } from '@/lib/persistence/container';
import { resolvePersistenceDriver } from '@/lib/persistence/types';
import { ids, type ListingId } from '@/lib/domain/ids';
import { readAutoModerationMeta } from '@/features/listings/lib/listing-auto-publish';
import { DashboardPageHeader } from '@/features/dashboard/panel';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'İlan Yayın Durumu — Kullanıcı Paneli — Girisimbee',
};

export default async function ListingModerationStatusPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getServerSession();
  if (!user) {
    redirect(AUTH_ROUTES.login);
  }

  const supabase = createClient();
  const dbClient =
    resolvePersistenceDriver() === 'supabase' && hasRealServiceRoleKey()
      ? createServiceRoleClient()
      : supabase;
  const container = getServerContainer(dbClient);
  const listing = await container.listingRepository
    .findById(ids.listing(params.id) as ListingId)
    .catch(() => null);

  if (!listing || String(listing.ownerId) !== user.id) {
    return (
      <>
        <DashboardPageHeader
          title="İlan Yayın Durumu"
          description="İlanınızın kontrol ve yayın durumu."
        />
        <div className="px-5 py-8 sm:px-8 max-w-3xl">
          <div className="rounded-2xl border border-border/80 bg-card p-6 space-y-4">
            <p className="text-sm text-muted-foreground">
              Bu ilan kaydı bulunamadı veya görüntüleme yetkiniz yok.
            </p>
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/ilanlarim">
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                İlanlarım&apos;a Dön
              </Link>
            </Button>
          </div>
        </div>
      </>
    );
  }

  const meta = readAutoModerationMeta(
    (listing.customFields ?? {}) as Record<string, unknown>,
  );

  const isMismatch =
    meta?.state === 'category_mismatch' ||
    (listing.status === 'rejected' && Boolean(meta?.detectedCategoryLabel));
  const isSafetyRejected =
    meta?.state === 'safety_rejected' ||
    (listing.status === 'rejected' && !isMismatch);
  const isPublished = listing.status === 'published';

  const reasonText =
    meta?.reason ||
    listing.rejectedReason ||
    (isMismatch
      ? 'İlan içeriği seçilen kategori ile uyuşmadığı için yayına alınmadı.'
      : isSafetyRejected
        ? 'İlan içeriği yayın ve güvenlik politikalarına uymadığı için yayına alınmadı.'
        : isPublished
          ? 'İlanınız kontrolleri başarıyla geçerek yayına alındı.'
          : 'İlanınız şu anda kalite ve kategori kontrolünden geçmektedir.');

  return (
    <>
      <DashboardPageHeader
        title="İlan Yayın Durumu"
        description="İlanınızın otomatik kalite ve kategori kontrol sonucu."
      />
      <div className="px-5 py-8 sm:px-8 max-w-3xl space-y-6">
        <div className="rounded-2xl border border-border/80 bg-card p-6 sm:p-7 shadow-sm space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                İlan Başlığı
              </p>
              <h2 className="text-lg sm:text-xl font-bold text-foreground break-words">
                {listing.title}
              </h2>
            </div>

            {isMismatch ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/80 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 dark:border-rose-700/60 dark:bg-rose-950/40 dark:text-rose-300">
                <AlertTriangle className="h-3.5 w-3.5" />
                Yayınlanmadı · Kategori Uyumsuzluğu
              </span>
            ) : isSafetyRejected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-300/80 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 dark:border-rose-700/60 dark:bg-rose-950/40 dark:text-rose-300">
                <ShieldAlert className="h-3.5 w-3.5" />
                Yayınlanmadı · Politika İhlali
              </span>
            ) : isPublished ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/80 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-700/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Yayında
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300">
                <Clock className="h-3.5 w-3.5" />
                Kontrol Ediliyor
              </span>
            )}
          </div>

          <div
            className={
              isMismatch || isSafetyRejected
                ? 'rounded-xl border border-rose-200/90 bg-rose-50/70 p-4 text-sm text-rose-950 dark:border-rose-800/60 dark:bg-rose-950/30 dark:text-rose-100 space-y-2'
                : isPublished
                  ? 'rounded-xl border border-emerald-200/90 bg-emerald-50/70 p-4 text-sm text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-100 space-y-2'
                  : 'rounded-xl border border-amber-200/90 bg-amber-50/70 p-4 text-sm text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-100 space-y-2'
            }
          >
            <p className="font-semibold">
              {isMismatch || isSafetyRejected ? 'Neden Yayınlanmadı?' : 'Durum Açıklaması'}
            </p>
            <p className="leading-relaxed">{reasonText}</p>
          </div>

          {isMismatch && meta ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-border/70 bg-muted/30 p-3.5">
                <p className="text-xs text-muted-foreground">Seçilen Kategori</p>
                <p className="mt-1 font-semibold text-foreground">
                  {meta.selectedCategoryLabel ?? String(listing.categoryId)}
                </p>
              </div>
              {meta.detectedCategoryLabel ? (
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 dark:border-emerald-800/50 dark:bg-emerald-950/20 p-3.5">
                  <p className="text-xs text-emerald-700 dark:text-emerald-400">
                    Önerilen Uygun Kategori
                  </p>
                  <p className="mt-1 font-semibold text-emerald-950 dark:text-emerald-200">
                    {meta.detectedCategoryLabel}
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-border/60">
            <Button asChild variant="outline" size="sm">
              <Link href="/dashboard/ilanlarim">
                <ArrowLeft className="h-4 w-4 mr-1.5" />
                İlanlarım&apos;a Dön
              </Link>
            </Button>

            {isPublished ? (
              <Button asChild size="sm">
                <Link href={`/ilan/${listing.id}`}>
                  İlanı Görüntüle
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="secondary" size="sm">
                  <Link href={`/ilan/duzenle/${listing.id}`}>
                    <Pencil className="h-3.5 w-3.5 mr-1.5" />
                    İlanı Düzenle
                  </Link>
                </Button>
                {isMismatch && meta?.suggestedCreateUrl && meta?.detectedCategoryLabel ? (
                  <Button asChild size="sm">
                    <Link href={meta.suggestedCreateUrl}>
                      {meta.detectedCategoryLabel} Kategorisinde İlan Ver
                      <ArrowRight className="h-4 w-4 ml-1.5" />
                    </Link>
                  </Button>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
