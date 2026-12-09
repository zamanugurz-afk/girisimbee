import { describe, expect, it } from 'vitest';
import { CATEGORY_IDS } from '@/features/listings/config/listing-type-config';
import {
  estimateBusinessPaybackHint,
  isNonPhysicalCategoryContext,
  rankCategoryFieldOptions,
  reconcileCategoryFieldConsistency,
} from '@/features/listings/lib/category-smart-intelligence';

describe('category-smart-intelligence', () => {
  it('ranks Ortak Arıyorum partnershipType & expertise from SaaS/AI vs Cafe titles', () => {
    const types = ['Sermaye Ortağı', 'Operasyon Ortağı', 'Teknik / CTO Ortağı', 'Satış Ortağı'];
    const saas = rankCategoryFieldOptions('partnershipType', types, {
      categoryId: CATEGORY_IDS.ortakBul,
      title: 'Yapay Zeka SaaS Girişimimize Kurucu Ortak',
    });
    expect(saas.rankedOptions[0]).toBe('Teknik / CTO Ortağı');

    const cafe = rankCategoryFieldOptions('partnershipType', types, {
      categoryId: CATEGORY_IDS.ortakBul,
      title: 'Kadıköy Butik Kafe İçin Ortak',
    });
    expect(cafe.rankedOptions[0]).toBe('Operasyon Ortağı');
  });

  it('ranks İşletme Devri businessType & sector and reconciles closed operationalStatus', () => {
    const types = ['E-Ticaret Mağazası', 'Atölye / Fabrika', 'Kafe / Kahve Dükkanı', 'Otel / Pansiyon'];
    const cafeRes = rankCategoryFieldOptions('businessType', types, {
      categoryId: CATEGORY_IDS.isletmeDevri,
      title: 'Moda Caddesinde Devren Kahve Dükkanı',
    });
    expect(cafeRes.rankedOptions[0]).toBe('Kafe / Kahve Dükkanı');

    const patch = reconcileCategoryFieldConsistency(CATEGORY_IDS.isletmeDevri, 'operationalStatus', {
      operationalStatus: 'Kapalı / Atıl',
      monthlyRevenue: '250.000 TL - 500.000 TL',
    });
    expect(patch.monthlyRevenue).toBe('');
  });

  it('ranks Bayilik / Franchise sector & model from brand/title', () => {
    const models = ['Cadde Mağazası', 'Kiosk / Express Stand', 'Online / Dijital Bayilik'];
    const kioskRes = rankCategoryFieldOptions('franchiseModel', models, {
      categoryId: CATEGORY_IDS.bayilikAl,
      title: 'AVM İçi Kahve Kiosk Express Bayilik',
    });
    expect(kioskRes.rankedOptions[0]).toBe('Kiosk / Express Stand');
  });

  it('ranks Career workplacePreference for remote software vs on-site restaurant roles', () => {
    const wp = ['İş Yerinde (Ofis / Saha)', 'Hibrit', 'Uzaktan (Remote)'];
    const devRes = rankCategoryFieldOptions('workplacePreference', wp, {
      categoryId: CATEGORY_IDS.iseAl,
      title: 'Senior Frontend Yazılım Geliştirici',
    });
    expect(devRes.rankedOptions[0]).toBe('Uzaktan (Remote)');

    const chefRes = rankCategoryFieldOptions('workplacePreference', wp, {
      categoryId: CATEGORY_IDS.iseAl,
      title: 'Restoranımıza Deneyimli Garson ve Aşçı',
    });
    expect(chefRes.rankedOptions[0]).toBe('İş Yerinde (Ofis / Saha)');
    expect(chefRes.rankedOptions[chefRes.rankedOptions.length - 1]).toBe('Uzaktan (Remote)');
  });

  it('ranks Dijital ve AI solutionType & deliveryModel from title', () => {
    const solutions = ['Mobil Uygulama', 'Yapay Zeka / AI Otomasyon', 'E-Ticaret Altyapısı'];
    const res = rankCategoryFieldOptions('solutionType', solutions, {
      categoryId: CATEGORY_IDS.dijitalAi,
      title: 'WhatsApp Müşteri Destek AI Chatbot Ajanı',
    });
    expect(res.rankedOptions[0]).toBe('Yapay Zeka / AI Otomasyon');
  });

  it('ranks Hizmetler serviceCategory & pricingType from title', () => {
    const cats = ['Nakliyat ve Taşıma', 'Elektrik Tesisat', 'Hukuk ve Danışmanlık', 'Temizlik'];
    const res = rankCategoryFieldOptions('serviceCategory', cats, {
      categoryId: CATEGORY_IDS.hizmetler,
      title: 'Evden Eve Şehir İçi Nakliyat Hizmeti',
    });
    expect(res.rankedOptions[0]).toBe('Nakliyat ve Taşıma');
  });

  it('estimates business payback period accurately', () => {
    // 1.200.000 TL price, 400.000 TL monthly revenue, 25% net margin = 100.000 TL/mo -> ~12 ay
    expect(estimateBusinessPaybackHint('1.200.000', '400.000', '25')).toBe('~12 ay');
    // 2.400.000 TL price, 400.000 TL monthly revenue, 25% net margin = 100.000 TL/mo -> ~24 ay (2 yıl)
    expect(estimateBusinessPaybackHint(2_400_000, 400_000, 25)).toBe('~24 ay (2 yıl)');
  });

  it('detects non-physical contexts across Dijital AI, remote services, remote careers and digital partnerships', () => {
    expect(isNonPhysicalCategoryContext({ categoryId: CATEGORY_IDS.dijitalAi })).toBe(true);
    expect(
      isNonPhysicalCategoryContext({
        categoryId: CATEGORY_IDS.hizmetler,
        title: 'Kurumsal SEO ve Web Tasarım Hizmeti',
      }),
    ).toBe(true);
    expect(
      isNonPhysicalCategoryContext({
        categoryId: CATEGORY_IDS.hizmetler,
        title: 'Kadıköy Su Tesisat ve Kombi Tamiri',
      }),
    ).toBe(false);
    expect(
      isNonPhysicalCategoryContext({
        categoryId: CATEGORY_IDS.iseAl,
        values: { workplacePreference: 'Uzaktan (Remote)' },
      }),
    ).toBe(true);
  });
});
