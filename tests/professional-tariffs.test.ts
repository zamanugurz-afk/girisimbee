import { describe, it, expect } from 'vitest';
import {
  PROFESSION_TARIFFS_CATALOG,
  getProfessionTariffById,
  getProfessionsByCategoryGroup,
  TARIFF_CATEGORY_GROUPS,
  LEGAL_BASES_REGISTRY,
  getRegionalTariffMultiplier,
  calculateSingleJobTariff,
  calculateTariffSummary,
  formatCurrencyTRY,
} from '../features/professional-tariffs';

describe('Ortalama Mesleki Ücretler ve Tarife Motoru Test Paketi', () => {
  it('1. Katalogda en az 30 meslek profili ve eksiksiz alt kategoriler bulunmalıdır', () => {
    expect(PROFESSION_TARIFFS_CATALOG.length).toBeGreaterThanOrEqual(30);
    
    PROFESSION_TARIFFS_CATALOG.forEach((prof) => {
      expect(prof.id).toBeTruthy();
      expect(prof.title).toBeTruthy();
      expect(prof.jobItems.length).toBeGreaterThanOrEqual(3);
      expect(prof.subCategories.length).toBeGreaterThanOrEqual(2);
      expect(prof.aiMarketIndex).toBeGreaterThanOrEqual(9.0);
    });
  });

  it('2. Tüm iş kalemlerinde mantıksal fiyat hiyerarşisi olmalıdır (Taban <= Ortalama <= Tavan)', () => {
    let totalJobs = 0;
    PROFESSION_TARIFFS_CATALOG.forEach((prof) => {
      prof.jobItems.forEach((job) => {
        totalJobs++;
        expect(job.officialFloorFee).toBeGreaterThan(0);
        expect(job.avgMarketFee).toBeGreaterThanOrEqual(job.officialFloorFee);
        expect(job.ceilingFee).toBeGreaterThanOrEqual(job.avgMarketFee);
        expect(job.unit).toBeTruthy();
        expect(job.code).toBeTruthy();
      });
    });
    expect(totalJobs).toBeGreaterThanOrEqual(100);
  });

  it('3. Resmi mevzuat ve birlik kayıtları eksiksiz tanımlı olmalıdır', () => {
    Object.values(LEGAL_BASES_REGISTRY).forEach((basis) => {
      expect(basis.code).toBeTruthy();
      expect(basis.authority).toBeTruthy();
      expect(basis.regulationTitle).toBeTruthy();
      expect([10, 20]).toContain(basis.vatRate);
    });
  });

  it('4. Bölgesel çarpan motoru Kadıköy, metropol, büyükşehir ve Anadolu katsayılarını doğru üretmelidir', () => {
    const kadikoy = getRegionalTariffMultiplier('İstanbul', 'Kadıköy');
    expect(kadikoy.multiplier).toBe(1.30);
    expect(kadikoy.tierName).toBe('Metropol Lüks');

    const kartal = getRegionalTariffMultiplier('İstanbul', 'Kartal');
    expect(kartal.multiplier).toBe(1.18);
    expect(kartal.tierName).toBe('Metropol Standart');

    const cankaya = getRegionalTariffMultiplier('Ankara', 'Çankaya');
    expect(cankaya.multiplier).toBe(1.30);

    const bursa = getRegionalTariffMultiplier('Bursa', 'Osmangazi');
    expect(bursa.multiplier).toBe(1.18);

    const konya = getRegionalTariffMultiplier('Konya', 'Merkez');
    expect(konya.multiplier).toBe(1.08);

    const kirsehir = getRegionalTariffMultiplier('Kırşehir', 'Merkez');
    expect(kirsehir.multiplier).toBe(1.00);
    expect(kirsehir.tierName).toBe('Anadolu Merkez');
  });

  it('5. Tekil iş kalemi hesaplayıcısı resmi taban fiyatı asla yasal sınırın altına düşürmemelidir', () => {
    const avukat = getProfessionTariffById('avukat')!;
    const agirCeza = avukat.jobItems.find((j) => j.id === 'avukat-agir-ceza')!;

    // Kadıköy (1.30x)
    const resKadikoy = calculateSingleJobTariff(agirCeza, avukat, 'İstanbul', 'Kadıköy');
    expect(resKadikoy.calculatedFloorFee).toBeGreaterThanOrEqual(agirCeza.officialFloorFee);
    expect(resKadikoy.calculatedMarketFee).toBe(agirCeza.avgMarketFee * 1.30);

    // Kırsal (0.94x) - Yasal taban asla 48.000 TL altına düşmemelidir
    const resYerel = calculateSingleJobTariff(agirCeza, avukat, 'Yozgat', 'Akdağmadeni');
    expect(resYerel.calculatedFloorFee).toBeGreaterThanOrEqual(agirCeza.officialFloorFee);
  });

  it('6. Tarife özet motoru KDV, toplamlar ve kalem adedini eksiksiz hesaplamalıdır', () => {
    const smmm = getProfessionTariffById('smmm')!;
    const job1 = smmm.jobItems[0];
    const job2 = smmm.jobItems[1];

    const sel1 = calculateSingleJobTariff(job1, smmm, 'İstanbul', 'Kadıköy');
    const sel2 = calculateSingleJobTariff(job2, smmm, 'İstanbul', 'Kadıköy');

    const summary = calculateTariffSummary([sel1, sel2], smmm, 'İstanbul', 'Kadıköy');

    expect(summary.selectedItemsCount).toBe(2);
    expect(summary.totalMarketFee).toBe(sel1.calculatedMarketFee + sel2.calculatedMarketFee);
    expect(summary.estimatedVatAmount).toBe(Math.round((summary.totalMarketFee * 20) / 100));
    expect(summary.estimatedTotalWithVat).toBe(summary.totalMarketFee + summary.estimatedVatAmount);
    expect(summary.regionalMultiplier).toBe(1.30);
  });

  it('7. Kategori grubuna göre meslek filtreleme doğru çalışmalıdır', () => {
    const all = getProfessionsByCategoryGroup('all');
    expect(all.length).toBe(PROFESSION_TARIFFS_CATALOG.length);

    const legalFinance = getProfessionsByCategoryGroup('legal-finance');
    expect(legalFinance.length).toBeGreaterThanOrEqual(2);
    expect(legalFinance.some((p) => p.id === 'avukat')).toBe(true);
    expect(legalFinance.some((p) => p.id === 'smmm')).toBe(true);

    const crafts = getProfessionsByCategoryGroup('crafts-technical');
    expect(crafts.some((p) => p.id === 'cilingir')).toBe(true);
    expect(crafts.some((p) => p.id === 'tesisatci')).toBe(true);
  });
});
