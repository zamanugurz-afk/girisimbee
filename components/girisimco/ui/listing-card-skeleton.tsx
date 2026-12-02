import { GcSkeleton } from '@/components/girisimco/ui/gc-skeleton';
import { cn } from '@/lib/utils';

interface ListingCardSkeletonProps {
  className?: string;
  compact?: boolean;
}

export function ListingCardSkeleton({ className, compact }: ListingCardSkeletonProps) {
  return (
    <div
      className={cn(
        'flex h-full flex-col sm:flex-row overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-sm',
        compact ? 'sm:h-[252px]' : 'sm:h-[304px]',
        className,
      )}
    >
      <div className="sm:w-[45%] sm:h-full shrink-0 p-3.5 sm:p-4">
        <GcSkeleton variant="rect" className="aspect-[16/10] sm:aspect-auto h-full w-full rounded-xl" />
      </div>
      <div className="h-px mx-4 sm:mx-0 sm:h-auto sm:w-px sm:my-5 bg-slate-200/80 dark:bg-zinc-800 shrink-0" />
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <GcSkeleton variant="text" className="h-3.5 w-28" />
          <GcSkeleton variant="text" className="mt-2.5 h-5 w-11/12" />
          <GcSkeleton variant="text" className="mt-1.5 h-5 w-3/4" />
          <GcSkeleton variant="text" className="mt-3.5 h-3.5 w-full" />
          <GcSkeleton variant="text" className="mt-1.5 h-3.5 w-5/6" />
        </div>
        <GcSkeleton variant="rect" className="mt-4 h-11 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function ListingFeedSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7"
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
