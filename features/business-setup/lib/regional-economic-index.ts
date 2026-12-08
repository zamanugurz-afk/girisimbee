import {
  TURKEY_CITY_RENTAL_RATES,
  getDistrictRentalRate,
} from '@/features/business-setup/data/district-rental-rates';

export type RevenueScenarioKey = 'conservative' | 'realistic' | 'high_traffic';

export interface RevenueScenarioDef {
  key: RevenueScenarioKey;
  label: string;
  shortLabel: string;
  multiplier: number;
}

export const REVENUE_SCENARIOS: readonly RevenueScenarioDef[] = [
  { key: 'conservative', label: 'Muhafazakâr (Ara Sokak)', shortLabel: 'Muhafazakâr', multiplier: 0.7 },
  { key: 'realistic', label: 'Bölge Ortalaması', shortLabel: 'Bölge Ort.', multiplier: 1.0 },
  { key: 'high_traffic', label: 'Yoğun Konum (Ana Cadde)', shortLabel: 'İşlek Cadde', multiplier: 1.35 },
] as const;

export interface RegionalEconomicCalibration {
  city: string;
  district?: string;
  m2Rate: number;
  /** 0.28 – 1.35 arası bölgesel talep / işlem hacmi katsayısı */
  volumeMultiplier: number;
  /** 0.72 – 1.20 arası bölgesel birim satış / sepet tutarı katsayısı */
  priceMultiplier: number;
  /** Yüzde gösterim (ör. 46 → %46) */
  volumeIndexPercent: number;
  priceIndexPercent: number;
  tierLabel: string;
}

/** Şablon varsayılanları metropol ortalaması (950 ₺/m² ≈ İstanbul ort. / Ankara Çankaya) baz alınarak tanımlanmıştır. */
const BASELINE_M2_RATE = 950;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function roundToStep(value: number, step: number, min: number): number {
  const safeStep = step > 0 ? step : 1;
  return Math.max(min, Math.round(value / safeStep) * safeStep);
}

function roundPrice(value: number): number {
  if (value >= 1000) return Math.round(value / 50) * 50;
  if (value >= 200) return Math.round(value / 10) * 10;
  return Math.max(5, Math.round(value / 5) * 5);
}

/**
 * 81 il ve 973 ilçe için ticari gayrimenkul rayiç verisinden
 * bölgesel talep hacmi ve ortalama sepet fiyatı katsayılarını hesaplar.
 */
export function resolveRegionalEconomicCalibration(
  city: string,
  district?: string,
): RegionalEconomicCalibration {
  const cityData = TURKEY_CITY_RENTAL_RATES[city];
  let m2Rate = getDistrictRentalRate(city, district);

  // İlçe özel olarak tabloda yoksa ve 'Merkez' değilse kırsal/çevre ilçe indirimi (%15) uygula
  if (
    cityData &&
    district &&
    !cityData.districtRates[district] &&
    district.toLowerCase() !== 'merkez'
  ) {
    m2Rate = Math.round(cityData.defaultM2Rate * 0.85);
  }

  const ratio = Math.max(0.15, m2Rate / BASELINE_M2_RATE);

  // Talep hacmi nüfus ve ticari yoğunluğa güçlü tepki verir (0.28x – 1.35x)
  const volumeMultiplier = Number(clamp(Math.pow(ratio, 0.85), 0.28, 1.35).toFixed(2));

  // Birim fiyat hammadde/maliyet tabanı nedeniyle daha yumuşak esner (0.72x – 1.20x)
  const priceMultiplier = Number(
    clamp(0.68 + 0.32 * Math.pow(ratio, 0.72), 0.72, 1.2).toFixed(2),
  );

  let tierLabel = 'Orta Ölçekli İlçe Pazarı';
  if (ratio >= 1.25) {
    tierLabel = 'Yüksek Yoğunluklu Metropol';
  } else if (ratio >= 0.85) {
    tierLabel = 'Gelişmiş Şehir Merkezi';
  } else if (ratio < 0.5) {
    tierLabel = 'Yerel / Düşük Yoğunluklu Pazar';
  }

  return {
    city,
    district,
    m2Rate,
    volumeMultiplier,
    priceMultiplier,
    volumeIndexPercent: Math.round(volumeMultiplier * 100),
    priceIndexPercent: Math.round(priceMultiplier * 100),
    tierLabel,
  };
}

export function getScenarioMultiplier(scenario: RevenueScenarioKey = 'realistic'): number {
  return REVENUE_SCENARIOS.find((s) => s.key === scenario)?.multiplier ?? 1.0;
}

export function calibrateRevenueModelForLocation(params: {
  city: string;
  district?: string;
  scenario?: RevenueScenarioKey;
  defaultVolume: number;
  minVolume: number;
  maxVolume: number;
  stepVolume: number;
  avgTicketPrice: number;
}) {
  const {
    city,
    district,
    scenario = 'realistic',
    defaultVolume,
    minVolume,
    maxVolume,
    stepVolume,
    avgTicketPrice,
  } = params;

  const calibration = resolveRegionalEconomicCalibration(city, district);
  const scenarioMult = getScenarioMultiplier(scenario);
  const safeStep = stepVolume > 0 ? stepVolume : 1;

  // Bölgesel minimum alt sınır: küçük ilçelerde slider gereksiz yüksekten başlamasın
  const calibratedMin = Math.max(
    1,
    roundToStep(minVolume * Math.min(1, calibration.volumeMultiplier * 0.75), safeStep, 1),
  );
  const calibratedBaseDefault = roundToStep(
    defaultVolume * calibration.volumeMultiplier,
    safeStep,
    calibratedMin,
  );
  const calibratedDefault = roundToStep(
    calibratedBaseDefault * scenarioMult,
    safeStep,
    calibratedMin,
  );
  const calibratedMax = Math.max(
    calibratedDefault + safeStep * 5,
    roundToStep(maxVolume * Math.max(0.55, calibration.volumeMultiplier), safeStep, calibratedDefault),
  );
  const calibratedPrice = roundPrice(avgTicketPrice * calibration.priceMultiplier);

  return {
    calibration,
    scenario,
    calibratedDefaultVolume: calibratedDefault,
    calibratedMinVolume: calibratedMin,
    calibratedMaxVolume: calibratedMax,
    calibratedStepVolume: safeStep,
    calibratedAvgTicketPrice: calibratedPrice,
  };
}
