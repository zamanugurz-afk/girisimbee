import type {
  BusinessTemplate,
  SetupEquipment,
  SetupStaffRole,
  SetupLegalFeeItem,
  BusinessSetupCalculationResult,
  StaffCostDetail,
  RevenueProjectionResult,
} from '../types/business-setup.types';
import { getDistrictRentalRate, calculateMonthlyRent, calculateLeaseInitialCost } from '../data/district-rental-rates';
import {
  calibrateRevenueModelForLocation,
  type RevenueScenarioKey,
} from '../lib/regional-economic-index';
import {
  getCompanyEntityConfig,
  resolveEffectiveStatutoryCapital,
  type CompanyEntityType,
} from '@/features/common/company-entity-type';

export interface SetupCalculationParams {
  template: BusinessTemplate;
  city: string;
  district?: string;
  m2: number;
  customMonthlyRent?: number | null;
  depositMonths?: number;
  includeBrokerFee?: boolean;
  includeFitout: boolean;
  customFitoutCostPerM2?: number | null;
  includeInventory?: boolean;
  customInventoryCost?: number | null;
  includeSoftwareLicense?: boolean;
  customSoftwareInitialCost?: number | null;
  customSoftwareMonthlyCost?: number | null;
  equipments: (SetupEquipment & { selected: boolean; qty: number })[];
  staff: SetupStaffRole[];
  legalFees: (SetupLegalFeeItem & { selected: boolean })[];
  workingCapitalMonths?: number;
  customUtilities?: number | null;
  customAccounting?: number | null;
  customDailyVolume?: number | null;
  customAvgTicketPrice?: number | null;
  revenueScenario?: RevenueScenarioKey;
  companyType?: CompanyEntityType;
}

export function calculateStaffEmployerCost(netSalary: number): StaffCostDetail {
  if (!netSalary || netSalary <= 0) {
    return { netSalary: 0, grossSalary: 0, sgkEmployerCost: 0, totalEmployerCost: 0 };
  }
  const grossSalary = Math.round(netSalary * 1.28);
  const sgkEmployerCost = Math.round(grossSalary * 0.175);
  const totalEmployerCost = grossSalary + sgkEmployerCost;

  return {
    netSalary,
    grossSalary,
    sgkEmployerCost,
    totalEmployerCost,
  };
}

export function calculateBusinessSetupBudget(params: SetupCalculationParams): BusinessSetupCalculationResult {
  const {
    template,
    city,
    district,
    m2,
    customMonthlyRent,
    depositMonths = 1,
    includeBrokerFee = false,
    includeFitout,
    customFitoutCostPerM2,
    includeInventory = true,
    customInventoryCost,
    includeSoftwareLicense = true,
    customSoftwareInitialCost,
    customSoftwareMonthlyCost,
    equipments = [],
    staff = [],
    legalFees = [],
    workingCapitalMonths = 3,
    customUtilities,
    customAccounting,
    customDailyVolume,
    customAvgTicketPrice,
    revenueScenario = 'realistic',
    companyType = 'limited',
  } = params;
  const entityCfg = getCompanyEntityConfig(companyType);

  // 1. Ekipman / Demirbaş Maliyeti
  const equipmentTotal = (equipments || []).reduce((sum, eq) => {
    if (!eq.selected) return sum;
    const qty = (eq.qty !== undefined && eq.qty !== null) ? eq.qty : eq.defaultQty;
    return sum + eq.unitCost * qty;
  }, 0);

  // 2. Kira ve Taşınma Peşinatı (1 Peşin + 1 Depozito = 2x Kira varsayılan)
  const monthlyRent = customMonthlyRent != null && customMonthlyRent > 0
    ? customMonthlyRent
    : calculateMonthlyRent(city, district, m2);

  const leaseCosts = calculateLeaseInitialCost(monthlyRent, depositMonths, includeBrokerFee);
  const leaseInitialTotal = leaseCosts.totalLeaseUpfront;

  // 3. Tadilat ve Dekorasyon
  const fitoutRate = customFitoutCostPerM2 != null ? customFitoutCostPerM2 : (template.fitoutCostPerM2 || 3000);
  const fitoutTotal = includeFitout ? Math.round(m2 * fitoutRate) : 0;

  // 4. İlk Stok ve Emtia / İlaç Alım Bütçesi
  const initialInventoryTotal = includeInventory
    ? (customInventoryCost != null && customInventoryCost >= 0 ? customInventoryCost : template.initialInventoryCost)
    : 0;

  // 5. Sektörel ERP, POS ve Lisans Maliyeti
  const softwareLicenseInitial = includeSoftwareLicense
    ? (customSoftwareInitialCost != null && customSoftwareInitialCost >= 0 ? customSoftwareInitialCost : (template.softwareLicenseCost?.annual || 0))
    : 0;

  // 6. Resmi Ruhsat ve Harçlar (Şirket türüne göre tescil/noter katsayısı uygulanır)
  const rawLegalFeesTotal = legalFees.reduce((sum, fee) => {
    if (!fee.selected) return sum;
    return sum + fee.cost;
  }, 0);
  const legalFeesTotal = Math.round(rawLegalFeesTotal * entityCfg.legalFeeMultiplier);

  // 7. Aylık Personel Gideri (Detaylı SGK İşveren Dağılımı)
  const staffCostDetails: { role: string; count: number; detail: StaffCostDetail }[] = [];
  let monthlyStaffCost = 0;

  for (const s of staff) {
    if (s.count > 0 && s.avgSalary > 0) {
      const detail = calculateStaffEmployerCost(s.avgSalary);
      staffCostDetails.push({ role: s.role, count: s.count, detail });
      monthlyStaffCost += s.count * detail.totalEmployerCost;
    }
  }

  // 8. Aylık Sabit İşletme Giderleri
  const monthlyUtilities = customUtilities != null ? customUtilities : (template.monthlyUtilitiesEstimate || 5000);
  const monthlyAccounting =
    customAccounting != null
      ? customAccounting
      : Math.round((template.monthlyAccountingFee ?? 2500) * entityCfg.accountingMultiplier);
  const monthlySoftware = includeSoftwareLicense
    ? (customSoftwareMonthlyCost != null && customSoftwareMonthlyCost >= 0 ? customSoftwareMonthlyCost : (template.softwareLicenseCost?.monthlyMaintenance || 0))
    : 0;
  const monthlyStopaj = Math.round(monthlyRent * 0.20); // %20 Kira Stopajı

  const monthlyOperatingCost = Math.round(
    monthlyRent +
    monthlyStopaj +
    monthlyStaffCost +
    monthlyUtilities +
    monthlyAccounting +
    monthlySoftware
  );

  // 9. İşletme Sermayesi Güvence Fonu (Varsayılan 3 ay)
  const workingCapitalReserve = Math.round(monthlyOperatingCost * (workingCapitalMonths || 0));

  // 10. Toplam İlk Kurulum Yatırımı
  const totalInitialInvestment = Math.round(
    equipmentTotal +
    leaseInitialTotal +
    fitoutTotal +
    initialInventoryTotal +
    softwareLicenseInitial +
    legalFeesTotal +
    workingCapitalReserve
  );

  // 11. ADIM 7: GELİR ve CİRO MODELİ ve AMORTİSMAN SÜRESİ HESAPLAMASI (GÜNLÜK vs AYLIK ÜYELİK)
  const revModel = template.revenueModel || {
    periodType: 'daily',
    volumeLabel: 'Günlük İşlem Hacmi',
    unitLabel: 'İşlem',
    priceLabel: 'Birim Satış Tutarı',
    defaultVolume: 10,
    minVolume: 1,
    maxVolume: 100,
    stepVolume: 1,
    avgTicketPrice: 1000,
    grossMarginPercent: 35,
    daysPerMonth: 26,
  };

  const periodType = revModel.periodType || 'daily';
  const regional = calibrateRevenueModelForLocation({
    city,
    district,
    scenario: revenueScenario,
    defaultVolume: revModel.defaultVolume,
    minVolume: revModel.minVolume,
    maxVolume: revModel.maxVolume,
    stepVolume: revModel.stepVolume,
    avgTicketPrice: revModel.avgTicketPrice,
  });

  const currentVolume =
    customDailyVolume != null && customDailyVolume > 0
      ? customDailyVolume
      : regional.calibratedDefaultVolume;
  const avgTicketPrice =
    customAvgTicketPrice != null && customAvgTicketPrice > 0
      ? customAvgTicketPrice
      : regional.calibratedAvgTicketPrice;
  const grossMarginPercent = revModel.grossMarginPercent || 35;

  // Dinamik Başabaş Hesaplama (Bölgesel sepet fiyatına ve aylık/günlük modele duyarlı)
  const unitPrice = avgTicketPrice || template.breakEvenMetric?.unitPrice || 1000;
  const marginRatio = grossMarginPercent / 100;
  const grossProfitPerUnit = Math.max(1, unitPrice * marginRatio);
  const daysPerMonth = revModel.daysPerMonth || 26;

  const calculatedDailyUnits = periodType === 'monthly'
    ? Math.max(1, Math.ceil(monthlyOperatingCost / grossProfitPerUnit))
    : Math.max(1, Math.ceil((monthlyOperatingCost / daysPerMonth) / grossProfitPerUnit));

  const dailyBreakEvenCount = calculatedDailyUnits;

  let monthlyVolume: number;
  if (periodType === 'monthly') {
    // Aylık Düzenli Üyelik / Mükellef / Proje Modeli (Örn: 55 Pilates Üyesi * 3.800 ₺)
    monthlyVolume = currentVolume;
  } else {
    // Günlük Satış / Fiş / Reçete Modeli (Örn: 90 Günlük Kahve * 30 Gün * 220 ₺)
    monthlyVolume = Math.round(currentVolume * daysPerMonth);
  }

  const monthlyGrossRevenue = Math.round(monthlyVolume * avgTicketPrice);
  const monthlyGrossProfit = Math.round(monthlyGrossRevenue * (grossMarginPercent / 100));
  const monthlyNetProfit = Math.round(monthlyGrossProfit - monthlyOperatingCost);

  const isProfitable = monthlyNetProfit > 0;
  const paybackMonths = isProfitable && totalInitialInvestment > 0
    ? Math.min(999, Math.max(1, Math.round((totalInitialInvestment / monthlyNetProfit) * 10) / 10))
    : 0;

  const revenueProjection: RevenueProjectionResult = {
    periodType,
    volumeLabel: revModel.volumeLabel,
    unitLabel: revModel.unitLabel,
    priceLabel: revModel.priceLabel,
    currentVolume,
    monthlyVolume,
    minVolume: regional.calibratedMinVolume,
    maxVolume: regional.calibratedMaxVolume,
    stepVolume: regional.calibratedStepVolume,
    avgTicketPrice,
    grossMarginPercent,
    monthlyGrossRevenue,
    monthlyGrossProfit,
    monthlyFixedCost: monthlyOperatingCost,
    monthlyNetProfit,
    paybackMonths,
    isProfitable,
    regionalTierLabel: regional.calibration.tierLabel,
    regionalVolumeIndexPercent: regional.calibration.volumeIndexPercent,
    regionalPriceIndexPercent: regional.calibration.priceIndexPercent,
  };

  return {
    totalInitialInvestment,
    equipmentTotal,
    leaseInitialTotal,
    fitoutTotal,
    initialInventoryTotal,
    softwareLicenseInitial,
    legalFeesTotal,
    workingCapitalReserve,
    statutoryCapital: resolveEffectiveStatutoryCapital(template.statutoryCapital || 0, companyType),

    monthlyOperatingCost,
    monthlyRent,
    monthlyStaffCost: Math.round(monthlyStaffCost),
    staffCostDetails,
    monthlyUtilities,
    monthlyAccounting,
    monthlySoftware,

    breakEvenMetric: template.breakEvenMetric || {
      label: 'Aylık Gerekli İşlem / Satış Hacmi',
      unitPrice: 1000,
      targetUnitsPerDay: 5,
      unitLabel: 'İşlem / Gün',
    },
    dailyBreakEvenCount,

    revenueProjection,
  };
}
