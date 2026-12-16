import {
  MerchantCard,
  MerchantSectorCategory,
} from '@/features/merchant-referral/types/merchant-referral.types';
import { INITIAL_MERCHANT_CARDS } from '@/features/merchant-referral/data/merchant-referral-catalog';
import {
  PROFESSION_TARIFFS_CATALOG,
  ProfessionTariff,
  TariffJobItem,
  getProfessionTariffById,
  getRegionalTariffMultiplier,
} from '@/features/professional-tariffs';

export type ProviderKind = 'craftsman' | 'professional_office';

export interface ProviderKindMeta {
  kind: ProviderKind;
  label: string;
  badgeTitle: string;
  badgeClass: string;
  iconName: string;
}

export interface MatchedMerchant {
  card: MerchantCard;
  providerKind: ProviderKind;
  providerKindMeta: ProviderKindMeta;
  matchScore: number;
  highlightedSpecialties: string[];
  suggestedAvailability: string;
  estimatedQuoteTRY: number;
  officialFloorFeeTRY: number;
  isFloorGuaranteed: boolean;
}

export interface MerchantQuoteCalculation {
  merchantId: string;
  businessName: string;
  ownerName: string;
  providerKind: ProviderKind;
  baseQuoteTRY: number;
  officialFloorFeeTRY: number;
  marketRateComparisonPercent: number; // e.g. -5% (below avg market) or +8%
  discountLabel?: string;
  estimatedArrivalNotice: string;
  warrantyMonths: number;
}

// 1. Usta ve Zanaatkar Olan Meslek ID Listesi (Fiziki/Teknik Saha Ustaları)
export const CRAFTSMAN_PROFESSION_IDS = new Set<string>([
  'tesisatci',
  'elektrikci',
  'boyaci',
  'fayansci',
  'klima-beyazesya',
  'klima-kombi',
  'cilingir',
  'cilingir-anahtar',
  'marangoz',
  'oto-kuafor',
  'oto-tamir',
  'oto-servis',
  'oto-boya-kaporta',
  'oto-lastik',
  'temizlik-ilaclama',
  'kuafor-berber',
  'terzi-kuru-temizleme',
  'nakliyat', // Fiziksel lojistik usta ekibi
]);

// 2. Meslek ID'ye Özel Anahtar Kelime ve Sektör Eşleşme Matrisi
interface ProfessionMatchRule {
  professionId: string;
  defaultKind: ProviderKind;
  allowedSectors: MerchantSectorCategory[];
  keywords: string[];
  exactTitles?: string[];
}

const PROFESSION_MATCH_RULES: Record<string, ProfessionMatchRule> = {
  tesisatci: {
    professionId: 'tesisatci',
    defaultKind: 'craftsman',
    allowedSectors: ['craft-services', 'real-estate'],
    keywords: ['tesisat', 'su kaçağı', 'su tesisatı', 'kombi', 'doğalgaz', 'musluk', 'tıkanıklık', 'pimaş', 'petek'],
    exactTitles: ['Sıhhi Tesisatçı ve Kombi Ustası', 'Sıhhi Tesisat ve Doğalgaz', 'Sıhhi Tesisatçı'],
  },
  elektrikci: {
    professionId: 'elektrikci',
    defaultKind: 'craftsman',
    allowedSectors: ['craft-services'],
    keywords: ['elektrik', 'aydınlatma', 'priz', 'sigorta', 'avize', 'kısa devre', 'kablo', 'akıllı ev'],
    exactTitles: ['Elektrikçi ve Tesisat Ustası', 'Elektrik Tesisatı ve Akıllı Ev Sistemleri', 'Elektrikçi'],
  },
  boyaci: {
    professionId: 'boyaci',
    defaultKind: 'craftsman',
    allowedSectors: ['craft-services', 'real-estate'],
    keywords: ['boya', 'badana', 'alçı', 'kartonpiyer', 'duvar', 'dekorasyon', 'tavan', 'tadilat'],
    exactTitles: ['Boya, Badana ve Alçı / Kartonpiyer', 'Boya ve Badana Ustası'],
  },
  'klima-kombi': {
    professionId: 'klima-kombi',
    defaultKind: 'craftsman',
    allowedSectors: ['craft-services'],
    keywords: ['kombi', 'klima', 'petek', 'ısıtma', 'soğutma', 'gaz dolumu', 'termostat'],
    exactTitles: ['Kombi ve Klima Servisi', 'Sıhhi Tesisat ve Kombi'],
  },
  'cilingir-anahtar': {
    professionId: 'cilingir-anahtar',
    defaultKind: 'craftsman',
    allowedSectors: ['craft-services'],
    keywords: ['çilingir', 'kilit', 'anahtar', 'kapı açma', 'göbek', 'barel', 'kasa'],
    exactTitles: ['Çilingir ve Kilit Servisi', 'Usta Kilit ve Çilingir Servisi', 'Çilingir ve Güvenlik'],
  },
  nakliyat: {
    professionId: 'nakliyat',
    defaultKind: 'craftsman',
    allowedSectors: ['real-estate'],
    keywords: ['nakliyat', 'taşıma', 'asansörlü', 'evden eve', 'koli', 'depolama', 'ofis taşıma'],
    exactTitles: ['Evden Eve Nakliyat ve Asansörlü Taşıma', 'Evden Eve Nakliyat'],
  },
  avukat: {
    professionId: 'avukat',
    defaultKind: 'professional_office',
    allowedSectors: ['corporate-finance'],
    keywords: ['avukat', 'hukuk', 'dava', 'sözleşme', 'arabuluculuk', 'danışmanlık', 'icra', 'tahkim'],
    exactTitles: ['Avukat ve Hukuk Bürosu', 'Hukuk Bürosu', 'Hukuk ve Arabuluculuk'],
  },
  'mali-musavir': {
    professionId: 'mali-musavir',
    defaultKind: 'professional_office',
    allowedSectors: ['corporate-finance'],
    keywords: ['mali müşavir', 'smmm', 'muhasebe', 'vergi', 'bordro', 'beyanname', 'şirket kuruluşu', 'denetim'],
    exactTitles: ['Mali Müşavir (SMMM)', 'Mali Müşavirlik (SMMM)'],
  },
  veteriner: {
    professionId: 'veteriner',
    defaultKind: 'professional_office',
    allowedSectors: ['pet-care'],
    keywords: ['veteriner', 'klinik', 'poliklinik', 'cerrahi', 'aşı', 'hekim', 'pet', 'köpek', 'kedi'],
    exactTitles: ['Veteriner Hekim ve Klinik', 'Veteriner Kliniği'],
  },
  'oto-ekspertiz': {
    professionId: 'oto-ekspertiz',
    defaultKind: 'professional_office',
    allowedSectors: ['automotive'],
    keywords: ['ekspertiz', 'dyno', 'kaporta', 'motor teşhis', 'fren testi', 'noter raporu'],
    exactTitles: ['Oto Ekspertiz ve Raporlama', 'Oto Ekspertiz'],
  },
  'sigorta-acentesi': {
    professionId: 'sigorta-acentesi',
    defaultKind: 'professional_office',
    allowedSectors: ['automotive', 'real-estate'],
    keywords: ['sigorta', 'kasko', 'trafik', 'dask', 'poliçe', 'acente', 'sağlık sigortası'],
    exactTitles: ['Sigorta Acentesi ve Aracılık', 'Sigorta Acentesi'],
  },
  'emlak-danismani': {
    professionId: 'emlak-danismani',
    defaultKind: 'professional_office',
    allowedSectors: ['real-estate'],
    keywords: ['emlak', 'gayrimenkul', 'broker', 'konut', 'kiralık', 'satılık', 'değerleme', 'mülk'],
    exactTitles: ['Emlak Danışmanı ve Ofisi', 'Emlak Danışmanlığı'],
  },
  fotografci: {
    professionId: 'fotografci',
    defaultKind: 'professional_office',
    allowedSectors: ['wedding-events'],
    keywords: ['fotoğraf', 'düğün', 'stüdyo', 'çekim', 'albüm', 'video', 'dron'],
    exactTitles: ['Fotoğrafçı ve Düğün Stüdyosu', 'Fotoğraf Stüdyosu'],
  },
  'mimari-proje': {
    professionId: 'mimari-proje',
    defaultKind: 'professional_office',
    allowedSectors: ['real-estate'],
    keywords: ['mimar', 'iç mimarlık', 'proje', 'tadilat', 'renovasyon', '3d görselleştirme'],
    exactTitles: ['İç Mimar ve Tasarımcı', 'Tadilat ve Mimarlık'],
  },
  'yazilim-tasarim': {
    professionId: 'yazilim-tasarim',
    defaultKind: 'professional_office',
    allowedSectors: ['corporate-finance', 'dijital-ai'],
    keywords: ['yazılım', 'web', 'e-ticaret', 'seo', 'ajans', 'tasarım', 'mobil uygulama'],
    exactTitles: ['Web Tasarım ve Yazılım Ajansı', 'Web Yazılım ve E-Ticaret'],
  },
};

// Kelime bazlı tam eşleşme kontrolü (Alt dize çakışmalarını önler)
function matchesWordBoundary(text: string, targetWord: string): boolean {
  if (!text || !targetWord) return false;
  const tokens = text.toLowerCase().split(/[\s,./&()\-–—_]+/);
  const target = targetWord.toLowerCase().trim();
  if (!target) return false;
  return tokens.some((t) => t === target || (target.length >= 4 && t.startsWith(target)));
}

/**
 * Bir kartvizitin belirli bir meslek ID'si ile eşleşip eşleşmediğini denetler.
 * Kesin kategori izolasyonu ve tokenized kelime kontrolü içerir.
 */
export function matchMerchantToProfession(card: MerchantCard, professionId: string): boolean {
  const rule = PROFESSION_MATCH_RULES[professionId];
  const cProf = (card.profession || '').toLowerCase();
  const cTitle = (card.sectorTitle || '').toLowerCase();
  const bName = (card.businessName || '').toLowerCase();
  const sSummary = (card.servicesSummary || '').toLowerCase();

  if (rule) {
    // 1. Sektör İzolasyonu
    if (card.sectorCategory && !rule.allowedSectors.includes(card.sectorCategory)) {
      return false;
    }

    // 2. Doğrudan Başlık Kontrolü
    if (rule.exactTitles?.some((et) => et.toLowerCase() === cTitle)) {
      return true;
    }

    // 3. Kelime Eşleşmesi
    for (const kw of rule.keywords) {
      if (
        matchesWordBoundary(cProf, kw) ||
        matchesWordBoundary(cTitle, kw) ||
        matchesWordBoundary(bName, kw) ||
        matchesWordBoundary(sSummary, kw)
      ) {
        return true;
      }
    }
    return false;
  }

  // Kural matrisinde tanımlı olmayan genel meslekler için katalogdan unvan çekilir
  const profTariff = getProfessionTariffById(professionId);
  if (!profTariff) return false;

  const targetTitle = profTariff.title.toLowerCase();
  const targetShort = profTariff.shortTitle.toLowerCase();

  return (
    matchesWordBoundary(cProf, targetShort) ||
    matchesWordBoundary(cTitle, targetShort) ||
    matchesWordBoundary(bName, targetShort) ||
    matchesWordBoundary(cProf, targetTitle) ||
    matchesWordBoundary(cTitle, targetTitle)
  );
}

/**
 * Meslek ID'sinin usta mı yoksa kurumsal ofis mi olduğunu çözer
 */
export function getProviderKindMeta(professionId: string, card?: MerchantCard): ProviderKindMeta {
  const isCraftsman = CRAFTSMAN_PROFESSION_IDS.has(professionId);
  
  if (isCraftsman) {
    return {
      kind: 'craftsman',
      label: 'Saha Ustası ve Zanaatkar',
      badgeTitle: 'Usta',
      badgeClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20',
      iconName: 'Wrench',
    };
  }

  return {
    kind: 'professional_office',
    label: 'Kurumsal Ofis ve Uzman',
    badgeTitle: 'Kurumsal Ofis',
    badgeClass: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20',
    iconName: 'Building2',
  };
}

/**
 * İl, ilçe ve meslek ID'ye göre kartvizit havuzunu usta ve kurumsal meslekler olarak ikiye ayırır
 */
export function getMatchingMerchantsForProfession(
  professionId: string,
  options: {
    city?: string;
    district?: string;
    cards?: MerchantCard[];
    selectedJobItems?: TariffJobItem[];
  } = {},
): {
  craftsmen: MatchedMerchant[];
  professionals: MatchedMerchant[];
  all: MatchedMerchant[];
  totalAvailable: number;
} {
  const {
    city = 'İstanbul',
    district = 'Kadıköy',
    cards = INITIAL_MERCHANT_CARDS,
    selectedJobItems = [],
  } = options;

  // 1. Lokasyon Filtreleme
  let pool = cards;
  if (city && city !== 'all' && city !== 'Tümü' && !city.toLowerCase().startsWith('tüm')) {
    pool = pool.filter((c) => c.city.toLowerCase() === city.toLowerCase());
  }

  const isWholeCity =
    !district ||
    district === 'all' ||
    district === 'Tümü' ||
    district.toLowerCase().startsWith('tüm');

  if (!isWholeCity) {
    const districtDirect = pool.filter(
      (c) => c.district.toLowerCase() === district.toLowerCase(),
    );
    // Eğer seçili ilçede doğrudan kartvizit varsa sadece o ilçeyi al;
    // eğer o ilçede henüz kartvizit yoksa o il genelindeki doğrulanmış kartvizitleri havuzda tut
    if (districtDirect.length > 0) {
      pool = districtDirect;
    }
  }

  // 2. Meslek Eşleşmesi
  const matchedCards = pool.filter((card) => matchMerchantToProfession(card, professionId));

  // 3. Bölgesel Fiyat Çarpanı ve Rayiç Hesaplama
  const regionalMultiplier = getRegionalTariffMultiplier(city, district).multiplier;
  const profTariff = getProfessionTariffById(professionId);

  // Taban fiyat toplamı
  const totalFloor = selectedJobItems.reduce((acc, j) => acc + j.officialFloorFee, 0);
  const totalMarket = selectedJobItems.reduce((acc, j) => acc + j.avgMarketFee * regionalMultiplier, 0);

  const craftsmen: MatchedMerchant[] = [];
  const professionals: MatchedMerchant[] = [];
  const all: MatchedMerchant[] = [];

  matchedCards.forEach((card, index) => {
    const isCraftsman =
      CRAFTSMAN_PROFESSION_IDS.has(professionId) || card.sectorCategory === 'craft-services';
    const kind: ProviderKind = isCraftsman ? 'craftsman' : 'professional_office';
    const kindMeta = getProviderKindMeta(professionId, card);

    // Kart bazlı hafif fiyat varyasyonu (her usta küçük bir piyasa farkı sunabilir, tabanın altına inemez)
    const priceVarianceFactor = 0.94 + ((card.rating * 7 + index * 3) % 15) / 100; // 0.94x - 1.09x
    let estimatedQuote = totalMarket > 0 ? Math.round(totalMarket * priceVarianceFactor) : 0;
    
    // Yasal Taban Güvencesi: Fiyat asla resmi taban ücretin altına inemez!
    if (estimatedQuote > 0 && estimatedQuote < totalFloor) {
      estimatedQuote = totalFloor;
    }

    // Kıdem ve müsaitlik simülasyonu
    const availabilityOptions = [
      'Bugün 14:00 - 18:00 arası uygun',
      'Yarın sabah ilk saatte gelebilir',
      '24 Saat içinde randevuya uygun',
      'Hemen acil müdahale ekibi hazır',
    ];
    const availabilityText = availabilityOptions[index % availabilityOptions.length];

    const matchedItem: MatchedMerchant = {
      card,
      providerKind: kind,
      providerKindMeta: kindMeta,
      matchScore: Math.min(10, Math.round((card.rating * 2 + (card.isVerified ? 0.8 : 0)) * 10) / 10),
      highlightedSpecialties: card.symbioticPartners.slice(0, 3),
      suggestedAvailability: availabilityText,
      estimatedQuoteTRY: estimatedQuote,
      officialFloorFeeTRY: totalFloor,
      isFloorGuaranteed: true,
    };

    if (kind === 'craftsman') {
      craftsmen.push(matchedItem);
    } else {
      professionals.push(matchedItem);
    }
    all.push(matchedItem);
  });

  return {
    craftsmen,
    professionals,
    all,
    totalAvailable: matchedCards.length,
  };
}

/**
 * Türkçe bulunma hali eki (-de, -da, -te, -ta) üretir ve kesme işaretiyle birleştirir.
 * Örn: Kadıköy -> Kadıköy'deki
 * Örn: Maltepe -> Maltepe'deki
 * Örn: Beşiktaş -> Beşiktaş'taki
 * Örn: Üsküdar -> Üsküdar'daki
 * Örn: Çankaya -> Çankaya'daki
 * Örn: Konak -> Konak'taki
 */
export function formatTurkishLocativeWithKi(name: string): string {
  if (!name) return '';
  const clean = name.trim();
  if (clean.toLowerCase().startsWith('tüm')) return `${clean}ndeki`;

  // Sert ünsüzler: ç, f, h, k, p, s, ş, t -> 't', diğerleri 'd'
  const hardConsonants = new Set(['ç', 'f', 'h', 'k', 'p', 's', 'ş', 't']);
  const lastChar = clean.slice(-1).toLowerCase();
  const consonant = hardConsonants.has(lastChar) ? 't' : 'd';

  // Son ünlüye göre ince/kalın:
  // kalın ünlüler: a, ı, o, u -> 'a'
  // ince ünlüler: e, i, ö, ü -> 'e'
  const vowels = clean.toLowerCase().match(/[aıoueiöü]/g);
  const lastVowel = vowels ? vowels[vowels.length - 1] : 'e';
  const isBackVowel = ['a', 'ı', 'o', 'u'].includes(lastVowel);
  const vowel = isBackVowel ? 'a' : 'e';

  return `${clean}'${consonant}${vowel}ki`;
}

/**
 * Mesleğe göre çoğul ayrılma hali (-den, -dan) üretir.
 * Örn: avukat -> Avukatlardan
 * Örn: tesisatci -> Tesisatçılardan
 * Örn: mali-musavir -> Mali Müşavirlerden
 * Örn: veteriner -> Veterinerlerden
 * Örn: nakliyat -> Nakliyecilerden
 * Örn: elektrikci -> Elektrikçilerden
 */
export function getProfessionPluralAblative(professionIdOrTitle: string): string {
  const p = (professionIdOrTitle || '').toLowerCase().trim();

  if (p.includes('avukat') || p === 'avukat') return 'Avukatlardan';
  if (p.includes('tesisat') || p === 'tesisatci') return 'Tesisatçılardan';
  if (p.includes('mali') || p.includes('smmm') || p === 'mali-musavir') return 'Mali Müşavirlerden';
  if (p.includes('elektrik') || p === 'elektrikci') return 'Elektrikçilerden';
  if (p.includes('boya') || p === 'boyaci') return 'Boyacılardan';
  if (p.includes('veteriner') || p === 'veteriner') return 'Veterinerlerden';
  if (p.includes('nakli') || p === 'nakliyat') return 'Nakliyecilerden';
  if (p.includes('ekspertiz') || p === 'oto-ekspertiz') return 'Oto Ekspertizlerden';
  if (p.includes('cilingir') || p === 'cilingir-anahtar') return 'Çilingirlerden';
  if (p.includes('mimar') || p === 'mimari-proje') return 'Mimarlardan';
  if (p.includes('muhendis') || p.includes('mühendis')) return 'Mühendislerden';
  if (p.includes('dis') || p.includes('diş')) return 'Diş Hekimlerinden';
  if (p.includes('sigorta') || p === 'sigorta-acentesi') return 'Sigorta Acentelerinden';
  if (p.includes('kombi') || p.includes('klima')) return 'Kombi ve Klima Servislerinden';
  if (p.includes('emlak') || p === 'emlak-danismani') return 'Emlak Danışmanlarından';
  if (p.includes('foto') || p === 'fotografci') return 'Fotoğrafçılardan';
  if (p.includes('yazilim') || p.includes('yazılım')) return 'Yazılımcı ve Ajanslardan';
  if (p.includes('diyet')) return 'Diyetisyenlerden';
  if (p.includes('psiko')) return 'Psikologlardan';
  if (p.includes('terzi')) return 'Terzilerden';
  if (p.includes('kuafor') || p.includes('kuaför') || p.includes('berber')) return 'Kuaför ve Berberlerden';
  if (p.includes('marangoz')) return 'Marangozlardan';
  if (p.includes('oto-tamir') || p.includes('mekanik')) return 'Oto Tamircilerden';
  if (p.includes('oto-kuafor') || p.includes('yikama')) return 'Oto Yıkamacılardan';

  // Genel kural: son sesli harfe göre -lerden / -lardan
  const vowels = p.match(/[aıoueiöü]/g);
  const lastVowel = vowels ? vowels[vowels.length - 1] : 'e';
  const isBack = ['a', 'ı', 'o', 'u'].includes(lastVowel);
  return `${professionIdOrTitle}lerden`.replace('lerden', isBack ? 'lardan' : 'lerden');
}

/**
 * Dinamik teklif isteme butonu metnini üretir.
 * Örn: "Kadıköy'deki Tüm Avukatlardan Teklif İste"
 * Örn: "Maltepe'deki Tüm Avukatlardan Teklif İste"
 * Örn: "İstanbul Genelindeki Tüm Avukatlardan Teklif İste"
 * Örn: "Kadıköy'deki Tüm Tesisatçılardan Teklif İste"
 */
export function formatProposalButtonText({
  professionId,
  professionTitle,
  city,
  district,
  proposalMode,
  selectedCount,
}: {
  professionId: string;
  professionTitle?: string;
  city: string;
  district: string;
  proposalMode: 'broadcast' | 'selected';
  selectedCount?: number;
}): string {
  const targetGroup = getProfessionPluralAblative(professionId || professionTitle || '');

  if (proposalMode === 'selected' && selectedCount !== undefined && selectedCount > 0) {
    return `Seçili ${selectedCount} ${targetGroup} Teklif İste`;
  }

  const isWholeCity =
    !district ||
    district === 'all' ||
    district === 'Tümü' ||
    district.toLowerCase().startsWith('tüm');

  if (isWholeCity) {
    return `${city} Genelindeki Tüm ${targetGroup} Teklif İste`;
  }

  const locative = formatTurkishLocativeWithKi(district);
  return `${locative} Tüm ${targetGroup} Teklif İste`;
}
