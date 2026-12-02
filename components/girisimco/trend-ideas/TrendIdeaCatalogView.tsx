'use client';

import { MONTHLY_TREND_IDEAS } from '@/lib/data/monthly-trend-ideas';
import { TrendIdeaCard } from './TrendIdeaCard';

export function TrendIdeaCatalogView() {
  return (
    <div className="gc-header-offset min-w-0 overflow-x-hidden bg-slate-100/45 dark:bg-background">
      <div className="mx-auto max-w-[1280px] px-5 pt-8 pb-16 lg:px-8 lg:pt-10 lg:pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-9">
          {MONTHLY_TREND_IDEAS.map((item, idx) => (
            <TrendIdeaCard key={item.id} item={item} index={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default TrendIdeaCatalogView;
