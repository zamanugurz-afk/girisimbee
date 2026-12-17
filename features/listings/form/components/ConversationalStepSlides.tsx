'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useGuidedTour } from '@/features/common/guided-tour/use-guided-tour';
import { GuidedTourHint } from '@/features/common/guided-tour/GuidedTourHint';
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
  /** Son yayın onayı gibi ileri adımı olmayan slaytlarda sağdaki > okunu gizle */
  hideNextArrow?: boolean;
  /** Değer değiştikçe yazma zamanlayıcısını sıfırlamak için opsiyonel imza */
  completionFingerprint?: string;
  /** Slayt tamamlanmadan ileri basılırsa aynı sayfada gösterilecek uyarı mesajı */
  incompleteMessage?: string;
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
  const [isTextInputFocused, setIsTextInputFocused] = useState(false);
  const [slideNotice, setSlideNotice] = useState<string | null>(null);
  const [isAutoAdvancePending, setIsAutoAdvancePending] = useState(false);
  const initialFingerprintRef = useRef<string>('');
  const lastSlideIdRef = useRef<string>('');
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === slides.length - 1;
  const currentSlideId = currentSlide?.id ?? '';
  const currentIsComplete = Boolean(currentSlide?.isComplete);
  const currentTrigger = currentSlide?.autoAdvanceTrigger ?? 'select';
  const currentDisableAutoAdvance = Boolean(currentSlide?.disableAutoAdvance);
  const currentFingerprint = currentSlide?.completionFingerprint ?? '';

  if (lastSlideIdRef.current !== currentSlideId) {
    lastSlideIdRef.current = currentSlideId;
    initialFingerprintRef.current = currentFingerprint;
  }

  // İlk tamamlanmamış slayt indeksini bul (zorunlu adımları atlamayı engellemek için)
  const firstIncompleteIndex = slides.findIndex((s) => !s.isComplete);
  const maxReachableIndex =
    firstIncompleteIndex === -1 ? slides.length - 1 : firstIncompleteIndex;

  const clearAutoAdvanceTimer = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
    setIsAutoAdvancePending(false);
  }, []);

  useEffect(() => {
    if (currentIsComplete || slideNotice) {
      setSlideNotice(null);
    }
    // Clear inline notice whenever the user updates the slide's inputs or completes it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIsComplete, currentFingerprint, currentSlideId]);

  const goTo = useCallback(
    (nextIdx: number) => {
      clearAutoAdvanceTimer();
      if (nextIdx > maxReachableIndex) {
        const blockingSlide = slides[maxReachableIndex];
        setSlideNotice(
          blockingSlide?.incompleteMessage ??
            'İlerlemek için bu sayfadaki zorunlu alanları eksiksiz doldurun.',
        );
        if (maxReachableIndex !== safeIndex) {
          setDirection(maxReachableIndex > safeIndex ? 1 : -1);
          setActiveIndex(maxReachableIndex);
        }
        return;
      }
      const clamped = Math.max(0, Math.min(maxReachableIndex, nextIdx));
      if (clamped === safeIndex) return;
      setSlideNotice(null);
      setDirection(clamped > safeIndex ? 1 : -1);
      setActiveIndex(clamped);
    },
    [clearAutoAdvanceTimer, maxReachableIndex, safeIndex, slides],
  );

  const goNextSlide = useCallback(() => {
    if (!currentSlide?.isComplete) {
      setSlideNotice(
        currentSlide?.incompleteMessage ??
          'Devam etmek için bu sayfadaki zorunlu alanları eksiksiz doldurun.',
      );
      return;
    }
    setSlideNotice(null);
    clearAutoAdvanceTimer();
    if (isLast) {
      onCompleteStep();
    } else {
      setDirection(1);
      setActiveIndex((prev) => Math.min(slides.length - 1, prev + 1));
    }
  }, [clearAutoAdvanceTimer, currentSlide?.incompleteMessage, currentSlide?.isComplete, isLast, onCompleteStep, slides.length]);

  const goPrevSlide = useCallback(() => {
    clearAutoAdvanceTimer();
    if (isFirst) return;
    setDirection(-1);
    setActiveIndex((prev) => Math.max(0, prev - 1));
  }, [clearAutoAdvanceTimer, isFirst]);

  const goNextSlideRef = useRef(goNextSlide);
  goNextSlideRef.current = goNextSlide;

  // Combobox / Popover açıkken otomatik geçişi beklet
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
    bodyObserver.observe(document.body, { childList: true, subtree: false });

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

  // Metin/sayı hücresinin içindeyken (focus) otomatik geçişi başlatma; hücreden çıkınca (blur) 3 sn sayacı başlasın
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const isTextCell = (el: Element | null): boolean => {
      if (!el || !stage.contains(el)) return false;
      const tag = el.tagName.toLowerCase();
      if (tag === 'textarea') return true;
      if (el.getAttribute('contenteditable') === 'true') return true;
      if (tag === 'input') {
        const type = (el.getAttribute('type') || 'text').toLowerCase();
        return !['checkbox', 'radio', 'button', 'submit', 'reset', 'file', 'range', 'color'].includes(type);
      }
      return false;
    };

    const syncFocusState = () => {
      setIsTextInputFocused(isTextCell(document.activeElement));
    };

    const handleFocusIn = (e: FocusEvent) => {
      if (isTextCell(e.target as Element | null)) {
        setIsTextInputFocused(true);
      }
    };

    const handleFocusOut = () => {
      requestAnimationFrame(syncFocusState);
    };

    syncFocusState();
    stage.addEventListener('focusin', handleFocusIn);
    stage.addEventListener('focusout', handleFocusOut);

    return () => {
      stage.removeEventListener('focusin', handleFocusIn);
      stage.removeEventListener('focusout', handleFocusOut);
    };
  }, [currentSlideId]);

  // Yatırımcı özetine kadar olan adımlarda tüm zorunlu alanlar dolunca (hücreden çıkılıp combobox kapalıyken) 3 sn sonra otomatik geç
  useEffect(() => {
    clearAutoAdvanceTimer();
    if (
      disabled ||
      !currentSlideId ||
      !currentIsComplete ||
      hasOpenDropdown ||
      isTextInputFocused ||
      currentDisableAutoAdvance
    ) {
      return;
    }
    if (currentFingerprint === initialFingerprintRef.current) {
      return;
    }

    // Değişiklik yapıldıktan sonra kullanıcının düzeltme yapabilmesi için 2 saniye bekle (her değişiklikte sıfırlanır)
    const delayMs = 2000;
    setIsAutoAdvancePending(true);
    autoAdvanceTimerRef.current = setTimeout(() => {
      setIsAutoAdvancePending(false);
      goNextSlideRef.current();
    }, delayMs);

    return () => clearAutoAdvanceTimer();
  }, [
    clearAutoAdvanceTimer,
    currentDisableAutoAdvance,
    currentFingerprint,
    currentIsComplete,
    currentSlideId,
    currentTrigger,
    disabled,
    hasOpenDropdown,
    isTextInputFocused,
  ]);

  // Enter tuşu ile tek satır inputlardan hızlı geçiş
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

  const tour = useGuidedTour({
    tourId: 'ilan-sihirbazi',
    containerRef: stageRef,
    enabled: !disabled && !hasOpenDropdown && !isAutoAdvancePending,
    persistOnComplete: false,
    steps: currentSlide
      ? [
          {
            id: `field:${currentSlideId}`,
            hint: currentDisableAutoAdvance || currentSlide.hideNextArrow ? 'Bu alanı doldur' : 'Bu alanı doldur, sonra kendiliğinden ilerler',
            done: currentIsComplete,
          },
          {
            id: `next:${currentSlideId}`,
            hint: isLast ? 'Sonraki adıma geçmek için oka bas' : 'Sonraki soruya geçmek için oka bas',
            done: !currentDisableAutoAdvance || Boolean(currentSlide.hideNextArrow),
          },
        ]
      : [],
  });

  if (!currentSlide) return null;

  const shouldPulseNextArrow = currentDisableAutoAdvance && currentIsComplete && !disabled;

  return (
    <div ref={stageRef} className="flex flex-col justify-between min-h-[515px] py-1 gap-5">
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
                  'group relative flex flex-col sm:flex-row overflow-hidden rounded-2xl min-h-[440px]',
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
                  style={{
                    background: `linear-gradient(135deg, ${accentHex}0A 0%, transparent 55%)`,
                  }}
                  className="flex flex-1 min-w-0 flex-col justify-center gap-4 p-5 sm:p-6"
                >
                  {/* Üst Başlık ve İpucu */}
                  <div className="space-y-1.5">
                    {tour.step ? <GuidedTourHint tour={tour} step={tour.step} showCount={false} /> : null}
                    <h3
                      className={cn(
                        'font-display text-lg sm:text-[21px] font-semibold tracking-[-0.02em] leading-[1.28] transition-colors',
                        currentSlide.isComplete
                          ? theme?.categoryLabelText ?? 'text-blue-700 dark:text-blue-300'
                          : 'text-[#0F172A] dark:text-zinc-100',
                      )}
                    >
                      {currentSlide.question}
                    </h3>
                    {currentSlide.hint && (
                      <p className="text-[13px] leading-[1.55] text-slate-600 dark:text-zinc-400">
                        {currentSlide.hint}
                      </p>
                    )}
                  </div>

                  {/* Form Alanları — uzun seçici listeleri slaytı taşımasın diye içeride kaydır */}
                  <div className={cn('space-y-3 max-h-[56vh] overflow-y-auto pr-1 rounded-xl', tour.hl(`field:${currentSlideId}`))}>
                    {currentSlide.render()}
                    {slideNotice && !currentIsComplete ? (
                      <div
                        role="alert"
                        className="rounded-xl border border-destructive/35 bg-destructive/5 px-3.5 py-2.5 text-xs sm:text-[13px] font-medium text-destructive"
                      >
                        {slideNotice}
                      </div>
                    ) : null}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Sağ Kategori Rengine Uyumlu Yuvarlak İleri Ok Butonu (Son yayın onayı adımında gizli) */}
          {currentSlide.hideNextArrow ? (
            <div className="w-11 shrink-0" aria-hidden="true" />
          ) : (
          <button
            type="button"
            onClick={goNextSlide}
            disabled={disabled || !currentIsComplete || isAutoAdvancePending}
            aria-label={isLast ? 'Sonraki adıma geç' : 'Sonraki soru'}
            style={
              shouldPulseNextArrow && !isAutoAdvancePending
                ? {
                    boxShadow: `0 0 0 4px ${accentHex}2E, 0 6px 18px ${accentHex}40`,
                    animation: 'pulse 3.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                  }
                : undefined
            }
            className={cn(
              'h-11 w-11 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200',
              tour.hl(`next:${currentSlideId}`),
              disabled || !currentIsComplete || isAutoAdvancePending
                ? 'bg-slate-50 dark:bg-zinc-900 border-slate-200/70 dark:border-zinc-800 text-slate-300 dark:text-zinc-700 cursor-not-allowed'
                : shouldPulseNextArrow
                  ? cn(
                      'cursor-pointer active:scale-95',
                      theme?.ctaButtonBg ?? 'bg-blue-600 text-white border-blue-600',
                      'border-transparent',
                    )
                  : cn(
                      'cursor-pointer active:scale-95 shadow-sm hover:shadow-md',
                      theme?.stepBadgeBg ?? 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300',
                      theme?.cardBorder ?? 'border-blue-300/80 dark:border-blue-800/80',
                    ),
            )}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          )}
        </div>
      </div>
    </div>
  );
}
