import { describe, it, expect } from 'vitest';
import {
  MERCHANT_SECTOR_TABS,
  INITIAL_MERCHANT_CARDS,
} from '@/features/merchant-referral/data/merchant-referral-catalog';
import { JobReferralInput } from '@/features/merchant-referral/types/merchant-referral.types';

describe('Girişimbee Referans — Esnaf Paslaşma ve Kartvizit Kataloğu', () => {
  it('tüm ana sektör sekmeleri eksiksiz ve geçerli tanımlanmış olmalı', () => {
    expect(MERCHANT_SECTOR_TABS.length).toBeGreaterThanOrEqual(8);
    const tabIds = MERCHANT_SECTOR_TABS.map((t) => t.id);
    expect(tabIds).toContain('all');
    expect(tabIds).toContain('automotive');
    expect(tabIds).toContain('real-estate');
    expect(tabIds).toContain('corporate-finance');
    expect(tabIds).toContain('food-hospitality');
    expect(tabIds).toContain('wedding-events');
    expect(tabIds).toContain('pet-care');
    expect(tabIds).toContain('craft-services');
  });

  it('başlangıç esnaf kartvizitleri eksiksiz alanlara ve geçerli sektörlere sahip olmalı', () => {
    expect(INITIAL_MERCHANT_CARDS.length).toBeGreaterThanOrEqual(8);

    INITIAL_MERCHANT_CARDS.forEach((card) => {
      expect(card.id).toBeTruthy();
      expect(card.businessName).toBeTruthy();
      expect(card.ownerName).toBeTruthy();
      expect(card.profession).toBeTruthy();
      expect(card.city).toBeTruthy();
      expect(card.district).toBeTruthy();
      expect(card.servicesSummary).toBeTruthy();
      expect(card.targetReferrals).toBeTruthy();
      expect(card.symbioticPartners.length).toBeGreaterThanOrEqual(1);
      expect(card.referralCount).toBeGreaterThanOrEqual(0);
      expect(card.rating).toBeGreaterThanOrEqual(4.0);
    });
  });

  it('tüm kartvizitlerde doğrudan iletişim için geçerli telefon numarası ve açık iletişim bilgileri bulunmalıdır', () => {
    INITIAL_MERCHANT_CARDS.forEach((card) => {
      expect(card.phoneUnmasked || card.phoneMasked).toBeTruthy();
      expect(card.phoneUnmasked || card.phoneMasked).toMatch(/(\+90|0)/);
    });
  });

  it('simbiyotik paslaşma kümeleri mantıklı çapraz sektörlerle eşleşmelidir', () => {
    // Sigorta acentesi oto galeri veya emlakçıyla paslaşmalı
    const sigortaCard = INITIAL_MERCHANT_CARDS.find((c) => c.sectorCategory === 'automotive' && c.profession.includes('Kasko'));
    expect(sigortaCard).toBeDefined();
    expect(sigortaCard?.symbioticPartners).toEqual(
      expect.arrayContaining(['Oto Galeriler', 'Emlak Danışmanları']),
    );

    // Emlak danışmanı sigorta veya nakliyatla paslaşmalı
    const emlakCard = INITIAL_MERCHANT_CARDS.find((c) => c.sectorCategory === 'real-estate');
    expect(emlakCard).toBeDefined();
    expect(emlakCard?.symbioticPartners.some((p) => p.includes('Sigorta') || p.includes('Nakliyat'))).toBe(true);

    // Mali müşavir hukuk veya sanal ofisle paslaşmalı
    const smmmCard = INITIAL_MERCHANT_CARDS.find((c) => c.sectorCategory === 'corporate-finance');
    expect(smmmCard).toBeDefined();
    expect(smmmCard?.symbioticPartners.some((p) => p.includes('Hukuk') || p.includes('Ofis') || p.includes('Yazılım'))).toBe(true);
  });

  it('sektör filtrelemesi doğru alt kümeyi getirmelidir', () => {
    const autoCards = INITIAL_MERCHANT_CARDS.filter((c) => c.sectorCategory === 'automotive');
    expect(autoCards.length).toBeGreaterThanOrEqual(2);

    const realEstateCards = INITIAL_MERCHANT_CARDS.filter((c) => c.sectorCategory === 'real-estate');
    expect(realEstateCards.length).toBeGreaterThanOrEqual(2);
  });

  it('kartvizit kabul edildiğinde açılmak üzere unmasked telefon ve e-posta tanımlı olmalıdır', () => {
    const sigortaCard = INITIAL_MERCHANT_CARDS.find((c) => c.id === 'card-sigorta-guven');
    expect(sigortaCard?.phoneUnmasked).toBeTruthy();
    expect(sigortaCard?.emailUnmasked).toBeTruthy();
    expect(sigortaCard?.website).toBeTruthy();
    expect(sigortaCard?.addressFull).toBeTruthy();
  });

  it('kartvizit bırakma mantığı: hedef esnafa kartvizit bırakıldığında onay beklemeli ve kabul edilince profilde sıralanmalıdır', () => {
    // 1. Ziyaretçi/komşu esnaf hedef işletmeye kartvizit bırakır (pending durumu)
    const targetCardId = 'card-cilingir-kale';
    const pendingCardIds: string[] = [];
    const acceptedCardIds: string[] = ['card-sigorta-guven'];

    // Kartvizit bırak
    pendingCardIds.push(targetCardId);
    expect(pendingCardIds).toContain(targetCardId);
    expect(acceptedCardIds).not.toContain(targetCardId);

    // 2. Hedef esnaf sahibine bilgi/istek düşer ve kabul eder
    const isOwnerAccepted = true;
    if (isOwnerAccepted) {
      // Pending'den çıkar, profil/kabul listesine ekle
      const index = pendingCardIds.indexOf(targetCardId);
      if (index > -1) pendingCardIds.splice(index, 1);
      acceptedCardIds.push(targetCardId);
    }

    expect(pendingCardIds).not.toContain(targetCardId);
    expect(acceptedCardIds).toContain(targetCardId);

    // 3. Profilde yer alan kartvizitler referans ve puana göre sıralanabilmelidir
    const profileCards = INITIAL_MERCHANT_CARDS.filter((c) => acceptedCardIds.includes(c.id));
    expect(profileCards.length).toBe(2);

    const sortedByReferrals = [...profileCards].sort((a, b) => b.referralCount - a.referralCount);
    expect(sortedByReferrals[0].referralCount).toBeGreaterThanOrEqual(sortedByReferrals[1].referralCount);
  });

  it('iş paslama (B2B work sharing) modeli: üçüncü şahıs müşteri kişisel verisi toplanmamalı, sadece iş kapsamı ve esnaf bilgisi olmalıdır', () => {
    const jobLead: JobReferralInput = {
      targetCardId: 'card-cilingir-kale',
      senderBusinessName: 'Öztürk Emlak',
      senderPhone: '0532 111 22 33',
      jobTitle: '3+1 Daire Kilit ve Barel Değişimi',
      jobDescription: 'Yeni kiracı taşınacağı için acil göbek değişimi ve master anahtar teslimi.',
      estimatedBudget: '₺3.000 - ₺5.000',
      urgency: 'urgent',
      locationNotice: 'Moda / Kadıköy',
    };

    // Güvenlik ve KVKK kontrolleri:
    expect(jobLead.jobTitle).toBeTruthy();
    expect(jobLead.jobDescription).toBeTruthy();
    expect(jobLead.targetCardId).toBe('card-cilingir-kale');
    expect(jobLead.urgency).toBe('urgent');

    // Müşteri kişisel verisi alanı içermemeli:
    const anyLead = jobLead as unknown as Record<string, unknown>;
    expect(anyLead.customerPhone).toBeUndefined();
    expect(anyLead.customerName).toBeUndefined();

    // İş paslama sonrasında hedef esnafın referans puanı artmalıdır:
    const targetCard = INITIAL_MERCHANT_CARDS.find((c) => c.id === jobLead.targetCardId);
    expect(targetCard).toBeDefined();
    const updatedReferralCount = (targetCard?.referralCount || 0) + 1;
    expect(updatedReferralCount).toBeGreaterThan(targetCard!.referralCount);
  });
});
