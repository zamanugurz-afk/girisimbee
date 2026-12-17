'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useGuidedTour } from '@/features/common/guided-tour/use-guided-tour';
import { GuidedTourHint } from '@/features/common/guided-tour/GuidedTourHint';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { 
  Radar, 
  Compass, 
  MapPin, 
  Users, 
  TrendingUp, 
  Flame, 
  ArrowRight, 
  Sparkles, 
  Search,
  Layers,
  Building2,
  CheckCircle2,
  Store,
  Users2,
  Navigation,
  Loader2,
  X,
  Target
} from 'lucide-react';
import type {
  QuickLocationPreset,
  RadarCategoryKey,
  RadarSpatialResponse,
  CompetitorPoi,
} from '@/types/radar.types';
import {
  RADAR_CATEGORIES,
  QUICK_LOCATION_PRESETS,
  RADAR_DEFAULT_CENTER,
  RADAR_DEFAULT_RADIUS_METERS,
  TURKEY_POPULAR_DISTRICTS,
  type LocationSearchResult,
} from '@/features/radar/config/radar.config';
import { resolveDemographicProfile } from '@/features/radar/lib/spatial-calculator';
import { TURKEY_CITY_RENTAL_RATES } from '@/features/business-setup/data/district-rental-rates';
import {
  TURKEY_CITY_DISTRICTS,
  getDistrictGeoCenter,
} from '@/features/merchant-referral/data/merchant-referral-catalog';
import {
  getAllDistrictsForCity,
  searchAllTurkeyDistricts,
} from '@/features/shared/constants/turkey-geo-centers';
import { Button } from '@/components/ui/button';
import { useUnifiedCockpit } from '@/features/common/context/UnifiedCockpitContext';
import {
  mapBusinessSectorToRadarCategory,
  mapRadarCategoryToBusinessSector,
} from '@/features/common/cockpit-sector-sync';
import { cn } from '@/lib/utils';
import { GC_PAGE_CONTAINER_CLASS, GC_COCKPIT_CARD_HEIGHT_CLASS } from './layout-scale.config';

// Dynamic SSR-safe Leaflet Map
const InvestmentRadarMap = dynamic(
  () => import('@/components/radar/InvestmentRadarMap'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[460px] lg:min-h-[540px] w-full flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-100/70 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
          <Compass className="h-6 w-6 animate-spin" />
        </div>
        <p className="mt-3 text-xs font-semibold text-muted-foreground">
          Mekânsal Radar Haritası Yükleniyor...
        </p>
      </div>
    ),
  },
);

const RADIUS_OPTIONS = [
  { label: '250m', value: 250 },
  { label: '500m', value: 500 },
  { label: '1km', value: 1000 },
  { label: '2km', value: 2000 },
  { label: '3km', value: 3000 },
  { label: '5km', value: 5000 },
];

function normalizeTrText(str: string): string {
  return (str || '')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .replace(/Ğ/g, 'g')
    .replace(/Ü/g, 'u')
    .replace(/Ş/g, 's')
    .replace(/Ö/g, 'o')
    .replace(/Ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/ı/g, 'i')
    .toLowerCase()
    .trim();
}

const CLIENT_RADAR_CACHE = new Map<string, RadarSpatialResponse>();

export function HomeInvestmentRadarSection({ embedded = false }: { embedded?: boolean } = {}) {
  const {
    selectedCity,
    setSelectedCity,
    selectedDistrict,
    setSelectedDistrict,
    selectedSectorId,
    setSelectedSectorId,
    sectorSelectionVersion,
    locationSelectionVersion,
    setSynchronizedSelection,
  } = useUnifiedCockpit();

  const [selectedCategories, setSelectedCategories] = useState<RadarCategoryKey[]>([]);
  const [centerLat, setCenterLat] = useState<number>(RADAR_DEFAULT_CENTER.lat);
  const [centerLng, setCenterLng] = useState<number>(RADAR_DEFAULT_CENTER.lng);
  const [zoom, setZoom] = useState<number>(RADAR_DEFAULT_CENTER.zoom);
  const [radiusMeters, setRadiusMeters] = useState<number>(RADAR_DEFAULT_RADIUS_METERS);
  const [activeLocationTitle, setActiveLocationTitle] = useState<string>('İstanbul — Kadıköy / Moda');

  // Location search states
  const [locationSearchQuery, setLocationSearchQuery] = useState('');
  const [locationSearchResults, setLocationSearchResults] = useState<LocationSearchResult[]>([]);
  const [isSearchingLocation, setIsSearchingLocation] = useState(false);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);

  // Category search states
  const [categorySearchQuery, setCategorySearchQuery] = useState('');
  const [selectedPoi, setSelectedPoi] = useState<CompetitorPoi | null>(null);

  const [radarData, setRadarData] = useState<RadarSpatialResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isLocatingUser, setIsLocatingUser] = useState(false);
  const [isReportBtnPulsing, setIsReportBtnPulsing] = useState(false);
  const [locationTouched, setLocationTouched] = useState(false);
  const [categoryTouched, setCategoryTouched] = useState(false);
  const [radiusTouched, setRadiusTouched] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const isInitialMount = useRef(true);
  const hasTriggeredFirstPulse = useRef(false);
  const userHasSelectedLocationRef = useRef(false);
  const lastSyncedSectorVersionRef = useRef<number>(0);
  const lastSyncedLocationVersionRef = useRef<number>(0);
  const lastEmittedSectorIdRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const locationSearchDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const locationDropdownRef = useRef<HTMLDivElement>(null);

  // İş Kurma Asistanı / Resmi Başvuru / Hibe sekmelerinden gelen sektör seçimini haritaya uygula
  useEffect(() => {
    if (
      sectorSelectionVersion === 0 ||
      sectorSelectionVersion === lastSyncedSectorVersionRef.current
    ) {
      return;
    }
    lastSyncedSectorVersionRef.current = sectorSelectionVersion;
    if (lastEmittedSectorIdRef.current === selectedSectorId) {
      lastEmittedSectorIdRef.current = null;
      return;
    }
    const mappedRadarKey = mapBusinessSectorToRadarCategory(selectedSectorId);
    if (mappedRadarKey) {
      setSelectedPoi(null);
      setSelectedCategories([mappedRadarKey]);
    }
  }, [selectedSectorId, sectorSelectionVersion]);

  // Diğer sekmelerden gelen İl / İlçe değişikliğini haritaya yansıt
  useEffect(() => {
    if (
      locationSelectionVersion === 0 ||
      locationSelectionVersion === lastSyncedLocationVersionRef.current
    ) {
      return;
    }
    lastSyncedLocationVersionRef.current = locationSelectionVersion;
    userHasSelectedLocationRef.current = true;
    const geo = getDistrictGeoCenter(selectedCity, selectedDistrict);
    setCenterLat(geo.lat);
    setCenterLng(geo.lng);
    setZoom(geo.zoom || 14);
    setActiveLocationTitle(`${selectedCity} — ${selectedDistrict}`);
  }, [selectedCity, selectedDistrict, locationSelectionVersion]);

  // 81 İl ve 973 Resmi İlçe Seçici Verileri (Diğer Tüm Kokpit Sekmeleri ile Birebir Uyumlu)
  const cityOptions = useMemo(() => Object.keys(TURKEY_CITY_RENTAL_RATES), []);
  const districtOptions = useMemo(() => {
    return getAllDistrictsForCity(selectedCity);
  }, [selectedCity]);

  // Seçili İl ve İlçeye Göre Popüler Lokasyon / Mahalle Önerileri
  const popularLocationsForSelection = useMemo<LocationSearchResult[]>(() => {
    const normCity = normalizeTrText(selectedCity);
    const normDistrict = normalizeTrText(selectedDistrict);

    const exactDistrictMatches = TURKEY_POPULAR_DISTRICTS.filter(
      (loc) =>
        normalizeTrText(loc.city || '') === normCity &&
        normalizeTrText(loc.district || '') === normDistrict,
    );

    const sameCityMatches = TURKEY_POPULAR_DISTRICTS.filter(
      (loc) =>
        normalizeTrText(loc.city || '') === normCity &&
        normalizeTrText(loc.district || '') !== normDistrict,
    );

    const combined: LocationSearchResult[] = [];
    const seen = new Set<string>();

    for (const loc of [...exactDistrictMatches, ...sameCityMatches]) {
      const key = normalizeTrText(loc.name);
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(loc);
      }
      if (combined.length >= 6) break;
    }

    // Eğer seçili il/ilçe için 6'dan az popüler kayıt varsa ilin diğer ilçelerini ekle
    if (combined.length < 6) {
      for (const dist of districtOptions) {
        const name = `${selectedCity}, ${dist} — İlçe Merkezi`;
        const key = normalizeTrText(`${selectedCity}, ${dist}`);
        const alreadyHasDistrict = combined.some(
          (item) => normalizeTrText(item.district || '') === normalizeTrText(dist),
        );
        if (!alreadyHasDistrict && !seen.has(key)) {
          seen.add(key);
          const geo = getDistrictGeoCenter(selectedCity, dist);
          combined.push({
            id: `dist-${normCity}-${normalizeTrText(dist)}`,
            name,
            lat: geo.lat,
            lng: geo.lng,
            city: selectedCity,
            district: dist,
            isDistrictWide: true,
          });
        }
        if (combined.length >= 6) break;
      }
    }

    return combined.slice(0, 6);
  }, [selectedCity, selectedDistrict, districtOptions]);

  const handleCitySelectChange = (city: string) => {
    userHasSelectedLocationRef.current = true;
    const nextDistricts = getAllDistrictsForCity(city);
    const firstDistrict = nextDistricts[0] || 'Merkez';
    setSynchronizedSelection({ city, district: firstDistrict });
    const geo = getDistrictGeoCenter(city, firstDistrict);
    setCenterLat(geo.lat);
    setCenterLng(geo.lng);
    setZoom(geo.zoom || 14);
    setActiveLocationTitle(`${city} — ${firstDistrict}`);
    setLocationSearchQuery('');
    setIsLocationDropdownOpen(false);
  };

  const handleDistrictSelectChange = (district: string) => {
    userHasSelectedLocationRef.current = true;
    setSelectedDistrict(district);
    const geo = getDistrictGeoCenter(selectedCity, district);
    setCenterLat(geo.lat);
    setCenterLng(geo.lng);
    setZoom(geo.zoom || 14);
    setActiveLocationTitle(`${selectedCity} — ${district}`);
    setLocationSearchQuery('');
    setIsLocationDropdownOpen(false);
  };

  // Sadece İLK seçimde (harita veya sol menüden ilk kez işlem yapıldığında) 10 saniye yanıp sönme efekti
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (!hasTriggeredFirstPulse.current) {
      hasTriggeredFirstPulse.current = true;
      setIsReportBtnPulsing(true);
      const timer = setTimeout(() => {
        setIsReportBtnPulsing(false);
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [selectedCategories, centerLat, centerLng, radiusMeters]);

  // Click outside and Escape key listener to close location dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (
        locationDropdownRef.current &&
        !locationDropdownRef.current.contains(event.target as Node)
      ) {
        setIsLocationDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsLocationDropdownOpen(false);
      }
    };

    if (isLocationDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLocationDropdownOpen]);

  // Helper to fetch IP-based location from server (only for explicit locate or untouched initial mount)
  const fetchIpLocation = async (respectUserSelection = false) => {
    try {
      const res = await fetch('/api/radar/user-location');
      if (respectUserSelection && userHasSelectedLocationRef.current) {
        return false;
      }
      if (res.ok) {
        const data = await res.json();
        if (respectUserSelection && userHasSelectedLocationRef.current) {
          return false;
        }
        if (data && data.lat && data.lng) {
          setCenterLat(data.lat);
          setCenterLng(data.lng);
          setZoom(15);
          if (data.locationTitle) {
            setActiveLocationTitle(data.locationTitle);
          }
          return true;
        }
      }
    } catch {
      // ignore
    }
    return false;
  };

  // 1. AUTO IP ve BROWSER GEOLOCATION ON MOUNT (asla kullanıcının manuel seçiminin üzerine yazmaz)
  useEffect(() => {
    let isMounted = true;

    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (!isMounted || userHasSelectedLocationRef.current) return;
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setCenterLat(lat);
          setCenterLng(lng);
          setZoom(15);
          setActiveLocationTitle('Mevcut Konumunuz');
        },
        async () => {
          // If browser GPS permission denied/ignored, seamlessly load from IP location ONLY if user has not picked a location yet!
          if (!isMounted || userHasSelectedLocationRef.current) return;
          await fetchIpLocation(true);
        },
        { timeout: 3500, maximumAge: 60000 },
      );
    } else {
      void fetchIpLocation(true);
    }

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. LOCATION SEARCH AUTOCOMPLETE (81 İl + 973 Resmi İlçe + Semtler + Nominatim)
  useEffect(() => {
    if (!locationSearchQuery.trim()) {
      setLocationSearchResults([]);
      setIsSearchingLocation(false);
      return;
    }

    if (locationSearchDebounceRef.current) {
      clearTimeout(locationSearchDebounceRef.current);
    }

    locationSearchDebounceRef.current = setTimeout(async () => {
      setIsSearchingLocation(true);
      try {
        const normQ = normalizeTrText(locationSearchQuery);
        const allDistrictHits: LocationSearchResult[] = searchAllTurkeyDistricts(locationSearchQuery, 6).map(
          (hit) => ({
            name: hit.name,
            lat: hit.lat,
            lng: hit.lng,
            city: hit.city,
            district: hit.district,
            isDistrictWide: hit.isDistrictWide,
          }),
        );
        const popularMatches = TURKEY_POPULAR_DISTRICTS.filter((d) =>
          normalizeTrText(d.name).includes(normQ),
        );

        const normCity = normalizeTrText(selectedCity);
        const normDistrict = normalizeTrText(selectedDistrict);

        const localMerged: LocationSearchResult[] = [];
        const seenNames = new Set<string>();
        for (const item of [...allDistrictHits, ...popularMatches]) {
          const key = normalizeTrText(item.name);
          if (!seenNames.has(key)) {
            seenNames.add(key);
            localMerged.push(item);
          }
        }

        // Seçili il ve ilçe eşleşmelerini arama sonuçlarında en üste al
        localMerged.sort((a, b) => {
          const aScore =
            (normalizeTrText(a.city || '') === normCity ? 2 : 0) +
            (normalizeTrText(a.district || '') === normDistrict ? 4 : 0);
          const bScore =
            (normalizeTrText(b.city || '') === normCity ? 2 : 0) +
            (normalizeTrText(b.district || '') === normDistrict ? 4 : 0);
          return bScore - aScore;
        });

        // Önce anında yerel 973 ilçe sonuçlarını göster; yetersizse Nominatim ile zenginleştir
        let formattedGeo: LocationSearchResult[] = [];
        if (localMerged.length < 4) {
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/search?format=json&countrycodes=tr&limit=4&q=${encodeURIComponent(
                locationSearchQuery,
              )}`,
              { headers: { 'Accept-Language': 'tr' } },
            );
            if (res.ok) {
              const geoResults = await res.json();
              formattedGeo = geoResults.map((item: any) => ({
                name: item.display_name.split(',').slice(0, 3).join(', '),
                lat: parseFloat(item.lat),
                lng: parseFloat(item.lon),
                isDistrictWide: item.type === 'administrative' || item.type === 'city',
              }));
            }
          } catch {
            // Yerel 973 ilçe sonuçları yeterlidir
          }
        }

        const merged = [...localMerged, ...formattedGeo].slice(0, 8);
        setLocationSearchResults(merged);
      } catch (e) {
        console.error('Location search failed', e);
      } finally {
        setIsSearchingLocation(false);
      }
    }, 220);

    return () => {
      if (locationSearchDebounceRef.current) clearTimeout(locationSearchDebounceRef.current);
    };
  }, [locationSearchQuery, selectedCity, selectedDistrict]);

  // 3. FETCH SPATIAL INTELLIGENCE (Supports Single or Dual Category Parallel Query)
  const fetchSpatialData = useCallback(
    async (lat: number, lng: number, radius: number, categories: RadarCategoryKey[], locName?: string) => {
      const roundedLat = Math.round(lat * 1000) / 1000;
      const roundedLng = Math.round(lng * 1000) / 1000;
      const catKeyStr = categories.length === 0 ? 'all' : [...categories].sort().join(',');
      const cacheKey = `${roundedLat}-${roundedLng}-${radius}-${catKeyStr}`;
      const masterKey = `${roundedLat}-${roundedLng}-${radius}-all`;

      const cached = CLIENT_RADAR_CACHE.get(cacheKey);
      if (cached) {
        setRadarData(cached);
        setIsLoading(false);
        return;
      }

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setError(null);

      try {
        const queryParams = new URLSearchParams({
          lat: lat.toString(),
          lng: lng.toString(),
          radius: radius.toString(),
          category: catKeyStr,
          ...(locName ? { locationName: locName } : {}),
        });

        const res = await fetch(`/api/radar/spatial-query?${queryParams.toString()}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error('Mekânsal sorgu yanıt vermedi');
        }

        const json = await res.json();
        if (json.ok && json.data) {
          CLIENT_RADAR_CACHE.set(cacheKey, json.data);
          if (catKeyStr === 'all') {
            CLIENT_RADAR_CACHE.set(masterKey, json.data);
          }
          setRadarData(json.data);
        } else {
          throw new Error(json.error || 'Veri alınamadı');
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          console.error('[radar-home] Fetch error:', err);
          setError(err.message || 'Mekânsal analiz yüklenemedi.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // Trigger query on parameter changes
  useEffect(() => {
    fetchSpatialData(
      centerLat,
      centerLng,
      radiusMeters,
      selectedCategories,
      activeLocationTitle,
    );
  }, [centerLat, centerLng, radiusMeters, selectedCategories, activeLocationTitle, fetchSpatialData]);

  // Handle Category Toggle (Max 2 sectors selection)
  const handleCategoryToggle = (catKey: RadarCategoryKey) => {
    setCategoryTouched(true);
    setSelectedPoi(null);
    if (catKey === 'all') {
      setSelectedCategories([]);
      return;
    }

    const isAdding = !selectedCategories.includes(catKey);
    if (isAdding) {
      const mappedBusinessSectorId = mapRadarCategoryToBusinessSector(catKey);
      if (mappedBusinessSectorId && mappedBusinessSectorId !== selectedSectorId) {
        lastEmittedSectorIdRef.current = mappedBusinessSectorId;
        setSelectedSectorId(mappedBusinessSectorId);
      }
    }

    setSelectedCategories((prev) => {
      if (prev.includes(catKey)) {
        // Deselect
        return prev.filter((k) => k !== catKey);
      }
      if (prev.length >= 2) {
        // Replace 2nd category
        return [prev[0], catKey];
      }
      // Add as 2nd category
      return [...prev, catKey];
    });
  };

  // Handle Location Select
  const handleSelectLocationResult = (loc: LocationSearchResult) => {
    userHasSelectedLocationRef.current = true;
    if (loc.city && loc.district) {
      setSynchronizedSelection({ city: loc.city, district: loc.district });
    }
    setCenterLat(loc.lat);
    setCenterLng(loc.lng);
    if (loc.isDistrictWide || loc.name.includes('Tüm İlçe') || loc.name.includes('İlçe Geneli')) {
      setRadiusMeters(3000);
      setZoom(13);
    } else {
      setZoom(15);
    }
    setActiveLocationTitle(loc.name);
    setLocationSearchQuery('');
    setIsLocationDropdownOpen(false);
  };

  // Handle GPS / IP Locate Me button
  const handleFindMyLocation = async () => {
    setIsLocatingUser(true);
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setCenterLat(lat);
          setCenterLng(lng);
          setZoom(15);
          setActiveLocationTitle('Mevcut Konumunuz');
          setIsLocatingUser(false);
        },
        async () => {
          await fetchIpLocation();
          setIsLocatingUser(false);
        },
        { timeout: 5000 },
      );
    } else {
      await fetchIpLocation();
      setIsLocatingUser(false);
    }
  };

  // Handle Map circle dragging or clicking
  const handleCircleChanged = (lat: number, lng: number, radius: number) => {
    userHasSelectedLocationRef.current = true;
    setCenterLat(lat);
    setCenterLng(lng);
    setRadiusMeters(radius);

    // Look for nearby named district
    const closest = TURKEY_POPULAR_DISTRICTS.find(
      (d) => Math.abs(d.lat - lat) < 0.02 && Math.abs(d.lng - lng) < 0.02,
    );
    if (closest) {
      setActiveLocationTitle(closest.name);
    } else {
      // Async reverse geocoding to retrieve actual neighborhood/district
      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14`, {
        headers: { 'Accept-Language': 'tr' },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data && data.display_name) {
            const shortName = data.display_name.split(',').slice(0, 3).join(', ');
            setActiveLocationTitle(shortName);
          }
        })
        .catch(() => {
          setActiveLocationTitle(`Seçili Alan (${lat.toFixed(3)}, ${lng.toFixed(3)})`);
        });
    }
  };

  // Master area sector distribution across all categories (never collapses to 0 on single selection)
  const effectiveAvailableSectors = useMemo(() => {
    const roundedLat = Math.round(centerLat * 1000) / 1000;
    const roundedLng = Math.round(centerLng * 1000) / 1000;
    const masterKey = `${roundedLat}-${roundedLng}-${radiusMeters}-all`;
    const masterData = CLIENT_RADAR_CACHE.get(masterKey);
    const masterSectors = masterData?.availableSectors;
    const currentSectors = radarData?.availableSectors;

    const merged: Record<string, number> = { ...(masterSectors || {}) };
    if (currentSectors) {
      for (const [key, count] of Object.entries(currentSectors)) {
        if (count > (merged[key] ?? 0)) {
          merged[key] = count;
        } else if (merged[key] === undefined) {
          merged[key] = count;
        }
      }
    }
    return merged;
  }, [centerLat, centerLng, radiusMeters, radarData?.availableSectors]);

  // Dynamic Categories: Sorted with sectors present in circle first, then other popular sectors
  const displayedCategories = useMemo(() => {
    const allCategories = Object.values(RADAR_CATEGORIES);
    if (categorySearchQuery.trim()) {
      const q = normalizeTrText(categorySearchQuery);
      return allCategories.filter((c) =>
        normalizeTrText(c.label).includes(q) ||
        c.searchKeywords?.some((k) => normalizeTrText(k).includes(q))
      );
    }

    return [...allCategories].sort((a, b) => {
      const selIndexA = selectedCategories.indexOf(a.key);
      const selIndexB = selectedCategories.indexOf(b.key);
      if (selIndexA !== -1 && selIndexB === -1) return -1;
      if (selIndexA === -1 && selIndexB !== -1) return 1;
      if (selIndexA !== -1 && selIndexB !== -1) return selIndexA - selIndexB;

      const countA = effectiveAvailableSectors[a.key] ?? 0;
      const countB = effectiveAvailableSectors[b.key] ?? 0;
      if (countA !== countB) {
        return countB - countA;
      }
      if (a.isPopularTop8 && !b.isPopularTop8) return -1;
      if (!a.isPopularTop8 && b.isPopularTop8) return 1;
      return 0;
    });
  }, [categorySearchQuery, effectiveAvailableSectors, selectedCategories]);

  // Master area POIs across all categories for instant brand-level search (e.g. 'bim', 'şok', 'starbucks', 'komagene')
  const visibleCompetitors = useMemo(() => {
    const rawPois = radarData?.competitors ?? [];
    if (!categorySearchQuery.trim()) return rawPois;

    const q = normalizeTrText(categorySearchQuery);
    const roundedLat = Math.round(centerLat * 1000) / 1000;
    const roundedLng = Math.round(centerLng * 1000) / 1000;
    const masterKey = `${roundedLat}-${roundedLng}-${radiusMeters}-all`;
    const masterData = CLIENT_RADAR_CACHE.get(masterKey);
    const pool = (masterData?.competitors && masterData.competitors.length > rawPois.length)
      ? masterData.competitors
      : rawPois;

    return pool.filter((p) => {
      const name = normalizeTrText(p.name);
      const catLabel = normalizeTrText(p.categoryLabel);
      const catKey = normalizeTrText(p.category);
      const brand = normalizeTrText(p.brand || '');
      return name.includes(q) || catLabel.includes(q) || catKey.includes(q) || brand.includes(q);
    });
  }, [radarData?.competitors, categorySearchQuery, centerLat, centerLng, radiusMeters]);

  const totalAreaBusinesses = useMemo(() => {
    if (categorySearchQuery.trim()) {
      return visibleCompetitors.length;
    }
    const sum = Object.values(effectiveAvailableSectors).reduce((a, b) => a + b, 0);
    if (sum > 0) return sum;
    return radarData?.competitors.length ?? 0;
  }, [effectiveAvailableSectors, categorySearchQuery, visibleCompetitors, radarData?.competitors.length]);

  // Real-time dynamic demographic calculation based on exact coordinates and radius
  const demographicStats = useMemo(() => {
    return resolveDemographicProfile(centerLat, centerLng, radiusMeters, activeLocationTitle);
  }, [radiusMeters, activeLocationTitle, centerLat, centerLng]);

  const tour = useGuidedTour({
    tourId: 'lokasyon-radari',
    containerRef: sectionRef,
    enabled: true,
    steps: [
      { id: 'location', hint: 'İl/ilçe seç', done: locationTouched, autoAdvanceMs: 4500 },
      { id: 'sector', hint: 'Sektör seç', done: categoryTouched, sequenceLength: Math.min(6, displayedCategories.length) },
      { id: 'radius', hint: 'Yarıçapı ayarla', done: radiusTouched, sequenceLength: RADIUS_OPTIONS.length, autoAdvanceMs: 4500 },
      { id: 'score', hint: 'Bölgenin fırsat puanı burada', autoAdvanceMs: 5000 },
      { id: 'report', hint: 'Maliyeti hesapla', autoAdvanceMs: 8000 },
    ],
  });

  return (
    <section ref={sectionRef} id="radar-section" className={cn("relative mx-auto w-full px-5 lg:px-8", embedded ? "pt-3 pb-0" : "py-4 sm:py-6", GC_PAGE_CONTAINER_CLASS)}>
      {/* 2. ANA RADAR KOKPİTİ (3 ENTEGRE SÜTUN) */}
      <div className={cn("relative rounded-3xl border-2 border-slate-200/90 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 sm:p-5 lg:p-6 shadow-xl backdrop-blur-md overflow-hidden ring-1 ring-slate-100 dark:ring-white/5 flex flex-col", GC_COCKPIT_CARD_HEIGHT_CLASS)}>
        {/* Yumuşak Köşe Ambiyans Renk Geçişleri (Amber Sekme Rengi) */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />
        {/* Animated Loading Shimmer Bar */}
        {isLoading && (
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-400/20 via-amber-500 to-amber-400/20 animate-pulse z-30 shadow-[0_0_12px_rgba(245,158,11,0.8)]" />
        )}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:flex-1 lg:min-h-0">
          
          {/* ========================================================================= */}
          {/* A. SOL SÜTUN: LOKASYON SEÇİMİ & İŞ KOLLARI (~280px - lg:col-span-3)       */}
          {/* ========================================================================= */}
          <div className="lg:col-span-3 lg:min-h-0 flex flex-col justify-between gap-2.5 border-b lg:border-b-0 lg:border-r border-slate-200/70 dark:border-zinc-800/80 pb-5 lg:pb-0 lg:pr-5">
            <div className="lg:flex-1 lg:min-h-0 flex flex-col">
              {/* Lokasyon Seçimi: 81 İl / İlçe ve Canlı Adres Arama */}
              <div ref={locationDropdownRef} onChangeCapture={() => setLocationTouched(true)} className={cn("mb-3 space-y-1.5 relative rounded-xl", tour.hl('location'))}>
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex flex-wrap items-center justify-between gap-x-2 gap-y-1 whitespace-nowrap">
                  Kurulum Lokasyonu (81 İl)
                  <GuidedTourHint tour={tour} step="location" />
                </label>

                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    aria-label="İl Seçimi"
                    value={cityOptions.includes(selectedCity) ? selectedCity : 'İstanbul'}
                    onChange={(e) => handleCitySelectChange(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer"
                  >
                    {cityOptions.map((c) => (
                      <option key={c} value={c}>
                        {c} ({TURKEY_CITY_RENTAL_RATES[c]?.plate})
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="İlçe Seçimi"
                    value={districtOptions.includes(selectedDistrict) ? selectedDistrict : districtOptions[0]}
                    onChange={(e) => handleDistrictSelectChange(e.target.value)}
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer"
                  >
                    {districtOptions.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="relative flex items-center">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Adres veya mahalle ara (örn: Moda, Cadde)..."
                    value={locationSearchQuery}
                    onChange={(e) => {
                      setLocationSearchQuery(e.target.value);
                      setIsLocationDropdownOpen(true);
                    }}
                    onFocus={() => setIsLocationDropdownOpen(true)}
                    className="h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 pl-8 pr-8 text-xs font-semibold text-foreground placeholder:text-muted-foreground placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                  {locationSearchQuery ? (
                    <button
                      type="button"
                      onClick={() => {
                        setLocationSearchQuery('');
                        setIsLocationDropdownOpen(false);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleFindMyLocation}
                      title="Mevcut Konumumu Bul"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-amber-600 dark:text-amber-400 hover:scale-110 transition-transform"
                    >
                      {isLocatingUser ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Navigation className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}

                  {/* Canlı Lokasyon Arama Sonuçları Açılır Paneli (Input'un hemen altında) */}
                  {isLocationDropdownOpen && (
                    <div className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden max-h-60 overflow-y-auto">
                      {isSearchingLocation ? (
                        <div className="p-3 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                          <span>Konum aranıyor...</span>
                        </div>
                      ) : locationSearchResults.length > 0 ? (
                        <div className="p-1 space-y-0.5">
                          {locationSearchResults.map((loc) => (
                            <button
                              key={loc.id}
                              type="button"
                              onClick={() => handleSelectLocationResult(loc)}
                              className="w-full flex items-center gap-2 p-2 rounded-lg text-left text-xs hover:bg-amber-50 dark:hover:bg-zinc-800 transition-colors"
                            >
                              <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                              <span className="font-medium truncate text-slate-900 dark:text-zinc-100">
                                {loc.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : locationSearchQuery.trim() ? (
                        <div className="p-3 text-center text-xs text-muted-foreground">
                          Sonuç bulunamadı. Lütfen farklı bir ilçe/mahalle adı deneyin.
                        </div>
                      ) : (
                        <div className="p-2 space-y-1">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-2 py-1 truncate">
                            {selectedDistrict}, {selectedCity} — Popüler Noktalar
                          </p>
                          {popularLocationsForSelection.map((loc) => (
                            <button
                              key={loc.id || loc.name}
                              type="button"
                              onClick={() => handleSelectLocationResult(loc)}
                              className="w-full flex items-center gap-2 p-1.5 rounded-lg text-left text-xs hover:bg-amber-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                            >
                              <MapPin className="w-3 h-3 text-amber-500 shrink-0" />
                              <span className="truncate text-slate-800 dark:text-zinc-200 font-medium">
                                {loc.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Hedef İş Kolu & Sektör Arama */}
              <div className="mb-2.5 space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex flex-wrap items-center justify-between gap-x-2 gap-y-1 whitespace-nowrap">
                  Hedef İş Kolu / Sektör
                  <GuidedTourHint tour={tour} step="sector" />
                </label>
                
                <div className="relative flex items-center">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Sektör ara (örn: Kafe)..."
                    value={categorySearchQuery}
                    onChange={(e) => setCategorySearchQuery(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 pl-8 pr-8 text-xs font-semibold text-foreground placeholder:text-muted-foreground placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                  {categorySearchQuery && (
                    <button
                      type="button"
                      onClick={() => setCategorySearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Dikey İş Kolları ve Eşleşen İşletmeler Listesi (Sabit 68px + snap-y ile her zaman tam 6 kutu) */}
              <div className="h-[400px] lg:h-auto lg:flex-1 lg:min-h-0 overflow-y-auto snap-y snap-mandatory space-y-2.5 pr-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-zinc-800">
                
                {/* Arama Yapıldığında: EŞLEŞEN BİREYSEL İŞLETMELER (BİM, ŞOK, Starbucks vb.) */}
                {categorySearchQuery && visibleCompetitors.length > 0 && (
                  <div className="space-y-1.5 p-2 rounded-2xl bg-amber-500/10 dark:bg-amber-500/5 border border-amber-500/30">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                        <span>📍 Eşleşen İşletmeler</span>
                      </span>
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950">
                        {visibleCompetitors.length} Adet
                      </span>
                    </div>

                    <div className="max-h-56 overflow-y-auto space-y-1 pr-1 scrollbar-thin scrollbar-thumb-amber-400">
                      {visibleCompetitors.map((poi) => {
                        const isPoiSelected = selectedPoi?.id === poi.id;
                        return (
                          <button
                            key={poi.id}
                            type="button"
                            onClick={() => {
                              setSelectedPoi(poi);
                              if (poi.category && !selectedCategories.includes(poi.category as RadarCategoryKey)) {
                                setSelectedCategories([]);
                              }
                            }}
                            className={cn(
                              'w-full flex items-center justify-between p-2 rounded-xl text-left transition-all group border',
                              isPoiSelected
                                ? 'bg-amber-500 text-slate-950 font-bold border-amber-600 shadow-xs'
                                : 'bg-white/85 dark:bg-zinc-800/80 hover:bg-amber-500/20 text-slate-800 dark:text-zinc-200 border-slate-200/80 dark:border-zinc-700/80'
                            )}
                          >
                            <div className="min-w-0 pr-2">
                              <p className="text-xs font-bold truncate group-hover:text-amber-600">
                                {poi.name}
                              </p>
                              <p className="text-[10px] opacity-75 truncate">{poi.categoryLabel}</p>
                            </div>
                            <span className={cn(
                              'text-[10px] font-extrabold shrink-0 px-1.5 py-0.5 rounded-md',
                              isPoiSelected
                                ? 'bg-slate-950 text-white'
                                : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900'
                            )}>
                              {poi.distanceMeters}m
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Arama Sonucu Bulunamadı Uyarısı */}
                {categorySearchQuery && visibleCompetitors.length === 0 && displayedCategories.length === 0 && (
                  <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-center space-y-2">
                    <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                      &ldquo;{categorySearchQuery}&rdquo; ile eşleşen işletme bulunamadı.
                    </p>
                    <button
                      type="button"
                      onClick={() => setCategorySearchQuery('')}
                      className="text-xs font-bold text-amber-600 hover:underline"
                    >
                      Aramayı Temizle
                    </button>
                  </div>
                )}

                {/* 1. TÜM İŞLETMELER SEÇENEĞİ */}
                {!categorySearchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategories([]);
                      setSelectedPoi(null);
                    }}
                    className={cn(
                      'w-full h-[68px] shrink-0 snap-start flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all duration-200 group border',
                      selectedCategories.length === 0
                        ? 'bg-amber-500/15 border-amber-500/50 text-slate-900 dark:text-white shadow-xs font-bold'
                        : 'bg-white/80 dark:bg-zinc-900/60 border-slate-200/80 dark:border-zinc-800/80 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800/50 font-medium',
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-base shrink-0">🌐</span>
                      <span className="text-xs truncate">Tüm Sektörler ve İşletmeler</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {totalAreaBusinesses > 0 ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                          {totalAreaBusinesses} Toplam
                        </span>
                      ) : (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold text-muted-foreground bg-slate-100 dark:bg-zinc-800">
                          0
                        </span>
                      )}
                      {selectedCategories.length === 0 && (
                        <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                      )}
                    </div>
                  </button>
                )}

                {/* Sektör Başlığı (Arama esnasında) */}
                {categorySearchQuery && displayedCategories.length > 0 && (
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground px-1 pt-1">
                    İlgili Sektörler
                  </p>
                )}

                {displayedCategories.map((cat) => {
                  const catIndex = selectedCategories.indexOf(cat.key);
                  const isCat1 = catIndex === 0;
                  const isCat2 = catIndex === 1;
                  const isSelected = isCat1 || isCat2;
                  const sectorCount = effectiveAvailableSectors[cat.key] ?? radarData?.availableSectors?.[cat.key] ?? 0;

                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => handleCategoryToggle(cat.key)}
                      className={cn(
                        'w-full h-[68px] shrink-0 snap-start flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all duration-200 group border',
                        tour.hl('sector', displayedCategories.indexOf(cat)),
                        isCat1
                          ? 'bg-red-500/10 dark:bg-red-500/20 border-red-500/60 ring-1 ring-red-500/40 text-slate-900 dark:text-white font-bold shadow-xs'
                          : isCat2
                          ? 'bg-blue-500/10 dark:bg-blue-500/20 border-blue-500/60 ring-1 ring-blue-500/40 text-slate-900 dark:text-white font-bold shadow-xs'
                          : 'bg-white/60 dark:bg-zinc-900/40 border-slate-200/60 dark:border-zinc-800/60 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800/40 font-medium',
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base shrink-0">{cat.emoji}</span>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs truncate">{cat.label}</span>
                          {isCat1 && (
                            <span className="text-[9px] font-extrabold text-red-600 dark:text-red-400">
                              1. Sektör (Kırmızı)
                            </span>
                          )}
                          {isCat2 && (
                            <span className="text-[9px] font-extrabold text-blue-600 dark:text-blue-400">
                              2. Sektör (Mavi)
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {sectorCount > 0 ? (
                          <span
                            className={cn(
                              'text-[10px] px-2 py-0.5 rounded-full font-bold border',
                              isCat1
                                ? 'bg-red-500/20 text-red-800 dark:text-red-200 border-red-500/40'
                                : isCat2
                                ? 'bg-blue-500/20 text-blue-800 dark:text-blue-200 border-blue-500/40'
                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/20',
                            )}
                          >
                            {sectorCount}
                          </span>
                        ) : (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold text-muted-foreground bg-slate-100 dark:bg-zinc-800">
                            0
                          </span>
                        )}
                        {isCat1 && (
                          <span className="h-2.5 w-2.5 rounded-full bg-red-600 shrink-0 ring-2 ring-red-300" />
                        )}
                        {isCat2 && (
                          <span className="h-2.5 w-2.5 rounded-full bg-blue-600 shrink-0 ring-2 ring-blue-300" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sol Alt Bilgi Kartı */}
            <div className="p-2.5 rounded-xl bg-slate-100/70 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-700/60 text-[11px] text-muted-foreground leading-relaxed shrink-0">
              <div>💡 <strong>Çift Sektör Analizi:</strong> En fazla 2 sektör seçerek haritada aynı anda (🔴 Kırmızı ve 🔵 Mavi) karşılaştırabilirsiniz.</div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* B. ORTA SÜTUN: İNTERAKTİF HARİTA & ÇEMBER RADAR (~500px - lg:col-span-6)    */}
          {/* ========================================================================= */}
          <div className="lg:col-span-6 lg:min-h-0 flex flex-col justify-between gap-2.5">
            {/* Harita Üst Barı: Girişimbee Market Tarzı Vurgulu Başlık & Özet */}
            <div className="flex flex-col pb-0.5 space-y-1 shrink-0">
              <div className="inline-flex items-baseline gap-2">
                <h2 className="font-sans text-3xl sm:text-4xl lg:text-[40px] font-extrabold tracking-tight leading-tight text-slate-900 dark:text-white select-none">
                  Lokasyon <span className="text-amber-500">Radarı</span>
                </h2>
              </div>
              <div className="h-1.5 w-16 rounded-full bg-gradient-to-r from-teal-400 to-amber-500" />
              <p className="text-[12px] sm:text-[13px] text-muted-foreground leading-relaxed pt-0.5">
                Canlı harita ve yapay zeka verileriyle bölgedeki ticari yoğunluğu, demografiyi ve yatırım fırsatlarını anlık analiz edin.
              </p>
            </div>

            {/* İnteraktif Harita Tuvali */}
            <div className="relative w-full h-[400px] sm:h-[440px] lg:h-auto lg:flex-1 lg:min-h-0 rounded-2xl overflow-hidden shadow-inner border border-slate-200/80 dark:border-zinc-800">
              {/* Visible Loading Bar on Top of Map Canvas */}
              {isLoading && (
                <div className="absolute top-0 left-0 right-0 h-1.5 z-40 bg-amber-500/25 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-amber-400 via-amber-500 to-emerald-500 w-full animate-radar-progress shadow-[0_0_12px_rgba(245,158,11,1)]" />
                </div>
              )}

              {/* On-Map Scanning Pill */}
              {isLoading && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none transition-all">
                  <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-zinc-900/95 border border-amber-500/50 shadow-lg text-xs font-bold text-slate-800 dark:text-zinc-100 animate-pulse">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                    <span>Harita taranıyor...</span>
                  </div>
                </div>
              )}

              {/* Active Search Query Filter Badge Over Map */}
              {categorySearchQuery && (
                <div className="absolute top-3.5 left-3.5 z-30 flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/90 dark:bg-zinc-900/90 text-white text-xs font-bold shadow-lg border border-amber-500/50 backdrop-blur-md">
                  <span>🔍 &ldquo;{categorySearchQuery}&rdquo; filtresi:</span>
                  <span className="text-amber-400 font-extrabold">{visibleCompetitors.length} işletme</span>
                  <button
                    type="button"
                    onClick={() => setCategorySearchQuery('')}
                    className="ml-1 text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <InvestmentRadarMap
                centerLat={centerLat}
                centerLng={centerLng}
                zoom={zoom}
                radiusMeters={radiusMeters}
                competitors={visibleCompetitors}
                listings={radarData?.listingsInRadius || []}
                onCircleChanged={handleCircleChanged}
                selectedPoi={selectedPoi}
                primaryCategory={selectedCategories[0] || null}
                secondaryCategory={selectedCategories[1] || null}
              />
            </div>

            {/* Harita Alt Barı: Yarıçap Seçici & Lejant */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 shrink-0">
              {/* Yarıçap Seçici Buton Grubu (Haritanın Altında) */}
              <div className="relative inline-flex items-center rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-slate-100/90 dark:bg-zinc-800/80 p-0.5 shadow-2xs shrink-0">
                <GuidedTourHint tour={tour} step="radius" className="absolute -top-7 left-0 z-20" />
                {RADIUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setRadiusMeters(opt.value);
                      setRadiusTouched(true);
                    }}
                    className={cn(
                      'px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap leading-none',
                      tour.hl('radius', RADIUS_OPTIONS.indexOf(opt)),
                      radiusMeters === opt.value
                        ? 'bg-white dark:bg-zinc-700 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Lejant (Pin Açıklamaları) */}
              <div className="flex flex-wrap items-center gap-3.5 text-[11px] text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-xs animate-pulse" />
                  <span className="font-medium text-slate-700 dark:text-zinc-300">
                    Devir ve Ortaklık ({radarData?.listingsInRadius.length || 0})
                  </span>
                </div>
                {selectedCategories.length === 2 ? (
                  <>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-600 shadow-xs" />
                      <span className="font-medium text-red-600 dark:text-red-400 font-bold">
                        {RADAR_CATEGORIES[selectedCategories[0]]?.label || '1. Sektör'} ({visibleCompetitors.filter(p => p.category === selectedCategories[0] || (selectedCategories[0] === 'restaurant' && p.category === 'donerci') || (selectedCategories[0] === 'dry_cleaning' && p.category === 'terzi')).length})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shadow-xs" />
                      <span className="font-medium text-blue-600 dark:text-blue-400 font-bold">
                        {RADAR_CATEGORIES[selectedCategories[1]]?.label || '2. Sektör'} ({visibleCompetitors.filter(p => p.category === selectedCategories[1] || (selectedCategories[1] === 'restaurant' && p.category === 'donerci') || (selectedCategories[1] === 'dry_cleaning' && p.category === 'terzi')).length})
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-600 shadow-xs" />
                    <span className="font-medium text-slate-700 dark:text-zinc-300">
                      {categorySearchQuery
                        ? `Eşleşen İşletmeler (${visibleCompetitors.length})`
                        : selectedCategories.length === 1
                        ? `${RADAR_CATEGORIES[selectedCategories[0]]?.label || 'Mevcut'} (${visibleCompetitors.length})`
                        : `Mevcut Rakipler (${radarData?.competitors.length || 0})`}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* C. SAĞ SÜTUN: DEMOGRAFİ, AI SKORU VE STRATEJİ (~340px - lg:col-span-3)    */}
          {/* ========================================================================= */}
          <div className="lg:col-span-3 lg:min-h-0 flex flex-col justify-between gap-2 border-t lg:border-t-0 lg:border-l border-slate-200/70 dark:border-zinc-800/80 pt-4 lg:pt-0 lg:pl-5">
            <div className="space-y-2 flex-1 min-h-0 flex flex-col justify-center">
              
              {/* 1. YAPAY ZEKA YATIRIM PUANI (İş Kurma Asistanı ile Birebir Uyumlu) */}
              <div className={cn("p-2.5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-amber-500/5 to-slate-50 dark:to-zinc-900 border border-amber-500/30 space-y-1.5 overflow-hidden", tour.hl('score'))}>
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span className="text-xs font-bold text-amber-900 dark:text-amber-300">
                    AI Yatırım Puanı
                  </span>
                  <GuidedTourHint tour={tour} step="score" className="ml-auto" />
                </div>

                <div className="flex items-center justify-between gap-1.5 min-w-0">
                  <div className="flex items-baseline gap-1 shrink-0">
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                      {radarData ? radarData.metrics.opportunityScore.toFixed(1) : '8.8'}
                    </span>
                    <span className="text-xs text-muted-foreground font-semibold">/ 10</span>
                  </div>
                  <span className="text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/35 text-amber-900 dark:text-amber-200 text-center leading-tight whitespace-nowrap truncate">
                    {radarData?.metrics.opportunityLabel || 'Yüksek Ticari Potansiyel'}
                  </span>
                </div>
                
                {/* Pazar Doygunluk Çubuğu */}
                <div className="space-y-1 pt-1.5 border-t border-amber-500/20 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-700 dark:text-zinc-300">Pazar Doygunluğu</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      %{radarData?.metrics.saturationScore ?? 28}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200/80 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        (radarData?.metrics.saturationScore ?? 28) < 40
                          ? "bg-emerald-500"
                          : (radarData?.metrics.saturationScore ?? 28) < 70
                          ? "bg-amber-500"
                          : "bg-rose-500"
                      )}
                      style={{ width: `${Math.min(100, radarData?.metrics.saturationScore ?? 28)}%` }}
                    />
                  </div>
                  <p className="text-[10.5px] font-medium text-muted-foreground leading-snug pt-0.5">
                    {radarData?.metrics.saturationLabel ?? 'Düşük Rekabet — Yüksek Büyüme Fırsatı'}
                  </p>
                </div>
              </div>

              {/* 2. BÖLGESEL DEMOGRAFİ KARTI */}
              <div className="p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-1.5">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Users className="w-4 h-4 text-blue-600 shrink-0" />
                    <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 truncate">
                      Bölgesel Demografi
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-800 dark:text-blue-300 whitespace-nowrap shrink-0">
                    {demographicStats.sesGroup}
                  </span>
                </div>

                <p className="text-[10.5px] text-muted-foreground leading-tight truncate" title={demographicStats.ageProfile}>
                  {demographicStats.ageProfile}
                </p>

                <div className="space-y-0.5 pt-1 border-t border-slate-100 dark:border-zinc-800 text-xs">
                  <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100 dark:border-zinc-800/80">
                    <span className="text-muted-foreground">Hedef Kitle (Çember):</span>
                    <span className="font-black text-blue-900 dark:text-blue-300 whitespace-nowrap">
                      {demographicStats.population} Kişi
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100 dark:border-zinc-800/80">
                    <span className="text-muted-foreground">Mevcut Rakipler:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 whitespace-nowrap">
                      {radarData?.competitors.length || 0} İşletme
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100 dark:border-zinc-800/80">
                    <span className="text-muted-foreground">Gündüz Trafiği:</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 whitespace-nowrap">
                      {demographicStats.daytimeTraffic}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-0.5">
                    <span className="text-muted-foreground">Resmi Mahalle (TÜİK):</span>
                    <span className="font-bold text-slate-900 dark:text-zinc-100 whitespace-nowrap">
                      {demographicStats.officialNeighborhoodPop}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. GİRİŞİM STRATEJİSİ ÖZETİ KARTI */}
              <div className="p-2.5 sm:p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 shadow-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 uppercase tracking-wider">
                    Girişim Stratejisi
                  </span>
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                    Canlı
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground shrink-0">Model:</span>
                    <span
                      className="font-bold text-slate-900 dark:text-zinc-100 text-right whitespace-nowrap"
                      title={radarData?.intelligence?.recommendedEntryStrategy || 'Sıfırdan Yeni Konsept Açılışı'}
                    >
                      {(() => {
                        const raw = radarData?.intelligence?.recommendedEntryStrategy || '';
                        if (raw.includes('Niş Butik')) return 'Niş Konsept veya Franchise';
                        if (raw.includes('Hazır Devir')) return 'Hazır Devir veya Ortaklık';
                        if (raw.includes('Sıfırdan Yeni')) return 'Yeni Konsept Açılışı';
                        return raw.split('(')[0]?.trim() || 'Yeni Konsept Açılışı';
                      })()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-0.5 border-b border-slate-100 dark:border-zinc-800">
                    <span className="text-muted-foreground shrink-0">Tahmini Sepet:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      {(radarData?.intelligence?.estimatedTicketSize || '180₺ — 300₺ / Kişi').split('(')[0].trim()}
                    </span>
                  </div>

                  <p className="text-[10.5px] text-muted-foreground leading-snug pt-0.5 line-clamp-2" title={radarData?.intelligence?.strategyRationale || 'Bölgede arz açığı bulunduğundan ilk giren güçlü marka olma avantajıyla hızla pazar payı kazanabilirsiniz.'}>
                    {radarData?.intelligence?.strategyRationale || 'Bölgede arz açığı bulunduğundan ilk giren güçlü marka olma avantajıyla hızla pazar payı kazanabilirsiniz.'}
                  </p>
                </div>
              </div>

            </div>

            {/* Aksiyon Butonları */}
            <div className="space-y-1.5 shrink-0">
              {tour.step === 'report' && (
                <div className="flex justify-center"><GuidedTourHint tour={tour} step="report" /></div>
              )}
              <Button
                asChild
                variant="outline"
                className={cn(
                  "w-full h-9 rounded-xl text-xs font-bold border-amber-400/80 bg-amber-50/70 dark:bg-amber-950/30 dark:border-amber-500/50 text-amber-950 dark:text-amber-200 hover:bg-amber-100/80 dark:hover:bg-amber-900/40 gap-1.5 animate-pulse ring-2 ring-amber-400/35 shadow-xs",
                  isReportBtnPulsing && "ring-4 ring-amber-400/80 shadow-lg shadow-amber-500/40 scale-[1.02]",
                  tour.hl('report'),
                )}
              >
                <a href="#assistant-section" title="İş Kurma Maliyetini Hesapla" onClick={() => tour.complete('report')}>
                  <Compass className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>İş Kurma Maliyetini Hesapla</span>
                </a>
              </Button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
export default HomeInvestmentRadarSection;
