'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ALL_INSURER_BRANDS, InsurerBrand } from './InsuranceLogos';
import { ALL_INSURANCE_11_PRODUCTS, InsuranceProductItem } from './InsuranceProducts';
import { ChevronLeft, ChevronRight, ShieldCheck, Sparkles, Phone, PhoneCall } from 'lucide-react';
import { CallbackModal } from './CallbackModal';

interface InsuranceWheelCarouselProps {
  className?: string;
  initialMode?: WheelCycleMode;
}

export type WheelCycleMode = 'companies' | 'products';

export function InsuranceWheelCarousel({ className = '', initialMode = 'companies' }: InsuranceWheelCarouselProps) {
  const [angle, setAngle] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [activeCompanyOffset, setActiveCompanyOffset] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCenterHovered, setIsCenterHovered] = useState(false);
  
  // Döngü modu: 'companies' (20+ Şirket) <-> 'products' (11 Ürün)
  const [mode, setMode] = useState<WheelCycleMode>(initialMode);
  const [isFlipping, setIsFlipping] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartAngle = useRef<number>(0);
  const currentAngleRef = useRef<number>(0);
  const animFrameId = useRef<number | null>(null);
  
  // 1 tam tur (360 derece) sayacı
  const accumulatedDegreesRef = useRef<number>(0);

  currentAngleRef.current = angle;

  // Mod konfigürasyonları: Şirketlerde 10 slot, Ürünlerde 11 slot
  const TOTAL_SLOTS = mode === 'companies' ? 10 : 11;
  const SLOT_ANGLE = 360 / TOTAL_SLOTS;

  // Otomatik Yumuşak Dönüş & 1 Tur Tamamlandığında Mod Değişimi
  useEffect(() => {
    let lastTime = performance.now();

    const animate = (currentTime: number) => {
      const delta = currentTime - lastTime;
      lastTime = currentTime;

      if (!isPaused && !isDragging) {
        const step = delta * 0.018; // ~5.4 derece / saniye (yaklaşık 66 saniyede 1 tam tur)
        
        accumulatedDegreesRef.current += step;

        // 1 TAM DÖNGÜ (360 DERECE) TAMAMLANDIĞINDA:
        // Şirketlerden Ürünlere, Ürünlerden Şirketlere yumuşakça geçiş yap
        if (accumulatedDegreesRef.current >= 360) {
          accumulatedDegreesRef.current = 0;
          
          setIsFlipping(true);
          setTimeout(() => {
            setMode((prev) => (prev === 'companies' ? 'products' : 'companies'));
            setIsFlipping(false);
          }, 350);
        }

        setAngle((prev) => (prev + step) % 360);
      }

      animFrameId.current = requestAnimationFrame(animate);
    };

    animFrameId.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [isPaused, isDragging]);

  // Aktif sayfalama noktası (5 adet nokta)
  const activeDot = Math.floor(((angle % 360 + 360) % 360) / (360 / 5)) % 5;

  // Mouse & Touch Drag (Kullanıcının çarkı parmağıyla/fareyle çevirmesi)
  const calculatePointerAngle = (clientX: number, clientY: number) => {
    if (!containerRef.current) return 0;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const rad = Math.atan2(clientY - centerY, clientX - centerX);
    return (rad * 180) / Math.PI;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    
    setIsDragging(true);
    const startP = calculatePointerAngle(e.clientX, e.clientY);
    dragStartAngle.current = startP - currentAngleRef.current;
    
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const currentP = calculatePointerAngle(e.clientX, e.clientY);
    const newAngle = (currentP - dragStartAngle.current + 360) % 360;
    setAngle(newAngle);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {}
    }
  };

  // Yönlendirme Okları (< ve >)
  const handleStep = useCallback((direction: 'prev' | 'next') => {
    const step = direction === 'next' ? -SLOT_ANGLE : SLOT_ANGLE;
    setAngle((prev) => (prev + step + 360) % 360);
    if (mode === 'companies') {
      setActiveCompanyOffset((prev) => (prev + (direction === 'next' ? 1 : -1) + ALL_INSURER_BRANDS.length) % ALL_INSURER_BRANDS.length);
    }
  }, [SLOT_ANGLE, mode]);

  // Manuel Mod Değiştirme
  const switchMode = (newMode: WheelCycleMode) => {
    if (newMode === mode) return;
    setIsFlipping(true);
    accumulatedDegreesRef.current = 0;
    setTimeout(() => {
      setMode(newMode);
      setIsFlipping(false);
    }, 300);
  };

  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      
      {/* ------------------------------------------------------------------- */}
      {/* ÇARK ANA KAPSAYICISI (Daire, Dış Yörünge & Dönen Yuvarlak Kartlar)     */}
      {/* ------------------------------------------------------------------- */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => {
          if (!isDragging) setIsPaused(false);
        }}
        className="relative w-[360px] h-[360px] sm:w-[400px] sm:h-[400px] lg:w-[430px] lg:h-[430px] rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing touch-none"
      >
        {/* 1. DIŞ DÖNÜŞ RÜZGARI / SWIRL ÇİZGİSİ (Uçak itkisiyle döner, durduğunda tamamen sabittir) */}
        <svg 
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 440 440"
        >
          <circle
            cx="220"
            cy="220"
            r="206"
            fill="none"
            stroke={mode === 'companies' ? '#93C5FD' : '#A7F3D0'}
            strokeWidth="1.6"
            strokeDasharray="18 14 10 18"
            opacity="0.75"
            className="origin-center animate-[spin_24s_linear_infinite]"
          />
          <circle
            cx="220"
            cy="220"
            r="214"
            fill="none"
            stroke={mode === 'companies' ? '#60A5FA' : '#34D399'}
            strokeWidth="1.2"
            strokeDasharray="6 26"
            opacity="0.55"
            className="origin-center animate-[spin_32s_linear_infinite_reverse]"
          />
        </svg>

        {/* 2. ARKA PLAN 3D SEGMENTLİ PİLLOW HALKA */}
        <div className="absolute inset-2 sm:inset-3 rounded-full bg-gradient-to-b from-blue-50/60 via-white to-sky-50/70 border border-blue-100/90 shadow-[inset_0_3px_12px_rgba(147,197,253,0.3)] pointer-events-none" />

        {/* 3. DÖNEN YUVARLAK KARTLAR (1. Tur Şirketler <-> 2. Tur 11 Ürün) */}
        <div className={`absolute inset-0 pointer-events-none transition-all duration-300 ${
          isFlipping ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}>
          {mode === 'companies' ? (
            /* MOD 1: SİGORTA ŞİRKETLERİ (10 Yuvarlak Kart) */
            Array.from({ length: TOTAL_SLOTS }).map((_, slot) => {
              const brandIndex = (slot + activeCompanyOffset) % ALL_INSURER_BRANDS.length;
              const brand = ALL_INSURER_BRANDS[brandIndex];
              const currentSlotAngle = -90 + (slot * SLOT_ANGLE) + angle;
              const rad = (currentSlotAngle * Math.PI) / 180;
              
              return (
                <div
                  key={`company-${brand.id}-${slot}`}
                  className="absolute pointer-events-auto transition-transform duration-100 ease-out"
                  style={{
                    left: `calc(50% + ${Math.cos(rad) * 40.5}%)`,
                    top: `calc(50% + ${Math.sin(rad) * 40.5}%)`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <div 
                    className="w-[64px] h-[64px] sm:w-[70px] sm:h-[70px] rounded-full bg-white shadow-[0_6px_20px_rgba(15,23,42,0.11)] border border-slate-100 hover:border-blue-400 hover:shadow-[0_8px_25px_rgba(37,99,235,0.25)] hover:scale-110 active:scale-95 transition-all duration-200 flex items-center justify-center p-2 cursor-pointer bg-clip-padding"
                    title={brand.name}
                  >
                    {brand.logo}
                  </div>
                </div>
              );
            })
          ) : (
            /* MOD 2: 11 ADET SİGORTA ÜRÜNÜ (11 Yuvarlak Kart) */
            ALL_INSURANCE_11_PRODUCTS.map((product, slot) => {
              const currentSlotAngle = -90 + (slot * SLOT_ANGLE) + angle;
              const rad = (currentSlotAngle * Math.PI) / 180;
              
              return (
                <div
                  key={`product-${product.id}`}
                  className="absolute pointer-events-auto transition-transform duration-100 ease-out"
                  style={{
                    left: `calc(50% + ${Math.cos(rad) * 40.5}%)`,
                    top: `calc(50% + ${Math.sin(rad) * 40.5}%)`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <div 
                    className="w-[64px] h-[64px] sm:w-[70px] sm:h-[70px] rounded-full bg-white shadow-[0_6px_20px_rgba(15,23,42,0.11)] border border-slate-100 hover:border-emerald-400 hover:shadow-[0_8px_25px_rgba(16,185,129,0.25)] hover:scale-110 active:scale-95 transition-all duration-200 flex items-center justify-center p-1.5 cursor-pointer bg-clip-padding"
                    title={`${product.name} - ${product.subTitle}`}
                  >
                    {product.icon}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* KALP ATIŞI ANİMASYON STİLLERİ (Sakin & Organik Çift Vuruş: Lub-Dub) */}
        <style>{`
          @keyframes heartbeatSlow {
            0% {
              transform: scale(1);
              filter: drop-shadow(0 10px 25px rgba(2, 132, 199, 0.25));
            }
            12% {
              transform: scale(1.046);
              filter: drop-shadow(0 14px 34px rgba(2, 132, 199, 0.45));
            }
            24% {
              transform: scale(1);
              filter: drop-shadow(0 10px 25px rgba(2, 132, 199, 0.25));
            }
            36% {
              transform: scale(1.026);
              filter: drop-shadow(0 12px 28px rgba(2, 132, 199, 0.35));
            }
            48% {
              transform: scale(1);
              filter: drop-shadow(0 10px 25px rgba(2, 132, 199, 0.25));
            }
            100% {
              transform: scale(1);
              filter: drop-shadow(0 10px 25px rgba(2, 132, 199, 0.25));
            }
          }

          @keyframes heartPulseHalo {
            0% {
              transform: scale(0.96);
              opacity: 0;
            }
            12% {
              transform: scale(1.03);
              opacity: 0.55;
            }
            40% {
              transform: scale(1.15);
              opacity: 0;
            }
            100% {
              transform: scale(1.15);
              opacity: 0;
            }
          }
        `}</style>

        {/* 4. MERKEZİ GÖBEK (Zaman Sigorta Renk Paletine Uygun 3D Buton & KVKK Form Tetikleyici) */}
        <div 
          className={`relative z-20 w-[205px] h-[205px] sm:w-[225px] sm:h-[225px] lg:w-[238px] lg:h-[238px] flex items-center justify-center pointer-events-auto transition-all duration-300 ${
            isFlipping ? 'scale-90 opacity-0 pointer-events-none' : 'scale-100 opacity-100'
          }`}
        >
          {/* Kalp Atışı Nabız Halesi (Yumuşak & Yavaş Dışa Açılan Işık Dalgası - Hover'da Kırmızı) */}
          <div 
            className={`absolute -inset-1 sm:-inset-1.5 rounded-full pointer-events-none origin-center transition-all duration-500 ${
              isCenterHovered
                ? 'bg-gradient-to-b from-rose-500/50 to-red-600/30 shadow-[0_0_40px_rgba(239,68,68,0.4)]'
                : 'bg-gradient-to-b from-sky-400/40 to-blue-500/20'
            }`}
            style={{
              animation: 'heartPulseHalo 2.4s cubic-bezier(0.2, 0.8, 0.2, 1) infinite',
            }}
          />

          {/* Kalp Gibi Çarpan Gövde (Hover'da Kırmızı Işıltı) */}
          <div
            className={`relative w-full h-full rounded-full p-2.5 sm:p-3 border-2 border-white flex items-center justify-center origin-center transition-all duration-500 ${
              isCenterHovered
                ? 'bg-gradient-to-b from-white via-rose-50 to-red-200/90 shadow-[0_22px_50px_rgba(220,38,38,0.35),0_8px_25px_rgba(239,68,68,0.25),inset_0_3px_6px_rgba(255,255,255,1),inset_0_-3px_6px_rgba(220,38,38,0.3)]'
                : 'bg-gradient-to-b from-white via-sky-50 to-sky-200/90 shadow-[0_20px_45px_rgba(2,132,199,0.22),0_8px_20px_rgba(14,165,233,0.18),inset_0_3px_6px_rgba(255,255,255,1),inset_0_-3px_6px_rgba(14,165,233,0.25)]'
            }`}
            style={{
              animation: 'heartbeatSlow 2.4s ease-in-out infinite',
            }}
          >
            {/* İç Yuva Çöküntüsü */}
            <div className={`w-full h-full rounded-full p-1 flex items-center justify-center transition-colors duration-500 ${
              isCenterHovered ? 'bg-red-950/20 shadow-[inset_0_3px_8px_rgba(153,27,27,0.4)]' : 'bg-sky-950/15 shadow-[inset_0_3px_8px_rgba(12,74,110,0.35)]'
            }`}>
            
            {/* Gerçek 3D Basılabilir Buton Gövdesi */}
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              onMouseEnter={() => setIsCenterHovered(true)}
              onMouseLeave={() => setIsCenterHovered(false)}
              className="relative w-full h-full rounded-full cursor-pointer select-none group transition-all duration-300 ease-out active:translate-y-1.5 active:shadow-[0_2px_8px_rgba(153,27,27,0.5)] focus:outline-none"
              title="En Uygun Teklif İçin Sizi Arayalım"
            >
              {/* 3D Kubbe: Normalde Mavi, Hover'da KOR ATEŞİ KIRMIZISI */}
              <div className={`w-full h-full rounded-full border-t-[3px] border-t-white/90 border-b-[6px] sm:border-b-[7px] transition-all duration-500 flex flex-col items-center justify-center p-3 text-center ${
                isCenterHovered
                  ? 'bg-gradient-to-b from-[#f87171] via-[#dc2626] to-[#991b1b] border-b-[#7f1d1d] shadow-[0_16px_40px_rgba(220,38,38,0.7),inset_0_5px_10px_rgba(255,255,255,0.75),inset_0_-8px_16px_rgba(127,29,29,0.75)]'
                  : 'bg-gradient-to-b from-[#38bdf8] via-[#0284c7] to-[#1e40af] border-b-[#0c4a6e] shadow-[0_14px_32px_rgba(2,132,199,0.5),inset_0_5px_10px_rgba(255,255,255,0.7),inset_0_-8px_16px_rgba(12,74,110,0.55)]'
              }`}>
                
                {/* Merkezde 3D Beyaz Telefon İkon Butonu */}
                <div className={`relative z-10 w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-gradient-to-b from-white via-slate-50 to-slate-100 flex items-center justify-center border-2 border-white transition-all duration-500 ${
                  isCenterHovered
                    ? 'shadow-[0_6px_18px_rgba(220,38,38,0.45),inset_0_2px_4px_rgba(255,255,255,1),inset_0_-2px_4px_rgba(220,38,38,0.25)] scale-105'
                    : 'shadow-[0_6px_16px_rgba(2,132,199,0.35),inset_0_2px_4px_rgba(255,255,255,1),inset_0_-2px_4px_rgba(14,165,233,0.15)]'
                }`}>
                  <PhoneCall className={`w-6 h-6 sm:w-6.5 sm:h-6.5 stroke-[2.6] drop-shadow-xs transition-all duration-500 ${
                    isCenterHovered ? 'text-[#dc2626] rotate-12 scale-110' : 'text-[#0284c7]'
                  }`} />
                </div>

                {/* Dairesel Yay Boyunca Yazılan Metinler (SVG textPath) */}
                <svg 
                  className="absolute inset-0 w-full h-full pointer-events-none" 
                  viewBox="0 0 200 200"
                  style={{ overflow: 'visible' }}
                >
                  <defs>
                    {/* Üst Dairesel Yay: EN UYGUN TEKLİF İÇİN */}
                    <path id="wheelTopArc" d="M 24 100 A 76 76 0 0 1 176 100" fill="none" />
                    {/* Alt Dairesel Yay: SİZİ ARAYALIM (Düzgün okuma yönü) */}
                    <path id="wheelBottomArc" d="M 20 100 A 80 80 0 0 0 180 100" fill="none" />
                  </defs>

                  {/* Üst Kavisli Metin */}
                  <text 
                    fill="#E0F2FE" 
                    fontSize="10.5" 
                    fontWeight="800" 
                    letterSpacing="2.4" 
                    style={{ 
                      filter: 'drop-shadow(0px 1px 2px rgba(0,0,0,0.65))',
                      fontFamily: "var(--font-zaman), var(--font-sans), 'Plus Jakarta Sans', sans-serif"
                    }}
                  >
                    <textPath href="#wheelTopArc" startOffset="50%" textAnchor="middle">
                      EN UYGUN TEKLİF İÇİN
                    </textPath>
                  </text>

                  {/* Alt Kavisli Metin: SİZİ ARAYALIM */}
                  <text 
                    fill="#FFFFFF" 
                    fontSize="20.5" 
                    fontWeight="900" 
                    letterSpacing="2.2" 
                    style={{ 
                      filter: 'drop-shadow(0px 2px 5px rgba(0,0,0,0.75))',
                      fontFamily: "var(--font-zaman), var(--font-sans), 'Plus Jakarta Sans', sans-serif"
                    }}
                  >
                    <textPath href="#wheelBottomArc" startOffset="50%" textAnchor="middle">
                      SİZİ ARAYALIM
                    </textPath>
                  </text>
                </svg>

              </div>
            </button>

          </div>
        </div>
      </div>

        {/* 5. SOL YÖN BUTONU (<) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleStep('prev');
          }}
          className="absolute -left-4 sm:-left-6 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white shadow-md shadow-slate-300/60 border border-slate-200 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 active:scale-95 flex items-center justify-center text-slate-600 transition-all z-30 group"
          aria-label="Önceki"
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
        </button>

        {/* 6. SAĞ YÖN BUTONU (>) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleStep('next');
          }}
          className="absolute -right-4 sm:-right-6 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white shadow-md shadow-slate-300/60 border border-slate-200 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 active:scale-95 flex items-center justify-center text-slate-600 transition-all z-30 group"
          aria-label="Sonraki"
        >
          <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
        </button>

      </div>

      {/* İLETİŞİM & KVKK ONAY FORMU MODALI */}
      <CallbackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultBranch="kasko"
      />
    </div>
  );
}
