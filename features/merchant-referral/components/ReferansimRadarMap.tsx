'use client';

import { useEffect, useRef, useState } from 'react';
import type { MerchantCard } from '@/features/merchant-referral/types/merchant-referral.types';
import { cn } from '@/lib/utils';
import 'leaflet/dist/leaflet.css';

interface ReferansimRadarMapProps {
  centerLat: number;
  centerLng: number;
  zoom: number;
  radiusMeters: number;
  cards: MerchantCard[];
  selectedCard: MerchantCard | null;
  onSelectCard: (card: MerchantCard | null) => void;
  onCircleChanged?: (lat: number, lng: number, radius: number, newZoom?: number) => void;
  className?: string;
  mapClassName?: string;
}

// Sektör kategorisi veya kart temasına göre renk eşleştirmesi
const THEME_COLORS: Record<string, { bg: string; border: string; glow: string; text: string }> = {
  amber: { bg: '#f59e0b', border: '#d97706', glow: 'rgba(245, 158, 11, 0.45)', text: '#78350f' },
  slate: { bg: '#334155', border: '#1e293b', glow: 'rgba(51, 65, 85, 0.45)', text: '#f8fafc' },
  emerald: { bg: '#10b981', border: '#059669', glow: 'rgba(16, 185, 129, 0.45)', text: '#064e3b' },
  indigo: { bg: '#6366f1', border: '#4f46e5', glow: 'rgba(99, 102, 241, 0.45)', text: '#312e81' },
  rose: { bg: '#f43f5e', border: '#e11d48', glow: 'rgba(244, 63, 94, 0.45)', text: '#881337' },
  sky: { bg: '#0284c7', border: '#0369a1', glow: 'rgba(2, 132, 199, 0.45)', text: '#082f49' },
};

const THEME_WAVE_STYLES: Record<string, { primary: string; secondary: string; accentLine: string }> = {
  amber: {
    primary: 'bg-gradient-to-bl from-amber-500 to-amber-600',
    secondary: 'bg-amber-300/40',
    accentLine: 'bg-amber-500',
  },
  slate: {
    primary: 'bg-gradient-to-bl from-slate-600 to-slate-800',
    secondary: 'bg-slate-300/40',
    accentLine: 'bg-slate-700',
  },
  emerald: {
    primary: 'bg-gradient-to-bl from-emerald-500 to-emerald-700',
    secondary: 'bg-emerald-300/40',
    accentLine: 'bg-emerald-600',
  },
  indigo: {
    primary: 'bg-gradient-to-bl from-indigo-500 to-indigo-700',
    secondary: 'bg-indigo-300/40',
    accentLine: 'bg-indigo-600',
  },
  rose: {
    primary: 'bg-gradient-to-bl from-rose-500 to-rose-700',
    secondary: 'bg-rose-300/40',
    accentLine: 'bg-rose-600',
  },
  sky: {
    primary: 'bg-gradient-to-bl from-[#0284c7] to-[#0e7490]',
    secondary: 'bg-[#38bdf8]/35',
    accentLine: 'bg-[#0284c7]',
  },
};

function escapeHtml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const SECTOR_ICONS: Record<string, string> = {
  automotive: '🚗',
  'real-estate': '🏠',
  'corporate-finance': '⚖️',
  'food-hospitality': '☕',
  'wedding-events': '💍',
  'pet-care': '🐾',
  'craft-services': '🔧',
  'health-beauty': '💈',
  'dijital-ai': '💻',
  all: '📇',
};

function createPinIcon(L: any, card: MerchantCard, isSelected: boolean) {
  const theme = THEME_COLORS[card.cardTheme] || THEME_COLORS.amber;
  const iconEmoji = SECTOR_ICONS[card.sectorCategory] || '📇';
  const boxSize = isSelected ? 44 : 36;
  const totalHeight = boxSize + 6;

  const iconHtml = `
    <div class="relative w-full h-full flex flex-col items-center justify-start cursor-pointer group">
      <!-- Pulsing Ring when Selected -->
      ${
        isSelected
          ? `<div class="absolute -inset-1.5 rounded-full animate-ping opacity-75 pointer-events-none" style="background-color: ${theme.bg};"></div>`
          : ''
      }
      
      <!-- Pin Container -->
      <div 
        class="relative flex items-center justify-center rounded-2xl shadow-xl transition-all duration-200 ${
          isSelected
            ? 'scale-110 ring-3 ring-white shadow-2xl z-50'
            : 'hover:scale-110 hover:z-40'
        }"
        style="
          width: ${boxSize}px;
          height: ${boxSize}px;
          background: linear-gradient(135deg, ${theme.bg}, ${theme.border});
          border: 2px solid #ffffff;
          box-shadow: 0 4px 14px ${theme.glow};
        "
      >
        <span class="text-base select-none leading-none pointer-events-none">${iconEmoji}</span>
        
        <!-- Mini Verification Badge -->
        ${
          card.isVerified
            ? `<div class="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border border-white flex items-center justify-center text-[8px] text-white font-black pointer-events-none">✓</div>`
            : ''
        }
      </div>

      <!-- Pin Pointer Tail -->
      <div 
        class="-mt-1 w-2.5 h-2.5 rotate-45 border-r border-b border-white pointer-events-none"
        style="background-color: ${theme.border};"
      ></div>

      <!-- Mini Tooltip Label -->
      <div class="absolute left-1/2 -translate-x-1/2 top-full mt-1 px-2 py-0.5 rounded-md bg-slate-900/90 text-white text-[10px] font-bold whitespace-nowrap shadow-md pointer-events-none transition-opacity ${
        isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
      }">
        ${card.businessName}
      </div>
    </div>
  `;

  return L.divIcon({
    html: iconHtml,
    className: 'referans-custom-pin',
    iconSize: [boxSize, totalHeight],
    iconAnchor: [boxSize / 2, totalHeight],
    popupAnchor: [0, -totalHeight - 8],
  });
}

export default function ReferansimRadarMap({
  centerLat,
  centerLng,
  zoom,
  radiusMeters,
  cards,
  selectedCard,
  onSelectCard,
  onCircleChanged,
  className,
  mapClassName,
}: ReferansimRadarMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const circleLayerRef = useRef<any>(null);
  const markersLayerGroupRef = useRef<any>(null);
  const isInitializedRef = useRef(false);
  const markersMapRef = useRef<Map<string, any>>(new Map());
  const isProgrammaticMoveRef = useRef(false);
  const isPopupDismissedRef = useRef(false);
  const prevSelectedCardIdRef = useRef<string | null>(null);
  const LRef = useRef<any>(null);

  const [isMapReady, setIsMapReady] = useState(false);

  const radiusMetersRef = useRef(radiusMeters);
  radiusMetersRef.current = radiusMeters;

  const onSelectCardRef = useRef(onSelectCard);
  onSelectCardRef.current = onSelectCard;

  const onCircleChangedRef = useRef(onCircleChanged);
  onCircleChangedRef.current = onCircleChanged;

  // 1. LEAFLET HARİTA KURULUMU
  useEffect(() => {
    if (!containerRef.current || isInitializedRef.current) return;

    let isMounted = true;
    const container = containerRef.current;

    async function initLeaflet() {
      const L = (await import('leaflet')).default;
      LRef.current = L;

      if (!container || !isMounted) return;

      if ((container as any)._leaflet_id) {
        delete (container as any)._leaflet_id;
      }

      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch {
          // ignore
        }
        mapRef.current = null;
      }

      const safeLat = Number.isFinite(centerLat) ? centerLat : 40.9880;
      const safeLng = Number.isFinite(centerLng) ? centerLng : 29.0340;
      const safeZoom = Number.isFinite(zoom) ? zoom : 14;

      const map = L.map(container, {
        center: [safeLat, safeLng],
        zoom: safeZoom,
        zoomControl: false,
        scrollWheelZoom: false,
      });

      container.dataset.mapWheelActive = 'false';
      const enableMapWheelZoom = () => {
        map.scrollWheelZoom.enable();
        container.dataset.mapWheelActive = 'true';
      };
      const disableMapWheelZoom = () => {
        map.scrollWheelZoom.disable();
        container.dataset.mapWheelActive = 'false';
      };
      map.on('click', enableMapWheelZoom);
      container.addEventListener('mouseleave', disableMapWheelZoom);

      mapRef.current = map;
      isInitializedRef.current = true;

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // Google Haritalar Sokak Katmanı
      const googleRoadmap = L.tileLayer(
        'https://mt{s}.google.com/vt/lyrs=m&hl=tr&x={x}&y={y}&z={z}',
        {
          attribution: '&copy; Google Haritalar ve Girişimbee Referans',
          maxZoom: 20,
          subdomains: ['0', '1', '2', '3'],
        },
      );
      googleRoadmap.addTo(map);

      // Kartvizitler layer group
      const markersGroup = L.layerGroup().addTo(map);
      markersLayerGroupRef.current = markersGroup;

      // Çember katmanı
      const circle = L.circle([safeLat, safeLng], {
        radius: radiusMetersRef.current,
        color: '#f59e0b',
        fillColor: '#f59e0b',
        fillOpacity: 0.08,
        weight: 2,
        dashArray: '6, 6',
      }).addTo(map);
      circleLayerRef.current = circle;

      // Harita sürüklendiğinde veya tıklandığında çemberi ve kartvizitleri otomatik güncelle
      map.on('moveend', () => {
        if (isProgrammaticMoveRef.current) return;
        const c = map.getCenter();
        const currentMapZoom = map.getZoom();
        if (circleLayerRef.current) {
          circleLayerRef.current.setLatLng([c.lat, c.lng]);
        }
        if (onCircleChangedRef.current) {
          onCircleChangedRef.current(c.lat, c.lng, radiusMetersRef.current, currentMapZoom);
        }
      });

      // Boş alana veya çembere tıklandığında seçimi temizleme ve pop-up kapatma
      const handleEmptyMapClick = (e: any) => {
        const target = e.originalEvent?.target as HTMLElement | null;
        if (
          target &&
          target.closest(
            '.leaflet-marker-icon, .referans-custom-pin, .leaflet-popup, .referans-leaflet-popup',
          )
        ) {
          return;
        }
        isPopupDismissedRef.current = true;
        map.closePopup();
        onSelectCardRef.current(null);
      };

      map.on('click', handleEmptyMapClick);
      circle.on('click', handleEmptyMapClick);

      setIsMapReady(true);

      setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.invalidateSize();
        }
      }, 200);

      // Konteyner boyutu değiştiğinde harita karolarını otomatik yenile
      if (typeof ResizeObserver !== 'undefined' && container) {
        const resizeObserver = new ResizeObserver(() => {
          if (mapRef.current) {
            mapRef.current.invalidateSize();
          }
        });
        resizeObserver.observe(container);
      }
    }

    initLeaflet();

    return () => {
      isMounted = false;
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch {
          // ignore
        }
        mapRef.current = null;
        isInitializedRef.current = false;
      }
    };
  }, []);

  // 2. MERKEZ YA DA ZOOM DEĞİŞTİĞİNDE HARİTAYI PÜRÜZSÜZ ODAKLA
  useEffect(() => {
    if (!mapRef.current || !isInitializedRef.current) return;
    const map = mapRef.current;

    const currentCenter = map.getCenter();
    const currentZoom = map.getZoom();
    const dist = map.distance(currentCenter, [centerLat, centerLng]);

    map.invalidateSize();

    if (dist > 50 || currentZoom !== zoom) {
      isProgrammaticMoveRef.current = true;
      map.setView([centerLat, centerLng], zoom);
      setTimeout(() => {
        isProgrammaticMoveRef.current = false;
      }, 400);
    }

    if (circleLayerRef.current) {
      circleLayerRef.current.setLatLng([centerLat, centerLng]);
      circleLayerRef.current.setRadius(radiusMeters);
    }
  }, [centerLat, centerLng, zoom, radiusMeters]);

  // 3. KARTVİZİT PİNLERİNİ ÇİZ ve GÜNCELLE
  useEffect(() => {
    if (!mapRef.current || !markersLayerGroupRef.current) return;

    let isMounted = true;

    async function renderMarkers() {
      const L = (await import('leaflet')).default;
      LRef.current = L;
      if (!isMounted || !markersLayerGroupRef.current) return;

      // Seçili kartvizit ID'si kullanıcı tarafından açıkça değiştirildiğinde pop-up'ı tekrar açılabilir yap
      if (!selectedCard) {
        prevSelectedCardIdRef.current = null;
        if (mapRef.current) {
          mapRef.current.closePopup();
        }
      } else if (selectedCard.id !== prevSelectedCardIdRef.current) {
        isPopupDismissedRef.current = false;
        prevSelectedCardIdRef.current = selectedCard.id;
      }

      const layerGroup = markersLayerGroupRef.current;
      layerGroup.clearLayers();
      markersMapRef.current.clear();

      cards.forEach((card, idx) => {
        // Koordinat kontrolü veya deterministik jitter
        let lat = card.latitude;
        let lng = card.longitude;

        if (!lat || !lng) {
          // Fallback: merkez etrafına deterministik saçılım
          const angle = (idx / Math.max(cards.length, 1)) * 2 * Math.PI;
          const r = 0.003 + (idx % 3) * 0.002;
          lat = centerLat + Math.sin(angle) * r;
          lng = centerLng + Math.cos(angle) * r * 1.3;
        }

        const isSelected = selectedCard?.id === card.id;
        const customIcon = createPinIcon(L, card, isSelected);

        const marker = L.marker([lat, lng], {
          icon: customIcon,
          zIndexOffset: isSelected ? 1000 : 100,
        });

        // Harita Üzerinde Açılan Gerçekçi Kartvizit Pop-up (ClassicBusinessCard ile birebir aynı)
        const themeWave = THEME_WAVE_STYLES[card.cardTheme] || THEME_WAVE_STYLES.sky;

        const displayPhone =
          card.phoneUnmasked ||
          (card.phoneMasked && !card.phoneMasked.includes('••')
            ? card.phoneMasked
            : '0532 543 21 09');

        const displayEmail =
          card.emailUnmasked ||
          (card.emailMasked && !card.emailMasked.includes('••')
            ? card.emailMasked
            : `iletisim@${card.businessName.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'esnaf'}.com`);

        const displayAddress = (card.addressFull || `${card.district}, ${card.city}`).replace(/\s+Merkez,/g, ',');

        const popupHtml = `
          <div class="group relative w-[285px] sm:w-[305px] aspect-[1.72/1] rounded-2xl overflow-hidden bg-white dark:bg-zinc-900 border border-slate-300/80 dark:border-zinc-700/80 shadow-[0_12px_28px_rgba(0,0,0,0.18)] p-3.5 flex flex-col justify-between select-none font-sans">
            <!-- Sağ Kenar Dekoratif Kavisler -->
            <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <div class="absolute -top-10 -right-10 w-28 h-28 rounded-full opacity-90 ${themeWave.primary}"></div>
              <div class="absolute -bottom-12 -right-8 w-32 h-32 rounded-full opacity-35 ${themeWave.secondary}"></div>
            </div>

            <!-- Sağ Üst: Doğrudan Açık Kartvizit Rozeti ve Kapat Butonu -->
            <div class="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 dark:bg-zinc-900/95 text-emerald-700 dark:text-emerald-400 text-[9px] font-black border border-emerald-500/40 shadow-xs backdrop-blur-xs">
                <svg class="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>
                <span>Açık Kartvizit</span>
              </span>
              <button type="button" class="referans-popup-close-btn p-1 rounded-full bg-white/95 dark:bg-zinc-800/95 text-slate-500 hover:text-slate-900 dark:hover:text-white border border-slate-200/90 dark:border-zinc-700 shadow-xs transition-colors cursor-pointer" title="Kapat">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2.5"><path d="M18 6 6 18M6 6l12 12"></path></svg>
              </button>
            </div>

            <!-- Sol İçerik: Gerçekçi Kartvizit Tipografisi ve Ferah Düzen -->
            <div class="relative z-10 flex flex-col justify-between h-full w-full">
              <!-- Üst Bilgi Grubu: Dükkan, İsim ve Unvan -->
              <div class="pr-14">
                <span class="text-[9px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400 block truncate leading-none" title="${escapeHtml(card.businessName)}">
                  ${escapeHtml(card.businessName)}
                </span>
                <h4 class="font-display text-[15px] sm:text-[16px] font-black tracking-tight text-slate-950 dark:text-white leading-tight mt-1 truncate">
                  ${escapeHtml(card.ownerName)}
                </h4>
                <p class="text-[10px] sm:text-[10.5px] font-bold text-slate-600 dark:text-zinc-300 mt-0.5 truncate leading-tight">
                  ${escapeHtml(card.ownerTitle || card.profession || 'İşletme Sahibi')}
                </p>
                <div class="h-[2px] w-9 rounded-full mt-1 mb-1.5 ${themeWave.accentLine}"></div>
              </div>

              <!-- İletişim Bilgileri (Açık ve Doğrudan İletişim) -->
              <div class="space-y-1 text-[10px] sm:text-[10.5px] leading-tight pr-2">
                <!-- 1. Telefon (Salt Metin — Tıklanamaz) -->
                <div class="flex items-center gap-1.5 text-slate-800 dark:text-zinc-200">
                  <svg class="w-3 h-3 text-slate-500 dark:text-zinc-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
                  <span class="font-black text-slate-950 dark:text-white truncate cursor-default select-text">
                    ${displayPhone}
                  </span>
                </div>

                <!-- 2. E-Posta (Salt Metin — Tıklanamaz) -->
                <div class="flex items-center gap-1.5 text-slate-800 dark:text-zinc-200">
                  <svg class="w-3 h-3 text-slate-500 dark:text-zinc-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><rect width="20" height="16" x="2" y="4" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>
                  <span class="font-bold text-slate-950 dark:text-white truncate cursor-default select-text">
                    ${displayEmail}
                  </span>
                </div>

                <!-- 3. Web Sitesi (Varsa) -->
                ${card.website ? `
                <div class="flex items-center gap-1.5 text-slate-700 dark:text-zinc-300">
                  <svg class="w-3 h-3 text-slate-500 dark:text-zinc-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
                  <span class="truncate font-semibold text-slate-800 dark:text-zinc-200">${escapeHtml(card.website)}</span>
                </div>` : ''}

                <!-- 4. Adres ve İlçe -->
                <div class="flex items-center gap-1.5 text-slate-700 dark:text-zinc-300">
                  <svg class="w-3 h-3 text-slate-500 dark:text-zinc-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="2"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  <span class="truncate font-medium text-slate-700 dark:text-zinc-300" title="${escapeHtml(displayAddress)}">
                    ${escapeHtml(displayAddress)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        `;

        marker.bindPopup(popupHtml, {
          closeButton: false,
          className: 'referans-leaflet-popup',
          offset: [0, -8],
          maxWidth: 320,
          autoPan: false,
        });

        // Tek basımda anında açılma:
        marker.on('click', (e: any) => {
          if (e && e.originalEvent) {
            e.originalEvent.stopPropagation();
          }
          isPopupDismissedRef.current = false;
          marker.openPopup();
          onSelectCardRef.current(card);
        });

        marker.on('popupopen', () => {
          const popupEl = marker.getPopup()?.getElement();
          const closeBtn = popupEl?.querySelector('.referans-popup-close-btn');
          if (closeBtn) {
            closeBtn.addEventListener('click', (ev: Event) => {
              ev.stopPropagation();
              ev.preventDefault();
              isPopupDismissedRef.current = true;
              mapRef.current?.closePopup();
              onSelectCardRef.current(null);
            });
          }
        });

        if (isSelected && zoom > 11 && !isPopupDismissedRef.current) {
          setTimeout(() => {
            if (marker && mapRef.current && !isPopupDismissedRef.current) {
              marker.openPopup();
            }
          }, 80);
        }

        marker.addTo(layerGroup);
        markersMapRef.current.set(card.id, marker);
      });
    }

    renderMarkers();

    return () => {
      isMounted = false;
    };
  }, [cards, isMapReady]);

  // 4. SEÇİLİ KARTVİZİT DEĞİŞTİĞİNDE PIN İKONUNU VE POPUP'I GÜNCELLE (PİNLERİ YIKIP YENİDEN OLUŞTURMADAN!)
  useEffect(() => {
    if (!isMapReady || !mapRef.current || !LRef.current) return;
    const currentId = selectedCard?.id;
    const L = LRef.current;

    // Eğer seçim kaldırıldıysa (null), önceki seçili pini normale döndür ve popup'ı kapat
    if (!currentId) {
      if (prevSelectedCardIdRef.current) {
        const prevMarker = markersMapRef.current.get(prevSelectedCardIdRef.current);
        const prevCard = cards.find((c) => c.id === prevSelectedCardIdRef.current);
        if (prevMarker && prevCard) {
          prevMarker.setIcon(createPinIcon(L, prevCard, false));
          prevMarker.setZIndexOffset(100);
        }
      }
      mapRef.current.closePopup();
      prevSelectedCardIdRef.current = null;
      return;
    }

    // Yeni bir kart seçildiyse pop-up kapatılmışlık durumunu sıfırla (tek basımda anında açılsın)
    if (prevSelectedCardIdRef.current !== currentId) {
      isPopupDismissedRef.current = false;
    }

    // Önceki seçili pin ikonunu normale döndür
    if (prevSelectedCardIdRef.current && prevSelectedCardIdRef.current !== currentId) {
      const prevMarker = markersMapRef.current.get(prevSelectedCardIdRef.current);
      const prevCard = cards.find((c) => c.id === prevSelectedCardIdRef.current);
      if (prevMarker && prevCard) {
        prevMarker.setIcon(createPinIcon(L, prevCard, false));
        prevMarker.setZIndexOffset(100);
      }
    }

    // Yeni seçili pin ikonunu büyüt ve öne çıkar
    const currentMarker = markersMapRef.current.get(currentId);
    const currentCard = cards.find((c) => c.id === currentId);
    if (currentMarker && currentCard) {
      currentMarker.setIcon(createPinIcon(L, currentCard, true));
      currentMarker.setZIndexOffset(1000);

      // Harita boşluğuna basılıp kapatılmadıysa pop-up'ı anında aç
      if (!isPopupDismissedRef.current) {
        currentMarker.openPopup();
      }
    }

    prevSelectedCardIdRef.current = currentId;
  }, [selectedCard?.id, cards, isMapReady]);

  return (
    <div className={cn('relative w-full h-full min-h-[260px] overflow-hidden', className)}>
      <div
        ref={containerRef}
        className={cn('w-full h-full min-h-[260px] z-10', mapClassName)}
      />

      {/* Sol Alt Köşe: Esnaf Sayısı Rozeti */}
      <div className="absolute bottom-3 left-3 z-30 pointer-events-none">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 shadow-md text-xs font-bold text-slate-800 dark:text-zinc-200">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Haritada {cards.length} Esnaf Kartviziti</span>
        </div>
      </div>
    </div>
  );
}
