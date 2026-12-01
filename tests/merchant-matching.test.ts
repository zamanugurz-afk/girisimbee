import { describe, it, expect } from 'vitest';
import { INITIAL_MERCHANT_CARDS } from '@/features/merchant-referral/data/merchant-referral-catalog';
import {
  prioritizeCardsByProfile,
  USER_PROFILE_OPTIONS,
} from '@/features/merchant-referral/utils/merchant-matching';

describe('Girişimbee Referans — Akıllı Profil Eşleşme ve Önceliklendirme', () => {
  it('tüm kullanıcı profil seçenekleri geçerli tanımlanmış olmalı', () => {
    expect(USER_PROFILE_OPTIONS.length).toBeGreaterThanOrEqual(10);
    const profileValues = USER_PROFILE_OPTIONS.map((o) => o.value);
    expect(profileValues).toContain('sigorta');
    expect(profileValues).toContain('oto-galeri');
    expect(profileValues).toContain('emlak');
    expect(profileValues).toContain('smmm');
    expect(profileValues).toContain('avukat');
    expect(profileValues).toContain('nakliyat');
  });

  it('sigorta profili seçildiğinde oto galeri ve emlak kartvizitleri önceliklenmelidir', () => {
    const results = prioritizeCardsByProfile(
      INITIAL_MERCHANT_CARDS,
      'sigorta',
      'all',
      'all',
      '',
      'smart',
    );

    expect(results.length).toBeGreaterThan(0);
    const prioritized = results.filter((r) => r.isPrioritized);
    expect(prioritized.length).toBeGreaterThanOrEqual(2);

    // İlk sıradaki kartvizitlerin oto veya emlak veya ekspertiz olması beklenir
    const topCard = results[0].card;
    expect(
      topCard.sectorCategory === 'automotive' ||
        topCard.sectorCategory === 'real-estate' ||
        topCard.symbioticPartners.some((p) => p.includes('Sigorta')),
    ).toBe(true);
  });

  it('emlakçı profili seçildiğinde sigorta ve nakliyat kartvizitleri önceliklenmelidir', () => {
    const results = prioritizeCardsByProfile(
      INITIAL_MERCHANT_CARDS,
      'emlak',
      'all',
      'all',
      '',
      'smart',
    );

    const prioritized = results.filter((r) => r.isPrioritized);
    expect(prioritized.length).toBeGreaterThanOrEqual(2);

    // Emlakçıya en uygun paslaşma ortakları listenin başında yer almalı
    const topProfessions = prioritized.slice(0, 3).map((r) => r.card.profession);
    expect(
      topProfessions.some(
        (p) =>
          p.includes('Sigorta') ||
          p.includes('Kasko') ||
          p.includes('Nakliyat') ||
          p.includes('Tadilat') ||
          p.includes('Çilingir'),
      ),
    ).toBe(true);
  });

  it('mali müşavir profili seçildiğinde hukuk bürosu ve sanal ofis önceliklenmelidir', () => {
    const results = prioritizeCardsByProfile(
      INITIAL_MERCHANT_CARDS,
      'smmm',
      'all',
      'all',
      '',
      'smart',
    );

    const prioritized = results.filter((r) => r.isPrioritized);
    expect(prioritized.length).toBeGreaterThanOrEqual(1);

    const hasHukukOrOfis = prioritized.some(
      (r) =>
        r.card.sectorTitle.includes('Hukuk') ||
        r.card.sectorTitle.includes('Sanal Ofis') ||
        r.card.symbioticPartners.some((p) => p.includes('Mali Müşavir')),
    );
    expect(hasHukukOrOfis).toBe(true);
  });

  it('ilçe ve sektör filtreleri sonuçları doğru daraltmalıdır', () => {
    const kadikoyResults = prioritizeCardsByProfile(
      INITIAL_MERCHANT_CARDS,
      'all',
      'all',
      'Kadıköy',
      '',
      'smart',
    );
    expect(kadikoyResults.every((r) => r.card.district === 'Kadıköy')).toBe(true);

    const autoOnly = prioritizeCardsByProfile(
      INITIAL_MERCHANT_CARDS,
      'all',
      'automotive',
      'all',
      '',
      'smart',
    );
    expect(autoOnly.every((r) => r.card.sectorCategory === 'automotive')).toBe(true);
  });

  it('il (şehir) ve ilçe birlikte filtrelendiğinde sadece ilgili bölgedeki kartvizitler listelenmelidir', () => {
    // 1. Ankara ili filtresi
    const ankaraResults = prioritizeCardsByProfile(
      INITIAL_MERCHANT_CARDS,
      'all',
      'all',
      'Ankara',
      'all',
      '',
      'smart',
    );
    expect(ankaraResults.length).toBeGreaterThan(0);
    expect(ankaraResults.every((r) => r.card.city === 'Ankara')).toBe(true);

    // 2. Ankara / Çankaya il + ilçe filtresi
    const cankayaResults = prioritizeCardsByProfile(
      INITIAL_MERCHANT_CARDS,
      'all',
      'all',
      'Ankara',
      'Çankaya',
      '',
      'smart',
    );
    expect(cankayaResults.length).toBeGreaterThan(0);
    expect(cankayaResults.every((r) => r.card.city === 'Ankara' && r.card.district === 'Çankaya')).toBe(true);

    // 3. İstanbul / Kadıköy il + ilçe filtresi
    const istanbulKadikoy = prioritizeCardsByProfile(
      INITIAL_MERCHANT_CARDS,
      'all',
      'all',
      'İstanbul',
      'Kadıköy',
      '',
      'smart',
    );
    expect(istanbulKadikoy.length).toBeGreaterThan(0);
    expect(istanbulKadikoy.every((r) => r.card.city === 'İstanbul' && r.card.district === 'Kadıköy')).toBe(true);
  });
});
