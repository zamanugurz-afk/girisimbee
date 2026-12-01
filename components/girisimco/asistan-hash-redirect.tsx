'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function AsistanHashRedirect() {
  const router = useRouter();

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash === '#legal-section') {
        router.replace('/resmi-basvuru');
      } else if (hash === '#grants-section') {
        router.replace('/hibe-tesvik');
      }
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [router]);

  return null;
}
