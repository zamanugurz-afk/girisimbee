import { describe, expect, it } from 'vitest';
import { CATEGORY_IDS } from '@/features/listings/config/listing-type-config';
import { analyzeListingCategoryFit } from '@/features/listings/lib/listing-category-fit';

describe('listing-category-fit', () => {
  it('blocks a business transfer listing posted inside Yatırım Arıyorum', () => {
    const result = analyzeListingCategoryFit({
      categoryId: CATEGORY_IDS.yatirimBul,
      title: 'Kadıköy Moda Devren Satılık Kafe',
      shortDescription: 'Acil devren kafe, tüm ekipmanlarıyla komple devir edilecektir.',
    });
    expect(result.verdict).toBe('mismatch_block');
    expect(result.detectedCategoryId).toBe(CATEGORY_IDS.isletmeDevri);
    expect(result.detectedCategoryLabel).toBe('İşletme Devri');
    expect(result.suggestedCreateUrl).toContain(CATEGORY_IDS.isletmeDevri);
  });

  it('blocks a job-seeker listing posted inside Yatırım Arıyorum', () => {
    const result = analyzeListingCategoryFit({
      categoryId: CATEGORY_IDS.yatirimBul,
      title: 'Yazılım Geliştirici Olarak İş Arıyorum',
      shortDescription: 'Özgeçmişim ve 5 yıllık deneyimim var, tam zamanlı iş arıyorum.',
    });
    expect(result.verdict).toBe('mismatch_block');
    expect(result.detectedCategoryId).toBe(CATEGORY_IDS.isBul);
  });

  it('blocks a hiring listing posted inside Yatırım Arıyorum', () => {
    const result = analyzeListingCategoryFit({
      categoryId: CATEGORY_IDS.yatirimBul,
      title: 'Kafemize Deneyimli Garson Aranıyor',
      shortDescription: 'Maaş + SGK + yemek imkanı ile vardiyalı çalışacak personel aranıyor.',
    });
    expect(result.verdict).toBe('mismatch_block');
    expect(result.detectedCategoryId).toBe(CATEGORY_IDS.iseAl);
  });

  it('blocks a franchise listing posted inside Yatırım Arıyorum', () => {
    const result = analyzeListingCategoryFit({
      categoryId: CATEGORY_IDS.yatirimBul,
      title: 'Türkiye Geneli Bayilik Veriyoruz',
      shortDescription: 'İsim hakkı verilir, franchise fırsatımızdan yararlanın.',
    });
    expect(result.verdict).toBe('mismatch_block');
    expect(result.detectedCategoryId).toBe(CATEGORY_IDS.bayilikAl);
  });

  it('allows legitimate startups across all sectors inside Yatırım Arıyorum', () => {
    const legitimateCases = [
      {
        title: 'İstiridye Mantar Yetiştiriciliği Tesisi İçin Yatırımcı',
        shortDescription: 'Üretim kapasitemizi büyütmek için melek yatırımcı arıyoruz.',
      },
      {
        title: 'Rota360 AI E-Fatura SaaS Platformu',
        shortDescription: 'B2B KOBİ yazılım girişimimiz için tohum yatırım turu.',
      },
      {
        title: 'Moda Butik Kafe Zinciri Büyüme Yatırımı',
        shortDescription: 'Yeni şubeler açmak için %15 hisse karşılığı yatırım arıyoruz.',
      },
      {
        title: 'Koyun Çiftliği Modernizasyon Projesi',
        shortDescription: 'Tarım ve hayvancılık girişimimiz için sermaye yatırımı arıyoruz.',
      },
    ];

    for (const c of legitimateCases) {
      const result = analyzeListingCategoryFit({
        categoryId: CATEGORY_IDS.yatirimBul,
        ...c,
      });
      expect(result.verdict, `False positive on: ${c.title}`).toBe('fit');
    }
  });
});
