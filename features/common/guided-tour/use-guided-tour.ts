'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';

export interface GuidedTourStep {
  id: string;
  hint: string;
  done?: boolean;
  sequenceLength?: number;
  autoAdvanceMs?: number;
}

export interface GuidedTour {
  step: string | null;
  index: number;
  stepNumber: number;
  total: number;
  hint: string | null;
  isOn: (stepId: string, itemIndex?: number) => boolean;
  hl: (stepId: string, itemIndex?: number) => string;
  complete: (stepId: string) => void;
  dismiss: () => void;
  reset: () => void;
}

export const GUIDED_TOUR_HL_CLASS = 'gb-guide-hl';
export const GUIDED_TOUR_START_DELAY_MS = 5000;
export const GUIDED_TOUR_RESUME_DELAY_MS = 10000;
const TICK_MS = 750;
const STORAGE_PREFIX = 'gb:guided-tour:';

/** Aynı anda ekranda tek bir rehber çalışsın. */
let activeOwner: string | null = null;
function claimOwner(tourId: string) {
  if (activeOwner === null || activeOwner === tourId) {
    activeOwner = tourId;
    return true;
  }
  return false;
}
function releaseOwner(tourId: string) {
  if (activeOwner === tourId) activeOwner = null;
}

function readFinished(tourId: string): boolean {
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + tourId) === '1';
  } catch {
    return false;
  }
}

function writeFinished(tourId: string) {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + tourId, '1');
  } catch {
    /* storage unavailable */
  }
}

interface UseGuidedTourOptions {
  tourId: string;
  containerRef: RefObject<HTMLElement>;
  enabled: boolean;
  steps: GuidedTourStep[];
  /** false: tüm adımlar bitince kalıcı kaydetme (adımları dinamik değişen ekranlar için). × her zaman kalıcıdır. */
  persistOnComplete?: boolean;
}

export function useGuidedTour({
  tourId,
  containerRef,
  enabled,
  steps,
  persistOnComplete = true,
}: UseGuidedTourOptions): GuidedTour {
  const [finished, setFinished] = useState(true);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);
  const [manualDone, setManualDone] = useState<Set<string>>(() => new Set());
  const [index, setIndex] = useState(0);
  const timerRef = useRef<number | null>(null);
  const startedRef = useRef(false);
  const runnableRef = useRef(false);

  useEffect(() => {
    setFinished(readFinished(tourId));
  }, [tourId]);

  const runnable = visible && enabled && !finished;
  runnableRef.current = runnable;

  const isStepDone = (s: GuidedTourStep) => Boolean(s.done) || manualDone.has(s.id);
  const currentIdx = steps.findIndex((s) => !isStepDone(s));
  const current = currentIdx >= 0 ? steps[currentIdx] : null;
  const currentId = current?.id ?? null;
  const completedCount = steps.filter(isStepDone).length;
  const sequenceLength = Math.max(1, current?.sequenceLength ?? 1);
  const autoAdvanceMs = current?.autoAdvanceMs ?? 0;
  const currentIdRef = useRef<string | null>(currentId);
  currentIdRef.current = currentId;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const schedule = useCallback(
    (ms: number) => {
      clearTimer();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        if (!runnableRef.current || !currentIdRef.current) return;
        if (!claimOwner(tourId)) {
          schedule(3000);
          return;
        }
        startedRef.current = true;
        setActive(true);
      }, ms);
    },
    [clearTimer, tourId],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) =>
        setVisible(
          entry.isIntersecting &&
            (entry.intersectionRatio >= 0.5 || entry.intersectionRect.height >= window.innerHeight * 0.6),
        ),
      { threshold: [0, 0.1, 0.2, 0.3, 0.45, 0.6, 0.8, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [containerRef, enabled]);

  useEffect(() => {
    if (!runnable) {
      clearTimer();
      setActive(false);
      return;
    }
    schedule(startedRef.current ? GUIDED_TOUR_RESUME_DELAY_MS : GUIDED_TOUR_START_DELAY_MS);
    return clearTimer;
  }, [runnable, schedule, clearTimer]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onActivity = () => {
      setActive(false);
      if (runnableRef.current) {
        schedule(startedRef.current ? GUIDED_TOUR_RESUME_DELAY_MS : GUIDED_TOUR_START_DELAY_MS);
      }
    };
    el.addEventListener('pointerdown', onActivity);
    el.addEventListener('keydown', onActivity);
    return () => {
      el.removeEventListener('pointerdown', onActivity);
      el.removeEventListener('keydown', onActivity);
    };
  }, [containerRef, schedule, enabled]);

  const prevCompletedRef = useRef(completedCount);
  useEffect(() => {
    if (completedCount > prevCompletedRef.current && runnableRef.current && currentId && claimOwner(tourId)) {
      clearTimer();
      startedRef.current = true;
      setActive(true);
    }
    prevCompletedRef.current = completedCount;
  }, [completedCount, currentId, clearTimer, tourId]);

  useEffect(() => {
    if (persistOnComplete && !finished && steps.length > 0 && !currentId) {
      writeFinished(tourId);
      setFinished(true);
    }
  }, [persistOnComplete, finished, currentId, steps.length, tourId]);

  useEffect(() => {
    setIndex(0);
    if (!active || !currentId) return;
    const tick = window.setInterval(() => setIndex((i) => (i + 1) % sequenceLength), TICK_MS);
    let autoTimer: number | null = null;
    const armAuto = (ms: number) => {
      autoTimer = window.setTimeout(() => {
        const hl = containerRef.current?.querySelector(`.${GUIDED_TOUR_HL_CLASS}`);
        const rect = hl?.getBoundingClientRect();
        const onScreen = !rect || (rect.bottom > 0 && rect.top < window.innerHeight);
        if (onScreen) setManualDone((prev) => new Set(prev).add(currentId));
        else armAuto(1500);
      }, ms);
    };
    if (autoAdvanceMs > 0) armAuto(autoAdvanceMs);
    return () => {
      window.clearInterval(tick);
      if (autoTimer !== null) window.clearTimeout(autoTimer);
    };
  }, [active, currentId, sequenceLength, autoAdvanceMs, containerRef]);

  const complete = useCallback((stepId: string) => {
    setManualDone((prev) => (prev.has(stepId) ? prev : new Set(prev).add(stepId)));
  }, []);

  const dismiss = useCallback(() => {
    clearTimer();
    setActive(false);
    writeFinished(tourId);
    setFinished(true);
  }, [clearTimer, tourId]);

  const reset = useCallback(() => setManualDone(new Set()), []);

  const shownStep = active && runnable ? currentId : null;

  useEffect(() => {
    if (!shownStep) releaseOwner(tourId);
  }, [shownStep, active, runnable, tourId]);

  useEffect(() => () => releaseOwner(tourId), [tourId]);

  return useMemo<GuidedTour>(
    () => ({
      step: shownStep,
      index,
      stepNumber: currentIdx + 1,
      total: steps.length,
      hint: shownStep ? current?.hint ?? null : null,
      isOn: (stepId, itemIndex) => shownStep === stepId && (itemIndex === undefined || itemIndex === index),
      hl: (stepId, itemIndex) =>
        shownStep === stepId && (itemIndex === undefined || itemIndex === index) ? GUIDED_TOUR_HL_CLASS : '',
      complete,
      dismiss,
      reset,
    }),
    [shownStep, index, currentIdx, steps.length, current?.hint, complete, dismiss, reset],
  );
}
