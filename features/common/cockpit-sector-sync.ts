import type { RadarCategoryKey } from '@/types/radar.types';

/**
 * 55 İş Kurma Asistanı sektör ID'sinin Lokasyon Radarı kategori anahtarlarına birebir eşlemesi.
 * İş Kurma Asistanı, Resmi Başvuru Süreci, Hibe ve Teşvik Radarı ve Lokasyon Radarı
 * sekmeleri arasında tam tutarlı sektör geçişi sağlar.
 */
export const BUSINESS_SECTOR_TO_RADAR_CATEGORY: Record<string, RadarCategoryKey> = {
  'dondurma-gelato': 'dondurmaci',
  'bubble-tea-bar': 'bubble_tea',
  'butik-burger': 'restaurant',
  'butik-giyim': 'boutique',
  'mobilya-dekorasyon': 'furniture',
  'telefon-aksesuar': 'electronics',
  'cicekci-botanik': 'florist',
  'cigkofte-subesi': 'cigkofteci',
  'cilingir-anahtar': 'cilingir',
  'parti-cocuk-oyun-evi': 'parti_evi',
  'dijital-baski-matbaa': 'printing',
  'dijital-pazarlama-ajansi': 'consulting_agency',
  'dis-klinigi': 'dental_clinic',
  'diyetisyen-beslenme-klinigi': 'dietitian',
  'donerci-kebapci': 'donerci',
  'eczane-medikal': 'pharmacy',
  'emlak-gayrimenkul': 'real_estate',
  'firin-unlu-mamuller': 'bakery',
  'guzellik-lazer-merkezi': 'guzellik_merkezi',
  'hukuk-burosu': 'law_firm',
  'kafe-kahve': 'cafe',
  'kahvalti-borek-salonu': 'kahvalti_salonu',
  'kirtasiye-kitap': 'stationery',
  'kres-gunduz-bakimevi': 'kindergarten',
  'kuafor-guzellik': 'hairdresser',
  'kuru-temizleme': 'dry_cleaning',
  'lojistik-kurye': 'kargo_subesi',
  'kuyumcu-sarraf': 'jewelry',
  'lastik-servisi': 'lastikci',
  'muhasebe-smmm': 'mali_musavir',
  'market-bakkal': 'market',
  'mimarlik-muhendislik': 'mimarlik_ofisi',
  'nail-art-protez-tirnak': 'nail_art',
  'nalbur-yapi-market': 'hardware',
  'optik-magazasi': 'optician',
  'oto-ekspertiz': 'oto_ekspertiz',
  'oto-kiralama-rentacar': 'auto_gallery',
  'oto-tamir-mekanik': 'oto_tamir',
  'oto-yedek-parca': 'oto_elektrik',
  'oto-yikama': 'car_wash',
  'tatlici-pastane': 'tatlici',
  'petshop-urunleri': 'pet_shop',
  'pilates-yoga': 'pilates_studio',
  'psikolojik-danismanlik': 'psikolog',
  'restoran-lokanta': 'restaurant',
  'sigorta-acentesi': 'insurance_agency',
  'surucu-kursu': 'surucu_kursu',
  'corbaci-paca': 'corbaci',
  'turizm-seyahat-acentesi': 'travel_agency',
  'veteriner-klinigi': 'pet_shop',
  'waffle-cikolata': 'waffle_cikolata',
  'dil-okulu-kurs': 'dil_kursu',
  'yazilim-ajans': 'software_agency',
  'yeni-nesil-berber': 'hairdresser',
  'zuccaciye-ev-esyalari': 'zuccaciye',
};

/**
 * Lokasyon Radarı kategori anahtarından İş Kurma Asistanı / Resmi Başvuru / Hibe sektör ID'sine ters eşleme.
 */
export const RADAR_CATEGORY_TO_BUSINESS_SECTOR: Partial<Record<RadarCategoryKey, string>> = {
  cafe: 'kafe-kahve',
  pet_shop: 'petshop-urunleri',
  bakery: 'firin-unlu-mamuller',
  market: 'market-bakkal',
  hairdresser: 'kuafor-guzellik',
  gym: 'pilates-yoga',
  pharmacy: 'eczane-medikal',
  insurance_agency: 'sigorta-acentesi',
  travel_agency: 'turizm-seyahat-acentesi',
  real_estate: 'emlak-gayrimenkul',
  auto_gallery: 'oto-kiralama-rentacar',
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
  oto_elektrik: 'oto-yedek-parca',
  dental_clinic: 'dis-klinigi',
  kindergarten: 'kres-gunduz-bakimevi',
  law_firm: 'hukuk-burosu',
  software_agency: 'yazilim-ajans',
  furniture: 'mobilya-dekorasyon',
  electronics: 'telefon-aksesuar',
  zuccaciye: 'zuccaciye-ev-esyalari',
  hardware: 'nalbur-yapi-market',
  jewelry: 'kuyumcu-sarraf',
  printing: 'dijital-baski-matbaa',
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
  mali_musavir: 'muhasebe-smmm',
  mimarlik_ofisi: 'mimarlik-muhendislik',
  waffle_cikolata: 'waffle-cikolata',
  consulting_agency: 'dijital-pazarlama-ajansi',
};

/**
 * İş Kurma Asistanı sektör ID'sinden Benim Referansım / Mesleki Tarifeler / Teklif Al meslek ID'sine eşleme.
 */
export const BUSINESS_SECTOR_TO_TARIFF_PROFESSION: Record<string, string> = {
  'hukuk-burosu': 'avukat',
  'muhasebe-smmm': 'smmm',
  'mimarlik-muhendislik': 'mimar',
  'cilingir-anahtar': 'cilingir',
  'oto-tamir-mekanik': 'oto-servis',
  'oto-ekspertiz': 'oto-servis',
  'lastik-servisi': 'oto-lastik',
  'dis-klinigi': 'dis-hekimi',
  'veteriner-klinigi': 'veteriner',
  'petshop-urunleri': 'veteriner',
  'yazilim-ajans': 'yazilim-dijital',
  'dijital-pazarlama-ajansi': 'dijital-pazarlama',
  'diyetisyen-beslenme-klinigi': 'diyetisyen',
  'emlak-gayrimenkul': 'emlak-danismani',
  'lojistik-kurye': 'nakliyat',
};

export function mapBusinessSectorToRadarCategory(sectorId: string): RadarCategoryKey | null {
  return BUSINESS_SECTOR_TO_RADAR_CATEGORY[sectorId] ?? null;
}

export function mapRadarCategoryToBusinessSector(radarKey: RadarCategoryKey): string | null {
  return RADAR_CATEGORY_TO_BUSINESS_SECTOR[radarKey] ?? null;
}

export function mapBusinessSectorToTariffProfession(sectorId: string): string | null {
  return BUSINESS_SECTOR_TO_TARIFF_PROFESSION[sectorId] ?? null;
}
