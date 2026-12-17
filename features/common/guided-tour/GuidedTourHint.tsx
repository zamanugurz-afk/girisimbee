'use client';

import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GuidedTour } from './use-guided-tour';

interface GuidedTourHintProps {
  tour: GuidedTour;
  step: string;
  className?: string;
  showCount?: boolean;
}

export function GuidedTourHint({ tour, step, className, showCount = true }: GuidedTourHintProps) {
  if (tour.step !== step || !tour.hint) return null;
  return (
    <span
      role="status"
      className={cn(
        'gb-guide-hint inline-flex max-w-full shrink-0 items-center gap-1 rounded-full bg-amber-500 py-0.5 pl-2 pr-1 text-[10px] font-black text-white shadow-sm whitespace-nowrap',
        className,
      )}
    >
      {showCount ? `${tour.stepNumber}/${tour.total} · ` : ''}
      {tour.hint}
      <button
        type="button"
        aria-label="Rehberi kapat"
        title="Rehberi kapat"
        onClick={(e) => {
          e.stopPropagation();
          tour.dismiss();
        }}
        className="ml-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full hover:bg-white/25"
      >
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
