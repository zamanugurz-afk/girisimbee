import type {
  TariffJobItem,
  ProfessionTariffProfile,
  SelectedTariffJob,
  TariffCalculationSummary,
} from '../types/professional-tariffs.types';
import { getRegionalTariffMultiplier } from '../data/regional-multipliers';
import { LEGAL_BASES_REGISTRY } from '../data/tariff-legal-bases';

export function calculateSingleJobTariff(
  jobItem: TariffJobItem,
  profession: ProfessionTariffProfile,
  city: string,
  district: string,
  quantity = 1,
): SelectedTariffJob {
  const regional = getRegionalTariffMultiplier(city, district);
  const m = regional.multiplier;

  // Yasal taban fiyat: Regüle mesleklerde (Baro, TÜRMOB vb.) taban kanunen aşağı çekilemez!
  const calculatedFloor = Math.max(
    jobItem.officialFloorFee,
    Math.round((jobItem.officialFloorFee * (m > 1 ? 1 + (m - 1) * 0.5 : 1)) / 100) * 100,
  ) * quantity;

  // Piyasa ortalaması: Bölgesel katsayı ile doğrudan ölçeklenir
  const calculatedMarket = Math.round((jobItem.avgMarketFee * m) / 100) * 100 * quantity;

  // Tavan uzman ücreti: Bölgesel katsayı ile ölçeklenir
  const calculatedCeiling = Math.round((jobItem.ceilingFee * m) / 100) * 100 * quantity;

  return {
    jobItem,
    professionId: profession.id,
    quantity,
    calculatedFloorFee: calculatedFloor,
    calculatedMarketFee: calculatedMarket,
    calculatedCeilingFee: calculatedCeiling,
  };
}

export function calculateTariffSummary(
  selectedJobs: SelectedTariffJob[],
  profession: ProfessionTariffProfile,
  city: string,
  district: string,
): TariffCalculationSummary {
  const regional = getRegionalTariffMultiplier(city, district);
  const legalInfo = LEGAL_BASES_REGISTRY[profession.legalBasis];

  const totalFloor = selectedJobs.reduce((acc, curr) => acc + curr.calculatedFloorFee, 0);
  const totalMarket = selectedJobs.reduce((acc, curr) => acc + curr.calculatedMarketFee, 0);
  const totalCeiling = selectedJobs.reduce((acc, curr) => acc + curr.calculatedCeilingFee, 0);

  const vatRate = profession.vatRate || 20;
  const estimatedVat = Math.round((totalMarket * vatRate) / 100);
  const totalWithVat = totalMarket + estimatedVat;

  return {
    selectedCity: city,
    selectedDistrict: district,
    regionalMultiplier: regional.multiplier,
    professionTitle: profession.title,
    legalBasisInfo: legalInfo,
    selectedItemsCount: selectedJobs.length,
    totalOfficialFloorFee: totalFloor,
    totalMarketFee: totalMarket,
    totalCeilingFee: totalCeiling,
    estimatedVatAmount: estimatedVat,
    estimatedTotalWithVat: totalWithVat,
  };
}

export function formatCurrencyTRY(amount: number): string {
  const formattedNumber = new Intl.NumberFormat('tr-TR', {
    maximumFractionDigits: 0,
  }).format(amount);
  return `₺\u2009${formattedNumber}`;
}
