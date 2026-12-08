'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ListingCategoryTheme } from '@/features/listings/config/listing-form-theme.config';

export interface ConversationalSlideItem {
  id: string;
  eyebrow: string;
  question: string;
  hint?: string;
  imageUrl?: string;
  isComplete: boolean;
  /** 'select' = seçim yapıldığında kısa gecikmeyle otomatik geç; 'text' = yazma bitince (blur / kısa bekleme / Enter) otomatik geç */
  autoAdvanceTrigger?: 'select' | 'text';
  /** Görsel yükleme gibi çoklu işlem yapılan slaytlarda otomatik atlamayı kapat */
  disableAutoAdvance?: boolean;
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
  theme?: ListingCategoryTheme;
  disabled?: boolean;
}

export function ConversationalStepSlides({
  slides,
  onCompleteStep,
  stepTitle,
  stepDescription,
  theme,
  disabled = false,
}: ConversationalStepSlidesProps) {
  const accentHex = theme?.colorHex ?? '#3B82F6';
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hasOpenDropdown, setHasOpenDropdown] = useState(false);
  const hasInteractedRef = useRef(false);
  const initialFingerprintRef = useRef<string>('');
  const lastSlideIdRef = useRef<string>('');
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const slideContentRef = useRef<HTMLDivElement | null>(null);

  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === slides.length - 1;

  // İlk tamamlanmamış slayt indeksini bul (zorunlu adımları atlamayı engellemek için)
  const firstIncompleteIndex = slides.findIndex((s) => !s.isComplete);
  const maxReachableIndex =
    firstIncompleteIndex === -1 ? slides.length - 1 : firstIncompleteIndex;

  const clearAutoAdvanceTimer = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  const goTo = useCallback(
    (nextIdx: number) => {
      clearAutoAdvanceTimer();
      const clamped = Math.max(0, Math.min(maxReachableIndex, nextIdx));
      if (clamped === safeIndex) return;
      hasInteractedRef.current = false;
      setDirection(clamped > safeIndex ? 1 : -1);
      setActiveIndex(clamped);
    },
    [clearAutoAdvanceTimer, maxReachableIndex, safeIndex],
  );

  const goNextSlide = useCallback(() => {
    if (!currentSlide?.isComplete) return;
    clearAutoAdvanceTimer();
    hasInteractedRef.current = false;
    if (isLast) {
      onCompleteStep();
    } else {
      setDirection(1);
      setActiveIndex((prev) => Math.min(slides.length - 1, prev + 1));
    }
  }, [clearAutoAdvanceTimer, currentSlide?.isComplete, isLast, onCompleteStep, slides.length]);

  const goPrevSlide = useCallback(() => {
    clearAutoAdvanceTimer();
    if (isFirst) return;
    hasInteractedRef.current = false;
    setDirection(-1);
    setActiveIndex((prev) => Math.max(0, prev - 1));
  }, [clearAutoAdvanceTimer, isFirst]);

  const goNextSlideRef = useRef(goNextSlide);
  goNextSlideRef.current = goNextSlide;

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
  const currentDisableAutoAdvance = Boolean(currentSlide?.disableAutoAdvance);
  const currentFingerprint = currentSlide?.completionFingerprint ?? '';

  if (lastSlideIdRef.current !== currentSlideId) {
    lastSlideIdRef.current = currentSlideId;
    initialFingerprintRef.current = currentFingerprint;
  }

  // Combobox / Select / Popover açılır menüleri açıkken otomatik geçişi beklet;
  // ancak kullanıcı seçimini bitirip combobox'ı kapattıktan sonra geçiş yap.
  // Radix Popover/Select portalları doğrudan document.body altında [data-radix-popper-content-wrapper] olarak açılır;
  // AnimatePresence geçişlerinden etkilenmemesi için hem document.body hem kalıcı stageRef izlenir.
  useEffect(() => {
    const checkDropdownOpen = () => {
      const hasRadixPopper = Boolean(
        document.querySelector('[data-radix-popper-content-wrapper]'),
      );
      const hasExpandedTrigger = Boolean(
        stageRef.current?.querySelector(
          '[role="combobox"][aria-expanded="true"], [aria-haspopup="listbox"][aria-expanded="true"], [data-state="open"][aria-expanded="true"]',
        ),
      );
      setHasOpenDropdown(hasRadixPopper || hasExpandedTrigger);
    };

    checkDropdownOpen();

    const bodyObserver = new MutationObserver(checkDropdownOpen);
    bodyObserver.observe(document.body, {
      childList: true,
      subtree: false,
    });

    const stageObserver = new MutationObserver(checkDropdownOpen);
    if (stageRef.current) {
      stageObserver.observe(stageRef.current, {
        subtree: true,
        attributes: true,
        attributeFilter: ['aria-expanded', 'data-state'],
      });
    }

    return () => {
      bodyObserver.disconnect();
      stageObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    clearAutoAdvanceTimer();
    if (
      disabled ||
      !currentSlideId ||
      !currentIsComplete ||
      hasOpenDropdown ||
      currentDisableAutoAdvance
    ) {
      return;
    }
    const valueChangedOnThisSlide = currentFingerprint !== initialFingerprintRef.current;
    if (!valueChangedOnThisSlide && !hasInteractedRef.current) {
      return;
    }

    const delayMs = currentTrigger === 'text' ? 900 : 380;
    autoAdvanceTimerRef.current = setTimeout(() => {
      goNextSlideRef.current();
    }, delayMs);

    return () => clearAutoAdvanceTimer();
  }, [
    clearAutoAdvanceTimer,
    currentFingerprint,
    currentIsComplete,
    currentSlideId,
    currentTrigger,
    disabled,
    hasOpenDropdown,
  ]);

  const markInteracted = useCallback(() => {
    hasInteractedRef.current = true;
  }, []);

  const handleFieldBlurCapture = useCallback(
    (e: React.FocusEvent<HTMLDivElement>) => {
      if (disabled || !currentIsComplete || hasOpenDropdown || currentDisableAutoAdvance) return;
      const valueChangedOnThisSlide = currentFingerprint !== initialFingerprintRef.current;
      if (!valueChangedOnThisSlide && !hasInteractedRef.current) return;
      const related = e.relatedTarget as Node | null;
      // Odak kart içindeki başka bir alana (örn. 2. input'a) geçiyorsa erken atlama
      if (related && slideContentRef.current?.contains(related)) {
        return;
      }
      if (currentTrigger === 'text') {
        clearAutoAdvanceTimer();
        autoAdvanceTimerRef.current = setTimeout(() => {
          goNextSlideRef.current();
        }, 300);
      }
    },
    [
      clearAutoAdvanceTimer,
      currentDisableAutoAdvance,
      currentFingerprint,
      currentIsComplete,
      currentTrigger,
      disabled,
      hasOpenDropdown,
    ],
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
        goNextSlideRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIsComplete, disabled]);

  if (!currentSlide) return null;

  return (
    <div ref={stageRef} className="flex flex-col justify-between min-h-[515px] lg:h-[515px] py-1 gap-5">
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
              <div
                className="px-4 pt-3.5 pb-3"
                style={{
                  background: `linear-gradient(180deg, ${accentHex}12 0%, transparent 100%)`,
                }}
              >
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
              <div
                className="h-px mx-3.5 shrink-0"
                style={{ backgroundColor: `${accentHex}33` }}
                aria-hidden="true"
              />
            </>
          ) : null}

          <div className="p-3.5 flex-1 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible no-scrollbar">
            {slides.map((s, idx) => {
              const isActive = idx === safeIndex;
              const isLocked = idx > maxReachableIndex;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => goTo(idx)}
                  style={
                    !isActive && s.isComplete
                      ? {
                          backgroundColor: `${accentHex}0D`,
                          borderColor: `${accentHex}38`,
                        }
                      : undefined
                  }
                  className={cn(
                    'flex items-center justify-between gap-2 rounded-xl px-3 h-[48px] shrink-0 font-display text-[12.5px] font-medium tracking-[-0.01em] transition-all border whitespace-nowrap lg:w-full text-left',
                    isLocked ? 'cursor-not-allowed opacity-55' : 'cursor-pointer',
                    isActive
                      ? cn(
                          theme?.stepperActiveBg ?? 'bg-blue-500/10 dark:bg-blue-500/20',
                          theme?.cardBorder ?? 'border-blue-300/90 dark:border-blue-700/80',
                          theme?.stepperActiveText ?? 'text-blue-950 dark:text-blue-100 font-semibold',
                          'shadow-2xs',
                        )
                      : s.isComplete
                        ? 'text-[#0F172A] dark:text-zinc-100 hover:brightness-[0.98]'
                        : 'bg-slate-50/60 text-[#0F172A] border-slate-200/90 hover:bg-white hover:border-slate-300 dark:bg-zinc-950/50 dark:text-zinc-200 dark:border-zinc-800',
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        'inline-flex h-5 w-5 items-center justify-center rounded-md text-[10.5px] font-bold shrink-0 tabular-nums',
                        isActive
                          ? theme?.stepperActiveNumberBg ?? 'bg-blue-600 text-white'
                          : s.isComplete
                            ? theme?.stepBadgeBg ?? 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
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

        {/* GİRİŞİMBEE AYRIM ÇİZGİSİ (Sol Soru Listesi ile Sağ Odak Sahnesi Arasında — Kart Rengine Uyumlu) */}
        <div
          className="h-px w-full lg:h-auto lg:w-px lg:my-2 shrink-0"
          style={{ backgroundColor: `${accentHex}40` }}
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
                : cn(
                    'bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 shadow-sm hover:shadow-md cursor-pointer active:scale-95',
                    theme?.categoryLabelText ? `hover:${theme.categoryLabelText.split(' ')[0]}` : 'hover:text-blue-600',
                  ),
            )}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {/* Trend İş Fikirleri Kart Mimarisi (Kategori Kart Rengine Tam Uyumlu) */}
          <div className="relative flex-1 min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentSlide.id}
                initial={{ opacity: 0, x: direction * 48, scale: 0.985 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: direction * -48, scale: 0.985 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  'group relative flex flex-col sm:flex-row overflow-hidden rounded-2xl min-h-[440px] sm:h-[440px]',
                  'bg-white dark:bg-zinc-900',
                  'border ring-1 ring-slate-900/[0.03] dark:ring-white/[0.04]',
                  'shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_20px_-6px_rgba(15,23,42,0.09),0_18px_34px_-16px_rgba(15,23,42,0.08)]',
                  'dark:shadow-[0_2px_6px_rgba(0,0,0,0.35),0_14px_28px_-10px_rgba(0,0,0,0.5)]',
                  'transition-all duration-300 ease-out',
                  currentSlide.isComplete
                    ? cn(theme?.cardBorder ?? 'border-blue-300/90 dark:border-blue-700/80', theme?.cardGlow)
                    : 'border-slate-200/95 dark:border-zinc-800',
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

                {/* GİRİŞİMBEE AYRIM ÇİZGİSİ (Görsel ile Metin Arasında — Kart Rengine Uyumlu) */}
                {currentSlide.imageUrl && (
                  <div
                    className="h-px mx-4 sm:mx-0 sm:h-auto sm:w-px sm:my-5 shrink-0"
                    style={{ backgroundColor: `${accentHex}33` }}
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
                  style={{
                    background: `linear-gradient(135deg, ${accentHex}0A 0%, transparent 55%)`,
                  }}
                  className="flex flex-1 min-w-0 flex-col justify-center gap-5 p-5 sm:p-6 overflow-y-auto"
                >
                  {/* Üst Başlık ve İpucu */}
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <h3
                        className={cn(
                          'font-display text-lg sm:text-[21px] font-semibold tracking-[-0.02em] leading-[1.28] transition-colors [text-wrap:balance]',
                          currentSlide.isComplete
                            ? theme?.categoryLabelText ?? 'text-blue-700 dark:text-blue-300'
                            : 'text-[#0F172A] dark:text-zinc-100',
                        )}
                      >
                        {currentSlide.question}
                      </h3>
                      {currentSlide.isComplete && (
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold shrink-0 mt-0.5',
                            theme?.stepCounterBadge ?? 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
                            theme?.cardBorder ?? 'border-blue-300/80 dark:border-blue-700/70',
                          )}
                        >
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

          {/* Sağ Kategori Rengine Uyumlu Yuvarlak İleri Ok Butonu */}
          <button
            type="button"
            onClick={goNextSlide}
            disabled={disabled || !currentIsComplete}
            aria-label={isLast ? 'Sonraki adıma geç' : 'Sonraki soru'}
            className={cn(
              'h-11 w-11 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200',
              disabled || !currentIsComplete
                ? 'bg-slate-50 dark:bg-zinc-900 border-slate-200/70 dark:border-zinc-800 text-slate-300 dark:text-zinc-700 cursor-not-allowed'
                : cn(
                    'cursor-pointer active:scale-95 shadow-sm hover:shadow-md',
                    theme?.stepBadgeBg ?? 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300',
                    theme?.cardBorder ?? 'border-blue-300/80 dark:border-blue-800/80',
                  ),
            )}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
