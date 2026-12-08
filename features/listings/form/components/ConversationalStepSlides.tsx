'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ConversationalSlideItem {
  id: string;
  eyebrow: string;
  question: string;
  hint?: string;
  imageUrl?: string;
  isComplete: boolean;
  /** 'select' = seçim yapıldığında kısa gecikmeyle otomatik geç; 'text' = yazma bitince (blur / kısa bekleme / Enter) otomatik geç */
  autoAdvanceTrigger?: 'select' | 'text';
  /** Değer değiştikçe yazma zamanlayıcısını sıfırlamak için opsiyonel imza */
  completionFingerprint?: string;
  summaryValue?: string;
  render: () => React.ReactNode;
}

interface ConversationalStepSlidesProps {
  slides: ConversationalSlideItem[];
  onCompleteStep: () => void;
  stepTitle?: string;
  stepDescription?: string;
  stepIconBadgeClass?: string;
  accentBgClass?: string;
  accentTextClass?: string;
  accentBarClass?: string;
  disabled?: boolean;
}

export function ConversationalStepSlides({
  slides,
  onCompleteStep,
  stepTitle,
  stepDescription,
  stepIconBadgeClass = 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400',
  accentTextClass = 'text-blue-600 dark:text-blue-400',
  disabled = false,
}: ConversationalStepSlidesProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const hasInteractedRef = useRef(false);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const slideContentRef = useRef<HTMLDivElement | null>(null);

  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === slides.length - 1;

  const clearAutoAdvanceTimer = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  const goTo = useCallback(
    (nextIdx: number) => {
      clearAutoAdvanceTimer();
      const clamped = Math.max(0, Math.min(slides.length - 1, nextIdx));
      if (clamped === safeIndex) return;
      hasInteractedRef.current = false;
      setDirection(clamped > safeIndex ? 1 : -1);
      setActiveIndex(clamped);
    },
    [clearAutoAdvanceTimer, safeIndex, slides.length],
  );

  const goNextSlide = useCallback(() => {
    clearAutoAdvanceTimer();
    hasInteractedRef.current = false;
    if (isLast) {
      onCompleteStep();
    } else {
      setDirection(1);
      setActiveIndex((prev) => Math.min(slides.length - 1, prev + 1));
    }
  }, [clearAutoAdvanceTimer, isLast, onCompleteStep, slides.length]);

  const goPrevSlide = useCallback(() => {
    clearAutoAdvanceTimer();
    if (isFirst) return;
    hasInteractedRef.current = false;
    setDirection(-1);
    setActiveIndex((prev) => Math.max(0, prev - 1));
  }, [clearAutoAdvanceTimer, isFirst]);

  // Slayt değiştiğinde etkileşim bayrağını ve bekleyen zamanlayıcıyı sıfırla
  useEffect(() => {
    hasInteractedRef.current = false;
    clearAutoAdvanceTimer();
    return () => clearAutoAdvanceTimer();
  }, [safeIndex, clearAutoAdvanceTimer]);

  // Bilgiler tamamlandığında otomatik olarak bir sonraki slayta / adıma geçiş
  const currentSlideId = currentSlide?.id ?? '';
  const currentIsComplete = Boolean(currentSlide?.isComplete);
  const currentTrigger = currentSlide?.autoAdvanceTrigger ?? 'select';
  const currentFingerprint = currentSlide?.completionFingerprint ?? '';

  useEffect(() => {
    clearAutoAdvanceTimer();
    if (disabled || !currentSlideId || !currentIsComplete || !hasInteractedRef.current) {
      return;
    }

    const delayMs = currentTrigger === 'text' ? 1600 : 520;
    autoAdvanceTimerRef.current = setTimeout(() => {
      // Kullanıcı başka bir açılır menüde veya metin alanında aktif değilse ya da bekleme süresi dolduysa geç
      goNextSlide();
    }, delayMs);

    return () => clearAutoAdvanceTimer();
  }, [
    clearAutoAdvanceTimer,
    currentFingerprint,
    currentIsComplete,
    currentSlideId,
    currentTrigger,
    disabled,
    goNextSlide,
  ]);

  const markInteracted = useCallback(() => {
    hasInteractedRef.current = true;
  }, []);

  const handleFieldBlurCapture = useCallback(
    (e: React.FocusEvent<HTMLDivElement>) => {
      if (disabled || !currentIsComplete || !hasInteractedRef.current) return;
      const related = e.relatedTarget as Node | null;
      // Odak kart içindeki başka bir alana (örn. 2. input'a) geçiyorsa erken atlama
      if (related && slideContentRef.current?.contains(related)) {
        return;
      }
      if (currentTrigger === 'text') {
        clearAutoAdvanceTimer();
        autoAdvanceTimerRef.current = setTimeout(() => {
          goNextSlide();
        }, 350);
      }
    },
    [clearAutoAdvanceTimer, currentIsComplete, currentTrigger, disabled, goNextSlide],
  );

  // Enter tuşu ile tek satır inputlardan anında geçiş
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
      if (tag === 'input' && currentIsComplete) {
        e.preventDefault();
        goNextSlide();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIsComplete, disabled, goNextSlide]);

  if (!currentSlide) return null;

  return (
    <div className="flex flex-col justify-between min-h-[515px] py-1 gap-5">
      {/* Ana 2 Parçalı Yatay Sahne: Sol Dikey Soru Listesi + Sağ Görsel Slayt Kartı */}
      <div className="flex-1 flex flex-col lg:flex-row items-stretch gap-5 lg:gap-6">
        {/* SOL DİKEY SORU LİSTESİ (Resmin Solunda Yukarıdan Aşağı) */}
        <div className="w-full lg:w-[236px] shrink-0 rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/50 p-3.5 flex flex-col justify-between gap-3">
          {stepTitle ? (
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200/70 dark:border-zinc-800">
              <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', stepIconBadgeClass)}>
                <User className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h2 className="font-sans text-[13px] font-bold text-slate-900 dark:text-white leading-snug truncate">
                  {stepTitle}
                </h2>
                {stepDescription && (
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug line-clamp-2">
                    {stepDescription}
                  </p>
                )}
              </div>
            </div>
          ) : null}

          <div className="flex-1 flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-x-visible no-scrollbar">
            {slides.map((s, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-all cursor-pointer border whitespace-nowrap lg:w-full lg:flex-1 text-left',
                    isActive
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white shadow-xs'
                      : s.isComplete
                        ? 'bg-emerald-50/90 text-emerald-800 border-emerald-200/80 hover:bg-emerald-100/70 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/60'
                        : 'bg-white text-slate-600 border-slate-200/80 hover:border-amber-300 hover:text-slate-900 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-800',
                  )}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={cn(
                        'inline-flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold shrink-0 tabular-nums',
                        isActive
                          ? 'bg-white/15 text-white dark:bg-slate-900/15 dark:text-slate-900'
                          : s.isComplete
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-100 dark:bg-zinc-800 text-slate-500',
                      )}
                    >
                      {s.isComplete && !isActive ? (
                        <Check className="h-3 w-3 stroke-[2.5]" />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <span className="truncate">{s.eyebrow}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* SAĞ ODAK SAHNESİ: Sol Ok + Görsel Slayt Kartı + Sağ Ok */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-5">
          <div className="w-full flex items-center justify-center gap-3 sm:gap-4 flex-1">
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

            {/* Kart Destesi (Trend İş Fikirleri Kart Mimarisi: Sol Görsel + Sağ İçerik) */}
            <div className="relative flex-1 min-w-0">
              {/* Arka Kart Gölgesi */}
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
                    'relative rounded-[24px] border bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-[0_10px_34px_rgba(15,23,42,0.06)] dark:shadow-[0_10px_34px_rgba(0,0,0,0.35)] flex flex-col sm:flex-row items-stretch gap-6 transition-colors min-h-[430px]',
                    currentSlide.isComplete
                      ? 'border-amber-300/90 dark:border-amber-500/50 shadow-[0_10px_34px_rgba(245,158,11,0.10)]'
                      : 'border-slate-200/90 dark:border-zinc-800',
                  )}
                >
                  {/* SOL GÖRSEL ŞERİDİ (Trend İş Fikirleri Birebir Oranı) */}
                  {currentSlide.imageUrl && (
                    <div className="relative w-full h-44 sm:h-auto sm:w-[38%] shrink-0 rounded-2xl overflow-hidden bg-slate-100 dark:bg-zinc-800">
                      <img
                        src={currentSlide.imageUrl}
                        alt={currentSlide.eyebrow}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  {/* SAĞ İÇERİK VE FORM ALANI */}
                  <div
                    ref={slideContentRef}
                    onPointerDownCapture={markInteracted}
                    onInputCapture={markInteracted}
                    onChangeCapture={markInteracted}
                    onKeyDownCapture={markInteracted}
                    onBlurCapture={handleFieldBlurCapture}
                    className={cn(
                      'flex-1 min-w-0 flex flex-col justify-center gap-6 py-2',
                      currentSlide.imageUrl && 'sm:border-l sm:border-slate-100 dark:sm:border-zinc-800/80 sm:pl-6',
                    )}
                  >
                    {/* Üst Başlık ve İpucu */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                          {currentSlide.eyebrow}
                        </span>
                        {currentSlide.isComplete && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 px-2.5 py-0.5 text-[10.5px] font-bold shrink-0">
                            <Check className="h-3 w-3 stroke-[2.5]" />
                            Dolduruldu
                          </span>
                        )}
                      </div>
                      <h3
                        className={cn(
                          'font-sans text-lg sm:text-[21px] font-bold tracking-tight leading-snug transition-colors',
                          currentSlide.isComplete
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-slate-900 dark:text-white',
                        )}
                      >
                        {currentSlide.question}
                      </h3>
                      {currentSlide.hint && (
                        <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                          {currentSlide.hint}
                        </p>
                      )}
                    </div>

                    {/* Form Alanları */}
                    <div className="space-y-3">
                      {currentSlide.render()}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Sağ Sıcak Krem/Amber Yuvarlak İleri Ok Butonu */}
            <button
              type="button"
              onClick={goNextSlide}
              disabled={disabled}
              aria-label={isLast ? 'Sonraki adıma geç' : 'Sonraki soru'}
              className={cn(
                'h-11 w-11 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer active:scale-95',
                'bg-amber-50/95 hover:bg-amber-500 text-amber-800 hover:text-white border-amber-200/80 hover:border-amber-500 shadow-sm hover:shadow-md dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
                disabled && 'opacity-50 cursor-not-allowed',
              )}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Alt Trend-Stili Nokta ve Sayfa Göstergesi */}
          <div className="flex items-center justify-center pt-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 py-1 shadow-2xs">
              <div className="flex items-center gap-1">
                {slides.map((s, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goTo(idx)}
                      aria-label={`Soru ${idx + 1}: ${s.eyebrow}`}
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-200 cursor-pointer',
                        isActive
                          ? 'w-4 bg-amber-500'
                          : s.isComplete
                            ? 'w-1.5 bg-emerald-400 hover:bg-emerald-500'
                            : 'w-1.5 bg-slate-200 dark:bg-zinc-700 hover:bg-slate-300',
                      )}
                    />
                  );
                })}
              </div>
              <span className="ml-0.5 text-[10px] font-bold text-slate-500 dark:text-zinc-400 tabular-nums">
                {safeIndex + 1} / {slides.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
