import { GcSkeleton } from '@/components/girisimco/ui/gc-skeleton';
import { cn } from '@/lib/utils';

interface ListingCardSkeletonProps {
  className?: string;
  compact?: boolean;
}

export function ListingCardSkeleton({ className }: ListingCardSkeletonProps) {
  return (
    <div
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-sm',
        className,
      )}
    >
      <div className="p-2.5">
        <GcSkeleton variant="rect" className="aspect-[16/9] sm:aspect-auto sm:h-[126px] w-full rounded-xl" />
      </div>
      <div className="h-px mx-3 bg-slate-200/80 dark:bg-zinc-800 shrink-0" />
      <div className="flex flex-1 flex-col justify-between px-3.5 pt-2.5 pb-3">
        <div>
          <GcSkeleton variant="text" className="h-3 w-24" />
          <GcSkeleton variant="text" className="mt-1.5 h-4 w-11/12" />
          <GcSkeleton variant="text" className="mt-1 h-4 w-3/4" />
          <GcSkeleton variant="text" className="mt-2 h-3 w-full" />
          <GcSkeleton variant="text" className="mt-1 h-3 w-5/6" />
        </div>
        <GcSkeleton variant="rect" className="mt-2.5 h-9 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function ListingFeedSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      aria-busy="true"
      aria-label="İlanlar yükleniyor"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="relative h-full">
          <ListingCardSkeleton />
        </div>
      ))}
    </div>
  );
}
