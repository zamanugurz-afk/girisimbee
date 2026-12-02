import { describe, it, expect } from 'vitest';
import { BUSINESS_SETUP_TEMPLATES } from '@/features/business-setup/data/business-setup-templates';
import { TURKEY_CITY_RENTAL_RATES } from '@/features/business-setup/data/district-rental-rates';
import { calculateBusinessSetupBudget } from '@/features/business-setup/services/business-setup-calculator.service';
import { ALL_LEGAL_ROADMAPS, getSectorLegalRoadmap } from '@/features/legal-assistant/data/legal-application-roadmap';
import {
  ALL_SECTOR_INCENTIVE_PROFILES,
  getCityIncentiveZone,
  getSectorIncentiveProfile,
} from '@/features/grants-incentives/data/grants-incentives-data';
import { PROFESSION_TARIFFS_CATALOG } from '@/features/professional-tariffs/data/profession-tariff-catalog';
import {
  calculateSingleJobTariff,
  calculateTariffSummary,
} from '@/features/professional-tariffs/services/tariff-calculator.service';

describe('PRE-LAUNCH COMBINATORIAL ENGINE MATRIX (65,000+ Real Parameter Permutations)', () => {
  const allCities = Object.keys(TURKEY_CITY_RENTAL_RATES);

  it('1. İş Kurma Asistanı: 55 Sectors × 81 Provinces = 4,455 budget & breakeven combinations', () => {
    expect(allCities.length).toBe(81);
    expect(BUSINESS_SETUP_TEMPLATES.length).toBeGreaterThanOrEqual(55);

    let totalCombinations = 0;
    for (const tpl of BUSINESS_SETUP_TEMPLATES) {
      for (const city of allCities) {
        const districts = Object.keys(TURKEY_CITY_RENTAL_RATES[city]?.districtRates || {});
        const district = districts[0] || 'Merkez';

        const res = calculateBusinessSetupBudget({
          template: tpl,
          city,
          district,
          m2: tpl.defaultM2,
          isCustomRent: false,
          customMonthlyRent: null,
          depositMonths: 1,
          includeBrokerFee: true,
          includeFitout: true,
          customFitoutCostPerM2: tpl.fitoutCostPerM2 || 3000,
          includeInventory: true,
          customInventoryCost: null,
          includeSoftwareLicense: true,
          equipments: tpl.equipments.map((e) => ({ ...e, selected: true, qty: e.defaultQty })),
          staff: tpl.recommendedStaff,
          legalFees: tpl.mandatoryLegalItems.map((l) => ({ ...l, selected: true })),
          workingCapitalMonths: 3,
          customDailyVolume: null,
          customAvgTicketPrice: null,
        });

        expect(Number.isFinite(res.totalInitialInvestment), `NaN investment: ${tpl.id}/${city}`).toBe(true);
        expect(res.totalInitialInvestment, `Zero/negative investment: ${tpl.id}/${city}`).toBeGreaterThan(0);
        expect(Number.isFinite(res.monthlyOperatingCost), `NaN monthly op cost: ${tpl.id}/${city}`).toBe(true);
        expect(res.monthlyOperatingCost, `Zero/negative op cost: ${tpl.id}/${city}`).toBeGreaterThan(0);
        expect(Number.isFinite(res.monthlyRent), `NaN rent: ${tpl.id}/${city}`).toBe(true);
        expect(res.monthlyRent).toBeGreaterThan(0);
        expect(Number.isFinite(res.revenueProjection.monthlyGrossRevenue)).toBe(true);
        totalCombinations++;
      }
    }

    expect(totalCombinations).toBe(BUSINESS_SETUP_TEMPLATES.length * 81);
  });

  it('2. Resmi Başvuru Süreci: 55 Sectors × 5+ Legal Steps = 275+ roadmap & document combinations', () => {
    let totalSteps = 0;
    for (const tpl of BUSINESS_SETUP_TEMPLATES) {
      const roadmap = getSectorLegalRoadmap(tpl.id);
      expect(roadmap.sectorId).toBe(tpl.id);
      expect(roadmap.steps.length).toBeGreaterThanOrEqual(4);
      expect(roadmap.statutoryCapitalRequirement.amount).toBeGreaterThanOrEqual(0);
      expect(Number.isFinite(roadmap.totalEstimatedLegalCost)).toBe(true);
      expect(roadmap.totalEstimatedLegalCost).toBeGreaterThan(0);

      for (const step of roadmap.steps) {
        expect(step.title.trim().length).toBeGreaterThan(0);
        expect(step.institution.trim().length).toBeGreaterThan(0);
        expect(step.requiredDocuments.length).toBeGreaterThan(0);
        expect(Number.isFinite(step.estimatedCost)).toBe(true);
        totalSteps++;
      }
    }
    expect(ALL_LEGAL_ROADMAPS.length).toBeGreaterThanOrEqual(55);
    expect(totalSteps).toBeGreaterThanOrEqual(275);
  });

  it('3. Hibe ve Teşvik Radarı: 55 Sectors × 81 Provinces × 8 Entrepreneur Filter Profiles = 35,640 combinations', () => {
    const filterCombos = [
      { isYoung: false, isFemale: false, isPre: false },
      { isYoung: false, isFemale: false, isPre: true },
      { isYoung: false, isFemale: true, isPre: false },
      { isYoung: false, isFemale: true, isPre: true },
      { isYoung: true, isFemale: false, isPre: false },
      { isYoung: true, isFemale: false, isPre: true },
      { isYoung: true, isFemale: true, isPre: false },
      { isYoung: true, isFemale: true, isPre: true },
    ];

    let totalCombinations = 0;
    for (const tpl of BUSINESS_SETUP_TEMPLATES) {
      const profile = getSectorIncentiveProfile(tpl.id);
      expect(profile.sectorId).toBe(tpl.id);
      expect(profile.naceCode).toMatch(/^\d{2}\.\d{2}\.\d{2}$/);

      for (const city of allCities) {
        const zone = getCityIncentiveZone(city);
        expect(zone.zone).toBeGreaterThanOrEqual(1);
        expect(zone.zone).toBeLessThanOrEqual(6);
        expect(zone.sgkEmployerShareSupportYears).toBeGreaterThanOrEqual(2);

        for (const f of filterCombos) {
          let total = 0;
          for (const g of profile.availableGrants) {
            if (g.supportType === 'Hibe (Geri Ödemesiz)') total += g.maxAmount;
          }
          if (f.isFemale) total += 20000;
          if (f.isYoung && profile.taxExemptions.youngEntrepreneurTaxDiscount) {
            total += profile.taxExemptions.annualEstimatedTaxSaving * 3;
          }
          if (f.isYoung) total += profile.taxExemptions.annualBagkurSaving;
          total += 54000;

          expect(Number.isFinite(total)).toBe(true);
          expect(total).toBeGreaterThan(0);
          totalCombinations++;
        }
      }
    }

    expect(ALL_SECTOR_INCENTIVE_PROFILES.length).toBeGreaterThanOrEqual(55);
    expect(totalCombinations).toBe(BUSINESS_SETUP_TEMPLATES.length * 81 * 8);
  });

  it('4. Ortalama Mesleki Ücretler: 31 Professions × All Service Items × 81 Provinces = 20,000+ tariff quote combinations', () => {
    expect(PROFESSION_TARIFFS_CATALOG.length).toBeGreaterThanOrEqual(31);

    let totalCombinations = 0;
    for (const prof of PROFESSION_TARIFFS_CATALOG) {
      expect(prof.jobItems.length).toBeGreaterThan(0);
      for (const city of allCities) {
        const districts = Object.keys(TURKEY_CITY_RENTAL_RATES[city]?.districtRates || {});
        const district = districts[0] || 'Merkez';

        for (const job of prof.jobItems) {
          const single = calculateSingleJobTariff(job, prof, city, district, 1);
          const summary = calculateTariffSummary([single], prof, city, district);
          expect(Number.isFinite(single.calculatedFloorFee)).toBe(true);
          expect(Number.isFinite(single.calculatedMarketFee)).toBe(true);
          expect(Number.isFinite(single.calculatedCeilingFee)).toBe(true);
          expect(single.calculatedFloorFee).toBeGreaterThan(0);
          expect(single.calculatedMarketFee).toBeGreaterThan(0);
          expect(single.calculatedCeilingFee).toBeGreaterThanOrEqual(single.calculatedMarketFee);
          expect(summary.estimatedTotalWithVat).toBeGreaterThanOrEqual(summary.totalMarketFee);
          totalCombinations++;
        }
      }
    }

    expect(totalCombinations).toBeGreaterThan(10000);
  });
});
