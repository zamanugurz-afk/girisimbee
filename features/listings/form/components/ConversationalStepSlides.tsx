'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, CornerDownLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ConversationalSlideItem {
  id: string;
  eyebrow: string;
  question: string;
  hint?: string;
  isComplete: boolean;
  summaryValue?: string;
  render: () => React.ReactNode;
}

interface ConversationalStepSlidesProps {
  slides: ConversationalSlideItem[];
  onCompleteStep: () => void;
  accentBgClass?: string;
  accentTextClass?: string;
  accentBarClass?: string;
  disabled?: boolean;
}

export function ConversationalStepSlides({
  slides,
  onCompleteStep,
  accentBgClass = 'bg-blue-600 hover:bg-blue-700 text-white',
  accentTextClass = 'text-blue-600 dark:text-blue-400',
  accentBarClass = 'bg-blue-600',
  disabled = false,
}: ConversationalStepSlidesProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === slides.length - 1;
  const completedCount = slides.filter((s) => s.isComplete).length;
  const progressPct = slides.length > 0 ? Math.round(((safeIndex + 1) / slides.length) * 100) : 0;

  const goTo = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, nextIdx));
      if (clamped === safeIndex) return;
      setDirection(clamped > safeIndex ? 1 : -1);
      setActiveIndex(clamped);
    },
    [safeIndex, slides.length],
  );

  const goNextSlide = useCallback(() => {
    if (isLast) {
      onCompleteStep();
    } else {
      setDirection(1);
      setActiveIndex((prev) => Math.min(slides.length - 1, prev + 1));
    }
  }, [isLast, onCompleteStep, slides.length]);

  const goPrevSlide = useCallback(() => {
    if (isFirst) return;
    setDirection(-1);
    setActiveIndex((prev) => Math.max(0, prev - 1));
  }, [isFirst]);

  // Enter tuşu ile tek satır inputlardan bir sonraki slayta yumuşak geçiş
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (disabled) return;
      if (e.key !== 'Enter') return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tag = target.tagName.toLowerCase();
      if (tag === 'textarea' || tag === 'button' || target.getAttribute('role') === 'combobox') {
        return;
      }
      if (tag === 'input') {
        e.preventDefault();
        goNextSlide();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, goNextSlide]);

  if (!currentSlide) return null;

  return (
    <div className="flex flex-col justify-between min-h-[450px] py-2">
      {/* Üst Slayt İlerleme Çubuğu ve Hızlı Nokta Navigasyonu */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-zinc-400">
            <span className={cn('font-bold tabular-nums', accentTextClass)}>
              Soru {safeIndex + 1} / {slides.length}
            </span>
            <span>·</span>
            <span className="truncate">{currentSlide.eyebrow}</span>
          </div>
          <span className="text-[11px] font-semibold text-slate-400 dark:text-zinc-500 tabular-nums">
            {completedCount}/{slides.length} tamamlandı
          </span>
        </div>

        {/* İnce Slayt Çubuğu */}
        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
          <div
            className={cn('h-full rounded-full transition-all duration-300 ease-out', accentBarClass)}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Tıklanabilir Soru Hapları (İstenen Soruya Anında Dönüş) */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {slides.map((s, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(idx)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer border',
                  isActive
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-2xs'
                    : s.isComplete
                      ? 'bg-emerald-50/80 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100/70 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/60'
                      : 'bg-white text-slate-500 border-slate-200/80 hover:border-slate-300 hover:text-slate-800 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-800',
                )}
              >
                {s.isComplete && !isActive ? (
                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400 stroke-[2.5]" />
                ) : (
                  <span className="tabular-nums opacity-75">{idx + 1}.</span>
                )}
                <span>{s.eyebrow}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Orta Odak Slayt Sahnesi (Yumuşak Yatay Kayma Geçişi) */}
      <div className="flex-1 flex items-center justify-center py-8 overflow-hidden">
        <div className="w-full max-w-xl mx-auto">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0, x: direction * 36 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -36 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5"
            >
              <div className="space-y-1.5 text-center sm:text-left">
                <h3 className="font-sans text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
                  {currentSlide.question}
                </h3>
                {currentSlide.hint && (
                  <p className="text-xs sm:text-[13px] text-slate-500 dark:text-zinc-400 leading-relaxed">
                    {currentSlide.hint}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 p-5 shadow-2xs space-y-4">
                {currentSlide.render()}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Alt Slayt Kontrol Çubuğu */}
      <div className="flex items-center justify-between gap-3 pt-2 max-w-xl w-full mx-auto">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={goPrevSlide}
          disabled={isFirst || disabled}
          className="h-9 px-3 rounded-xl text-xs font-semibold text-slate-600 dark:text-zinc-300"
        >
          <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
          Önceki Soru
        </Button>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400 dark:text-zinc-500">
            <CornerDownLeft className="h-3 w-3" />
            Enter ile geç
          </span>
          <Button
            type="button"
            size="sm"
            onClick={goNextSlide}
            disabled={disabled}
            className={cn('h-9 px-5 rounded-xl text-xs font-bold shadow-xs', accentBgClass)}
          >
            <span>{isLast ? 'Sonraki Adıma Geç' : 'Devam'}</span>
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
