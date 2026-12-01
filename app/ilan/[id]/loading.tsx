import { GcSkeleton, GcSkeletonText } from '@/components/girisimco/ui/gc-skeleton';

export default function ListingDetailLoading() {
  return (
    <main className="relative min-h-screen bg-gradient-to-b from-muted/30 via-background to-background dark:from-background dark:via-background pt-[calc(var(--gc-header-height,3.75rem)+1rem)] sm:pt-[calc(var(--gc-header-height,3.75rem)+1.5rem)]">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/[0.07] via-transparent to-transparent" />

      <div className="relative mx-auto max-w-7xl 2xl:max-w-[1360px] px-4 py-2 pb-16 lg:px-6">
        {/* 1. Üst Navigasyon & Breadcrumb Çubuğu */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GcSkeleton className="h-4 w-28 rounded-md" />
            <span className="text-muted-foreground/40">/</span>
            <GcSkeleton className="h-4 w-20 rounded-md" />
            <span className="text-muted-foreground/40">/</span>
            <GcSkeleton className="h-4 w-36 rounded-md" />
          </div>
          <div className="flex items-center gap-2">
            <GcSkeleton className="h-8 w-24 rounded-lg" />
            <GcSkeleton className="h-8 w-8 rounded-lg" />
          </div>
        </div>

        {/* 2. Başlık ve Rozetler */}
        <div className="mb-6 space-y-3">
          <div className="flex items-center gap-2">
            <GcSkeleton className="h-6 w-28 rounded-full" />
            <GcSkeleton className="h-6 w-32 rounded-full" />
          </div>
          <GcSkeleton className="h-8 sm:h-10 w-3/4 max-w-2xl rounded-xl" />
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <GcSkeleton className="h-4 w-32 rounded-md" />
            <GcSkeleton className="h-4 w-24 rounded-md" />
            <GcSkeleton className="h-4 w-28 rounded-md" />
          </div>
        </div>

        {/* 3. Ana Gövde (2 Sütunlu Izgara) */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
          {/* Sol Kolon: Görsel Galeri / Banner + Detay Blokları */}
          <div className="space-y-6">
            {/* Büyük Ana Görsel / Hero Banner */}
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border/60 bg-muted/50 p-2">
              <GcSkeleton className="h-full w-full rounded-xl" />
            </div>

            {/* Küçük Resim Galerisi Önizleme */}
            <div className="grid grid-cols-4 gap-3">
              <GcSkeleton className="aspect-[4/3] rounded-xl" />
              <GcSkeleton className="aspect-[4/3] rounded-xl" />
              <GcSkeleton className="aspect-[4/3] rounded-xl" />
              <GcSkeleton className="aspect-[4/3] rounded-xl" />
            </div>

            {/* Tab Başlıkları */}
            <div className="flex items-center gap-3 border-b border-border/80 pb-3">
              <GcSkeleton className="h-8 w-24 rounded-lg" />
              <GcSkeleton className="h-8 w-28 rounded-lg" />
              <GcSkeleton className="h-8 w-32 rounded-lg" />
            </div>

            {/* İçerik Açıklama Paragrafları */}
            <div className="rounded-2xl border border-border/60 bg-card/60 p-6 space-y-4">
              <GcSkeleton className="h-5 w-44 rounded-md" />
              <GcSkeletonText lines={4} />
              <GcSkeletonText lines={3} />
            </div>

            {/* Özellik Rozetleri */}
            <div className="rounded-2xl border border-border/60 bg-card/60 p-6 space-y-3">
              <GcSkeleton className="h-5 w-36 rounded-md" />
              <div className="flex flex-wrap gap-2 pt-1">
                <GcSkeleton className="h-7 w-20 rounded-lg" />
                <GcSkeleton className="h-7 w-24 rounded-lg" />
                <GcSkeleton className="h-7 w-28 rounded-lg" />
                <GcSkeleton className="h-7 w-20 rounded-lg" />
                <GcSkeleton className="h-7 w-32 rounded-lg" />
              </div>
            </div>
          </div>

          {/* Sağ Kolon: Yapışkan Yan Panel (Yayıncı, İletişim, Güvenilirlik) */}
          <div className="space-y-5">
            {/* Fiyat / Bütçe / Yatırım Kartı */}
            <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <GcSkeleton className="h-4 w-20 rounded-md" />
                <GcSkeleton className="h-4 w-16 rounded-md" />
              </div>
              <GcSkeleton className="h-9 w-44 rounded-lg" />
              <div className="pt-2">
                <GcSkeleton className="h-11 w-full rounded-xl" />
              </div>
            </div>

            {/* Yayıncı / Şirket Bilgi Kartı */}
            <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <GcSkeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-1.5 flex-1">
                  <GcSkeleton className="h-4 w-32 rounded-md" />
                  <GcSkeleton className="h-3 w-20 rounded-md" />
                </div>
              </div>
              <div className="space-y-2 border-t border-border/60 pt-4">
                <div className="flex justify-between">
                  <GcSkeleton className="h-3.5 w-24 rounded-md" />
                  <GcSkeleton className="h-3.5 w-20 rounded-md" />
                </div>
                <div className="flex justify-between">
                  <GcSkeleton className="h-3.5 w-28 rounded-md" />
                  <GcSkeleton className="h-3.5 w-16 rounded-md" />
                </div>
              </div>
            </div>

            {/* Güvenlik & Doğrulama Rozetleri */}
            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2">
                <GcSkeleton className="h-4 w-4 rounded-full" />
                <GcSkeleton className="h-4 w-32 rounded-md" />
              </div>
              <GcSkeleton className="h-3 w-full rounded-md" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
