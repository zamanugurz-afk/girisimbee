import { describe, it, expect } from 'vitest';
import { MASTER_SECTORS_LIST } from '@/features/common/master-sectors-registry';
import {
  LEGAL_APPLICATION_ROADMAPS,
  ALL_LEGAL_ROADMAPS,
} from '@/features/legal-assistant/data/legal-application-roadmap';
import {
  BUSINESS_TEMPLATES,
  BUSINESS_SETUP_TEMPLATES,
} from '@/features/business-setup/data/business-setup-templates';
import { calculateBusinessSetupBudget } from '@/features/business-setup/services/business-setup-calculator.service';
import {
  SECTOR_INCENTIVE_PROFILES,
  ALL_SECTOR_INCENTIVE_PROFILES,
} from '@/features/grants-incentives/data/grants-incentives-data';

describe('Girişimbee 55 Sektör ve Hesaplama Tabloları Uyumluluk Denetimi', () => {
  it('1. Master sektör havuzunda 55 sektör bulunmalıdır ve id değerleri benzersiz olmalıdır', () => {
    expect(MASTER_SECTORS_LIST.length).toBe(55);
    const ids = MASTER_SECTORS_LIST.map((s) => s.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(55);
  });

  it('2. Tüm 55 sektör Hukuk, Bütçe ve Hibe veri tabanlarında eksiksiz bulunmalıdır', () => {
    MASTER_SECTORS_LIST.forEach((sector) => {
      expect(
        LEGAL_APPLICATION_ROADMAPS[sector.id],
        `Legal roadmap missing for sector: ${sector.id}`,
      ).toBeDefined();

      expect(
        BUSINESS_TEMPLATES[sector.id],
        `Business setup template missing for sector: ${sector.id}`,
      ).toBeDefined();

      expect(
        SECTOR_INCENTIVE_PROFILES[sector.id],
        `Incentive profile missing for sector: ${sector.id}`,
      ).toBeDefined();
    });
  });

  it('3. Resmi Başvuru (Hukuk) hesaplama tablosu matematiksel olarak tutarlı olmalıdır', () => {
    ALL_LEGAL_ROADMAPS.forEach((roadmap) => {
      expect(roadmap.totalEstimatedLegalCost).toBeGreaterThan(0);
      expect(roadmap.steps.length).toBe(5);

      const sumSteps = roadmap.steps.reduce((sum, s) => sum + s.estimatedCost, 0);
      expect(
        Math.abs(sumSteps - roadmap.totalEstimatedLegalCost),
        `Sector ${roadmap.sectorId} sum of step costs (${sumSteps}) != totalEstimatedLegalCost (${roadmap.totalEstimatedLegalCost})`,
      ).toBeLessThanOrEqual(5);

      // Yasal asgari sermaye kontrolü
      if (roadmap.statutoryCapitalRequirement.amount < 50000) {
        console.log(`Low capital sector: ${roadmap.sectorId} (${roadmap.sectorName}) -> ${roadmap.statutoryCapitalRequirement.amount}`);
      }
      expect(roadmap.statutoryCapitalRequirement.amount).toBeGreaterThanOrEqual(0);
    });
  });

  it('4. İş Kurma Asistanı bütçe hesaplamaları matematiksel olarak tutarlı olmalıdır', () => {
    BUSINESS_SETUP_TEMPLATES.forEach((template) => {
      expect(template.defaultM2).toBeGreaterThanOrEqual(20);
      expect(template.equipments.length).toBeGreaterThan(0);
      expect(template.mandatoryLegalItems.length).toBeGreaterThan(0);

      // Hesaplama motoru testi
      const budget = calculateBusinessSetupBudget({
        template,
        city: 'İstanbul',
        district: 'Kadıköy',
        m2: template.defaultM2,
        includeFitout: true,
        equipments: template.equipments.map((e) => ({ ...e, selected: true, qty: e.defaultQty })),
        staff: template.recommendedStaff,
        legalFees: template.mandatoryLegalItems.map((l) => ({ ...l, selected: true })),
      });

      expect(budget.totalInitialInvestment).toBeGreaterThan(0);
      expect(budget.equipmentTotal).toBeGreaterThan(0);
      expect(budget.leaseInitialTotal).toBeGreaterThan(0);
      expect(budget.fitoutTotal).toBeGreaterThan(0);
      expect(budget.monthlyOperatingCost).toBeGreaterThan(0);

      const computedTotal =
        budget.equipmentTotal +
        budget.leaseInitialTotal +
        budget.fitoutTotal +
        budget.initialInventoryTotal +
        budget.softwareLicenseInitial +
        budget.legalFeesTotal +
        budget.workingCapitalReserve;

      expect(
        Math.abs(computedTotal - budget.totalInitialInvestment),
        `Template ${template.id} investment components != totalInitialInvestment`,
      ).toBeLessThanOrEqual(2);
    });
  });

  it('5. Hibe ve Teşvik hesaplamaları tutarlı olmalıdır', () => {
    ALL_SECTOR_INCENTIVE_PROFILES.forEach((profile) => {
      expect(profile.naceCode).toMatch(/^\d{2}\.\d{2}(\.\d{2})?$/);
      expect(profile.availableGrants.length).toBeGreaterThan(0);

      const totalGrants = profile.availableGrants.reduce((s, g) => s + g.maxAmount, 0);
      expect(totalGrants).toBeGreaterThan(0);
      expect(profile.taxExemptions.annualEstimatedTaxSaving).toBeGreaterThan(0);
      expect(profile.taxExemptions.annualBagkurSaving).toBeGreaterThan(0);
    });
  });
});
