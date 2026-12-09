import { describe, expect, it } from 'vitest';
import {
  INVESTOR_SECTOR_OPTIONS,
  BUSINESS_MODEL_OPTIONS,
  TARGET_CUSTOMER_OPTIONS,
  PRODUCT_STATUS_OPTIONS,
  REVENUE_STATUS_OPTIONS,
  TRACTION_STATUS_OPTIONS,
  SEEKING_INVESTMENT_AMOUNT_RANGES,
  USE_OF_FUNDS_OPTIONS,
} from '@/features/listings/config/listing-field-options';
import {
  rankSeekingFieldOptions,
  computeSeekingSmartCascade,
  estimateValuationFromOffer,
  isNonPhysicalProductContext,
  filterAndRankOptionsByQuery,
} from '@/features/investments/lib/seeking-smart-intelligence';
import { isSeekingCustomFieldVisible } from '@/features/investments/lib/seeking-form-visibility';
import { buildInvestmentContext, listEnteredMetrics } from '@/features/investments/lib/investment-context';
import { buildInvestmentSummaryDraft } from '@/features/investments/lib/investment-summary';
import {
  formatLiveSentenceCaseTr,
  formatLiveTitleCaseTr,
} from '@/features/listings/lib/listing-content-quality';

describe('seeking-smart-intelligence', () => {
  it('infers AI / SaaS / Fintech sectors from manual title and product name', () => {
    const res = rankSeekingFieldOptions('sector', INVESTOR_SECTOR_OPTIONS, {
      title: 'Rota360 AI E-Fatura SaaS Otomasyonu',
      values: { productName: 'Rota360 ERP' },
    });

    expect(res.topMatch).toBeTruthy();
    expect(['SaaS / Yazılım', 'Yapay zeka', 'Fintech']).toContain(res.rankedOptions[0]);
    expect(res.recommendedSet.has('SaaS / Yazılım')).toBe(true);
    expect(res.recommendedSet.has('Yapay zeka')).toBe(true);
  });

  it('prioritizes B2B / KOBİ / Enterprise customers when SaaS + KOBİ manual text is entered', () => {
    const res = rankSeekingFieldOptions('targetCustomer', TARGET_CUSTOMER_OPTIONS, {
      title: 'KOBİ ler için Yapay Zeka ERP',
      values: {
        sector: 'SaaS / Yazılım',
        businessModel: ['SaaS', 'Abonelik'],
      },
    });

    expect(['B2B', 'KOBİ']).toContain(res.rankedOptions[0]);
    expect(res.recommendedSet.has('KOBİ')).toBe(true);
    expect(res.recommendedSet.has('B2B')).toBe(true);
  });

  it('prioritizes SaaS & Abonelik business models for Yapay zeka sector', () => {
    const res = rankSeekingFieldOptions('businessModel', BUSINESS_MODEL_OPTIONS, {
      title: 'AI Otomasyon Platformu',
      values: { sector: 'Yapay zeka' },
    });

    expect(res.rankedOptions[0]).toBe('SaaS');
    expect(res.recommendedSet.has('Abonelik')).toBe(true);
  });

  it('ranks productStatus and investmentAmount based on startup stage', () => {
    const prod = rankSeekingFieldOptions('productStatus', PRODUCT_STATUS_OPTIONS, {
      values: { stage: 'MVP aşaması' },
    });
    expect(prod.rankedOptions[0]).toBe('MVP');
    expect(prod.recommendedSet.has('Beta')).toBe(true);

    const amount = rankSeekingFieldOptions('investmentAmount', SEEKING_INVESTMENT_AMOUNT_RANGES, {
      values: { stage: 'Büyüme aşaması' },
    });
    expect(amount.rankedOptions[0]).toBe('2.500.000 - 5.000.000 TL');
  });

  it('prioritizes AI / software funds for Yapay zeka + MVP', () => {
    const funds = rankSeekingFieldOptions('useOfFunds', USE_OF_FUNDS_OPTIONS, {
      values: { sector: 'Yapay zeka', stage: 'MVP aşaması' },
    });

    expect(funds.recommendedSet.has('Yapay zeka')).toBe(true);
    expect(funds.recommendedSet.has('Yazılım geliştirme')).toBe(true);
  });

  it('cascades smart defaults for Fikir aşaması without overwriting existing user values', () => {
    const emptyCascade = computeSeekingSmartCascade('stage', 'Fikir aşaması', {});
    expect(emptyCascade).toEqual({
      productStatus: 'Fikir',
      revenueStatus: 'Gelir yok',
      tractionStatus: 'Müşteri yok',
    });

    const partialCascade = computeSeekingSmartCascade('stage', 'Fikir aşaması', {
      productStatus: 'MVP',
    });
    expect(partialCascade.productStatus).toBeUndefined();
    expect(partialCascade.revenueStatus).toBe('Gelir yok');
  });

  it('hides demoUrl for pure idea stage', () => {
    expect(
      isSeekingCustomFieldVisible('demoUrl', {
        customFields: { stage: 'Fikir aşaması', productStatus: 'Fikir' },
      }),
    ).toBe(false);

    expect(
      isSeekingCustomFieldVisible('demoUrl', {
        customFields: { stage: 'MVP aşaması', productStatus: 'MVP' },
      }),
    ).toBe(true);
  });

  it('estimates implied post-money valuation from range midpoint and equity %', () => {
    expect(
      estimateValuationFromOffer('500.000 - 1.000.000 TL', '', 10),
    ).toBe('7.500.000 TL');

    expect(
      estimateValuationFromOffer('Özel tutar', '2.000.000', 20),
    ).toBe('10.000.000 TL');

    expect(
      estimateValuationFromOffer('500.000 - 1.000.000 TL', '', 'Belirtilmedi'),
    ).toBeNull();
  });

  it('formats manual title and brand fields in live Turkish Title Case while preserving spaces and acronyms', () => {
    expect(formatLiveTitleCaseTr('işletme referans ai modeliyle referans sistemi')).toBe(
      'İşletme Referans AI Modeliyle Referans Sistemi',
    );
    expect(formatLiveTitleCaseTr('ROTA360 e-fatura saas ')).toBe('Rota360 E-Fatura SaaS ');
    expect(formatLiveTitleCaseTr('aile')).toBe('Aile');
  });

  it('detects non-physical / digital products for optional city & district Belirtilmedi', () => {
    expect(isNonPhysicalProductContext({ sector: 'Yapay zeka' })).toBe(true);
    expect(isNonPhysicalProductContext({ businessModel: ['SaaS'] })).toBe(true);
    expect(isNonPhysicalProductContext({ title: 'Rota360 AI E-Fatura Platformu' })).toBe(true);
    expect(isNonPhysicalProductContext({ sector: 'Perakende', title: 'Kadıköy Butik Kafe' })).toBe(false);
  });

  it('capitalizes first letter and sentence starts in live Turkish Sentence Case without touching URLs', () => {
    expect(formatLiveSentenceCaseTr('işletmelerin referans sorununa çözüm. ikinci cümle!')).toBe(
      'İşletmelerin referans sorununa çözüm. İkinci cümle!',
    );
    expect(formatLiveSentenceCaseTr('https://rota360.com/demo')).toBe('https://rota360.com/demo');
  });

  it('surfaces closest semantic and prefix options when typing in dropdowns (e.g. "w" / "web" -> yazılım/SaaS)', () => {
    const wMatches = filterAndRankOptionsByQuery(INVESTOR_SECTOR_OPTIONS, 'w');
    expect(wMatches.slice(0, 2)).toContain('Bilişim / Yazılım');
    expect(wMatches.slice(0, 2)).toContain('SaaS / Yazılım');

    const webMatches = filterAndRankOptionsByQuery(INVESTOR_SECTOR_OPTIONS, 'web');
    expect(webMatches[0]).toBe('Bilişim / Yazılım');

    const aiMatches = filterAndRankOptionsByQuery(INVESTOR_SECTOR_OPTIONS, 'ai');
    expect(aiMatches[0]).toBe('Yapay zeka');

    const saglikMatches = filterAndRankOptionsByQuery(INVESTOR_SECTOR_OPTIONS, 'saglik');
    expect(saglikMatches[0]).toBe('Sağlık teknolojisi');
  });

  it('matches "Koyun Çiftliğim için Ortak Arıyorum" to Tarım ve Hayvancılık and NEVER Oyun', () => {
    const res = rankSeekingFieldOptions('sector', INVESTOR_SECTOR_OPTIONS, {
      title: 'Koyun Çiftliğim için Ortak Arıyorum',
    });
    expect(res.rankedOptions[0]).toBe('Tarım ve Hayvancılık');
    expect(res.recommendedSet.has('Oyun')).toBe(false);
  });

  it('matches "Mantar Yetiştiriciliği" to real-world agricultural sector, models, and customers (never SaaS/B2B first)', () => {
    const sectorRes = rankSeekingFieldOptions('sector', INVESTOR_SECTOR_OPTIONS, {
      title: 'İstiridye Mantar Yetiştiriciliği Tesisi',
    });
    expect(sectorRes.rankedOptions[0]).toBe('Tarım ve Hayvancılık');

    const modelRes = rankSeekingFieldOptions('businessModel', BUSINESS_MODEL_OPTIONS, {
      title: 'İstiridye Mantar Yetiştiriciliği Tesisi',
      values: { sector: 'Tarım ve Hayvancılık' },
    });
    expect(modelRes.rankedOptions[0]).toBe('Üretim ve Doğrudan Satış');
    expect(modelRes.rankedOptions.slice(0, 3)).toContain('Toptan Satış');
    expect(modelRes.recommendedSet.has('SaaS')).toBe(false);

    const customerRes = rankSeekingFieldOptions('targetCustomer', TARGET_CUSTOMER_OPTIONS, {
      title: 'İstiridye Mantar Yetiştiriciliği Tesisi',
      values: { sector: 'Tarım ve Hayvancılık' },
    });
    expect(customerRes.rankedOptions.slice(0, 3)).toContain('Toptancılar ve Distribütörler');
    expect(customerRes.rankedOptions.slice(0, 3)).toContain('Market ve Perakende Zincirleri');
    expect(customerRes.rankedOptions.slice(0, 3)).toContain('Restoran, Otel ve Kafe (HORECA)');
  });

  it('prevents logical contradiction: İlk gelir removes Müşteri yok and auto-updates tractionStatus', () => {
    const tractionOpts = rankSeekingFieldOptions('tractionStatus', TRACTION_STATUS_OPTIONS, {
      values: { revenueStatus: 'İlk gelir' },
    });
    expect(tractionOpts.rankedOptions).not.toContain('Müşteri yok');
    expect(tractionOpts.rankedOptions[0]).toBe('İlk müşteriler');

    const cascade = computeSeekingSmartCascade('revenueStatus', 'İlk gelir', {
      tractionStatus: 'Müşteri yok',
    });
    expect(cascade.tractionStatus).toBe('İlk müşteriler');

    const revOpts = rankSeekingFieldOptions('revenueStatus', REVENUE_STATUS_OPTIONS, {
      values: { stage: 'Büyüme aşaması' },
    });
    expect(revOpts.rankedOptions).not.toContain('Gelir yok');
  });

  it('never leaks "Belirtilmedi%" or "Belirtilmedi" metrics into summary, highlights, or entered metrics', () => {
    const ctx = buildInvestmentContext({
      title: 'Uzaktan Eğitim Firmamız için Yatırımcı',
      city: 'İstanbul Anadolu Yakası',
      customFields: {
        productName: 'Belirtilmedi',
        sector: 'Eğitim teknolojisi',
        stage: 'Fikir aşaması',
        productStatus: 'Fikir',
        businessModel: ['Abonelik'],
        targetCustomer: ['B2B'],
        problem: 'Uzaktan eğitimin daha ucuz olması',
        solution: 'Üyelik olmadan giriş',
        differentiation: 'Ücret politikası',
        revenueStatus: 'İlk gelir',
        tractionStatus: 'İlk müşteriler',
        investmentAmount: "500.000 TL'ye kadar",
        equityOffered: 'Belirtilmedi',
        valuation: 'Belirtilmedi',
        mrr: 'Belirtilmedi',
        growthRate: 'Belirtilmedi',
        useOfFunds: ['Ürün geliştirme'],
      },
    });

    expect(ctx.productName).toBe('');
    expect(ctx.investmentOffer.equityOffered).toBe('');
    expect(ctx.investmentOffer.valuation).toBe('');
    expect(listEnteredMetrics(ctx)).toHaveLength(0);

    const draft = buildInvestmentSummaryDraft(ctx);
    expect(draft.longDescription).not.toContain('Belirtilmedi');
    expect(draft.shortDescription).not.toContain('Belirtilmedi');
    expect(draft.highlights.join(' ')).not.toContain('Belirtilmedi');
    expect(draft.longDescription).toContain('Eğitim teknolojisi');
    expect(draft.longDescription).toContain("500.000 TL'ye kadar");
    expect(draft.longDescription).toContain('Ürün geliştirme');
  });

  it('overwrites contradictory revenueStatus and tractionStatus when switching stage between Fikir and Gelir elde ediliyor', () => {
    const afterRevenueStage = computeSeekingSmartCascade('stage', 'Gelir elde ediliyor', {
      productStatus: 'Fikir',
      revenueStatus: 'Gelir yok',
      tractionStatus: 'Müşteri yok',
    });
    expect(afterRevenueStage.productStatus).toBe('Canlı ürün');
    expect(afterRevenueStage.revenueStatus).toBe('Düzenli gelir');
    expect(afterRevenueStage.tractionStatus).toBe('Aktif müşteri tabanı');

    const backToIdea = computeSeekingSmartCascade('stage', 'Fikir aşaması', {
      productStatus: 'Canlı ürün',
      revenueStatus: 'Düzenli gelir',
      tractionStatus: 'Aktif müşteri tabanı',
    });
    expect(backToIdea.productStatus).toBe('Fikir');
    expect(backToIdea.revenueStatus).toBe('Gelir yok');
    expect(backToIdea.tractionStatus).toBe('Müşteri yok');
  });
});
