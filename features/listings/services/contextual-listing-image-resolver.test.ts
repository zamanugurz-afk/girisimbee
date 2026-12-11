import { describe, it, expect } from 'vitest';
import { resolveContextualListingImage } from './contextual-listing-image-resolver';

describe('Intelligent Contextual Listing Image Resolver', () => {
  it('preserves user-uploaded photo when valid imageUrl is provided', () => {
    const customUrl = 'https://custom-storage.com/my-shop-facade.jpg';
    const result = resolveContextualListingImage({
      title: 'Kadıköy Butik Kahve Dükkanı',
      imageUrl: customUrl,
    });
    expect(result).toBe(customUrl);
  });

  it('preserves user-uploaded photo when valid coverUrl is provided', () => {
    const customUrl = 'https://custom-storage.com/my-factory-cover.jpg';
    const result = resolveContextualListingImage({
      title: 'Organize Sanayi Plastik Enjeksiyon',
      coverUrl: customUrl,
    });
    expect(result).toBe(customUrl);
  });

  it('resolves solar and clean energy keywords', () => {
    const result = resolveContextualListingImage({
      title: '5 MW Lisanslı GES Güneş Enerjisi Santrali',
      description: 'Temiz enerji ve karbon kredisi üretimi',
      categorySlug: 'yatirim-ara',
    });
    expect(result).toMatch(/photo-1497440001374|photo-1497435334941|photo-1466611653911/);
  });

  it('resolves cyber security and biometric identity keywords', () => {
    const result = resolveContextualListingImage({
      title: 'Biyometrik Kimlik Doğrulama ve Siber Güvenlik Platformu',
      description: 'Yapay zeka tabanlı yüz tanıma ve sızma testi',
      categorySlug: 'yatirim-ara',
    });
    expect(result).toMatch(/photo-1563986768609|photo-1510511459019/);
  });

  it('resolves fintech and payments keywords', () => {
    const result = resolveContextualListingImage({
      title: 'Yeni Nesil POS ve Açık Bankacılık Ödeme Geçidi',
      categorySlug: 'dijital-ai',
    });
    expect(result).toMatch(/photo-1559526324|photo-1563986768609|photo-1556742049/);
  });

  it('resolves coffee and artisan cafe keywords', () => {
    const result = resolveContextualListingImage({
      title: 'Kadıköy Moda Devren 3. Nesil Nitelikli Kahve Dükkanı',
      categorySlug: 'isletme-devret',
    });
    expect(result).toMatch(/photo-1554118811|photo-1501339847302|photo-1555396273/);
  });

  it('resolves legal and consulting keywords', () => {
    const result = resolveContextualListingImage({
      title: 'Start-up Hukuku ve KVKK Uyum Danışmanlığı',
      categorySlug: 'hizmetler',
    });
    expect(result).toMatch(/photo-1450133064473|photo-1521791136064|photo-1454165804606/);
  });

  it('resolves education and kindergarten keywords', () => {
    const result = resolveContextualListingImage({
      title: 'Devren Montessori Anaokulu ve Çocuk Kreşi',
      categorySlug: 'isletme-devret',
    });
    expect(result).toMatch(/photo-1580582932707|photo-1509062522246/);
  });

  it('resolves automotive and vehicle inspection keywords', () => {
    const result = resolveContextualListingImage({
      title: 'TSE Onaylı Oto Ekspertiz ve Teşhis İstasyonu',
      categorySlug: 'bayilik-ver',
    });
    expect(result).toMatch(/photo-1486262715619|photo-1619642751034/);
  });

  it('resolves AI, ML, LLM keywords', () => {
    const result = resolveContextualListingImage({
      title: 'Türkçe Büyük Dil Modeli (LLM) ve Yapay Zeka Asistanı',
      categorySlug: 'dijital-ai',
    });
    expect(result).toMatch(/photo-1677442136019|photo-1526374965328|photo-1555255707/);
  });

  it('resolves fitness and EMS salon keywords', () => {
    const result = resolveContextualListingImage({
      title: 'Bağdat Caddesi Devren EMS Fitness ve Antrenör Stüdyosu',
      categorySlug: 'isletme-devret',
    });
    expect(result).toMatch(/photo-1534438327276|photo-1571019614242/);
  });

  it('resolves cosmetics and organic beauty keywords', () => {
    const result = resolveContextualListingImage({
      title: 'Doğal Serum ve Organik Cilt Bakımı Kozmetik Markası',
      categorySlug: 'ortaklik',
    });
    expect(result).toMatch(/photo-1522335789203|photo-1556228720/);
  });

  it('resolves default corporate visual when no keyword matches', () => {
    const result = resolveContextualListingImage({
      title: 'Gizli Proje XYZ',
      description: 'Açıklama belirtilmemiş',
    });
    expect(result).toMatch(/photo-1486406146926|photo-1497366216548|photo-1504384308090/);
  });

  it('guarantees deterministic output for identical inputs', () => {
    const input = {
      title: 'Akıllı Tarım ve Dikey Çiftlik İnovasyonu',
      categorySlug: 'yatirim-ara',
    };
    const res1 = resolveContextualListingImage(input);
    const res2 = resolveContextualListingImage(input);
    expect(res1).toBe(res2);
  });

  it('all resolved images are valid HTTPS URLs with image parameters', () => {
    const categories = [
      'Güneş paneli',
      'Siber güvenlik',
      'POS cihazı',
      'Tıbbi klinik',
      'Avukatlık bürosu',
      'Barista kahve',
      'Gurme burger',
      'Oto ekspertiz',
      'EMS spor',
      'Kreş anaokulu',
      'Kozmetik krem',
      'Kargo lojistik',
      '3D yazıcı prototip',
      'Yapay zeka LLM',
      'Kubernetes devops',
      'Flutter mobil',
      'Figma UX tasarım',
      'Meta reklam büyüme',
      'Video prodüksiyon',
      'Fullstack yazılım',
      'Melek yatırımcı fonu',
      'B2B SaaS CRM',
    ];

    for (const title of categories) {
      const url = resolveContextualListingImage({ title });
      expect(url).toMatch(/^https:\/\/images\.unsplash\.com\//);
      expect(url).toContain('auto=format');
      expect(url).toContain('fit=crop');
    }
  });

  it('never matches solar panels from JSON key "images" or "bölgesi" on AI/SaaS listings', () => {
    const result = resolveContextualListingImage({
      title: 'İşletme Referans AI Modeliyle Referans Sistemi',
      description: 'Marmara bölgesi ve Türkiye geneli işletmeler için yapay zeka destekli referans sistemi',
      sector: 'Yapay zeka',
      customFields: {
        images: [{ url: 'placeholder' }],
        sector: 'Yapay zeka',
      },
    });
    // Must be AI pool, never solar_cleantech
    expect(result).toMatch(/photo-1677442136019|photo-1526374965328|photo-1555255707/);
  });

  it('resolves mushroom farming and sheep farm titles to exact agriculture/livestock photos (never factory)', () => {
    const mushroom = resolveContextualListingImage({
      title: 'İstiridye Mantar Yetiştiriciliği Tesisi',
      sector: 'Tarım ve Hayvancılık',
      customFields: { businessModel: ['Üretim ve Doğrudan Satış'] },
    });
    expect(mushroom).toMatch(/photo-1504545102780|photo-1518977676601/);

    const sheep = resolveContextualListingImage({
      title: 'Koyun Çiftliğim için Yatırım Arıyorum',
      sector: 'Tarım ve Hayvancılık',
    });
    expect(sheep).toMatch(/photo-1484557985045|photo-1500595046743/);
  });

  it('resolves butcher/market, renovation/craftsman, boutique hotel and moving services across all categories', () => {
    const butcher = resolveContextualListingImage({
      title: 'Beyoğlu Merkezde Kasap ve Şarküteri',
      categorySlug: 'isletme-devret',
    });
    expect(butcher).toMatch(/photo-1542838132|photo-1607623814075/);

    const craft = resolveContextualListingImage({
      title: 'Kadıköy Su Tesisat ve Kombi Bakım Ustası',
      categorySlug: 'hizmetler',
    });
    expect(craft).toMatch(/photo-1585704032915|photo-1621905251189|photo-1504148455328/);

    const hotel = resolveContextualListingImage({
      title: 'Bodrum Butik Otel İşletme Ortağı',
      categorySlug: 'ortaklik',
    });
    expect(hotel).toMatch(/photo-1566073771259|photo-1582719478250/);

    const moving = resolveContextualListingImage({
      title: 'İstanbul Evden Eve Nakliyat Hizmeti',
      categorySlug: 'hizmetler',
    });
    expect(moving).toMatch(/photo-1586528116311|photo-1519003722824|photo-1616401784845/);
  });
});
