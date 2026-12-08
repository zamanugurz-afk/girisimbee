'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, CornerDownLeft } from 'lucide-react';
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
  accentTextClass = 'text-blue-600 dark:text-blue-400',
  disabled = false,
}: ConversationalStepSlidesProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === slides.length - 1;
  const completedCount = slides.filter((s) => s.isComplete).length;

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

  // Enter tuşu ile tek satır inputlardan bir sonraki karta yumuşak geçiş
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
    <div className="flex flex-col justify-between min-h-[470px] py-1">
      {/* Üst Tıklanabilir Soru Hapları */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {slides.map((s, idx) => {
            const isActive = idx === safeIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(idx)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition-all cursor-pointer border',
                  isActive
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-xs'
                    : s.isComplete
                      ? 'bg-emerald-50/85 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100/70 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/60'
                      : 'bg-white text-slate-500 border-slate-200/85 hover:border-slate-300 hover:text-slate-800 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-800',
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

        <span className="text-[11px] font-semibold text-slate-400 dark:text-zinc-500 tabular-nums shrink-0">
          {completedCount}/{slides.length} tamamlandı
        </span>
      </div>

      {/* Orta Kart Destesi Sahnesi + Sol/Sağ Yuvarlak Ok Butonları (Trend İş Fikirleri Dili) */}
      <div className="flex-1 flex items-center justify-center py-5">
        <div className="w-full flex items-center justify-center gap-3 sm:gap-5">
          {/* Sol Yuvarlak Geri Ok Butonu */}
          <button
            type="button"
            onClick={goPrevSlide}
            disabled={isFirst || disabled}
            aria-label="Önceki soru"
            className={cn(
              'h-11 w-11 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200',
              isFirst || disabled
                ? 'bg-slate-50 dark:bg-zinc-900 border-slate-200/70 dark:border-zinc-800 text-slate-300 dark:text-zinc-700 cursor-not-allowed'
                : 'bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 shadow-sm hover:border-amber-400 hover:text-amber-600 hover:shadow-md cursor-pointer active:scale-95',
            )}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {/* Kart Destesi (Arka Katman Derinliği + Önde Odak Kartı) */}
          <div className="relative flex-1 max-w-2xl">
            {/* Arka Kart Gölgesi (Sıradaki kart hissi) */}
            {!isLast && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 -bottom-2.5 h-full rounded-[24px] border border-slate-200/60 dark:border-zinc-800/70 bg-slate-50/80 dark:bg-zinc-900/50 shadow-2xs"
              />
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentSlide.id}
                initial={{ opacity: 0, x: direction * 48, scale: 0.985 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: direction * -48, scale: 0.985 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'relative rounded-[24px] border bg-white dark:bg-zinc-900 p-6 sm:p-7 shadow-[0_10px_34px_rgba(15,23,42,0.06)] dark:shadow-[0_10px_34px_rgba(0,0,0,0.35)] space-y-5 transition-colors',
                  currentSlide.isComplete
                    ? 'border-amber-300/80 dark:border-amber-500/40'
                    : 'border-slate-200/90 dark:border-zinc-800',
                )}
              >
                {/* Kart Üst Başlık Bandı */}
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      <span className={cn('tabular-nums', accentTextClass)}>
                        0{safeIndex + 1}
                      </span>
                      <span className="text-slate-300 dark:text-zinc-700">/</span>
                      <span>{currentSlide.eyebrow}</span>
                    </div>
                    <h3 className="font-sans text-lg sm:text-[21px] font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
                      {currentSlide.question}
                    </h3>
                    {currentSlide.hint && (
                      <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                        {currentSlide.hint}
                      </p>
                    )}
                  </div>

                  {currentSlide.isComplete && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 px-2.5 py-0.5 text-[10.5px] font-bold shrink-0">
                      <Check className="h-3 w-3 stroke-[2.5]" />
                      Dolduruldu
                    </span>
                  )}
                </div>

                {/* Kart Form İçeriği */}
                <div className="pt-1 space-y-3.5">
                  {currentSlide.render()}
                </div>

                {/* Kart Alt İpucu (Sadece Enter bilgisi — ikinci mavi Devam butonu yok) */}
                <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400 dark:text-zinc-500">
                  <span className="inline-flex items-center gap-1">
                    <CornerDownLeft className="h-3 w-3" />
                    Enter veya sağdaki ok ile sonraki karta geçin
                  </span>
                  <span className="font-semibold tabular-nums">
                    {safeIndex + 1} / {slides.length}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Sağ Sıcak Amber Yuvarlak İleri Ok Butonu (Trend İş Fikirleri İmzası) */}
          <button
            type="button"
            onClick={goNextSlide}
            disabled={disabled}
            aria-label={isLast ? 'Sonraki adıma geç' : 'Sonraki soru'}
            className={cn(
              'h-11 w-11 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer active:scale-95',
              isLast
                ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/25'
                : 'bg-amber-500 hover:bg-amber-600 text-white shadow-md shadow-amber-500/25',
              disabled && 'opacity-50 cursor-not-allowed',
            )}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Alt Trend-Stili Nokta ve Sayfa Göstergesi (━━ • • • • •  1 / 6) */}
      <div className="flex items-center justify-center pt-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-1.5 shadow-2xs">
          <div className="flex items-center gap-1.5">
            {slides.map((s, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`Soru ${idx + 1}: ${s.eyebrow}`}
                  className={cn(
                    'h-2 rounded-full transition-all duration-200 cursor-pointer',
                    isActive
                      ? 'w-6 bg-amber-500'
                      : s.isComplete
                        ? 'w-2 bg-emerald-400 hover:bg-emerald-500'
                        : 'w-2 bg-slate-200 dark:bg-zinc-700 hover:bg-slate-300',
                  )}
                />
              );
            })}
          </div>
          <span className="ml-1 text-[11px] font-bold text-slate-500 dark:text-zinc-400 tabular-nums">
            {safeIndex + 1} / {slides.length}
          </span>
        </div>
      </div>
    </div>
  );
}
