import { describe, expect, it } from 'vitest';
import { aggregateToListingDetail } from '@/features/listings/mappers/listing-detail.mapper';
import { createListing } from '@/features/listings/factories/listing.factory';
import { CATEGORY_IDS, LISTING_TYPE_IDS } from '@/features/listings/config/listing-type-config';
import { ids } from '@/lib/domain/ids';

describe('Unified Card Listing Mapper Tests', () => {
  it('maps partnership listings to partnershipCard with complete structured fields', () => {
    const listing = createListing({
      id: ids.listing('l1000001-0001-4000-8000-000000000010'),
      categoryId: CATEGORY_IDS.ortakBul,
      listingTypeId: LISTING_TYPE_IDS.ortakBulDefault,
      moduleKey: 'founders',
      title: 'SaaS Finansal Teknoloji Girişimi',
      slug: 'saas-finansal-teknoloji-girisimi',
      status: 'published',
      customFields: {
        companyName: 'FinPay Yazılım',
        sector: 'Finans / Yazılım',
        projectStage: 'MVP - Gelir Üreten',
        businessModel: 'B2B SaaS',
        targetCustomer: 'KOBİ ve Kurumsal',
        equityOffered: 25,
        investmentAmount: '1.250.000 TL',
        monthlyRevenue: '75.000 TL',
        commitment: 'Tam Zamanlı',
        partnershipTypes: ['Teknik Kurucu Ortak', 'Stratejik Ortak'],
        professionalSkills: ['Satış ve İş Geliştirme', 'Dijital Pazarlama', 'Liderlik'],
        technicalSkills: ['Python', 'SQL', 'Figma'],
        tools: ['CRM', 'ERP', 'Excel'],
        problem: 'KOBİ’lerin finansal nakit akışını yönetmede yaşadığı operasyonel verimsizlikler.',
        solution: 'Yapay zeka destekli otomatik nakit akışı ve fatura takip platformu.',
      },
    });

    const detail = aggregateToListingDetail({
      listing,
      tags: [],
      images: [],
      attachments: [],
      activityHistory: [],
    });

    expect(detail.category.id).toBe('find-partner');
    expect(detail.partnershipCard).toBeDefined();
    expect(detail.partnershipCard?.equityOffered).toBe(25);
    expect(detail.partnershipCard?.stage).toBe('MVP - Gelir Üreten');
    expect(detail.partnershipCard?.monthlyRevenue).toBe('75.000 TL');
    expect(detail.partnershipCard?.professionalSkills).toContain('Satış ve İş Geliştirme');
    expect(detail.partnershipCard?.technicalSkills).toContain('Python');
    expect(detail.partnershipCard?.tools).toContain('CRM');
  });

  it('maps franchise listings to franchiseCard with complete structured fields', () => {
    const listing = createListing({
      id: ids.listing('l1000001-0001-4000-8000-000000000011'),
      categoryId: CATEGORY_IDS.franchise,
      listingTypeId: LISTING_TYPE_IDS.franchiseGiveDefault,
      moduleKey: 'franchise',
      title: 'Brew ve Go Coffee Franchise',
      slug: 'brew-and-go-coffee',
      status: 'published',
      customFields: {
        companyName: 'Brew ve Go Coffee',
        establishmentYear: 2018,
        franchiseModel: 'Cadde ve AVM Mağazası',
        sector: 'Gıda / Kafe',
        branchCount: 45,
        totalInvestment: '850.000 TL',
        franchiseFee: '150.000 TL',
        profitMargin: 40,
        returnPeriod: '18 - 24 Ay',
        royaltyFee: '%3 / Ay',
        trainingSupport: true,
        locationSupport: true,
        marketingSupport: true,
        exclusiveTerritory: true,
        availableCities: ['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya'],
        minSquareMeters: 80,
      },
    });

    const detail = aggregateToListingDetail({
      listing,
      tags: [],
      images: [],
      attachments: [],
      activityHistory: [],
    });

    expect(detail.category.id).toBe('franchise');
    expect(detail.franchiseCard).toBeDefined();
    expect(detail.franchiseCard?.companyName).toBe('Brew ve Go Coffee');
    expect(detail.franchiseCard?.branchCount).toBe(45);
    expect(detail.franchiseCard?.totalInvestment).toBe('850.000 TL');
    expect(detail.franchiseCard?.profitMargin).toBe(40);
    expect(detail.franchiseCard?.trainingSupport).toBe(true);
    expect(detail.franchiseCard?.availableCities).toContain('İstanbul');
    expect(detail.franchiseCard?.minSquareMeters).toBe(80);
  });

  it('maps investment seeking listings to investmentCard with complete structured fields', () => {
    const listing = createListing({
      id: ids.listing('l1000001-0001-4000-8000-000000000012'),
      categoryId: CATEGORY_IDS.yatirimBul,
      listingTypeId: LISTING_TYPE_IDS.yatirimBulDefault,
      title: 'OptiLog B2B Rota Optimizasyonu AI Platformu',
      slug: 'optilog-b2b-rota-optimizasyonu-ai',
      status: 'published',
      customFields: {
        businessName: 'OptiLog AI Technologies',
        sector: 'Yapay Zeka ve Lojistik',
        stage: 'Canlı MVP / Gelir Üreten',
        productStatus: 'Pazarda Aktif',
        investmentAmount: '2.500.000 TL',
        equityOffered: '%10',
        valuation: '25.000.000 TL',
        currentMRR: '180.000 TL',
        customerCount: '14 Aktif B2B Müşteri',
        problem: 'Geleneksel filo dağıtımında rota verimsizliği operasyon maliyetlerini %30 artırıyor.',
        solution: 'Gerçek zamanlı trafik ve yük optimizasyonu yapan derin öğrenme tabanlı AI motoru.',
        useOfFunds: ['Yazılım Geliştirme', 'Pazarlama ve Büyüme', 'Ekip İstihdamı'],
      },
    });

    const detail = aggregateToListingDetail({
      listing,
      tags: [],
      images: [],
      attachments: [],
      activityHistory: [],
    });

    expect(detail.investmentCard).toBeDefined();
    expect(detail.investmentCard?.startupName).toBe('OptiLog AI Technologies');
    expect(detail.investmentCard?.fundingAmount).toBe('2.500.000 TL');
    expect(detail.investmentCard?.equityOffered).toBe('10%');
    expect(detail.investmentCard?.valuation).toBe('25.000.000 TL');
    expect(detail.investmentCard?.sector).toBe('Yapay Zeka ve Lojistik');
    expect(detail.investmentCard?.problem).toContain('Geleneksel filo dağıtımında');
    expect(detail.investmentCard?.solution).toContain('Gerçek zamanlı trafik');
  });
});
