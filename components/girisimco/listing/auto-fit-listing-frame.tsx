'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface AutoFitListingFrameProps {
  children: React.ReactNode;
  className?: string;
}

const DESKTOP_BREAKPOINT = 1024;
const MIN_SCALE = 0.56;

/**
 * Masaüstünde dış çerçeve boyutunu tüm ilanlarda birebir sabit tutar.
 * İçerik çerçeve yüksekliğini aştığında yazı boyutlarını, kartları ve boşlukları
 * orantılı olarak ölçekleyerek (transform + 100/scale genişlik telafisi)
 * kaydırma çubuğu veya kırpılma olmadan tek sayfaya tam sığdırır.
 */
export function AutoFitListingFrame({ children, className }: AutoFitListingFrameProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState<number>(1);
  const [isDesktop, setIsDesktop] = useState<boolean>(false);
  const [measured, setMeasured] = useState<boolean>(false);

  const useIsoEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

  useIsoEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;

    let rafId: number | null = null;

    const computeScale = () => {
      const desktop = window.innerWidth >= DESKTOP_BREAKPOINT;
      setIsDesktop(desktop);
      if (!desktop) {
        setScale(1);
        return;
      }

      const availableHeight = viewport.clientHeight;
      if (availableHeight <= 0) return;

      // Geçici olarak scale=1 durumundaki gerçek doğal yüksekliği ölç
      const prevTransform = content.style.transform;
      const prevWidth = content.style.width;
      content.style.transform = 'none';
      content.style.width = '100%';

      const naturalHeight = content.scrollHeight;

      if (naturalHeight <= availableHeight) {
        content.style.transform = prevTransform;
        content.style.width = prevWidth;
        setScale(1);
        return;
      }

      // İlk yaklaşım oranı
      let nextScale = Math.max(MIN_SCALE, Math.min(1, (availableHeight - 4) / naturalHeight));

      // Genişlik 100/scale olunca metin daha az satıra kırılır; gerçek yüksekliği doğrulayarak en büyük sığan ölçeği bul
      content.style.width = `${(100 / nextScale).toFixed(4)}%`;
      const wideHeight = content.scrollHeight;
      const refinedScale = Math.max(MIN_SCALE, Math.min(1, (availableHeight - 4) / wideHeight));

      // Çok küçük salınımları önlemek için 0.005 hassasiyetle yuvarla
      nextScale = Math.floor(refinedScale * 200) / 200;

      content.style.transform = prevTransform;
      content.style.width = prevWidth;
      setScale(nextScale);
    };

    const scheduleCompute = () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(computeScale);
    };

    computeScale();
    setMeasured(true);

    // Güvenlik: ölçüm/herhangi bir sebeple hydration gecikirse içerik boş kalmasın;
    // en geç 1.2 saniyede mutlaka görünür olsun.
    const revealTimer = window.setTimeout(() => setMeasured(true), 1200);

    const ro = new ResizeObserver(scheduleCompute);
    ro.observe(viewport);
    ro.observe(content);

    const mo = new MutationObserver(scheduleCompute);
    mo.observe(content, { childList: true, subtree: true, characterData: true });

    window.addEventListener('resize', scheduleCompute);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.clearTimeout(revealTimer);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('resize', scheduleCompute);
    };
  }, []);

  const scaled = isDesktop && scale < 0.999;

  return (
    <div
      ref={viewportRef}
      className={cn('relative w-full flex-1 min-h-0 lg:overflow-hidden', className)}
    >
      <div
        ref={contentRef}
        style={
          scaled
            ? {
                width: `${(100 / scale).toFixed(4)}%`,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }
            : undefined
        }
        className={cn(
          'w-full',
          // Masaüstünde ölçüm tamamlanmadan içerik gösterilmez; böylece sayfa
          // önce büyük/ölçeklenmemiş haliyle boyanıp sonra küçülmez (çift render hissi).
          !measured && 'autofit-pending',
        )}
      >
        {children}
      </div>
    </div>
  );
}
