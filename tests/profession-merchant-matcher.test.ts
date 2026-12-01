import { describe, it, expect } from 'vitest';
import {
  matchMerchantToProfession,
  getMatchingMerchantsForProfession,
  getProviderKindMeta,
  CRAFTSMAN_PROFESSION_IDS,
  formatTurkishLocativeWithKi,
  getProfessionPluralAblative,
  formatProposalButtonText,
} from '../features/merchant-referral/services/profession-merchant-matcher.service';
import { INITIAL_MERCHANT_CARDS } from '../features/merchant-referral/data/merchant-referral-catalog';
import { getProfessionTariffById } from '../features/professional-tariffs';

describe('Akıllı Meslek ve Usta Eşleştirme Motoru (Profession-Merchant Matcher)', () => {
  it('1. Tesisatçı mesleği sahadaki tesisat ustalarıyla eşleşmeli, nakliyat veya veteriner ile karışmamalıdır', () => {
    const tesisatKemal = INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-tesisat-kemal')!;
    const tesisatTeknik = INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-tesisat-teknik')!;
    const nakliyatLider = INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-nakliyat-lider')!;
    const vetCan = INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-vet-can')!;

    expect(matchMerchantToProfession(tesisatKemal, 'tesisatci')).toBe(true);
    expect(matchMerchantToProfession(tesisatTeknik, 'tesisatci')).toBe(true);
    expect(matchMerchantToProfession(nakliyatLider, 'tesisatci')).toBe(false);
    expect(matchMerchantToProfession(vetCan, 'tesisatci')).toBe(false);
  });

  it('2. Veteriner mesleği veteriner poliklinikleriyle eşleşmeli, nakliyat ile karışmamalıdır (Aşı/Taşıma izolasyonu)', () => {
    const vetCan = INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-vet-can')!;
    const vetModa = INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-vet-moda')!;
    const nakliyatLider = INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-nakliyat-lider')!;

    expect(matchMerchantToProfession(vetCan, 'veteriner')).toBe(true);
    expect(matchMerchantToProfession(vetModa, 'veteriner')).toBe(true);
    expect(matchMerchantToProfession(nakliyatLider, 'veteriner')).toBe(false);
  });

  it('3. Avukat ve Mali Müşavir meslekleri ilgili hukuk büroları ve SMMM ofisleriyle eşleşmelidir', () => {
    const avukatCard = INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-avukat-hukuk')!;
    const smmmCard = INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-smmm-denetim')!;

    expect(matchMerchantToProfession(avukatCard, 'avukat')).toBe(true);
    expect(matchMerchantToProfession(smmmCard, 'avukat')).toBe(false);

    expect(matchMerchantToProfession(smmmCard, 'mali-musavir')).toBe(true);
    expect(matchMerchantToProfession(avukatCard, 'mali-musavir')).toBe(false);
  });

  it('4. Elektrikçi ve Boyacı ustaları kendi meslekleriyle eşleşmelidir', () => {
    const elektrikCard = INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-elektrik-volkan')!;
    const boyaCard = INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-boya-hasan')!;

    expect(matchMerchantToProfession(elektrikCard, 'elektrikci')).toBe(true);
    expect(matchMerchantToProfession(boyaCard, 'boyaci')).toBe(true);
    expect(matchMerchantToProfession(elektrikCard, 'boyaci')).toBe(false);
  });

  it('5. Usta (Craftsman) ve Kurumsal Ofis (Professional Office) meta ayrımı doğru yapılmalıdır', () => {
    expect(CRAFTSMAN_PROFESSION_IDS.has('tesisatci')).toBe(true);
    expect(CRAFTSMAN_PROFESSION_IDS.has('elektrikci')).toBe(true);
    expect(CRAFTSMAN_PROFESSION_IDS.has('avukat')).toBe(false);
    expect(CRAFTSMAN_PROFESSION_IDS.has('mali-musavir')).toBe(false);

    const tesisatMeta = getProviderKindMeta('tesisatci');
    expect(tesisatMeta.kind).toBe('craftsman');
    expect(tesisatMeta.badgeTitle).toBe('Usta');

    const avukatMeta = getProviderKindMeta('avukat');
    expect(avukatMeta.kind).toBe('professional_office');
    expect(avukatMeta.badgeTitle).toBe('Kurumsal Ofis');
  });

  it('6. Kadıköy için Tesisatçı sorgulandığında sahadaki ustalar listelenmeli, yasal taban korunmalıdır', () => {
    const prof = getProfessionTariffById('tesisatci')!;
    const result = getMatchingMerchantsForProfession('tesisatci', {
      city: 'İstanbul',
      district: 'Kadıköy',
      selectedJobItems: prof.jobItems.slice(0, 2),
    });

    expect(result.craftsmen.length).toBeGreaterThanOrEqual(2);
    expect(result.all.length).toBeGreaterThanOrEqual(2);

    result.craftsmen.forEach((m) => {
      expect(m.card.city).toBe('İstanbul');
      expect(m.card.district).toBe('Kadıköy');
      expect(m.providerKind).toBe('craftsman');
      expect(m.estimatedQuoteTRY).toBeGreaterThanOrEqual(m.officialFloorFeeTRY);
      expect(m.isFloorGuaranteed).toBe(true);
    });
  });

  it('7. Dinamik teklif isteme butonu metinleri ilçe ve meslek seçimine göre kusursuz üretilmelidir', () => {
    // A) Kadıköy + Avukat
    const btnKadikoyAvukat = formatProposalButtonText({
      professionId: 'avukat',
      city: 'İstanbul',
      district: 'Kadıköy',
      proposalMode: 'broadcast',
    });
    expect(btnKadikoyAvukat).toBe("Kadıköy'deki Tüm Avukatlardan Teklif İste");

    // B) Maltepe + Avukat
    const btnMaltepeAvukat = formatProposalButtonText({
      professionId: 'avukat',
      city: 'İstanbul',
      district: 'Maltepe',
      proposalMode: 'broadcast',
    });
    expect(btnMaltepeAvukat).toBe("Maltepe'deki Tüm Avukatlardan Teklif İste");

    // C) Tüm İstanbul + Avukat (Tüm İl Geneli)
    const btnTumIstanbulAvukat = formatProposalButtonText({
      professionId: 'avukat',
      city: 'İstanbul',
      district: 'Tüm İstanbul',
      proposalMode: 'broadcast',
    });
    expect(btnTumIstanbulAvukat).toBe('İstanbul Genelindeki Tüm Avukatlardan Teklif İste');

    // D) Kadıköy + Tesisatçı
    const btnKadikoyTesisat = formatProposalButtonText({
      professionId: 'tesisatci',
      city: 'İstanbul',
      district: 'Kadıköy',
      proposalMode: 'broadcast',
    });
    expect(btnKadikoyTesisat).toBe("Kadıköy'deki Tüm Tesisatçılardan Teklif İste");

    // E) Kadıköy + Mali Müşavir
    const btnKadikoySmmm = formatProposalButtonText({
      professionId: 'mali-musavir',
      city: 'İstanbul',
      district: 'Kadıköy',
      proposalMode: 'broadcast',
    });
    expect(btnKadikoySmmm).toBe("Kadıköy'deki Tüm Mali Müşavirlerden Teklif İste");

    // F) Seçili Esnaf Modu
    const btnSelected = formatProposalButtonText({
      professionId: 'avukat',
      city: 'İstanbul',
      district: 'Maltepe',
      proposalMode: 'selected',
      selectedCount: 2,
    });
    expect(btnSelected).toBe('Seçili 2 Avukatlardan Teklif İste');
  });

  it('8. Maltepe bölgesindeki Avukatlar ve Tüm İstanbul seçimleri doğru kartvizit havuzunu getirmelidir', () => {
    // Maltepe Avukat
    const maltepeResult = getMatchingMerchantsForProfession('avukat', {
      city: 'İstanbul',
      district: 'Maltepe',
    });
    expect(maltepeResult.professionals.length).toBeGreaterThanOrEqual(1);
    expect(maltepeResult.professionals.some((p) => p.card.district === 'Maltepe')).toBe(true);

    // Tüm İstanbul Avukat
    const tumIstanbulResult = getMatchingMerchantsForProfession('avukat', {
      city: 'İstanbul',
      district: 'Tüm İstanbul',
    });
    expect(tumIstanbulResult.professionals.length).toBeGreaterThanOrEqual(2);
  });
});
