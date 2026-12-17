'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

export type IsKovaniGuideStep = 'profession' | 'jobs' | 'urgency' | 'location' | 'note' | 'submit';

export const IS_KOVANI_GUIDE_STEPS: IsKovaniGuideStep[] = ['profession', 'jobs', 'urgency', 'location', 'note', 'submit'];

export const IS_KOVANI_GUIDE_HINTS: Record<IsKovaniGuideStep, string> = {
  profession: 'Önce mesleği seç',
  jobs: 'Yapılacak işi seç',
  urgency: 'Ne zaman lazım?',
  location: 'Konum doğru mu?',
  note: 'İstersen kısa not ekle',
  submit: 'Son adım: kovana bırak!',
};

const START_DELAY_MS = 5000;
const RESUME_DELAY_MS = 10000;
const TICK_MS = 750;
const INFO_STEP_MS = 4500;
const INFO_STEPS = new Set<IsKovaniGuideStep>(['location', 'note']);

interface UseIsKovaniGuideOptions {
  containerRef: RefObject<HTMLElement>;
  enabled: boolean;
  done: Record<IsKovaniGuideStep, boolean>;
  sequenceLengths: Partial<Record<IsKovaniGuideStep, number>>;
}

export function useIsKovaniGuide({ containerRef, enabled, done, sequenceLengths }: UseIsKovaniGuideOptions) {
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);
  const [autoDone, setAutoDone] = useState<Set<IsKovaniGuideStep>>(() => new Set());
  const [index, setIndex] = useState(0);
  const timerRef = useRef<number | null>(null);
  const startedRef = useRef(false);
  const runnableRef = useRef(false);
  runnableRef.current = visible && enabled;

  const current = IS_KOVANI_GUIDE_STEPS.find((s) => !done[s] && !autoDone.has(s)) ?? null;
  const completedCount = IS_KOVANI_GUIDE_STEPS.filter((s) => done[s] || autoDone.has(s)).length;
  const sequenceLength = current ? Math.max(1, sequenceLengths[current] ?? 1) : 1;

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
        if (runnableRef.current) {
          startedRef.current = true;
          setActive(true);
        }
      }, ms);
    },
    [clearTimer],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio >= 0.3),
      { threshold: [0, 0.3, 0.6] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [containerRef]);

  useEffect(() => {
    if (!visible || !enabled) {
      clearTimer();
      setActive(false);
      return;
    }
    schedule(startedRef.current ? RESUME_DELAY_MS : START_DELAY_MS);
    return clearTimer;
  }, [visible, enabled, schedule, clearTimer]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onActivity = () => {
      setActive(false);
      if (runnableRef.current) schedule(startedRef.current ? RESUME_DELAY_MS : START_DELAY_MS);
    };
    el.addEventListener('pointerdown', onActivity);
    el.addEventListener('keydown', onActivity);
    return () => {
      el.removeEventListener('pointerdown', onActivity);
      el.removeEventListener('keydown', onActivity);
    };
  }, [containerRef, schedule]);

  const prevCompletedRef = useRef(completedCount);
  useEffect(() => {
    if (completedCount > prevCompletedRef.current && runnableRef.current && current) {
      clearTimer();
      startedRef.current = true;
      setActive(true);
    }
    prevCompletedRef.current = completedCount;
  }, [completedCount, current, clearTimer]);

  useEffect(() => {
    setIndex(0);
    if (!active || !current) return;
    const tick = window.setInterval(() => setIndex((i) => (i + 1) % sequenceLength), TICK_MS);
    let infoTimer: number | null = null;
    if (INFO_STEPS.has(current)) {
      infoTimer = window.setTimeout(() => setAutoDone((prev) => new Set(prev).add(current)), INFO_STEP_MS);
    }
    return () => {
      window.clearInterval(tick);
      if (infoTimer !== null) window.clearTimeout(infoTimer);
    };
  }, [active, current, sequenceLength]);

  const reset = useCallback(() => setAutoDone(new Set()), []);

  return {
    step: active ? current : null,
    index,
    stepNumber: current ? IS_KOVANI_GUIDE_STEPS.indexOf(current) + 1 : 0,
    total: IS_KOVANI_GUIDE_STEPS.length,
    reset,
  };
}
