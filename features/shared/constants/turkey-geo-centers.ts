/**
 * Türkiye'nin 81 ili ve 973 resmi MERNİS ilçesi için tek yetkili (Single Source of Truth)
 * ilçe listesi ve doğrulanmış WGS84 (lat/lng) koordinat merkezi kataloğu.
 *
 * Tüm haritalar (Lokasyon Radarı, Benim Referansım) ve tüm 7 kokpit sekmesi buradan beslenir.
 * Kadıköy'e veya başka bir şehre düşen yanlış koordinat fallback'i kesinlikle yasaktır.
 */
import rawGeo from '@/features/shared/constants/turkey-geo-centers.json';
import rawDistricts from '@/features/shared/constants/turkish-districts-data.json';

export interface TurkeyGeoCenter {
  lat: number;
  lng: number;
  zoom: number;
}

interface RawLatLng {
  lat: number;
  lng: number;
}

interface RawGeoData {
  cities: Record<string, RawLatLng>;
  districts: Record<string, Record<string, RawLatLng>>;
}

const GEO_DATA = rawGeo as RawGeoData;
const DISTRICTS_DATA = rawDistricts as Record<string, string[]>;

/** Türkçe harf duyarlı tutarlı normalizasyon (İ/I/ı/i/ş/ğ/ü/ö/ç sorunlarını ortadan kaldırır). */
export function normalizeTurkeyLocationKey(value: string | null | undefined): string {
  return (value || '')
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
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u')
    .replace(/Â/g, 'a')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

/** Büyükşehirler önce, ardından A-Z sıralı tüm 81 il. */
const FEATURED_CITIES = [
  'İstanbul',
  'Ankara',
  'İzmir',
  'Antalya',
  'Bursa',
  'Kocaeli',
  'Adana',
  'Mersin',
  'Gaziantep',
  'Konya',
] as const;

const OTHER_CITIES = Object.keys(DISTRICTS_DATA)
  .filter((c) => !(FEATURED_CITIES as readonly string[]).includes(c))
  .sort((a, b) => a.localeCompare(b, 'tr-TR'));

export const TURKEY_ALL_81_CITIES: readonly string[] = [
  ...FEATURED_CITIES,
  ...OTHER_CITIES,
];

/**
 * 81 ilin tamamı için tüm 973 resmi ilçe listesi.
 * Merkez ilçesi olan illerde "Merkez" ilk sırada, İstanbul'da "Kadıköy" ilk sırada,
 * kalan tüm ilçeler Türkçe A-Z sıralıdır.
 */
function sortDistrictsForDisplay(city: string, districts: readonly string[]): string[] {
  const unique = Array.from(new Set(districts));
  const preferredFirst =
    city === 'İstanbul'
      ? 'Kadıköy'
      : city === 'Ankara'
        ? 'Çankaya'
        : city === 'İzmir'
          ? 'Konak'
          : unique.includes('Merkez')
            ? 'Merkez'
            : null;

  return unique.sort((a, b) => {
    if (preferredFirst && a === preferredFirst) return -1;
    if (preferredFirst && b === preferredFirst) return 1;
    return a.localeCompare(b, 'tr-TR');
  });
}

export const TURKEY_ALL_CITY_DISTRICTS: Record<string, string[]> = Object.fromEntries(
  TURKEY_ALL_81_CITIES.map((city) => [
    city,
    sortDistrictsForDisplay(city, DISTRICTS_DATA[city] ?? ['Merkez']),
  ]),
);

/** Normalized şehir adı → kanonik 81 il adı indeksi */
const CITY_NORM_INDEX = new Map<string, string>(
  TURKEY_ALL_81_CITIES.map((city) => [normalizeTurkeyLocationKey(city), city]),
);

/** Normalized (şehir|ilçe) → { city, district, lat, lng } hızlı arama indeksi */
const DISTRICT_NORM_INDEX = new Map<
  string,
  { city: string; district: string; lat: number; lng: number }
>();

export const TURKEY_CITY_GEO_CENTERS: Record<string, TurkeyGeoCenter> = {};
export const TURKEY_DISTRICT_GEO_CENTERS: Record<string, TurkeyGeoCenter> = {};

for (const city of TURKEY_ALL_81_CITIES) {
  const cityCoord = GEO_DATA.cities[city];
  if (cityCoord) {
    TURKEY_CITY_GEO_CENTERS[city] = {
      lat: cityCoord.lat,
      lng: cityCoord.lng,
      zoom: 10,
    };
  }

  const cityDistrictCoords = GEO_DATA.districts[city] ?? {};
  const cityNorm = normalizeTurkeyLocationKey(city);

  for (const district of TURKEY_ALL_CITY_DISTRICTS[city] ?? []) {
    const coord = cityDistrictCoords[district] ?? cityCoord;
    if (!coord) continue;
    TURKEY_DISTRICT_GEO_CENTERS[`${city}-${district}`] = {
      lat: coord.lat,
      lng: coord.lng,
      zoom: 14,
    };
    DISTRICT_NORM_INDEX.set(`${cityNorm}|${normalizeTurkeyLocationKey(district)}`, {
      city,
      district,
      lat: coord.lat,
      lng: coord.lng,
    });
  }
}

/** Verilen il adını (Türkçe büyük/küçük harf duyarsız) kanonik 81 il adına çözümler. */
export function resolveCanonicalCityName(city: string | null | undefined): string | null {
  if (!city) return null;
  const trimmed = city.trim();
  if (TURKEY_ALL_CITY_DISTRICTS[trimmed]) return trimmed;
  return CITY_NORM_INDEX.get(normalizeTurkeyLocationKey(trimmed)) ?? null;
}

/** Seçili ilin tüm resmi ilçelerini döndürür (81 il, toplam 973 ilçe). */
export function getAllDistrictsForCity(city: string | null | undefined): string[] {
  const canonical = resolveCanonicalCityName(city);
  if (!canonical) return ['Merkez'];
  return TURKEY_ALL_CITY_DISTRICTS[canonical] ?? ['Merkez'];
}

/**
 * Herhangi bir il ve ilçe çifti için doğrulanmış gerçek WGS84 merkez koordinatını döndürür.
 * - "Tümü", "all" veya "Tüm <İl>" seçiliyse il geneli (zoom: 10) döndürür.
 * - 973 resmi ilçenin tamamı birebir kendi koordinatına çözümlenir.
 * - Bilinmeyen alt mahalle/ilçe metni gelirse o ilin kendi merkezine düşer (asla Kadıköy'e düşmez).
 */
export function resolveTurkeyGeoCenter(city: string, district?: string): TurkeyGeoCenter {
  const canonicalCity = resolveCanonicalCityName(city);
  const cleanDistrict = (district ?? '').trim();
  const normDist = normalizeTurkeyLocationKey(cleanDistrict);

  const isProvinceWide =
    !cleanDistrict
    || normDist === 'all'
    || normDist === 'tumu'
    || cleanDistrict.toLocaleLowerCase('tr-TR').startsWith('tüm ');

  if (canonicalCity) {
    if (isProvinceWide) {
      const cityCenter = TURKEY_CITY_GEO_CENTERS[canonicalCity];
      if (cityCenter) return cityCenter;
    }

    const directKey = `${canonicalCity}-${cleanDistrict}`;
    if (TURKEY_DISTRICT_GEO_CENTERS[directKey]) {
      return TURKEY_DISTRICT_GEO_CENTERS[directKey];
    }

    const normalizedHit = DISTRICT_NORM_INDEX.get(
      `${normalizeTurkeyLocationKey(canonicalCity)}|${normDist}`,
    );
    if (normalizedHit) {
      return { lat: normalizedHit.lat, lng: normalizedHit.lng, zoom: 14 };
    }

    // Semt/mahalle adı "Kadıköy / Moda" gibi slash veya virgül içeriyorsa ilk parçayı dene
    const primaryToken = cleanDistrict.split(/[\/,\-—]/)[0]?.trim();
    if (primaryToken && primaryToken !== cleanDistrict) {
      const tokenHit = DISTRICT_NORM_INDEX.get(
        `${normalizeTurkeyLocationKey(canonicalCity)}|${normalizeTurkeyLocationKey(primaryToken)}`,
      );
      if (tokenHit) {
        return { lat: tokenHit.lat, lng: tokenHit.lng, zoom: 14 };
      }
    }

    // Son çare: Seçili ilin kendi merkezi (ASLA Kadıköy değil!)
    const cityCenter = TURKEY_CITY_GEO_CENTERS[canonicalCity];
    if (cityCenter) {
      return { lat: cityCenter.lat, lng: cityCenter.lng, zoom: 13 };
    }
  }

  // Sadece il adı tamamen geçersiz/boşsa Türkiye merkezi (Ankara)
  return { lat: 39.9208, lng: 32.8541, zoom: 6 };
}

export interface TurkeyDistrictSearchHit {
  name: string;
  city: string;
  district: string;
  lat: number;
  lng: number;
  isDistrictWide: boolean;
}

/** 81 il ve 973 ilçe içinde anlık (0ms) Türkçe-uyumlu arama. */
export function searchAllTurkeyDistricts(query: string, limit = 8): TurkeyDistrictSearchHit[] {
  const qNorm = normalizeTurkeyLocationKey(query);
  if (!qNorm) return [];

  const exactPrefix: TurkeyDistrictSearchHit[] = [];
  const contains: TurkeyDistrictSearchHit[] = [];

  for (const city of TURKEY_ALL_81_CITIES) {
    const cityNorm = normalizeTurkeyLocationKey(city);
    const districts = TURKEY_ALL_CITY_DISTRICTS[city] ?? [];

    for (const district of districts) {
      const distNorm = normalizeTurkeyLocationKey(district);
      const combinedNorm = `${cityNorm}${distNorm}`;
      const reverseNorm = `${distNorm}${cityNorm}`;

      const isPrefix = distNorm.startsWith(qNorm) || cityNorm.startsWith(qNorm);
      const isMatch =
        isPrefix
        || distNorm.includes(qNorm)
        || cityNorm.includes(qNorm)
        || combinedNorm.includes(qNorm)
        || reverseNorm.includes(qNorm);

      if (!isMatch) continue;

      const center = resolveTurkeyGeoCenter(city, district);
      const hit: TurkeyDistrictSearchHit = {
        name: `${city}, ${district}`,
        city,
        district,
        lat: center.lat,
        lng: center.lng,
        isDistrictWide: true,
      };

      if (distNorm === qNorm || distNorm.startsWith(qNorm)) {
        exactPrefix.push(hit);
      } else {
        contains.push(hit);
      }
    }
  }

  return [...exactPrefix, ...contains].slice(0, limit);
}
