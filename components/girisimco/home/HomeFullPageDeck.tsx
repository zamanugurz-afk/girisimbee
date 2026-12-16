'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils';

/**
 * Ana sayfa tam ekran sahne geçiş süresi (ms).
 * Akışkan ve hızlı tempo: 550ms
 */
export const HOME_DECK_TRANSITION_MS = 550;

/**
 * Hero kısayolları ve yörünge bağlantıları için ortak sahne geçiş olayı.
 */
export const HOME_DECK_NAVIGATE_EVENT = 'girisimbee:navigate-home-scene';

const DESKTOP_BREAKPOINT_PX = 1024;
const OVERSIZE_SCROLL_THRESHOLD_PX = 160;
const WHEEL_INTENT_THRESHOLD_PX = 16;
const POST_ANIMATION_COOLDOWN_MS = 80;
const TRACKPAD_TAIL_WINDOW_MS = 380;
const INNER_SCROLL_EDGE_GRACE_MS = 200;

const HASH_TO_SCENE_INDEX: Record<string, number> = {
  '#hero-section': 0,
  '#cockpit-container': 1,
  '#radar-section': 1,
  '#assistant-section': 1,
  '#legal-section': 1,
  '#grants-section': 1,
  '#referans-cockpit-container': 2,
  '#referans-section': 2,
  '#referans-radar': 2,
  '#mesleki-ucretler-section': 2,
  '#tarife-section': 2,
  '#teklif-al-section': 2,
  '#market-section': 3,
  '#trend-ideas-section': 4,
};

interface HomeDeckContextValue {
  activeSceneIndex: number;
  isDeckActive: boolean;
}

const HomeDeckContext = createContext<HomeDeckContextValue>({
  activeSceneIndex: 0,
  isDeckActive: false,
});

/**
 * Hero veya diğer modül bağlantılarından ana sayfa sahne geçiş motorunu tetikler.
 * Masaüstünde motor aktifse olayı tüketir ve `true` döner; değilse `false` döner.
 */
export function dispatchHomeSceneNavigate(hash: string): boolean {
  if (typeof window === 'undefined') return false;
  if (window.innerWidth < DESKTOP_BREAKPOINT_PX) return false;
  if (HASH_TO_SCENE_INDEX[hash] === undefined) return false;

  const event = new CustomEvent(HOME_DECK_NAVIGATE_EVENT, {
    detail: { hash },
    cancelable: true,
  });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}

/**
 * İlk karede anında tepki verip hedefe ipeksi biçimde oturan eğri (easeOutQuart).
 * Başlangıçtaki "bekleme/takılma" hissini sıfırlar.
 */
function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function getHeaderHeight(): number {
  const header = document.querySelector('header');
  if (!header) return 60;
  const h = Math.round(header.getBoundingClientRect().height);
  return h > 0 ? h : 60;
}

function isModalOrOverlayOpen(target: HTMLElement | null): boolean {
  if (document.body.style.overflow === 'hidden') return true;
  if (
    target?.closest(
      '[role="dialog"], [aria-modal="true"], [data-radix-popper-content-wrapper], [data-radix-select-viewport], [data-home-deck-ignore="true"]',
    )
  ) {
    return true;
  }
  const activeDialog = document.querySelector(
    '[role="dialog"][aria-modal="true"], [data-state="open"][role="dialog"]',
  );
  return Boolean(activeDialog);
}

/**
 * Yalnızca kullanıcı haritaya özellikle tıklayıp yakınlaştırmayı etkinleştirdiyse
 * (`data-map-wheel-active="true"`) tekerleği haritaya bırakır.
 * Aksi hâlde fare ekran ortasında harita üzerinde dursa bile sayfa akışkan şekilde geçer.
 */
function isActiveInteractiveLeafletMap(target: HTMLElement | null): boolean {
  const leafletEl = target?.closest<HTMLElement>('.leaflet-container');
  if (!leafletEl) return false;
  return leafletEl.dataset.mapWheelActive === 'true';
}

function hasScrollableInnerAncestor(
  target: HTMLElement | null,
  deltaY: number,
  boundaryEl: HTMLElement | null,
): boolean {
  let node: HTMLElement | null = target;
  while (node && node !== boundaryEl && node !== document.body && node !== document.documentElement) {
    if (node.scrollHeight > node.clientHeight + 2) {
      const overflowY = window.getComputedStyle(node).overflowY;
      const isScrollable =
        overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay';
      if (isScrollable) {
        if (deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 2) {
          return true;
        }
        if (deltaY < 0 && node.scrollTop > 2) {
          return true;
        }
      }
    }
    node = node.parentElement;
  }
  return false;
}

function normalizeWheelDeltaY(e: WheelEvent): number {
  if (e.deltaMode === 1) return e.deltaY * 32; // DOM_DELTA_LINE
  if (e.deltaMode === 2) return e.deltaY * window.innerHeight; // DOM_DELTA_PAGE
  return e.deltaY;
}

export function HomeFullPageDeck({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const deckRef = useRef<HTMLDivElement>(null);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [isDeckActive, setIsDeckActive] = useState(false);

  const isAnimatingRef = useRef(false);
  const animDirectionRef = useRef(0);
  const animStartedAtRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const animationEndAtRef = useRef(0);
  const cooldownUntilRef = useRef(0);
  const wheelAccumRef = useRef(0);
  const lastWheelAtRef = useRef(0);
  const lastAbsDeltaRef = useRef(0);
  const lastInnerScrollAtRef = useRef(0);
  const prevHtmlScrollBehaviorRef = useRef<string>('');

  const getSceneElements = useCallback((): HTMLElement[] => {
    const root = deckRef.current;
    if (!root) return [];
    const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-home-scene-index]'));
    return nodes.sort(
      (a, b) =>
        Number(a.dataset.homeSceneIndex ?? 0) - Number(b.dataset.homeSceneIndex ?? 0),
    );
  }, []);

  const getStopTargets = useCallback((): {
    stops: number[];
    sceneCount: number;
    headerHeight: number;
  } => {
    const headerHeight = getHeaderHeight();
    const scenes = getSceneElements();
    const maxScrollY = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );

    const stops = scenes.map((el, idx) => {
      if (idx === 0) return 0;
      const top = Math.round(el.getBoundingClientRect().top + window.scrollY - headerHeight);
      return Math.max(0, Math.min(maxScrollY, top));
    });

    // 5. sahneden sonra sitenin Footer alanına doğal geçiş durağı ekle
    const lastSceneStop = stops[stops.length - 1] ?? 0;
    if (maxScrollY > lastSceneStop + 48) {
      stops.push(maxScrollY);
    }

    return { stops, sceneCount: scenes.length, headerHeight };
  }, [getSceneElements]);

  const resolveCurrentStopIndex = useCallback((stops: number[]): number => {
    if (stops.length === 0) return 0;
    const y = window.scrollY;
    let closestIdx = 0;
    let minDist = Infinity;
    for (let i = 0; i < stops.length; i++) {
      const dist = Math.abs(y - stops[i]);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    }
    return closestIdx;
  }, []);

  const restoreScrollEnvironment = useCallback(() => {
    if (deckRef.current) {
      deckRef.current.style.pointerEvents = '';
    }
    document.documentElement.style.scrollBehavior = prevHtmlScrollBehaviorRef.current;
  }, []);

  const cancelAnimation = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (isAnimatingRef.current) {
      restoreScrollEnvironment();
    }
    isAnimatingRef.current = false;
    animDirectionRef.current = 0;
  }, [restoreScrollEnvironment]);

  const animateToStop = useCallback(
    (targetStopIndex: number) => {
      const { stops, sceneCount } = getStopTargets();
      if (stops.length === 0) return;

      const clampedIndex = Math.max(0, Math.min(stops.length - 1, targetStopIndex));
      const targetY = stops[clampedIndex];
      const startY = window.scrollY;
      const distance = targetY - startY;

      const visualSceneIdx = Math.min(clampedIndex, Math.max(0, sceneCount - 1));
      setActiveSceneIndex((prev) => (prev === visualSceneIdx ? prev : visualSceneIdx));

      if (Math.abs(distance) < 2) {
        document.documentElement.scrollTop = targetY;
        return;
      }

      const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      cancelAnimation();

      if (prefersReducedMotion) {
        prevHtmlScrollBehaviorRef.current = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(0, targetY);
        document.documentElement.style.scrollBehavior = prevHtmlScrollBehaviorRef.current;
        animationEndAtRef.current = performance.now();
        cooldownUntilRef.current = performance.now() + 80;
        return;
      }

      // CSS `scroll-behavior: smooth` çakışmasını ve geçiş anındaki gereksiz hover hit-test'i devre dışı bırak
      prevHtmlScrollBehaviorRef.current = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';
      if (deckRef.current) {
        deckRef.current.style.pointerEvents = 'none';
      }

      isAnimatingRef.current = true;
      animDirectionRef.current = distance > 0 ? 1 : -1;
      animStartedAtRef.current = performance.now();
      wheelAccumRef.current = 0;

      let firstFrameTime: number | null = null;
      const duration = HOME_DECK_TRANSITION_MS;

      const step = (now: number) => {
        if (firstFrameTime === null) {
          firstFrameTime = now;
        }
        const elapsed = now - firstFrameTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = easeOutQuart(progress);
        const currentY = startY + distance * eased;

        window.scrollTo(0, currentY);

        if (progress < 1) {
          rafIdRef.current = window.requestAnimationFrame(step);
        } else {
          window.scrollTo(0, targetY);
          rafIdRef.current = null;
          isAnimatingRef.current = false;
          animDirectionRef.current = 0;
          restoreScrollEnvironment();
          const finishedAt = performance.now();
          animationEndAtRef.current = finishedAt;
          cooldownUntilRef.current = finishedAt + POST_ANIMATION_COOLDOWN_MS;
        }
      };

      rafIdRef.current = window.requestAnimationFrame(step);
    },
    [cancelAnimation, getStopTargets, restoreScrollEnvironment],
  );

  // Masaüstü etkinliğini takip et
  useEffect(() => {
    const syncDesktopMode = () => {
      const desktop = window.innerWidth >= DESKTOP_BREAKPOINT_PX;
      setIsDeckActive(desktop);
      if (!desktop) {
        cancelAnimation();
      }
    };
    syncDesktopMode();
    window.addEventListener('resize', syncDesktopMode, { passive: true });
    return () => window.removeEventListener('resize', syncDesktopMode);
  }, [cancelAnimation]);

  // Manuel kaydırma çubuğu (scrollbar) kullanımında aktif sahneyi senkron tut
  useEffect(() => {
    let scrollRaf: number | null = null;
    const handleScroll = () => {
      if (isAnimatingRef.current) return;
      if (scrollRaf !== null) return;
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = null;
        const { stops, sceneCount } = getStopTargets();
        if (stops.length === 0) return;
        const idx = resolveCurrentStopIndex(stops);
        const visualIdx = Math.min(idx, Math.max(0, sceneCount - 1));
        setActiveSceneIndex((prev) => (prev === visualIdx ? prev : visualIdx));
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollRaf !== null) window.cancelAnimationFrame(scrollRaf);
    };
  }, [getStopTargets, resolveCurrentStopIndex]);

  // Ana tekerlek / trackpad dinleyicisi (capture: true ile harita scroll tuzağını önler)
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (window.innerWidth < DESKTOP_BREAKPOINT_PX) return;
      if (e.ctrlKey || e.metaKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      const deltaY = normalizeWheelDeltaY(e);
      if (Math.abs(deltaY) < 2) return;

      const target = e.target as HTMLElement | null;
      if (isModalOrOverlayOpen(target)) return;
      if (isActiveInteractiveLeafletMap(target)) return;

      const now = performance.now();
      const sceneBoundary = target?.closest<HTMLElement>('[data-home-scene-index]') ?? null;

      // İç kaydırılabilir listeler (sektör/esnaf listesi vb.) önce kendi içinde kayar
      if (hasScrollableInnerAncestor(target, deltaY, sceneBoundary)) {
        lastInnerScrollAtRef.current = now;
        wheelAccumRef.current = 0;
        return;
      }

      if (now - lastInnerScrollAtRef.current < INNER_SCROLL_EDGE_GRACE_MS) {
        return;
      }

      const { stops, sceneCount, headerHeight } = getStopTargets();
      if (stops.length < 2) return;

      const currentStop = resolveCurrentStopIndex(stops);
      const direction = deltaY > 0 ? 1 : -1;

      // En üstte yukarı veya en altta (Footer) aşağı kaydırmada tarayıcıyı serbest bırak
      if (currentStop === 0 && direction < 0 && window.scrollY <= 2) return;
      if (currentStop === stops.length - 1 && direction > 0) return;

      // Çok kısa ekranlarda (ör. 1366x768) sahne ekrandan belirgin biçimde taşıyorsa (>160px)
      // önce sahne içinde alt/üst kenara doğal erişime izin ver
      if (currentStop < sceneCount && !isAnimatingRef.current) {
        const scenes = getSceneElements();
        const activeSceneEl = scenes[currentStop];
        if (activeSceneEl) {
          const rect = activeSceneEl.getBoundingClientRect();
          if (direction > 0 && rect.bottom > window.innerHeight + OVERSIZE_SCROLL_THRESHOLD_PX) {
            return;
          }
          if (direction < 0 && rect.top < headerHeight - OVERSIZE_SCROLL_THRESHOLD_PX) {
            return;
          }
        }
      }

      const absDelta = Math.abs(deltaY);

      // Geçiş sürerken aynı yöndeki atalet olaylarını engelle; ters yönde bilinçli harekette anında geri dön
      if (isAnimatingRef.current) {
        e.preventDefault();
        if (
          direction !== animDirectionRef.current &&
          absDelta >= 35 &&
          now - animStartedAtRef.current > 180
        ) {
          animateToStop(currentStop + direction);
        }
        return;
      }

      // Çok kısa bitiş kilidi (trackpad/fare çift atlamasını engeller)
      if (now < cooldownUntilRef.current) {
        e.preventDefault();
        lastAbsDeltaRef.current = absDelta;
        return;
      }

      // Trackpad momentum sönümleme kuyruğunu filtrele (kesikli fare tekerleği |deltaY| >= 40 takılmaz)
      if (
        now - animationEndAtRef.current < TRACKPAD_TAIL_WINDOW_MS &&
        absDelta < 26 &&
        absDelta <= lastAbsDeltaRef.current + 2
      ) {
        e.preventDefault();
        lastAbsDeltaRef.current = absDelta;
        return;
      }
      lastAbsDeltaRef.current = absDelta;

      e.preventDefault();
      if (now - lastWheelAtRef.current > 140) {
        wheelAccumRef.current = 0;
      }
      lastWheelAtRef.current = now;
      wheelAccumRef.current += deltaY;

      if (Math.abs(wheelAccumRef.current) < WHEEL_INTENT_THRESHOLD_PX) {
        return;
      }

      const stepDirection = wheelAccumRef.current > 0 ? 1 : -1;
      wheelAccumRef.current = 0;
      animateToStop(currentStop + stepDirection);
    };

    window.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    return () => window.removeEventListener('wheel', handleWheel, { capture: true });
  }, [animateToStop, getSceneElements, getStopTargets, resolveCurrentStopIndex]);

  // Klavye ile sayfa-sayfa gezinme
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (window.innerWidth < DESKTOP_BREAKPOINT_PX) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;

      const activeEl = document.activeElement as HTMLElement | null;
      if (isModalOrOverlayOpen(activeEl)) return;

      const tag = activeEl?.tagName?.toLowerCase();
      const isFormOrControl =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        activeEl?.isContentEditable;
      if (isFormOrControl) return;

      const isPageKey = e.key === 'PageDown' || e.key === 'PageUp';
      const isArrowKey = e.key === 'ArrowDown' || e.key === 'ArrowUp';
      const isInteractiveFocus =
        tag === 'button' ||
        tag === 'a' ||
        activeEl?.getAttribute('role') === 'slider' ||
        activeEl?.getAttribute('role') === 'tab' ||
        activeEl?.getAttribute('role') === 'listbox';

      if (isArrowKey && isInteractiveFocus) return;
      if (!isPageKey && !isArrowKey) return;

      const { stops } = getStopTargets();
      if (stops.length < 2) return;

      const currentStop = resolveCurrentStopIndex(stops);
      const direction = e.key === 'PageDown' || e.key === 'ArrowDown' ? 1 : -1;
      const nextStop = currentStop + direction;
      if (nextStop < 0 || nextStop >= stops.length) return;

      e.preventDefault();
      animateToStop(nextStop);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [animateToStop, getStopTargets, resolveCurrentStopIndex]);

  // Hero kısayolları ve hash bağlantılarıyla akışkan entegrasyon
  useEffect(() => {
    const handleNavigateEvent = (e: Event) => {
      if (window.innerWidth < DESKTOP_BREAKPOINT_PX) return;
      const customEvent = e as CustomEvent<{ hash?: string }>;
      const hash = customEvent.detail?.hash;
      if (!hash) return;
      const targetIdx = HASH_TO_SCENE_INDEX[hash];
      if (targetIdx === undefined) return;

      customEvent.preventDefault();
      window.requestAnimationFrame(() => {
        animateToStop(targetIdx);
      });
    };

    const handleHashChange = () => {
      if (window.innerWidth < DESKTOP_BREAKPOINT_PX) return;
      const targetIdx = HASH_TO_SCENE_INDEX[window.location.hash];
      if (targetIdx === undefined) return;
      window.requestAnimationFrame(() => {
        animateToStop(targetIdx);
      });
    };

    window.addEventListener(HOME_DECK_NAVIGATE_EVENT, handleNavigateEvent);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener(HOME_DECK_NAVIGATE_EVENT, handleNavigateEvent);
      window.removeEventListener('hashchange', handleHashChange);
      cancelAnimation();
    };
  }, [animateToStop, cancelAnimation]);

  const contextValue = useMemo(
    () => ({ activeSceneIndex, isDeckActive }),
    [activeSceneIndex, isDeckActive],
  );

  return (
    <HomeDeckContext.Provider value={contextValue}>
      <div ref={deckRef} data-home-deck="true" className={className}>
        {children}
      </div>
    </HomeDeckContext.Provider>
  );
}

/**
 * 5 ana sahnenin her biri için tam ekran izolasyon çerçevesi.
 * Opacity/transform katman değişimi yapmaz; GPU ve Leaflet haritaları %100 akıcı kalır.
 */
export function HomeSceneSlide({
  index,
  sceneId,
  className,
  children,
}: {
  index: number;
  sceneId: string;
  className?: string;
  children: ReactNode;
}) {
  const { activeSceneIndex, isDeckActive } = useContext(HomeDeckContext);
  const isFocused = !isDeckActive || activeSceneIndex === index;

  return (
    <div
      data-home-scene={sceneId}
      data-home-scene-index={index}
      data-home-scene-active={isFocused ? 'true' : 'false'}
      className={cn('relative w-full', className)}
    >
      {children}
    </div>
  );
}
