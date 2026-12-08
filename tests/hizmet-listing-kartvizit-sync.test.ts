import { describe, it, expect } from 'vitest';
import { CATEGORY_IDS, HIZMET_FIELD_SCHEMA } from '@/features/listings/config/listing-type-config';
import { getListingFormSteps } from '@/features/listings/config/listing-form-steps.config';
import {
  mapHizmetListingToMerchantCard,
  getCuratedHizmetKartvizits,
  getMergedReferansMerchantCards,
  maskPhoneForCard,
  maskEmailForCard,
} from '@/features/merchant-referral/services/hizmet-listing-kartvizit-sync.service';

describe('Ustalar ve Hizmetler → Benim Referansım Kartvizit Otomatik Senkronizasyonu', () => {
  it('hizmetler ilan şemasında ve adımlarında tüm kartvizit alanları eksiksiz tanımlı olmalıdır', () => {
    const schemaKeys = new Set(HIZMET_FIELD_SCHEMA.fields.map((f) => f.key));
    const requiredKartvizitKeys = [
      'serviceCategory',
      'craftsmanTitle',
      'ownerFullName',
      'websiteUrl',
      'businessAddress',
      'whatsappAvailable',
      'neighborOffer',
    ];
    for (const key of requiredKartvizitKeys) {
      expect(schemaKeys.has(key)).toBe(true);
    }

    // Mükerrer iletişim alanları (telefon/e-posta) erken adımlarda olmamalı; son adımdan alınır
    expect(schemaKeys.has('contactPhone')).toBe(false);
    expect(schemaKeys.has('contactEmail')).toBe(false);

    const steps = getListingFormSteps(CATEGORY_IDS.hizmetler);
    const allStepCustomKeys = new Set(steps.flatMap((s) => s.customFieldKeys ?? []));
    const allStepCoreFields = new Set(steps.flatMap((s) => s.coreFields ?? []));

    expect(allStepCoreFields.has('city')).toBe(true);
    for (const key of requiredKartvizitKeys) {
      expect(allStepCustomKeys.has(key)).toBe(true);
    }
  });

  it('yayınlanan hizmetler ilanını eksiksiz bir MerchantCard kartvizitine dönüştürür', () => {
    const card = mapHizmetListingToMerchantCard({
      listingId: 'test-usta-101',
      title: 'Kadıköy Acil Sıhhi Tesisat ve Kombi Servisi',
      shortDescription: 'Termal kamera ile su kaçağı tespiti ve kombi bakımı.',
      city: 'İstanbul',
      district: 'Kadıköy',
      customFields: {
        serviceCategory: 'Elektrik ve Tesisat',
        craftsmanTitle: 'Usta Ahmet Tesisat',
        ownerFullName: 'Ahmet Kaya',
        primaryDistrict: 'Kadıköy',
        servicesList: ['Su Kaçağı Tespiti', 'Kombi Bakımı'],
        contactPhone: '0532 444 55 66',
        contactEmail: 'ahmet@ahmettesisat.com',
        websiteUrl: 'www.ahmettesisat.com',
        businessAddress: 'Moda Cad. No:24, Kadıköy / İstanbul',
        whatsappAvailable: true,
        neighborOffer: 'Komşu esnafa %10 indirim',
        experienceYears: '15 - 20 Yıl',
      },
    });

    expect(card.id).toBe('listing-card-test-usta-101');
    expect(card.businessName).toBe('Usta Ahmet Tesisat');
    expect(card.ownerName).toBe('Ahmet Kaya');
    expect(card.city).toBe('İstanbul');
    expect(card.district).toBe('Kadıköy');
    expect(card.phoneMasked).toBe('0532 ••• •• 66');
    expect(card.phoneUnmasked).toBe('0532 444 55 66');
    expect(card.emailMasked).toBe('a••••••@ahmettesisat.com');
    expect(card.website).toBe('www.ahmettesisat.com');
    expect(card.addressFull).toBe('Moda Cad. No:24, Kadıköy / İstanbul');
    expect(card.specialNeighborOffer).toBe('Komşu esnafa %10 indirim');
    expect(card.whatsappAvailable).toBe(true);
    expect(typeof card.latitude).toBe('number');
    expect(typeof card.longitude).toBe('number');
  });

  it('mevcut tüm Ustalar ve Hizmetler ilanlarını Benim Referansım havuzuna tekrarsız ekler', () => {
    const curated = getCuratedHizmetKartvizits();
    expect(curated.length).toBeGreaterThanOrEqual(5);

    const merged = getMergedReferansMerchantCards();
    const ids = merged.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of curated) {
      expect(ids).toContain(c.id);
    }
  });

  it('telefon ve e-posta maskeleme protokolü doğru çalışır', () => {
    expect(maskPhoneForCard('+90 532 111 22 33').phoneMasked).toBe('+90 532 ••• •• 33');
    expect(maskEmailForCard('usta@ornek.com').emailMasked).toBe('u••••••@ornek.com');
  });
});
