'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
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
        {/* SOL DİKEY SORU LİSTESİ (TrendIdeaCatalogView Birebir Sol Kart Mimarisi) */}
        <div
          className={cn(
            'w-full lg:w-[242px] shrink-0 flex flex-col overflow-hidden rounded-2xl',
            'bg-white dark:bg-zinc-900',
            'border border-slate-200/95 dark:border-zinc-800',
            'ring-1 ring-slate-900/[0.03] dark:ring-white/[0.04]',
            'shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_20px_-6px_rgba(15,23,42,0.09),0_18px_34px_-16px_rgba(15,23,42,0.08)]',
            'dark:shadow-[0_2px_6px_rgba(0,0,0,0.35),0_14px_28px_-10px_rgba(0,0,0,0.5)]',
          )}
        >
          {stepTitle ? (
            <>
              {/* Üst Başlık Bloğu */}
              <div className="px-4 pt-3.5 pb-3 bg-gradient-to-b from-amber-50/40 via-white to-white dark:from-amber-500/[0.06] dark:via-zinc-900 dark:to-zinc-900">
                <h2 className="font-display text-[15px] font-semibold tracking-[-0.015em] leading-[1.3] text-[#0F172A] dark:text-zinc-100 truncate">
                  {stepTitle}
                </h2>
                {stepDescription && (
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-snug line-clamp-2">
                    {stepDescription}
                  </p>
                )}
              </div>

              {/* Girişimbee Ayrım Çizgisi */}
              <div className="h-px mx-3.5 bg-slate-200/90 dark:bg-zinc-700/80 shrink-0" aria-hidden="true" />
            </>
          ) : null}

          <div className="p-3.5 flex-1 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible no-scrollbar">
            {slides.map((s, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 font-display text-[12.5px] font-medium tracking-[-0.01em] transition-all cursor-pointer border whitespace-nowrap lg:w-full lg:flex-1 text-left',
                    isActive
                      ? 'bg-amber-50/95 text-amber-950 border-amber-300/90 ring-1 ring-amber-400/20 shadow-2xs dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-500/40 font-semibold'
                      : s.isComplete
                        ? 'bg-emerald-50/70 text-emerald-900 border-emerald-200/80 hover:bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/60'
                        : 'bg-slate-50/60 text-[#0F172A] border-slate-200/90 hover:bg-white hover:border-amber-300/80 dark:bg-zinc-950/50 dark:text-zinc-200 dark:border-zinc-800',
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        'inline-flex h-5 w-5 items-center justify-center rounded-md text-[10.5px] font-bold shrink-0 tabular-nums',
                        isActive
                          ? 'bg-amber-500 text-white'
                          : s.isComplete
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-white border border-slate-200/80 dark:bg-zinc-800 dark:border-zinc-700 text-slate-500',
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

        {/* GİRİŞİMBEE AYRIM ÇİZGİSİ (Sol Soru Listesi ile Sağ Odak Sahnesi Arasında) */}
        <div
          className="h-px w-full lg:h-auto lg:w-px lg:my-2 bg-slate-200/90 dark:bg-zinc-700/80 shrink-0"
          aria-hidden="true"
        />

        {/* SAĞ ODAK SAHNESİ: Sol Ok + Görsel Slayt Kartı + Sağ Ok */}
        <div className="flex-1 min-w-0 flex items-center justify-center gap-3 sm:gap-4">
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

          {/* Trend İş Fikirleri Kart Mimarisi (Birebir Sadık Çerçeve, Gölge ve Ayrım Çizgisi) */}
          <div className="relative flex-1 min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentSlide.id}
                initial={{ opacity: 0, x: direction * 48, scale: 0.985 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: direction * -48, scale: 0.985 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'group relative flex flex-col sm:flex-row overflow-hidden rounded-2xl min-h-[440px]',
                  'border border-slate-200/95 dark:border-zinc-800 bg-white dark:bg-zinc-900',
                  'ring-1 ring-slate-900/[0.03] dark:ring-white/[0.04]',
                  'shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_20px_-6px_rgba(15,23,42,0.09),0_18px_34px_-16px_rgba(15,23,42,0.08)]',
                  'dark:shadow-[0_2px_6px_rgba(0,0,0,0.35),0_14px_28px_-10px_rgba(0,0,0,0.5)]',
                  'transition-all duration-300 ease-out',
                  'hover:border-amber-400/80 dark:hover:border-amber-500/60',
                  'hover:shadow-[0_4px_10px_rgba(15,23,42,0.06),0_18px_36px_-8px_rgba(15,23,42,0.14),0_24px_46px_-14px_rgba(245,158,11,0.22)]',
                  currentSlide.isComplete && 'border-amber-400/80 dark:border-amber-500/60',
                )}
              >
                {/* 1. SOL SAF GÖRSEL ALANI (İçeriği Öne Çıkaran Dengeli Oran) */}
                {currentSlide.imageUrl && (
                  <div className="w-full sm:w-60 md:w-64 shrink-0 p-3.5 sm:px-4 sm:py-9 bg-white dark:bg-zinc-900">
                    <div className="relative h-44 sm:h-full w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-zinc-800 ring-1 ring-slate-900/[0.04] dark:ring-white/[0.06]">
                      <img
                        src={currentSlide.imageUrl}
                        alt={currentSlide.eyebrow}
                        className="absolute inset-0 h-full w-full object-cover object-center"
                      />
                    </div>
                  </div>
                )}

                {/* GİRİŞİMBEE AYRIM ÇİZGİSİ (Görsel ile Metin Arasında) */}
                {currentSlide.imageUrl && (
                  <div
                    className="h-px mx-4 sm:mx-0 sm:h-auto sm:w-px sm:my-5 bg-slate-200/90 dark:bg-zinc-700/80 shrink-0"
                    aria-hidden="true"
                  />
                )}

                {/* 2. SAĞ EDİTORYAL İÇERİK VE FORM ALANI */}
                <div
                  ref={slideContentRef}
                  onPointerDownCapture={markInteracted}
                  onInputCapture={markInteracted}
                  onChangeCapture={markInteracted}
                  onKeyDownCapture={markInteracted}
                  onBlurCapture={handleFieldBlurCapture}
                  className="flex flex-1 min-w-0 flex-col justify-center gap-6 p-5 sm:p-7 bg-gradient-to-br from-amber-50/30 via-white to-white dark:from-amber-500/[0.04] dark:via-zinc-900 dark:to-zinc-900"
                >
                  {/* Üst Başlık ve İpucu */}
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <h3
                        className={cn(
                          'font-display text-lg sm:text-[21px] font-semibold tracking-[-0.02em] leading-[1.28] transition-colors [text-wrap:balance]',
                          currentSlide.isComplete
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-[#0F172A] dark:text-zinc-100',
                        )}
                      >
                        {currentSlide.question}
                      </h3>
                      {currentSlide.isComplete && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 px-2.5 py-0.5 text-[10.5px] font-bold shrink-0 mt-0.5">
                          <Check className="h-3 w-3 stroke-[2.5]" />
                          Dolduruldu
                        </span>
                      )}
                    </div>
                    {currentSlide.hint && (
                      <p className="text-[13px] leading-[1.55] text-slate-600 dark:text-zinc-400">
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
      </div>
    </div>
  );
}
