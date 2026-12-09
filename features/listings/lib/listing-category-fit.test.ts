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

  it('detects cross-category mismatches across all other 7 categories', () => {
    // İşletme Devri inside Hizmetler
    const r1 = analyzeListingCategoryFit({
      categoryId: CATEGORY_IDS.hizmetler,
      title: 'Acil Devren Satılık Kafe',
      shortDescription: 'Komple devir, devir bedeli görüşülür.',
    });
    expect(r1.verdict).toBe('mismatch_block');
    expect(r1.detectedCategoryId).toBe(CATEGORY_IDS.isletmeDevri);

    // Bayilik Veriyoruz inside İş Arıyorum
    const r2 = analyzeListingCategoryFit({
      categoryId: CATEGORY_IDS.isBul,
      title: 'Türkiye Geneli Bayilik Veriyoruz',
      shortDescription: 'Franchise fırsatı, isim hakkı verilir.',
    });
    expect(r2.verdict).toBe('mismatch_block');
    expect(r2.detectedCategoryId).toBe(CATEGORY_IDS.bayilikAl);

    // İşe Alım inside Dijital AI
    const r3 = analyzeListingCategoryFit({
      categoryId: CATEGORY_IDS.dijitalAi,
      title: 'Deneyimli Garson Aranıyor',
      shortDescription: 'Maaş + SGK + yemek imkanı ile personel aranıyor.',
    });
    expect(r3.verdict).toBe('mismatch_block');
    expect(r3.detectedCategoryId).toBe(CATEGORY_IDS.iseAl);

    // Evden Eve Nakliyat inside Ortak Arıyorum
    const r4 = analyzeListingCategoryFit({
      categoryId: CATEGORY_IDS.ortakBul,
      title: 'İstanbul Evden Eve Nakliyat Hizmeti',
      shortDescription: 'Şehir içi taşıma ve nakliyat hizmeti veriyoruz.',
    });
    expect(r4.verdict).toBe('mismatch_block');
    expect(r4.detectedCategoryId).toBe(CATEGORY_IDS.hizmetler);
  });

  it('allows legitimate listings inside Ortak, Devir, Bayilik, Kariyer, Dijital AI and Hizmetler', () => {
    const validMatrix = [
      {
        categoryId: CATEGORY_IDS.ortakBul,
        title: 'SaaS Girişimimize Teknik Kurucu Ortak Arıyoruz',
        shortDescription: 'Ürün geliştirme için CTO kurucu ortak arıyoruz.',
      },
      {
        categoryId: CATEGORY_IDS.isletmeDevri,
        title: 'Kadıköy Moda Devren Satılık Kafe',
        shortDescription: 'Aktif müşterili, komple devren kafe.',
      },
      {
        categoryId: CATEGORY_IDS.bayilikAl,
        title: 'Kahve Markamız İçin Bayilik Veriyoruz',
        shortDescription: 'Kârlı franchise modeli ve isim hakkı verilir.',
      },
      {
        categoryId: CATEGORY_IDS.isBul,
        title: 'Kıdemli Yazılım Geliştirici Olarak İş Arıyorum',
        shortDescription: '6 yıllık React ve Node deneyimim var, tam zamanlı iş arıyorum.',
      },
      {
        categoryId: CATEGORY_IDS.iseAl,
        title: 'Senior Frontend Yazılım Geliştirici Aranıyor',
        shortDescription: 'Uzaktan çalışma imkanı ile takım arkadaşı arıyoruz.',
      },
      {
        categoryId: CATEGORY_IDS.dijitalAi,
        title: 'KOBİler İçin AI Müşteri Destek Otomasyonu',
        shortDescription: 'Hazır SaaS ürünü ve API entegrasyon platformu.',
      },
      {
        categoryId: CATEGORY_IDS.hizmetler,
        title: 'Kadıköy Su Tesisat ve Kombi Bakım Ustası',
        shortDescription: '7/24 su tesisat ve kombi bakım tamir hizmeti.',
      },
    ];

    for (const item of validMatrix) {
      const res = analyzeListingCategoryFit(item);
      expect(res.verdict, `False positive on ${item.categoryId}: ${item.title}`).toBe('fit');
    }
  });
});
