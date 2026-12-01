import { JOB_SECTOR_OPTIONS } from '@/features/listings/config/listing-field-options';

/** Canonical franchise and concept types for franchise givers / franchisors */
export const CANONICAL_FRANCHISE_MODELS = [
  'Kafe ve Kahve Zinciri',
  'Fast Food / Burger ve Döner',
  'Restoran ve Lokanta',
  'Çiğ Köfte ve Sokak Lezzetleri',
  'Tatlı / Dondurma / Fırın ve Pastane',
  'Market ve Şarküteri ve Büfe',
  'Giyim / Ayakkabı ve Aksesuar',
  'Güzellik / Kuaför ve Estetik Merkezi',
  'Oto Ekspertiz / Servis ve Yıkama',
  'Eğitim Kurumu / Kurs ve Kreş',
  'Kargo / Kurye ve Lojistik',
  'Fitness ve Spor Salonu',
  'Eczane / Medikal ve Sağlık',
  'Emlak ve Gayrimenkul Danışmanlığı',
  'Hizmet / Temizlik ve Danışmanlık',
  'Diğer',
] as const;

export type CanonicalFranchiseModel = (typeof CANONICAL_FRANCHISE_MODELS)[number];

/** Trademark registration status options in accordance with Turkish Patent ve Trademark Agency (TürkPatent) */
export const TRADEMARK_STATUS_OPTIONS = [
  'Tescilli (TürkPatent)',
  'Başvuru / İnceleme Aşamasında',
  'Uluslararası Tescilli (WIPO / Madrid)',
  'Tescil Başvurusu Yapılmadı',
] as const;

export type TrademarkStatusOption = (typeof TRADEMARK_STATUS_OPTIONS)[number];

/** Standard Franchise Agreement ve FDD Disclosure Form options */
export const FRANCHISE_CONTRACT_OPTIONS = [
  'Hazır ve İmzaya Uygun',
  'Ön Görüşme Sonrası Paylaşılır',
  'Hazırlık Aşamasında',
] as const;

export type FranchiseContractOption = (typeof FRANCHISE_CONTRACT_OPTIONS)[number];

/** Standard Operations Manual ve Know-How transfer options */
export const FRANCHISE_MANUAL_OPTIONS = [
  'Mevcut (Standart Operasyon Kılavuzu Var)',
  'Hazırlanıyor',
  'Yok',
] as const;

export type FranchiseManualOption = (typeof FRANCHISE_MANUAL_OPTIONS)[number];

/** Store and location type options */
export const STORE_LOCATION_TYPE_OPTIONS = [
  'Cadde Mağazası',
  'AVM',
  'Kiosk / Stand',
  'Drive-Thru',
  'Hepsi / Lokasyona Göre',
] as const;

export type StoreLocationTypeOption = (typeof STORE_LOCATION_TYPE_OPTIONS)[number];

/** Return on investment (ROI) period options */
export const FRANCHISE_RETURN_PERIOD_OPTIONS = [
  '0 - 6 Ay',
  '6 - 12 Ay',
  '12 - 18 Ay',
  '18 - 24 Ay',
  '24 - 36 Ay',
  '36+ Ay',
] as const;

export type FranchiseReturnPeriodOption = (typeof FRANCHISE_RETURN_PERIOD_OPTIONS)[number];

/** Royalty / revenue share options */
export const FRANCHISE_ROYALTY_OPTIONS = [
  'Gelirden Pay Alınmıyor',
  '%5',
  '%10',
  '%15',
  '%20',
  '%25',
  '%30',
  '%35',
  '%40',
  '%45',
  '%50',
] as const;

export type FranchiseRoyaltyOption = (typeof FRANCHISE_ROYALTY_OPTIONS)[number];

/**
 * Mapping from each franchise model to strictly canonical sectors in JOB_SECTOR_OPTIONS.
 */
export const FRANCHISE_MODEL_TO_SECTOR_MAP: Record<CanonicalFranchiseModel, readonly string[]> = {
  'Kafe ve Kahve Zinciri': [
    'Gıda / Restoran',
    'Turizm / Otelcilik',
    'Organizasyon / Etkinlik',
  ],
  'Fast Food / Burger ve Döner': [
    'Gıda / Restoran',
    'Perakende / Mağaza',
  ],
  'Restoran ve Lokanta': [
    'Gıda / Restoran',
    'Turizm / Otelcilik',
    'Organizasyon / Etkinlik',
  ],
  'Çiğ Köfte ve Sokak Lezzetleri': [
    'Gıda / Restoran',
    'Perakende / Mağaza',
  ],
  'Tatlı / Dondurma / Fırın ve Pastane': [
    'Gıda / Restoran',
    'Perakende / Mağaza',
    'Üretim / Sanayi',
  ],
  'Market ve Şarküteri ve Büfe': [
    'Perakende / Mağaza',
    'Gıda / Restoran',
    'İthalat / İhracat',
  ],
  'Giyim / Ayakkabı ve Aksesuar': [
    'Tekstil / Hazır giyim',
    'Perakende / Mağaza',
    'İthalat / İhracat',
  ],
  'Güzellik / Kuaför ve Estetik Merkezi': [
    'Güzellik / Kişisel bakım',
    'Sağlık',
    'Hizmet / Danışmanlık / Ofis',
  ],
  'Oto Ekspertiz / Servis ve Yıkama': [
    'Oto servis / Yetkili servis',
    'Otomotiv',
    'Mühendislik / Teknik',
  ],
  'Eğitim Kurumu / Kurs ve Kreş': [
    'Eğitim',
    'Kreş / Çocuk bakımı',
    'Danışmanlık',
  ],
  'Kargo / Kurye ve Lojistik': [
    'Kargo / Kurye',
    'Lojistik / Depolama',
    'Ulaşım / Şoförlük',
  ],
  'Fitness ve Spor Salonu': [
    'Spor / Fitness',
    'Sağlık',
    'Güzellik / Kişisel bakım',
  ],
  'Eczane / Medikal ve Sağlık': [
    'Sağlık',
    'Eczane / İlaç',
    'Veteriner / Pet',
  ],
  'Emlak ve Gayrimenkul Danışmanlığı': [
    'İnşaat / Gayrimenkul',
    'Danışmanlık',
    'Halkla ilişkiler',
  ],
  'Hizmet / Temizlik ve Danışmanlık': [
    'Temizlik / Tesis yönetimi',
    'Danışmanlık',
    'İdari işler / Ofis',
    'Halkla ilişkiler',
  ],
  Diğer: [...JOB_SECTOR_OPTIONS],
};

/** Alias / legacy mapping for model strings */
const FRANCHISE_MODEL_ALIASES: Record<string, CanonicalFranchiseModel> = {
  kafe: 'Kafe ve Kahve Zinciri',
  kahve: 'Kafe ve Kahve Zinciri',
  'cafe ve coffee': 'Kafe ve Kahve Zinciri',
  fastfood: 'Fast Food / Burger ve Döner',
  'fast food': 'Fast Food / Burger ve Döner',
  burger: 'Fast Food / Burger ve Döner',
  döner: 'Fast Food / Burger ve Döner',
  doner: 'Fast Food / Burger ve Döner',
  restoran: 'Restoran ve Lokanta',
  lokanta: 'Restoran ve Lokanta',
  'çiğ köfte': 'Çiğ Köfte ve Sokak Lezzetleri',
  cigkofte: 'Çiğ Köfte ve Sokak Lezzetleri',
  tatlı: 'Tatlı / Dondurma / Fırın ve Pastane',
  pastane: 'Tatlı / Dondurma / Fırın ve Pastane',
  fırın: 'Tatlı / Dondurma / Fırın ve Pastane',
  market: 'Market ve Şarküteri ve Büfe',
  büfe: 'Market ve Şarküteri ve Büfe',
  giyim: 'Giyim / Ayakkabı ve Aksesuar',
  tekstil: 'Giyim / Ayakkabı ve Aksesuar',
  mağaza: 'Giyim / Ayakkabı ve Aksesuar',
  güzellik: 'Güzellik / Kuaför ve Estetik Merkezi',
  kuaför: 'Güzellik / Kuaför ve Estetik Merkezi',
  kuafor: 'Güzellik / Kuaför ve Estetik Merkezi',
  estetik: 'Güzellik / Kuaför ve Estetik Merkezi',
  oto: 'Oto Ekspertiz / Servis ve Yıkama',
  ekspertiz: 'Oto Ekspertiz / Servis ve Yıkama',
  yıkama: 'Oto Ekspertiz / Servis ve Yıkama',
  eğitim: 'Eğitim Kurumu / Kurs ve Kreş',
  kurs: 'Eğitim Kurumu / Kurs ve Kreş',
  kreş: 'Eğitim Kurumu / Kurs ve Kreş',
  kargo: 'Kargo / Kurye ve Lojistik',
  kurye: 'Kargo / Kurye ve Lojistik',
  lojistik: 'Kargo / Kurye ve Lojistik',
  fitness: 'Fitness ve Spor Salonu',
  spor: 'Fitness ve Spor Salonu',
  gym: 'Fitness ve Spor Salonu',
  eczane: 'Eczane / Medikal ve Sağlık',
  sağlık: 'Eczane / Medikal ve Sağlık',
  medikal: 'Eczane / Medikal ve Sağlık',
  emlak: 'Emlak ve Gayrimenkul Danışmanlığı',
  gayrimenkul: 'Emlak ve Gayrimenkul Danışmanlığı',
  temizlik: 'Hizmet / Temizlik ve Danışmanlık',
  hizmet: 'Hizmet / Temizlik ve Danışmanlık',
};

export function resolveCanonicalFranchiseModel(rawModel: string): CanonicalFranchiseModel | null {
  if (!rawModel || typeof rawModel !== 'string') return null;
  const trimmed = rawModel.trim();
  if (CANONICAL_FRANCHISE_MODELS.includes(trimmed as CanonicalFranchiseModel)) {
    return trimmed as CanonicalFranchiseModel;
  }
  const lower = trimmed.toLowerCase();
  for (const [aliasKey, canonical] of Object.entries(FRANCHISE_MODEL_ALIASES)) {
    if (lower === aliasKey || lower.includes(aliasKey)) {
      return canonical;
    }
  }
  return null;
}

export function getPrimarySectorForFranchiseModel(model: string): string | null {
  const canonical = resolveCanonicalFranchiseModel(model);
  if (!canonical || canonical === 'Diğer') return null;
  const sectors = FRANCHISE_MODEL_TO_SECTOR_MAP[canonical];
  return sectors && sectors.length > 0 ? (sectors[0] ?? null) : null;
}

export function getSectorsForFranchiseModels(models: readonly string[] | undefined | null): string[] {
  if (!models || !Array.isArray(models) || models.length === 0) {
    return [];
  }
  const sectorSet = new Set<string>();
  for (const rawModel of models) {
    const canonical = resolveCanonicalFranchiseModel(rawModel);
    if (canonical && FRANCHISE_MODEL_TO_SECTOR_MAP[canonical]) {
      for (const sector of FRANCHISE_MODEL_TO_SECTOR_MAP[canonical]) {
        sectorSet.add(sector);
      }
    }
  }
  return Array.from(sectorSet);
}

export function pruneUnsupportedFranchiseSectors(
  selectedSectors: readonly string[],
  selectedModels: readonly string[],
): { prunedSectors: string[]; removedSectors: string[] } {
  if (!selectedModels || selectedModels.length === 0) {
    return { prunedSectors: [], removedSectors: [...selectedSectors] };
  }
  if (selectedModels.includes('Diğer')) {
    return { prunedSectors: [...selectedSectors], removedSectors: [] };
  }
  const allowedSectors = new Set(getSectorsForFranchiseModels(selectedModels));
  const prunedSectors: string[] = [];
  const removedSectors: string[] = [];
  for (const sector of selectedSectors) {
    if (allowedSectors.has(sector)) {
      prunedSectors.push(sector);
    } else {
      removedSectors.push(sector);
    }
  }
  return { prunedSectors, removedSectors };
}
