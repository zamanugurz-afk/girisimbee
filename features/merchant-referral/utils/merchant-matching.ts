import { MerchantCard } from '@/features/merchant-referral/types/merchant-referral.types';

export interface ProfileMatchResult {
  card: MerchantCard;
  isPrioritized: boolean;
  matchScore: number;
  matchReason?: string;
}

// User profile mapping for symbiotic partner matching
const PROFILE_SYMBIOSIS_MAP: Record<string, { label: string; partnerKeywords: string[]; primarySectors: string[] }> = {
  sigorta: {
    label: 'Sigorta Acentesi (Kasko / DASK)',
    partnerKeywords: ['sigorta', 'kasko', 'dask', 'oto galeri', 'emlak', 'ekspertiz'],
    primarySectors: ['automotive', 'real-estate'],
  },
  'oto-galeri': {
    label: 'Oto Galeri ve 2. El Araç',
    partnerKeywords: ['oto galeri', 'galeri', 'sigorta', 'ekspertiz', 'detailing', 'servis'],
    primarySectors: ['automotive'],
  },
  'oto-ekspertiz': {
    label: 'Oto Ekspertiz',
    partnerKeywords: ['ekspertiz', 'oto galeri', 'sigorta', 'mekanik'],
    primarySectors: ['automotive'],
  },
  emlak: {
    label: 'Emlak Danışmanı ve Broker',
    partnerKeywords: ['emlak', 'gayrimenkul', 'sigorta', 'nakliyat', 'tadilat', 'çilingir'],
    primarySectors: ['real-estate', 'automotive', 'craft-services'],
  },
  nakliyat: {
    label: 'Evden Eve Nakliyat ve Lojistik',
    partnerKeywords: ['nakliyat', 'emlak', 'depolama', 'mobilya'],
    primarySectors: ['real-estate'],
  },
  'tadilat-mimar': {
    label: 'Tadilat, İç Mimar ve Usta',
    partnerKeywords: ['tadilat', 'mimarlık', 'emlak', 'tesisat', 'boya'],
    primarySectors: ['real-estate', 'craft-services'],
  },
  smmm: {
    label: 'Mali Müşavir (SMMM) ve Denetçi',
    partnerKeywords: ['mali müşavir', 'smmm', 'avukat', 'hukuk', 'sanal ofis', 'ajans'],
    primarySectors: ['corporate-finance'],
  },
  avukat: {
    label: 'Hukuk Bürosu ve Ticaret Avukatı',
    partnerKeywords: ['avukat', 'hukuk', 'mali müşavir', 'smmm', 'emlak', 'şirket'],
    primarySectors: ['corporate-finance', 'real-estate'],
  },
  'sanal-ofis': {
    label: 'Sanal Ofis ve Coworking',
    partnerKeywords: ['sanal ofis', 'mali müşavir', 'yazılım', 'ajans'],
    primarySectors: ['corporate-finance'],
  },
  'firin-kafe': {
    label: 'Fırın, Butik Pastane ve Kafe',
    partnerKeywords: ['fırın', 'pastane', 'kafe', 'kahve', 'etkinlik', 'catering'],
    primarySectors: ['food-hospitality', 'wedding-events'],
  },
  'dugun-foto': {
    label: 'Düğün ve Etkinlik Fotoğrafçısı',
    partnerKeywords: ['fotoğraf', 'düğün', 'gelinlik', 'çiçekçi', 'salon'],
    primarySectors: ['wedding-events'],
  },
  veteriner: {
    label: '7/24 Veteriner Polikliniği',
    partnerKeywords: ['veteriner', 'klinik', 'pet shop', 'pet kuaför', 'köpek'],
    primarySectors: ['pet-care'],
  },
  cilingir: {
    label: 'Çilingir ve Kasa Güvenliği',
    partnerKeywords: ['çilingir', 'kilit', 'emlak', 'apartman', 'güvenlik'],
    primarySectors: ['craft-services', 'real-estate'],
  },
};

export const USER_PROFILE_OPTIONS = [
  { value: 'all', label: 'Tümü (Genel Sıralama)' },
  { value: 'sigorta', label: 'Sigorta Acentesi (Kasko / DASK)' },
  { value: 'oto-galeri', label: 'Oto Galeri ve 2. El Araç' },
  { value: 'oto-ekspertiz', label: 'Oto Ekspertiz' },
  { value: 'emlak', label: 'Emlak Danışmanı ve Broker' },
  { value: 'nakliyat', label: 'Evden Eve Nakliyat ve Lojistik' },
  { value: 'tadilat-mimar', label: 'Tadilat, İç Mimar ve Usta' },
  { value: 'smmm', label: 'Mali Müşavir (SMMM) ve Denetçi' },
  { value: 'avukat', label: 'Hukuk Bürosu ve Ticaret Avukatı' },
  { value: 'sanal-ofis', label: 'Sanal Ofis ve Coworking' },
  { value: 'firin-kafe', label: 'Fırın, Butik Pastane ve Kafe' },
  { value: 'dugun-foto', label: 'Düğün ve Etkinlik Fotoğrafçısı' },
  { value: 'veteriner', label: '7/24 Veteriner Polikliniği' },
  { value: 'cilingir', label: 'Çilingir ve Kasa Güvenliği' },
];

/**
 * Kullanıcının kendi mesleğine / profiline göre tamamlayıcı esnaf kartvizitlerini akıllıca önceliklendirir.
 */
export function prioritizeCardsByProfile(
  cards: MerchantCard[],
  userProfile: string,
  targetSector: string = 'all',
  arg4: string = 'all',
  arg5: string = 'all',
  arg6: string = '',
  arg7: string = 'smart',
): ProfileMatchResult[] {
  let city = 'all';
  let district = 'all';
  let searchQuery = '';
  let sortBy = 'smart';

  if (arguments.length >= 7) {
    // 7-param signature: (cards, userProfile, targetSector, city, district, searchQuery, sortBy)
    city = arg4 || 'all';
    district = arg5 || 'all';
    searchQuery = arg6 || '';
    sortBy = arg7 || 'smart';
  } else {
    // 6-param legacy signature: (cards, userProfile, targetSector, district, searchQuery, sortBy)
    city = 'all';
    district = arg4 || 'all';
    searchQuery = arg5 === 'all' ? '' : (arg5 || '');
    sortBy = arg6 || 'smart';
  }

  const profileConfig = PROFILE_SYMBIOSIS_MAP[userProfile];
  const q = searchQuery.toLowerCase().trim();

  // 1. Temel Filtreleme (Kategori, İl, İlçe, Arama)
  const filtered = cards.filter((card) => {
    // Sektör filtresi
    if (targetSector !== 'all' && card.sectorCategory !== targetSector) {
      return false;
    }
    // İl (Şehir) filtresi
    if (city !== 'all' && card.city.toLowerCase() !== city.toLowerCase()) {
      return false;
    }
    // İlçe filtresi
    if (district !== 'all' && card.district.toLowerCase() !== district.toLowerCase()) {
      return false;
    }
    // Arama filtresi
    if (q) {
      const match =
        card.businessName.toLowerCase().includes(q) ||
        card.ownerName.toLowerCase().includes(q) ||
        card.profession.toLowerCase().includes(q) ||
        card.city.toLowerCase().includes(q) ||
        card.district.toLowerCase().includes(q) ||
        card.servicesSummary.toLowerCase().includes(q) ||
        card.targetReferrals.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  // 2. Akıllı Skorlama
  const scoredResults: ProfileMatchResult[] = filtered.map((card) => {
    let score = card.referralCount * 0.5 + card.rating * 5;
    let isPrioritized = false;
    let matchReason: string | undefined;

    if (profileConfig && userProfile !== 'all') {
      const partnersText = card.symbioticPartners.join(' ').toLowerCase();
      const targetText = card.targetReferrals.toLowerCase();
      const professionText = card.profession.toLowerCase();

      // Ortak anahtar kelime eşleşmesi
      let keywordHits = 0;
      for (const kw of profileConfig.partnerKeywords) {
        if (partnersText.includes(kw) || targetText.includes(kw) || professionText.includes(kw)) {
          keywordHits++;
        }
      }

      if (keywordHits > 0 || profileConfig.primarySectors.includes(card.sectorCategory)) {
        score += 100 + keywordHits * 25;
        isPrioritized = true;
        matchReason = `${profileConfig.label} ile Doğal Paslaşma Ortağı`;
      }
    }

    return {
      card,
      isPrioritized,
      matchScore: score,
      matchReason,
    };
  });

  // 3. Sıralama
  scoredResults.sort((a, b) => {
    if (sortBy === 'smart') {
      // Önce öncelikliler, sonra skor
      if (a.isPrioritized !== b.isPrioritized) {
        return a.isPrioritized ? -1 : 1;
      }
      return b.matchScore - a.matchScore;
    }
    if (sortBy === 'referrals') {
      return b.card.referralCount - a.card.referralCount;
    }
    if (sortBy === 'rating') {
      return b.card.rating - a.card.rating;
    }
    if (sortBy === 'name') {
      return a.card.businessName.localeCompare(b.card.businessName, 'tr-TR');
    }
    return 0;
  });

  return scoredResults;
}
