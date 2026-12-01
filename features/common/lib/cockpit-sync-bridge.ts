/**
 * GİRİŞİMBEE KOKPİT ve REFERANS ÇAPRAZ SENKRONİZASYON KÖPRÜSÜ
 * Lokasyon Radarı, İş Kurma Asistanı, Resmi Başvuru, Hibe ve Teşvik Radarı
 * ve Benim Referansım (Harita, Tarifeler, Teklif Al) arasında
 * Sektör, Meslek ve Lokasyon seçimlerinin kesintisiz birbirine aktarılmasını sağlar.
 */

// Radar Kategori Anahtarları -> Master Sektör ID Eşleştirmesi
export const RADAR_TO_MASTER_SECTOR_MAP: Record<string, string> = {
  cafe: 'kafe-kahve',
  pet_shop: 'veteriner-klinigi',
  butcher: 'donerci-kebapci',
  bakery: 'firin-unlu-mamuller',
  market: 'market-bakkal',
  hairdresser: 'kuafor-guzellik',
  gym: 'pilates-yoga',
  pharmacy: 'eczane-medikal',
  insurance_agency: 'sigorta-acentesi',
  travel_agency: 'turizm-seyahat-acentesi',
  real_estate: 'emlak-gayrimenkul',
  car_wash: 'oto-yikama',
  oto_tamir: 'oto-tamir-mekanik',
  restaurant: 'restoran-lokanta',
  boutique: 'butik-giyim',
  stationery: 'kirtasiye-kitap',
  florist: 'cicekci-botanik',
  optician: 'optik-magazasi',
  dry_cleaning: 'kuru-temizleme',
  borekci: 'kahvalti-borek-salonu',
  dondurmaci: 'dondurma-gelato',
  lastikci: 'lastik-servisi',
  cigkofteci: 'cigkofte-subesi',
  tatlici: 'tatlici-pastane',
  donerci: 'donerci-kebapci',
  cilingir: 'cilingir-anahtar',
  dental_clinic: 'dis-klinigi',
  kindergarten: 'kres-gunduz-bakimevi',
  law_firm: 'hukuk-burosu',
  software_agency: 'yazilim-ajans',
  furniture: 'mobilya-dekorasyon',
  hardware: 'nalbur-yapi-market',
  jewelry: 'kuyumcu-sarraf',
  zuccaciye: 'zuccaciye-ev-esyalari',
  printing: 'dijital-baski-matbaa',
  playstation_cafe: 'playstation-kafe',
  parti_evi: 'parti-cocuk-oyun-evi',
  oto_ekspertiz: 'oto-ekspertiz',
  pilates_studio: 'pilates-yoga',
  dietitian: 'diyetisyen-beslenme-klinigi',
  kargo_subesi: 'lojistik-kurye',
  nail_art: 'nail-art-protez-tirnak',
  guzellik_merkezi: 'guzellik-lazer-merkezi',
  surucu_kursu: 'surucu-kursu',
  dil_kursu: 'dil-okulu-kurs',
  corbaci: 'corbaci-paca',
  kahvalti_salonu: 'kahvalti-borek-salonu',
  bubble_tea: 'bubble-tea-bar',
  psikolog: 'psikolojik-danismanlik',
  noter: 'hukuk-burosu',
  mali_musavir: 'muhasebe-smmm',
  mimarlik_ofisi: 'mimarlik-muhendislik',
  waffle_cikolata: 'waffle-cikolata',
};

// Master Sektör ID -> Radar Kategori Anahtarı Eşleştirmesi (Ters Eşleme)
export const MASTER_SECTOR_TO_RADAR_MAP: Record<string, string> = {};
for (const [radarKey, masterSector] of Object.entries(RADAR_TO_MASTER_SECTOR_MAP)) {
  if (!MASTER_SECTOR_TO_RADAR_MAP[masterSector]) {
    MASTER_SECTOR_TO_RADAR_MAP[masterSector] = radarKey;
  }
}

// Meslek ID (Referans / Tarife / Teklif) -> Master Sektör ID Eşleştirmesi
export const PROFESSION_TO_MASTER_SECTOR_MAP: Record<string, string> = {
  // Hukuk ve Danışmanlık
  avukat: 'hukuk-burosu',
  'avukat-hukuk': 'hukuk-burosu',
  arabulucu: 'hukuk-burosu',
  noter: 'hukuk-burosu',

  // Muhasebe ve Finans ve Sigorta
  smmm: 'muhasebe-smmm',
  'mali-musavir': 'muhasebe-smmm',
  ymm: 'muhasebe-smmm',
  'ymm-denetim': 'muhasebe-smmm',
  sigortaci: 'sigorta-acentesi',
  'sigorta-acentesi': 'sigorta-acentesi',

  // Mimarlık ve Mühendislik ve Gayrimenkul
  mimar: 'mimarlik-muhendislik',
  'mimarlik-muhendislik': 'mimarlik-muhendislik',
  muhendis: 'mimarlik-muhendislik',
  emlakci: 'emlak-gayrimenkul',
  'emlak-danismani': 'emlak-gayrimenkul',
  'gayrimenkul-degerleme': 'emlak-gayrimenkul',

  // Esnaf ve Usta ve Sanayi
  tesisatci: 'nalbur-yapi-market',
  'sihhi-tesisat': 'nalbur-yapi-market',
  elektrikci: 'nalbur-yapi-market',
  'oto-elektrik': 'oto-tamir-mekanik',
  cilingir: 'cilingir-anahtar',
  'oto-tamir': 'oto-tamir-mekanik',
  'oto-mekanik': 'oto-tamir-mekanik',
  'oto-ekspertiz': 'oto-ekspertiz',
  'oto-yikama': 'oto-yikama',
  'oto-galeri': 'oto-kiralama-rentacar',
  'oto-lastik': 'lastik-servisi',
  'oto-kiralama': 'oto-kiralama-rentacar',
  'oto-yedek-parca': 'oto-yedek-parca',

  // Sağlık ve Bakım
  veteriner: 'veteriner-klinigi',
  'veteriner-hekim': 'veteriner-klinigi',
  'dis-hekimi': 'dis-klinigi',
  diyetisyen: 'diyetisyen-beslenme-klinigi',
  fizyoterapist: 'psikolojik-danismanlik',
  psikolog: 'psikolojik-danismanlik',
  kuafor: 'kuafor-guzellik',
  'kuafor-guzellik': 'kuafor-guzellik',
  'berber-kuafor': 'kuafor-guzellik',
  'guzellik-uzmani': 'guzellik-lazer-merkezi',

  // Bilişim ve Dijital
  yazilimci: 'yazilim-ajans',
  yazilim: 'yazilim-ajans',
  'yazilim-tasarim': 'yazilim-ajans',
  'dijital-pazarlama': 'dijital-pazarlama-ajansi',

  // Yeme - İçme ve Gıda
  pastaci: 'tatlici-pastane',
  'firin-butik': 'firin-unlu-mamuller',
  asci: 'restoran-lokanta',
  kebapci: 'donerci-kebapci',
  tatlici: 'tatlici-pastane',

  // Hizmet ve Temizlik ve Lojistik
  nakliyeci: 'lojistik-kurye',
  'evden-eve-nakliyat': 'lojistik-kurye',
  temizlik: 'kuru-temizleme',
  'kuru-temizleme': 'kuru-temizleme',
  matbaa: 'dijital-baski-matbaa',
  'dijital-baski': 'dijital-baski-matbaa',
  cicekci: 'cicekci-botanik',
};

// Master Sektör ID -> Varsayılan Referans Meslek ID Eşleştirmesi
export const MASTER_SECTOR_TO_PROFESSION_MAP: Record<string, string> = {
  'hukuk-burosu': 'avukat',
  'muhasebe-smmm': 'smmm',
  'sigorta-acentesi': 'sigorta-acentesi',
  'mimarlik-muhendislik': 'mimar',
  'emlak-gayrimenkul': 'emlak-danismani',
  'oto-tamir-mekanik': 'oto-tamir',
  'oto-ekspertiz': 'oto-ekspertiz',
  'oto-yikama': 'oto-yikama',
  'oto-kiralama-rentacar': 'oto-kiralama',
  'lastik-servisi': 'oto-lastik',
  'oto-yedek-parca': 'oto-yedek-parca',
  'veteriner-klinigi': 'veteriner',
  'dis-klinigi': 'dis-hekimi',
  'diyetisyen-beslenme-klinigi': 'diyetisyen',
  'psikolojik-danismanlik': 'psikolog',
  'kuafor-guzellik': 'kuafor',
  'guzellik-lazer-merkezi': 'guzellik-uzmani',
  'nail-art-protez-tirnak': 'guzellik-uzmani',
  'yazilim-ajans': 'yazilimci',
  'dijital-pazarlama-ajansi': 'dijital-pazarlama',
  'tatlici-pastane': 'pastaci',
  'firin-unlu-mamuller': 'firin-butik',
  'restoran-lokanta': 'asci',
  'donerci-kebapci': 'kebapci',
  'kafe-kahve': 'pastaci',
  'cilingir-anahtar': 'cilingir',
  'nalbur-yapi-market': 'tesisatci',
  'lojistik-kurye': 'evden-eve-nakliyat',
  'kuru-temizleme': 'kuru-temizleme',
  'dijital-baski-matbaa': 'matbaa',
  'cicekci-botanik': 'cicekci',
};

/**
 * Radar Kategori Anahtarından Master Sektör ID üretir
 */
export function mapRadarCategoryToMasterSectorId(radarKey: string): string {
  return RADAR_TO_MASTER_SECTOR_MAP[radarKey] || 'yazilim-ajans';
}

/**
 * Master Sektör ID'den Radar Kategori Anahtarı üretir
 */
export function mapMasterSectorIdToRadarCategory(sectorId: string): string {
  return MASTER_SECTOR_TO_RADAR_MAP[sectorId] || 'cafe';
}

/**
 * Meslek ID'den Master Sektör ID üretir
 */
export function mapProfessionToMasterSectorId(professionId: string): string {
  return PROFESSION_TO_MASTER_SECTOR_MAP[professionId] || 'yazilim-ajans';
}

/**
 * Master Sektör ID'den Meslek ID üretir
 */
export function mapMasterSectorIdToProfession(sectorId: string): string {
  return MASTER_SECTOR_TO_PROFESSION_MAP[sectorId] || 'avukat';
}

/**
 * Meslek ID'den Radar Kategori Anahtarı üretir
 */
export function mapProfessionToRadarCategory(professionId: string): string {
  const masterId = mapProfessionToMasterSectorId(professionId);
  return mapMasterSectorIdToRadarCategory(masterId);
}

/**
 * Radar Kategori Anahtarından Meslek ID üretir
 */
export function mapRadarCategoryToProfession(radarKey: string): string {
  const masterId = mapRadarCategoryToMasterSectorId(radarKey);
  return mapMasterSectorIdToProfession(masterId);
}
