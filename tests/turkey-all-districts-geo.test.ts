import { describe, it, expect } from 'vitest';
import officialDistricts from '@/features/shared/constants/turkish-districts-data.json';
import {
  TURKEY_ALL_81_CITIES,
  TURKEY_ALL_CITY_DISTRICTS,
  TURKEY_CITY_GEO_CENTERS,
  TURKEY_DISTRICT_GEO_CENTERS,
  getAllDistrictsForCity,
  resolveTurkeyGeoCenter,
  searchAllTurkeyDistricts,
} from '@/features/shared/constants/turkey-geo-centers';
import {
  TURKEY_REFERANS_CITIES,
  TURKEY_CITY_DISTRICTS,
  getDistrictGeoCenter,
} from '@/features/merchant-referral/data/merchant-referral-catalog';
import { resolveDemographicProfile } from '@/features/radar/lib/spatial-calculator';

describe('Turkey 81-Province / 973-District Geo Integrity Contract', () => {
  const officialMap = officialDistricts as Record<string, string[]>;
  const officialCityNames = Object.keys(officialMap);

  it('exposes all 81 provinces and all 973 official districts across radar and referans catalogs', () => {
    expect(TURKEY_ALL_81_CITIES.length).toBe(81);
    expect(TURKEY_REFERANS_CITIES.length).toBe(81);
    expect(Object.keys(TURKEY_ALL_CITY_DISTRICTS).length).toBe(81);
    expect(Object.keys(TURKEY_CITY_DISTRICTS).length).toBe(81);
    expect(Object.keys(TURKEY_CITY_GEO_CENTERS).length).toBe(81);

    let total = 0;
    for (const city of officialCityNames) {
      const expected = officialMap[city];
      const actual = getAllDistrictsForCity(city);
      expect(actual.length).toBe(expected.length);
      for (const dist of expected) {
        expect(actual).toContain(dist);
        expect(TURKEY_CITY_DISTRICTS[city]).toContain(dist);
        total += 1;
      }
    }
    expect(total).toBe(973);
    expect(Object.keys(TURKEY_DISTRICT_GEO_CENTERS).length).toBe(973);
  });

  it('resolves every single one of the 973 districts inside Turkey and NEVER falls back to Kadıköy for non-İstanbul cities', () => {
    const kadikoy = resolveTurkeyGeoCenter('İstanbul', 'Kadıköy');

    for (const city of officialCityNames) {
      for (const district of officialMap[city]) {
        const geo = getDistrictGeoCenter(city, district);
        expect(geo.lat).toBeGreaterThanOrEqual(35.8);
        expect(geo.lat).toBeLessThanOrEqual(42.2);
        expect(geo.lng).toBeGreaterThanOrEqual(25.6);
        expect(geo.lng).toBeLessThanOrEqual(44.9);

        if (city !== 'İstanbul') {
          const distFromKadikoy = Math.hypot(geo.lat - kadikoy.lat, geo.lng - kadikoy.lng);
          expect(distFromKadikoy).toBeGreaterThan(0.15);
        }
      }
    }
  });

  it('resolves Kars / Sarıkamış and other distant & homonym districts to their exact real coordinates', () => {
    const sarikamis = getDistrictGeoCenter('Kars', 'Sarıkamış');
    expect(sarikamis.lat).toBeGreaterThan(40.25);
    expect(sarikamis.lat).toBeLessThan(40.45);
    expect(sarikamis.lng).toBeGreaterThan(42.45);
    expect(sarikamis.lng).toBeLessThan(42.75);

    // Homonym check: Ankara Gölbaşı vs Adıyaman Gölbaşı must be >400km apart
    const ankGolbasi = getDistrictGeoCenter('Ankara', 'Gölbaşı');
    const adyGolbasi = getDistrictGeoCenter('Adıyaman', 'Gölbaşı');
    expect(Math.abs(ankGolbasi.lng - adyGolbasi.lng)).toBeGreaterThan(3);

    // Homonym check: Balıkesir Edremit vs Van Edremit
    const balEdremit = getDistrictGeoCenter('Balıkesir', 'Edremit');
    const vanEdremit = getDistrictGeoCenter('Van', 'Edremit');
    expect(Math.abs(balEdremit.lng - vanEdremit.lng)).toBeGreaterThan(10);

    // Instant local search finds Sarıkamış across 973 districts
    const searchHits = searchAllTurkeyDistricts('Sarıkamış');
    expect(searchHits.some((h) => h.city === 'Kars' && h.district === 'Sarıkamış')).toBe(true);

    // Spatial demographic profile matches Kars — Sarıkamış (not Kadıköy)
    const demo = resolveDemographicProfile(sarikamis.lat, sarikamis.lng, 500, 'Kars — Sarıkamış');
    expect(demo.ageProfile).toContain('Kış Turizmi');
  });
});
