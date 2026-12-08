/**
 * 55 sektörün Türkiye girişimcilik talebine göre en popülerden en az tercih edilene sıralaması.
 * İş Kurma Asistanı, Resmi Başvuru Süreci, Hibe ve Teşvik Radarı ve Master Registry tarafından
 * tek merkezden kullanılır.
 */
export const SECTOR_POPULARITY_ORDER: readonly string[] = [
  // Sayfa 1 — En Çok Tercih Edilenler (1–6)
  'kafe-kahve',
  'restoran-lokanta',
  'market-bakkal',
  'donerci-kebapci',
  'cigkofte-subesi',
  'kuafor-guzellik',

  // Sayfa 2 (7–12)
  'emlak-gayrimenkul',
  'butik-giyim',
  'firin-unlu-mamuller',
  'tatlici-pastane',
  'oto-yikama',
  'guzellik-lazer-merkezi',

  // Sayfa 3 (13–18)
  'yeni-nesil-berber',
  'kahvalti-borek-salonu',
  'butik-burger',
  'telefon-aksesuar',
  'sigorta-acentesi',
  'eczane-medikal',

  // Sayfa 4 (19–24)
  'nail-art-protez-tirnak',
  'waffle-cikolata',
  'corbaci-paca',
  'oto-tamir-mekanik',
  'oto-ekspertiz',
  'petshop-urunleri',

  // Sayfa 5 (25–30)
  'pilates-yoga',
  'yazilim-ajans',
  'dijital-pazarlama-ajansi',
  'lojistik-kurye',
  'dondurma-gelato',
  'bubble-tea-bar',

  // Sayfa 6 (31–36)
  'lastik-servisi',
  'oto-yedek-parca',
  'oto-kiralama-rentacar',
  'nalbur-yapi-market',
  'cicekci-botanik',
  'kirtasiye-kitap',

  // Sayfa 7 (37–42)
  'kuru-temizleme',
  'zuccaciye-ev-esyalari',
  'cilingir-anahtar',
  'mobilya-dekorasyon',
  'muhasebe-smmm',
  'hukuk-burosu',

  // Sayfa 8 (43–48)
  'dis-klinigi',
  'veteriner-klinigi',
  'diyetisyen-beslenme-klinigi',
  'psikolojik-danismanlik',
  'optik-magazasi',
  'mimarlik-muhendislik',

  // Sayfa 9–10 — Uzmanlık ve Niş Sektörler (49–55)
  'kuyumcu-sarraf',
  'kres-gunduz-bakimevi',
  'dil-okulu-kurs',
  'surucu-kursu',
  'dijital-baski-matbaa',
  'turizm-seyahat-acentesi',
  'parti-cocuk-oyun-evi',
] as const;

const POPULARITY_RANK_MAP = new Map<string, number>(
  SECTOR_POPULARITY_ORDER.map((id, index) => [id, index]),
);

export function getSectorPopularityRank(sectorId: string): number {
  return POPULARITY_RANK_MAP.get(sectorId) ?? Number.MAX_SAFE_INTEGER;
}

export function compareSectorsByPopularity(
  aId: string,
  aLabel: string,
  bId: string,
  bLabel: string,
): number {
  const rankDiff = getSectorPopularityRank(aId) - getSectorPopularityRank(bId);
  if (rankDiff !== 0) return rankDiff;
  return aLabel.localeCompare(bLabel, 'tr');
}
