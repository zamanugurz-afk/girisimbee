'use client';

import { useState, useEffect } from 'react';
import { proposalCrmService } from '../services/proposal-crm.service';

/**
 * Hook to get the number of open job leads in the merchant's area.
 * Used for live notification badges in header, sidebar, and menus.
 */
export function useOpenLeadsCount(): number {
  const [count, setCount] = useState<number>(() => {
    try {
      return proposalCrmService.getCrmStats().openLeadsCount;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    const update = () => {
      try {
        setCount(proposalCrmService.getCrmStats().openLeadsCount);
      } catch {
        // fallback
      }
    };
    update();

    if (typeof window !== 'undefined') {
      window.addEventListener('girisimbee:crm-updated', update);
      window.addEventListener('storage', update);
    }

    const interval = setInterval(update, 2000);
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('girisimbee:crm-updated', update);
        window.removeEventListener('storage', update);
      }
      clearInterval(interval);
    };
  }, []);

  return count;
}
