/**
 * Deterministic Turkish text auto-correction for listing fields.
 * Safe typography + common spelling fixes — not full grammar NLP.
 */

import { toTurkishTitleCase } from '@/features/listings/lib/listing-content-policy';

/** High-confidence common misspellings → correct form (lowercase keys). */
const COMMON_TYPO_MAP: Record<string, string> = {
  degil: 'değil',
  degıl: 'değil',
  icin: 'için',
  ıcin: 'için',
  seyi: 'şeyi',
  seyin: 'şeyin',
  sey: 'şey',
  suanki: 'şuanki',
  'su an': 'şu an',
  herkez: 'herkes',
  herkezin: 'herkesin',
  herkeş: 'herkes',
  yalniz: 'yalnız',
  yalnizca: 'yalnızca',
  yanliz: 'yalnız',
  yanlız: 'yalnız',
  calisma: 'çalışma',
  calisiyoruz: 'çalışıyoruz',
  calisan: 'çalışan',
  goster: 'göster',
  gosteren: 'gösteren',
  dusuk: 'düşük',
  yuksek: 'yüksek',
  buyume: 'büyüme',
  buyuk: 'büyük',
  kucuk: 'küçük',
  urun: 'ürün',
  urunu: 'ürünü',
  urunumuz: 'ürünümüz',
  urunler: 'ürünler',
  urunlerimiz: 'ürünlerimiz',
  sirket: 'şirket',
  sirketimiz: 'şirketimiz',
  sirketimizde: 'şirketimizde',
  isletme: 'işletme',
  isbirligi: 'işbirliği',
  isbirliği: 'işbirliği',
  girisim: 'girişim',
  girisimi: 'girişimi',
  girisimimiz: 'girişimimiz',
  girisimimize: 'girişimimize',
  girisimci: 'girişimci',
  yatirim: 'yatırım',
  yatirimi: 'yatırımı',
  yatirimimiz: 'yatırımımız',
  yatirimci: 'yatırımcı',
  yatirimcilar: 'yatırımcılar',
  ortalik: 'ortaklık',
  ortaklik: 'ortaklık',
  ortakligimiz: 'ortaklığımız',
  ortagimiz: 'ortağımız',
  basvuru: 'başvuru',
  basvurun: 'başvurun',
  deneyim: 'deneyim',
  tecrube: 'tecrübe',
  mucsteri: 'müşteri',
  musteri: 'müşteri',
  musteriler: 'müşteriler',
  musterilerimiz: 'müşterilerimiz',
  musterilerimize: 'müşterilerimize',
  kazanc: 'kazanç',
  karlı: 'kârlı',
  karlilik: 'kârlılık',
  guvenilir: 'güvenilir',
  guvenli: 'güvenli',
  guvenlik: 'güvenlik',
  ozellik: 'özellik',
  ozellikler: 'özellikler',
  ozellikle: 'özellikle',
  onemli: 'önemli',
  oncelik: 'öncelik',
  cozum: 'çözüm',
  cozumu: 'çözümü',
  cozumler: 'çözümler',
  cozumumuz: 'çözümümüz',
  cozulen: 'çözülen',
  uretim: 'üretim',
  uretimi: 'üretimi',
  yetistiricilik: 'yetiştiricilik',
  yetistiriciligi: 'yetiştiriciliği',
  ciftlik: 'çiftlik',
  ciftligi: 'çiftliği',
  ciftligim: 'çiftliğim',
  tarim: 'tarım',
  hayvancilik: 'hayvancılık',
  gida: 'gıda',
  turkiye: 'Türkiye',
  istanbul: 'İstanbul',
  izmir: 'İzmir',
  isletmeler: 'işletmeler',
  isletmelerin: 'işletmelerin',
  sektor: 'sektör',
  sektorunde: 'sektöründe',
  sektoru: 'sektörü',
  satis: 'satış',
  satisi: 'satışı',
  buyutme: 'büyütme',
  farkimiz: 'farkımız',
  rakiplerden: 'rakiplerden',
  arastirma: 'araştırma',
  gelistirme: 'geliştirme',
  yazilim: 'yazılım',
  bilisim: 'bilişim',
  saglik: 'sağlık',
  egitim: 'eğitim',
  ulke: 'ülke',
  yurtdisi: 'yurt dışı',
  ayrica: 'ayrıca',
  cunku: 'çünkü',
  boylece: 'böylece',
  simdi: 'şimdi',
  cok: 'çok',
  diger: 'diğer',
  butun: 'bütün',
  tum: 'tüm',
  birsey: 'bir şey',
  hersey: 'her şey',
  hicbir: 'hiçbir',
  iletisim: 'iletişim',
  iletisime: 'iletişime',
  basari: 'başarı',
  basarili: 'başarılı',
  firsat: 'fırsat',
  firsatlar: 'fırsatlar',
  imkan: 'imkân',
  imkanlar: 'imkânlar',
  sektor: 'sektör',
  sektorde: 'sektörde',
  sektorunde: 'sektöründe',
  sektorundeki: 'sektöründeki',
  teknoloji: 'teknoloji',
  teknolojimiz: 'teknolojimiz',
  teknolojik: 'teknolojik',
  gelistirme: 'geliştirme',
  gelistiriyoruz: 'geliştiriyoruz',
  olusturma: 'oluşturma',
  olusturuyoruz: 'oluşturuyoruz',
  buyuyoruz: 'büyüyoruz',
  hedefliyoruz: 'hedefliyoruz',
  bekliyoruz: 'bekliyoruz',
  uretiyoruz: 'üretiyoruz',
  saglamak: 'sağlamak',
  saglayacak: 'sağlayacak',
  degerlendiriyoruz: 'değerlendiriyoruz',
  asama: 'aşama',
  asamasi: 'aşaması',
  asamasinda: 'aşamasında',
  asamasindayiz: 'aşamasındayız',
  firmamiz: 'firmamız',
  firmamizda: 'firmamızda',
  firmamizdan: 'firmamızdan',
  projemiz: 'projemiz',
  projemizde: 'projemizde',
  projemizi: 'projemizi',
  ekip: 'ekip',
  ekibimiz: 'ekibimiz',
  ekibimize: 'ekibimize',
  vizyon: 'vizyon',
  vizyonumuz: 'vizyonumuz',
  misyon: 'misyon',
  misyonumuz: 'misyonumuz',
  hizmet: 'hizmet',
  hizmetler: 'hizmetler',
  hizmetlerimiz: 'hizmetlerimiz',
  cozum: 'çözüm',
  cozumleri: 'çözümleri',
  cozumler: 'çözümler',
  cozumlerimiz: 'çözümlerimiz',
  platformumuz: 'platformumuz',
  ariyoruz: 'arıyoruz',
  ariyor: 'arıyor',
  istanbul: 'İstanbul',
  istanbulda: "İstanbul'da",
  istanbula: "İstanbul'a",
  ankara: 'Ankara',
  ankarada: "Ankara'da",
  izmir: 'İzmir',
  izmirde: "İzmir'de",
  turkiye: 'Türkiye',
  turkiyede: "Türkiye'de",
  turkiyenin: "Türkiye'nin",
};

const KNOWN_ACRONYMS_AND_TERMS: Record<string, string> = {
  mvp: 'MVP',
  ai: 'AI',
  saas: 'SaaS',
  b2b: 'B2B',
  b2c: 'B2C',
  d2c: 'D2C',
  api: 'API',
  cto: 'CTO',
  ceo: 'CEO',
  cfo: 'CFO',
  coo: 'COO',
  cmo: 'CMO',
  cpo: 'CPO',
  ml: 'ML',
  llm: 'LLM',
  aws: 'AWS',
  gcp: 'GCP',
  pos: 'POS',
  ui: 'UI',
  ux: 'UX',
  'ui/ux': 'UI/UX',
  seo: 'SEO',
  sem: 'SEM',
  hr: 'HR',
  ik: 'İK',
  sql: 'SQL',
  php: 'PHP',
  css: 'CSS',
  html: 'HTML',
  pmp: 'PMP',
  qa: 'QA',
  kosgeb: 'KOSGEB',
  tübitak: 'TÜBİTAK',
  tubitak: 'TÜBİTAK',
  tl: 'TL',
  usd: 'USD',
  eur: 'EUR',
  kobi: 'KOBİ',
  erp: 'ERP',
  crm: 'CRM',
  roi: 'ROI',
  cac: 'CAC',
  ltv: 'LTV',
  arr: 'ARR',
  mrr: 'MRR',
  sdk: 'SDK',
  devops: 'DevOps',
  nosql: 'NoSQL',
  fintech: 'FinTech',
  edtech: 'EdTech',
  healthtech: 'HealthTech',
  iot: 'IoT',
  ios: 'iOS',
  android: 'Android',
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Trim stutter / triple+ consonants at the end of words or inside Turkish suffixes.
 * E.g. "aşamasındadd" → "aşamasında", "firmamızzz" → "firmamız", "girisimimizzeee" → "girisimimize".
 */
export function fixTurkishConsonantStutters(input: string): string {
  if (!input) return input;

  let text = input;

  // 1. Suffix ending with extra consonant stutters (e.g. aşamasındadd → aşamasında, projemizdedd → projemizde)
  text = text.replace(
    /(\p{L}+(?:da|de|ta|te|nda|nde|na|ne|ya|ye|la|le|dan|den|tan|ten|ndan|nden|ca|ce|ça|çe))([bcçdfgğhjklmnprsştvyz])\2+\b/giu,
    '$1',
  );

  // 2. Possessive/plural suffix consonant stutters before vowel (e.g. girisimimizze → girisimimize, olanlarra → olanlara)
  text = text.replace(
    /(\p{L}+(?:imi|ımı|umu|ümü|ini|ını|unu|ünü))z{2}([aeıioöuü])\b/giu,
    '$1z$2',
  );
  text = text.replace(
    /(\p{L}+(?:le|la))r{2}([aeıioöuü])\b/giu,
    '$1r$2',
  );

  // 3. Triple or more repeated consonants anywhere (e.g. firmamızzz → firmamız, içinnn → için)
  text = text.replace(/([bcçdfgğhjklmnprsştvyz])\1{2,}/giu, '$1');

  return text;
}

/**
 * Normalize acronyms and known industry terms into their canonical case.
 * E.g. "Mvp" → "MVP", "saas" → "SaaS", "b2b'ye" → "B2B'ye".
 */
export function normalizeAcronymsAndTerms(input: string): string {
  let result = input;
  const entries = Object.entries(KNOWN_ACRONYMS_AND_TERMS).sort((a, b) => b[0].length - a[0].length);

  for (const [key, canonical] of entries) {
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])(${escapeRegExp(key)})(?=['’‘][\\p{L}]+|[^\\p{L}\\p{N}]|$)`, 'giu');
    result = result.replace(re, (full, prefix: string) => `${prefix}${canonical}`);
  }
  return result;
}

/** Collapse whitespace, normalize quotes/dashes, trim. */
export function normalizeTurkishTypography(input: string): string {
  return input
    .replace(/&/g, ' ve ')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/(?<!\d)([,.;:!?])(?!\s|$)|([;:!?])(?!\s|$)|([,.]\B)(?!\s|$)|(\.(?!\d|\s|$))|(,(?!\d|\s|$))/gu, (match) => `${match} `)
    .replace(/\s{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Core Turkish business & listing vocabulary for safe fuzzy spell-correction
 * (e.g. "Oyin" → "Oyun", "Pletförmü" → "Platformu", "Oritik" → "Ortak", "Ariyoriz" → "Arıyoruz").
 */
const TURKISH_BUSINESS_DICTIONARY: readonly string[] = [
  'oyun', 'oyunu', 'oyunları', 'platform', 'platformu', 'platformumuz',
  'ortak', 'ortağı', 'ortaklık', 'ortaklığı', 'ortakları', 'ortağımız',
  'arıyorum', 'arıyoruz', 'arıyor', 'arayan', 'aranıyor',
  'yatırım', 'yatırımı', 'yatırımımız', 'yatırımcı', 'yatırımcılar', 'yatırımcısı',
  'girişim', 'girişimi', 'girişimimiz', 'girişimimize', 'girişimci', 'girişimcilik',
  'proje', 'projesi', 'projemiz', 'projemize', 'projeler',
  'ürün', 'ürünü', 'ürünümüz', 'ürünler', 'ürünlerimiz',
  'hizmet', 'hizmeti', 'hizmetimiz', 'hizmetler', 'hizmetlerimiz',
  'şirket', 'şirketi', 'şirketimiz', 'şirketler',
  'işletme', 'işletmesi', 'işletmemiz', 'işletmeler',
  'firma', 'firması', 'firmamız', 'firmalar',
  'kafe', 'kafesi', 'kafemiz', 'restoran', 'restoranı', 'restoranımız',
  'mağaza', 'mağazası', 'mağazamız', 'dükkan', 'dükkanı', 'dükkanımız',
  'fabrika', 'fabrikası', 'fabrikamız', 'tesis', 'tesisi', 'tesisimiz',
  'atölye', 'atölyesi', 'çiftlik', 'çiftliği', 'çiftliğimiz',
  'koyun', 'mantar', 'istiridye', 'tarım', 'hayvancılık', 'gıda', 'içecek',
  'sağlık', 'eğitim', 'yazılım', 'bilişim', 'teknoloji', 'teknolojisi', 'teknolojileri',
  'uygulama', 'uygulaması', 'uygulamamız', 'sistem', 'sistemi', 'sistemimiz',
  'çözüm', 'çözümü', 'çözümleri', 'çözümümüz', 'müşteri', 'müşteriler', 'müşterimiz',
  'satış', 'satışı', 'pazarlama', 'lojistik', 'üretim', 'üretimi', 'ihracat', 'ithalat',
  'bayilik', 'bayiliği', 'bayisi', 'şube', 'şubesi', 'şubemiz',
  'devren', 'satılık', 'kiralık', 'bulunan', 'kurulu', 'hazır', 'aktif',
  'büyüyen', 'kârlı', 'yüksek', 'düşük', 'uygun', 'özel', 'yeni', 'modern',
  'dijital', 'mobil', 'yapay', 'zeka', 'uzaktan', 'otomasyon', 'yönetim', 'yönetimi',
  'analiz', 'analizi', 'finans', 'ödeme', 'sigorta', 'emlak', 'gayrimenkul',
  'turizm', 'otel', 'enerji', 'güneş', 'elektrik', 'inşaat', 'tekstil', 'mobilya',
  'kozmetik', 'güzellik', 'klinik', 'eczane', 'spor', 'medya', 'reklam', 'tasarım',
  'danışmanlık', 'hukuk', 'muhasebe', 'mühendislik', 'mimarlık',
  'kurucu', 'ekip', 'ekibimiz', 'yönetici', 'geliştirici', 'tasarımcı', 'uzman',
  'destek', 'danışman', 'sermaye', 'finansman', 'bütçe', 'gelir', 'ciro', 'hisse',
  'değerleme', 'hedef', 'büyüme', 'pazar', 'sektör', 'sektörü', 'sektöründe',
  'bölge', 'şehir', 'ilçe', 'merkez', 'merkezde', 'için', 'olarak',
  'veriyoruz', 'veriyorum', 'ediyoruz', 'ediyorum', 'yapıyoruz', 'yapıyorum',
  'istiyoruz', 'istiyorum', 'kuruyoruz', 'kuruyorum', 'geliştiriyoruz', 'büyütüyoruz',
  'üretiyoruz', 'satıyoruz', 'sağlıyoruz', 'sunuyoruz', 'açıyoruz', 'açıyorum',
  'devrediyorum', 'devrediyoruz', 'devralıyorum', 'devralıyoruz',
  'alıyorum', 'alıyoruz', 'satıyorum', 'kiralıyorum', 'kiralıyoruz',
  'çalışan', 'çalışıyoruz', 'deneyimli', 'tecrübeli', 'profesyonel', 'güvenilir',
  'yenilikçi', 'ölçeklenebilir', 'sürdürülebilir', 'uluslararası', 'yerli',
  'marka', 'markası', 'markamız', 'ekosistem', 'altyapı', 'bulut', 'güvenlik',
  'siber', 'robotik', 'akıllı', 'otonom', 'elektrikli', 'istasyon', 'depo',
  'kargo', 'teslimat', 'hızlı', 'kolay', 'ekonomik', 'kaliteli', 'doğal', 'organik',
  'butik', 'kahve', 'fırın', 'pastane', 'lokanta', 'kebap', 'döner', 'mutfak',
  'paket', 'servis', 'toptan', 'perakende', 'tedarik', 'dağıtım', 'imalat',
  'stüdyo', 'stüdyosu', 'ajans', 'ajansı', 'ofis', 'ofisi', 'plaza',
  'cadde', 'caddesi', 'sokak', 'mahalle', 'mahallesi', 'anadolu', 'avrupa', 'yakası',
  'türkiye', 'istanbul', 'ankara', 'izmir', 'bursa', 'antalya', 'adana', 'konya',
  'gaziantep', 'kocaeli', 'mersin', 'kayseri', 'eskişehir', 'trabzon', 'samsun',
  'denizli', 'muğla', 'bodrum', 'kadıköy', 'beşiktaş', 'şişli', 'ataşehir',
  'üsküdar', 'bakırköy', 'beyoğlu', 'sarıyer', 'maltepe', 'kartal', 'pendik',
  'ümraniye', 'çankaya', 'bornova', 'karşıyaka', 'konak', 'nilüfer', 'düzce',
];

const DO_NOT_FUZZY_ALTER = new Set([
  'alan', 'alanı', 'okul', 'olur', 'oldu', 'olan', 'olması', 'olmadan',
  'yola', 'yolu', 'yıllık', 'kara', 'kuru', 'kura', 'kurum', 'kural',
  'gelir', 'gider', 'verim', 'veri', 'varım', 'varmı', 'mal', 'hal',
  'yol', 'yıl', 'gün', 'ay', 'ev', 'iş', 'et', 'süt', 'su', 'çay',
  'yaz', 'kış', 'son', 'ilk', 'tek', 'çok', 'az', 'en', 'da', 'de',
  've', 'ile', 'bu', 'şu', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı',
  'yedi', 'sekiz', 'dokuz', 'on', 'yüz', 'bin', 'milyon', 'milyar',
  'moda', 'modada', 'uzak', 'uzaklarda', 'ücret', 'ücretsiz', 'üyelik',
  'giriş', 'çıkış', 'daha', 'ucuz', 'pahalı', 'politikası', 'bizi', 'bizim',
  'sizin', 'onun', 'kendi', 'fark', 'farkı', 'farklı', 'yetiştiriciliği',
  'strateji', 'stratejik', 'kontrol', 'konstrüksiyon', 'blockchain', 'belirtilmedi',
  'tabanlı', 'kafemiz', 'kafemizde', 'firma', 'firmamız', 'firmamızda', 'ekstra',
]);

function foldTr(word: string): string {
  return word
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a');
}

function consonantSkeleton(folded: string): string {
  return folded.replace(/[aeiou]/g, '');
}

/** True when a word mixes Turkish back vowels (a,ı,o,u) with front vowels (e,i,ö,ü). */
function violatesTurkishVowelHarmony(lowerTr: string): boolean {
  const hasBack = /[aıou]/.test(lowerTr);
  const hasFront = /[eiöü]/.test(lowerTr);
  return hasBack && hasFront;
}

/** Damerau-Levenshtein distance (supports adjacent transpositions as cost 1). */
function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[m][n];
}

interface DictEntry {
  word: string;
  folded: string;
  skeleton: string;
}

const EXACT_DICT_SET = new Set<string>(TURKISH_BUSINESS_DICTIONARY);
const DICT_BY_FIRST_LETTER = new Map<string, DictEntry[]>();

for (const word of TURKISH_BUSINESS_DICTIONARY) {
  const folded = foldTr(word);
  const first = folded[0];
  if (!first) continue;
  const list = DICT_BY_FIRST_LETTER.get(first) ?? [];
  list.push({ word, folded, skeleton: consonantSkeleton(folded) });
  DICT_BY_FIRST_LETTER.set(first, list);
}

/**
 * Safely fuzzy-corrects a single misspelled Turkish business word when it is
 * unambiguously close to a core Turkish listing word (e.g. "Oyin" → "Oyun",
 * "Pletförmü" → "Platformu", "Oritik" → "Ortak", "Ariyoriz" → "Arıyoruz").
 */
export function fuzzyCorrectTurkishWord(rawWord: string): string {
  if (!rawWord || rawWord.length < 4) return rawWord;
  // Skip words containing digits, apostrophes, hyphens, or symbols
  if (!/^[a-zA-ZçğıöşüÇĞİÖŞÜâîûÂÎÛ]+$/.test(rawWord)) return rawWord;

  const lowerTr = rawWord.toLocaleLowerCase('tr-TR');
  if (
    EXACT_DICT_SET.has(lowerTr) ||
    DO_NOT_FUZZY_ALTER.has(lowerTr) ||
    KNOWN_ACRONYMS_AND_TERMS[lowerTr] ||
    KNOWN_ACRONYMS_AND_TERMS[rawWord.toLowerCase()]
  ) {
    return rawWord;
  }

  const folded = foldTr(lowerTr);
  const candidates = DICT_BY_FIRST_LETTER.get(folded[0] ?? '');
  if (!candidates?.length) return rawWord;

  // If the folded form matches a dictionary word exactly (only diacritics differed), return it directly
  const exactFolded = candidates.find((c) => c.folded === folded);
  if (exactFolded) {
    return matchCase(rawWord, exactFolded.word);
  }

  const skeleton = consonantSkeleton(folded);
  const harmonyBroken = violatesTurkishVowelHarmony(lowerTr);

  let bestWord: string | null = null;
  let bestScore = Infinity;
  let tie = false;

  for (const cand of candidates) {
    // Turkish is agglutinative: if the user's word starts with a valid root word
    // (e.g. "yatırımımızı" starts with "yatırımımız", "merkezi" starts with "merkez"),
    // it is a valid inflected suffix — never truncate it back to the shorter root!
    if (folded.startsWith(cand.folded) && cand.folded.length >= 4) continue;

    const lenDiff = Math.abs(cand.folded.length - folded.length);
    if (lenDiff > 2) continue;

    const sameSkeleton = skeleton.length >= 2 && cand.skeleton === skeleton;
    const dist = damerauLevenshtein(folded, cand.folded);

    // Case A: Exact consonant skeleton match (vowel swap/insertion typos like Oyin→Oyun, Pletförmü→Platformu, Oritik→Ortak, Ariyoriz→Arıyoruz)
    const eligibleBySkeleton =
      sameSkeleton &&
      ((dist === 1 && (harmonyBroken || folded.length >= 6)) ||
        (dist === 2 && harmonyBroken && folded.length >= 5));

    // Case B: 1-edit typo on longer words (missing/transposed letter like Yatirmci→Yatırımcı, Teknolji→Teknoloji)
    const eligibleBySingleTypo =
      !sameSkeleton && dist === 1 && lenDiff <= 1 && folded.length >= 6;

    if (!eligibleBySkeleton && !eligibleBySingleTypo) continue;

    // Prefer exact skeleton matches & smaller edit distances
    const score = dist * 10 + (sameSkeleton ? 0 : 3) + lenDiff;
    if (score < bestScore) {
      bestScore = score;
      bestWord = cand.word;
      tie = false;
    } else if (score === bestScore) {
      tie = true;
    }
  }

  if (bestWord && !tie) {
    return matchCase(rawWord, bestWord);
  }

  return rawWord;
}

/** Apply common typo map + safe fuzzy Turkish dictionary correction with word boundaries (case-aware). */
export function applyCommonTurkishTypos(input: string): string {
  let result = input;
  const entries = Object.entries(COMMON_TYPO_MAP).sort((a, b) => b[0].length - a[0].length);

  for (const [wrong, right] of entries) {
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])(${escapeRegExp(wrong)})(?=[^\\p{L}\\p{N}]|$)`, 'giu');
    result = result.replace(re, (full, prefix: string, matched: string) => {
      const corrected = matchCase(matched, right);
      return `${prefix}${corrected}`;
    });
  }

  // Fuzzy pass for misspelled Turkish listing words not explicitly listed in COMMON_TYPO_MAP
  // Uses Unicode letter boundaries (not ASCII \b) so words starting/ending in ü,ö,ş,ç,ğ,ı match cleanly.
  result = result.replace(
    /(^|[^\p{L}\p{N}])([a-zA-ZçğıöşüÇĞİÖŞÜâîûÂÎÛ]{4,})(?=[^\p{L}\p{N}]|$)/gu,
    (_full, prefix: string, token: string) => `${prefix}${fuzzyCorrectTurkishWord(token)}`,
  );

  return result;
}

function matchCase(source: string, target: string): string {
  if (!source) return target;
  if (source === source.toLocaleUpperCase('tr-TR') && source.length > 1) {
    return target.toLocaleUpperCase('tr-TR');
  }
  if (source[0] === source[0].toLocaleUpperCase('tr-TR')) {
    return target.charAt(0).toLocaleUpperCase('tr-TR') + target.slice(1);
  }
  return target;
}

/** Capitalize sentence starts after . ! ? and newlines. */
export function toTurkishSentenceCase(input: string): string {
  const text = input.trim();
  if (!text) return text;

  return text.replace(/(^|[.!?…]\s+|\n+)(\p{L})/gu, (full, boundary: string, letter: string) => {
    return `${boundary}${letter.toLocaleUpperCase('tr-TR')}`;
  });
}

export type TurkishAutoCorrectMode = 'title' | 'body';

/**
 * Auto-correct listing text for Turkish writing conventions.
 * Prefer listing-content-quality.normalizeListingTitle / normalizeListingDescription for full pipeline.
 * - title: typography + typos + Title Case
 * - body: typography + typos + sentence case
 */
export function autoCorrectTurkishText(
  input: string,
  mode: TurkishAutoCorrectMode = 'body',
): string {
  if (!input.trim()) return input.trim();

  let next = normalizeTurkishTypography(input);
  next = next
    .replace(/!{2,}/g, '!')
    .replace(/\?{2,}/g, '?')
    .replace(/\.{4,}/g, '...')
    .replace(/(\p{L})\1{2,}/gu, '$1$1');
  next = fixTurkishConsonantStutters(next);
  next = applyCommonTurkishTypos(next);
  next = normalizeAcronymsAndTerms(next);

  if (mode === 'title') {
    return toTurkishTitleCase(next).replace(/[.!…,;:]+$/g, '').trim();
  }

  next = toTurkishSentenceCase(next);
  if (/\p{L}/u.test(next) && !/[.!?…]"?$/.test(next)) {
    next = `${next}.`;
  }
  return next.trim();
}

export function didAutoCorrectChange(before: string, after: string): boolean {
  return before.trim() !== after.trim();
}

/**
 * Collapse whitespace + NFC + drop trailing sentence punctuation so we can
 * ignore cosmetic-only "corrections" (e.g. only adding a final period).
 */
export function stripCosmeticTextDelta(text: string): string {
  return text
    .normalize('NFC')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?…]+$/u, '');
}

/**
 * True when the normalized suggestion changes wording/casing/typos — not just
 * trailing punctuation or invisible whitespace.
 */
export function isMeaningfulTextCorrection(before: string, after: string): boolean {
  if (before === after) return false;
  if (before.trim() === after.trim()) return false;
  return stripCosmeticTextDelta(before) !== stripCosmeticTextDelta(after);
}

