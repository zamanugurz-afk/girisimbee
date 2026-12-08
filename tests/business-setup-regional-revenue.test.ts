import { describe, it, expect } from 'vitest';
import { BUSINESS_SETUP_TEMPLATES_MAP } from '@/features/business-setup/data/business-setup-templates';
import { calculateBusinessSetupBudget } from '@/features/business-setup/services/business-setup-calculator.service';
import { resolveRegionalEconomicCalibration } from '@/features/business-setup/lib/regional-economic-index';

describe('Business Setup Regional Economic Revenue Calibration', () => {
  const cigkofte = BUSINESS_SETUP_TEMPLATES_MAP['cigkofte-subesi'];

  function runFor(city: string, district: string, revenueScenario: 'conservative' | 'realistic' | 'high_traffic' = 'realistic') {
    return calculateBusinessSetupBudget({
      template: cigkofte,
      city,
      district,
      m2: cigkofte.defaultM2,
      includeFitout: true,
      equipments: cigkofte.equipments.map((e) => ({ ...e, selected: true, qty: e.defaultQty })),
      staff: cigkofte.recommendedStaff,
      legalFees: cigkofte.mandatoryLegalItems.map((l) => ({ ...l, selected: true })),
      revenueScenario,
    });
  }

  it('scales daily volume and ticket price realistically between Kadıköy, Çankaya, and Kars Sarıkamış', () => {
    const kadikoy = runFor('İstanbul', 'Kadıköy');
    const cankaya = runFor('Ankara', 'Çankaya');
    const sarikamis = runFor('Kars', 'Sarıkamış');
    const kagizman = runFor('Kars', 'Kağızman');

    // Kadıköy > Çankaya > Sarıkamış > Kağızman
    expect(kadikoy.revenueProjection.currentVolume).toBeGreaterThan(cankaya.revenueProjection.currentVolume);
    expect(cankaya.revenueProjection.currentVolume).toBeGreaterThan(sarikamis.revenueProjection.currentVolume);
    expect(sarikamis.revenueProjection.currentVolume).toBeGreaterThan(kagizman.revenueProjection.currentVolume);

    // Sarıkamış çiğköfteci asla metropol varsayılanı olan 95 paket/gün ile başlamaz
    expect(sarikamis.revenueProjection.currentVolume).toBeLessThanOrEqual(50);
    expect(sarikamis.revenueProjection.minVolume).toBeLessThan(30);
    expect(sarikamis.revenueProjection.avgTicketPrice).toBeLessThan(kadikoy.revenueProjection.avgTicketPrice);
  });

  it('applies conservative, realistic, and high_traffic location scenarios cleanly', () => {
    const cons = runFor('Kars', 'Sarıkamış', 'conservative');
    const real = runFor('Kars', 'Sarıkamış', 'realistic');
    const high = runFor('Kars', 'Sarıkamış', 'high_traffic');

    expect(cons.revenueProjection.currentVolume).toBeLessThan(real.revenueProjection.currentVolume);
    expect(real.revenueProjection.currentVolume).toBeLessThan(high.revenueProjection.currentVolume);
  });

  it('preserves explicit user manual volume and price overrides', () => {
    const custom = calculateBusinessSetupBudget({
      template: cigkofte,
      city: 'Kars',
      district: 'Sarıkamış',
      m2: cigkofte.defaultM2,
      includeFitout: true,
      equipments: cigkofte.equipments.map((e) => ({ ...e, selected: true, qty: e.defaultQty })),
      staff: cigkofte.recommendedStaff,
      legalFees: cigkofte.mandatoryLegalItems.map((l) => ({ ...l, selected: true })),
      customDailyVolume: 55,
      customAvgTicketPrice: 125,
    });

    expect(custom.revenueProjection.currentVolume).toBe(55);
    expect(custom.revenueProjection.avgTicketPrice).toBe(125);
  });

  it('classifies regional economic tiers accurately across Turkey', () => {
    expect(resolveRegionalEconomicCalibration('İstanbul', 'Kadıköy').tierLabel).toBe('Yüksek Yoğunluklu Metropol');
    expect(resolveRegionalEconomicCalibration('Ankara', 'Çankaya').tierLabel).toBe('Gelişmiş Şehir Merkezi');
    expect(resolveRegionalEconomicCalibration('Kars', 'Sarıkamış').tierLabel).toBe('Yerel / Düşük Yoğunluklu Pazar');
  });
});
