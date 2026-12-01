'use client';

import { useEffect } from 'react';

let lockCount = 0;
let originalBodyOverflow = '';
let originalHtmlOverflow = '';

/**
 * Arka plan kaydırmasını kilitler (Sayacalı & Güvenli)
 */
export function lockBodyScroll() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (lockCount === 0) {
    originalBodyOverflow = document.body.style.overflow;
    originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.setProperty('overflow', 'hidden', 'important');
    document.documentElement.style.setProperty('overflow', 'hidden', 'important');
  }
  lockCount++;
}

/**
 * Arka plan kaydırma kilidini kaldırır
 */
export function unlockBodyScroll() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    if (originalBodyOverflow) {
      document.body.style.overflow = originalBodyOverflow;
    } else {
      document.body.style.removeProperty('overflow');
    }
    if (originalHtmlOverflow) {
      document.documentElement.style.overflow = originalHtmlOverflow;
    } else {
      document.documentElement.style.removeProperty('overflow');
    }
  }
}

/**
 * Pop-up veya modal ekran açıldığında arka plandaki sayfanın
 * kaymasını ve hareket etmesini tamamen engeller (Body ve HTML Scroll Lock).
 * Modal kapandığında arka plan akışını pürüzsüzce eski durumuna döndürür.
 */
export function useBodyScrollLock(isLocked: boolean) {
  useEffect(() => {
    if (!isLocked) return;
    lockBodyScroll();
    return () => {
      unlockBodyScroll();
    };
  }, [isLocked]);
}
