/**
 * Smart Wizard Intelligence Engine — Reference Model (Yatırım Arıyorum)
 *
 * "Min Giriş, Max Gösteriş" ilkeleri:
 * 1. Tüm manuel metinleri (başlık, ürün adı, problem, çözüm, fark) ve önceki seçimleri birlikte okur.
 * 2. Her tekli/çoklu combobox'ta en uyumlu seçenekleri üste taşır ve `✨ Önerilen` olarak işaretler.
 * 3. Aşama/ürün durumuna göre gereksiz alanları gizler ve boş bağımlı alanlara akıllı varsayılanlar önerir.
 * 4. Yatırım tutarı + sunulan hisse bilgisinden tahmini değerleme hesaplar.
 */

import {
  normalizeForIntentMatching,
  calculateMatchScore,
} from '@/features/listings/lib/smart-field-matcher';
import {
  parseTurkishAmount,
  formatTurkishAmount,
} from '@/features/investments/lib/seeking-form-visibility';

export interface SeekingSmartContext {
  title?: unknown;
  values?: Record<string, unknown>;
}

export interface SmartRankedOptions {
  rankedOptions: string[];
  recommendedSet: Set<string>;
  topMatch: string | null;
}

const INVESTOR_SECTOR_KEYWORDS: Record<string, string[]> = {
  'Yapay zeka': [
    'yapay zeka', 'ai', 'llm', 'gpt', 'otomasyon', 'agent', 'ajan', 'nlp',
    'makine ogrenmesi', 'machine learning', 'derin ogrenme', 'goruntu isleme', 'sesli asistan',
  ],
  'SaaS / Yazılım': [
    'web', 'web uygulamalari', 'saas', 'erp', 'crm', 'bulut', 'cloud', 'e-fatura', 'efatura', 'abonelik yazilim',
    'b2b yazilim', 'panel', 'is akisi', 'otomasyonla erp', 'kurumsal yazilim', 'yonetim yazilimi',
  ],
  'Bilişim / Yazılım': [
    'web', 'website', 'web sitesi', 'yazilim', 'bilisim', 'programlama', 'kod', 'api', 'web platform', 'sistem', 'dijital platform', 'w',
  ],
  'Fintech': [
    'fintech', 'odeme', 'pos', 'cuzdan', 'kredi', 'finans', 'muhasebe', 'fatura',
    'e-fatura', 'banka', 'sigorta', 'kripto', 'borsa', 'tahsilat', 'factoring',
  ],
  'E-ticaret / Pazaryeri': [
    'e-ticaret', 'eticaret', 'pazaryeri', 'marketplace', 'online satis', 'trendyol',
    'hepsiburada', 'amazon', 'magaza', 'siparis', 'dropshipping',
  ],
  'Sağlık teknolojisi': [
    'saglik', 'healthtech', 'klinik', 'doktor', 'hastane', 'medikal', 'eczane',
    'dis', 'terapi', 'psikoloji', 'hasta takip', 'tele tip', 'laboratuvar',
  ],
  'Üretim ve Sanayi': [
    'uretim', 'sanayi', 'fabrika', 'cnc', '3d yazici', 'donanim', 'hardware',
    'robot', 'endustri', 'imalat', 'iot', 'makine', 'atolye', 'tekstil',
    'konfeksiyon', 'mobilya', 'marangoz', 'metal', 'plastik', 'ambalaj', 'matbaa', 'tesis',
  ],
  'Gıda teknolojisi': [
    'foodtech', 'gida teknolojisi', 'bulut mutfak', 'paket servis', 'beslenme teknolojisi',
  ],
  'Gıda ve İçecek': [
    'gida', 'yemek', 'restoran', 'kafe', 'mutfak', 'organik', 'icecek', 'kahve',
    'mandira', 'peynir', 'sut urun', 'kasap', 'firin', 'pastane', 'kahvalti',
    'lokanta', 'doner', 'tatli', 'zeytinyagi', 'recel', 'bal', 'unlu mamul',
  ],
  'Perakende': [
    'perakende', 'magaza', 'market', 'sube', 'butik', 'zincir', 'satis noktasi', 'kiosk',
    'dukkan', 'toptan', 'giyim', 'ayakkabi', 'kozmetik', 'kirtasiye', 'petshop',
  ],
  'Lojistik': [
    'lojistik', 'kargo', 'teslimat', 'filo', 'depo', 'soguk zincir', 'nakliye',
    'kurye', 'rota optimizasyon', 'tedarik zinciri', 'dagitim',
  ],
  'Mobil uygulama': [
    'mobil', 'ios', 'android', 'flutter', 'react native', 'app', 'mobil uygulama',
  ],
  'Eğitim teknolojisi': [
    'egitim', 'edtech', 'kurs', 'okul', 'ogrenci', 'sinav', 'dil ogrenme',
    'akademi', 'ogretmen', 'lms', 'online egitim',
  ],
  'Oyun': [
    'oyun', 'game', 'unity', 'unreal', 'espor', 'hypercasual', 'mobil oyun', 'studyo',
  ],
  'Siber güvenlik': [
    'siber', 'guvenlik', 'security', 'sifreleme', 'firewall', 'pentest', 'kvkk', 'kimlik dogrulama',
  ],
  'Temiz enerji': [
    'gunes', 'ges', 'solar', 'ruzgar', 'temiz enerji', 'yenilenebilir', 'batarya',
    'sarj istasyonu', 'elektrikli arac', 'enerji depolama',
  ],
  'Proptech': [
    'emlak', 'gayrimenkul', 'konut', 'kira', 'proptech', 'insaat', 'site yonetimi', 'tapu',
  ],
  'İklim teknolojisi': [
    'iklim', 'karbon', 'surdurulebilir', 'geri donusum', 'atik', 'yesil donusum', 'esg',
  ],
  'Tarım ve Hayvancılık': [
    'tarim', 'sera', 'seracilik', 'ciftci', 'ciftli', 'ciftlik', 'sulama', 'gubre',
    'hayvan', 'hayvancilik', 'besici', 'koyun', 'kuzu', 'keci', 'inek', 'sigir',
    'buyukbas', 'kucukbas', 'mandira', 'sut', 'tavuk', 'kumes', 'yumurta',
    'aricilik', 'bal', 'zeytin', 'bagcilik', 'meyve', 'sebze', 'hasat', 'tarla', 'mera',
    'mantar', 'istiridye mantar', 'kultur mantar', 'yetistirici', 'yetistiricilik', 'fide', 'fidancilik', 'bahce',
  ],
  'Tarım teknolojisi': [
    'agritech', 'tarim teknolojisi', 'akilli tarim', 'topraksiz', 'dikey tarim', 'drone tarim',
    'tarim', 'sera', 'mantar', 'yetistirici', 'ciftli', 'ciftlik', 'hayvancilik',
  ],
  'İnsan kaynakları teknolojisi': [
    'insan kaynaklari', 'hrtech', 'ise alim', 'kariyer', 'cv', 'bordro', 'yetenek', 'performans',
  ],
  'Medya ve içerik': [
    'medya', 'icerik', 'video', 'podcast', 'yayincilik', 'reklam', 'influencer', 'sosyal medya',
  ],
};

const BUSINESS_MODEL_KEYWORDS: Record<string, string[]> = {
  'Üretim ve Doğrudan Satış': [
    'uretim', 'yetistirici', 'yetistiricilik', 'mantar', 'ciftli', 'ciftlik', 'sera',
    'tarim', 'hayvancilik', 'mandira', 'imalat', 'atolye', 'fabrika', 'organik', 'hasat', 'koyun', 'tavuk', 'aricilik',
  ],
  'Toptan Satış': [
    'toptan', 'hal', 'distribütör', 'distributor', 'bayi', 'zincir', 'mantar', 'tarim', 'sebze', 'meyve', 'uretim', 'gida',
  ],
  'Perakende Satış': [
    'perakende', 'magaza', 'dukkan', 'market', 'butik', 'kafe', 'restoran', 'sube', 'manav', 'sarkuteri',
  ],
  'Sözleşmeli Üretim': [
    'sozlesmeli', 'fason', 'tedarik', 'tarim', 'mantar', 'sera', 'ciftli', 'fabrika', 'tekstil',
  ],
  'Bayilik / Franchise': [
    'bayilik', 'franchise', 'sube', 'zincir', 'marka',
  ],
  İhracat: [
    'ihracat', 'yurt disi', 'avrupa', 'global', 'dis ticaret', 'tarim', 'gida', 'tekstil',
  ],
  SaaS: ['saas', 'bulut', 'erp', 'crm', 'yazilim', 'panel', 'platform', 'e-fatura', 'otomasyon'],
  Abonelik: ['abonelik', 'aylik', 'yillik', 'uyelik', 'duzenli', 'subscription', 'paket'],
  Komisyon: ['komisyon', 'aracilik', 'islem basi', 'odeme', 'rezervasyon', 'fintech'],
  Marketplace: ['pazaryeri', 'marketplace', 'alici satici', 'cok saticili', 'ilan platformu'],
  Lisans: ['lisans', 'kurumsal kurulum', 'on-premise', 'patent', 'white label', 'teknoloji transferi'],
  Freemium: ['freemium', 'ucretsiz basla', 'uygulama ici', 'mobil uygulama', 'oyun'],
  Reklam: ['reklam', 'sponsorluk', 'medya', 'icerik', 'yayin', 'goruntulenme'],
  'E-ticaret': ['e-ticaret', 'eticaret', 'online magaza', 'urun satisi', 'kargo', 'sepet'],
  Hizmet: ['hizmet', 'danismanlik', 'ajans', 'bakim', 'lojistik', 'teslimat', 'operasyon'],
};

const TARGET_CUSTOMER_KEYWORDS: Record<string, string[]> = {
  'Toptancılar ve Distribütörler': [
    'toptan', 'toptanci', 'hal', 'distributor', 'mantar', 'tarim', 'sebze', 'meyve', 'ciftli', 'hayvancilik', 'uretim', 'fabrika',
  ],
  'Market ve Perakende Zincirleri': [
    'market', 'zincir', 'supermarket', 'manav', 'sarkuteri', 'mantar', 'gida', 'organik', 'sut', 'peynir', 'yumurta', 'tarim',
  ],
  'Restoran, Otel ve Kafe (HORECA)': [
    'restoran', 'otel', 'kafe', 'horeca', 'mutfak', 'mantar', 'et', 'sut', 'peynir', 'sebze', 'gida', 'kahve', 'ciftli',
  ],
  'İhracat / Yurt Dışı Alıcılar': [
    'ihracat', 'yurt disi', 'avrupa', 'global', 'dis ticaret',
  ],
  B2B: ['b2b', 'sirket', 'firma', 'isletme', 'kurum', 'erp', 'crm', 'fatura', 'tedarik'],
  KOBİ: ['kobi', 'esnaf', 'kucuk isletme', 'orta olcekli', 'restoran', 'eczane', 'klinik', 'magaza'],
  Enterprise: ['enterprise', 'buyuk olcekli', 'holding', 'banka', 'fabrika', 'kurumsal', 'kamu'],
  B2C: ['b2c', 'bireysel', 'kullanici', 'oyuncu', 'ogrenci', 'hasta', 'yolcu', 'ev'],
  Tüketici: ['tuketici', 'son kullanici', 'alisveris', 'bireysel musteri', 'hane'],
  B2B2C: ['b2b2c', 'bayi', 'franchise', 'partner agi', 'is ortagi'],
  'Pazaryeri katılımcısı': ['pazaryeri', 'marketplace', 'satici', 'tedarikci', 'uretici'],
};

const USE_OF_FUNDS_KEYWORDS: Record<string, string[]> = {
  'Yapay zeka': ['yapay zeka', 'ai', 'llm', 'model egitimi', 'otomasyon', 'veri bilimi'],
  'Yazılım geliştirme': ['yazilim', 'saas', 'mobil', 'uygulama', 'kod', 'erp', 'crm', 'api'],
  'Ürün geliştirme': ['urun', 'mvp', 'prototip', 'ozellik', 'tasarim', 'ux'],
  Pazarlama: ['pazarlama', 'buyume', 'reklam', 'marka', 'musteri kazanimi', 'e-ticaret', 'b2c'],
  Satış: ['satis', 'b2b', 'kurumsal', 'kobi', 'bayi', 'is gelistirme'],
  'İnsan kaynakları': ['ekip', 'ise alim', 'muhendis', 'yazilimci', 'kadro'],
  Operasyon: ['operasyon', 'lojistik', 'kargo', 'teslimat', 'depo', 'saha'],
  'Çalışma sermayesi': ['stok', 'nakit akisi', 'ticaret', 'perakende', 'gida'],
  'Yeni pazar': ['yeni sehir', 'bolge', 'pazar genisleme', 'sube'],
  Donanım: ['donanim', 'iot', 'cihaz', 'sensor', 'robot', 'makine', 'enerji'],
  'Ar-Ge': ['ar-ge', 'arge', 'patent', 'inovasyon', 'saglik', 'iklim', 'tarim'],
  'Uluslararası genişleme': ['global', 'ihracat', 'yurt disi', 'avrupa', 'abd', 'ulke'],
  Patent: ['patent', 'fikri mulkiyet', 'tescil'],
  Üretim: ['uretim', 'fabrika', 'imalat', 'tesis', 'seri uretim'],
};

const SECTOR_TO_MODELS: Record<string, string[]> = {
  'Yapay zeka': ['SaaS', 'Abonelik', 'Lisans', 'Freemium'],
  'SaaS / Yazılım': ['SaaS', 'Abonelik', 'Lisans', 'Freemium'],
  'Bilişim / Yazılım': ['SaaS', 'Lisans', 'Hizmet', 'Abonelik'],
  Fintech: ['Komisyon', 'SaaS', 'Abonelik'],
  'E-ticaret / Pazaryeri': ['E-ticaret', 'Marketplace', 'Komisyon'],
  'Sağlık teknolojisi': ['SaaS', 'Abonelik', 'Hizmet', 'Lisans'],
  'Üretim ve Sanayi': ['Üretim ve Doğrudan Satış', 'Toptan Satış', 'Sözleşmeli Üretim', 'İhracat'],
  'Gıda teknolojisi': ['Üretim ve Doğrudan Satış', 'E-ticaret', 'Toptan Satış', 'Abonelik'],
  'Gıda ve İçecek': ['Üretim ve Doğrudan Satış', 'Perakende Satış', 'Toptan Satış', 'Bayilik / Franchise'],
  Perakende: ['Perakende Satış', 'E-ticaret', 'Bayilik / Franchise', 'Toptan Satış'],
  Lojistik: ['Hizmet', 'Komisyon', 'SaaS'],
  'Mobil uygulama': ['Freemium', 'Abonelik', 'Reklam'],
  'Eğitim teknolojisi': ['Abonelik', 'Freemium', 'SaaS', 'Lisans'],
  Oyun: ['Freemium', 'Reklam', 'Abonelik'],
  'Siber güvenlik': ['SaaS', 'Lisans', 'Abonelik'],
  'Temiz enerji': ['Hizmet', 'Lisans', 'Abonelik'],
  Proptech: ['Komisyon', 'Marketplace', 'SaaS'],
  'İklim teknolojisi': ['SaaS', 'Hizmet', 'Lisans'],
  'Tarım ve Hayvancılık': ['Üretim ve Doğrudan Satış', 'Toptan Satış', 'Sözleşmeli Üretim', 'Perakende Satış', 'İhracat'],
  'Tarım teknolojisi': ['Üretim ve Doğrudan Satış', 'Toptan Satış', 'Sözleşmeli Üretim', 'Hizmet'],
  'İnsan kaynakları teknolojisi': ['SaaS', 'Abonelik', 'Komisyon'],
  'Medya ve içerik': ['Reklam', 'Abonelik', 'Freemium'],
};

const SECTOR_TO_CUSTOMERS: Record<string, string[]> = {
  'Yapay zeka': ['B2B', 'KOBİ', 'Enterprise'],
  'SaaS / Yazılım': ['B2B', 'KOBİ', 'Enterprise'],
  'Bilişim / Yazılım': ['B2B', 'KOBİ', 'Enterprise'],
  Fintech: ['B2B', 'KOBİ', 'B2C'],
  'E-ticaret / Pazaryeri': ['B2C', 'Tüketici', 'B2B2C', 'Pazaryeri katılımcısı'],
  'Sağlık teknolojisi': ['B2B', 'B2C', 'B2B2C'],
  'Üretim ve Sanayi': ['Toptancılar ve Distribütörler', 'B2B', 'İhracat / Yurt Dışı Alıcılar', 'KOBİ'],
  'Gıda teknolojisi': ['Market ve Perakende Zincirleri', 'Restoran, Otel ve Kafe (HORECA)', 'Tüketici', 'Toptancılar ve Distribütörler'],
  'Gıda ve İçecek': ['Market ve Perakende Zincirleri', 'Restoran, Otel ve Kafe (HORECA)', 'Tüketici', 'Toptancılar ve Distribütörler'],
  Perakende: ['Tüketici', 'B2C', 'Market ve Perakende Zincirleri', 'KOBİ'],
  Lojistik: ['B2B', 'KOBİ', 'Enterprise'],
  'Mobil uygulama': ['B2C', 'Tüketici', 'B2B2C'],
  'Eğitim teknolojisi': ['B2C', 'B2B', 'Tüketici'],
  Oyun: ['B2C', 'Tüketici'],
  'Siber güvenlik': ['Enterprise', 'B2B', 'KOBİ'],
  'Temiz enerji': ['B2B', 'Enterprise', 'KOBİ'],
  Proptech: ['B2C', 'B2B', 'B2B2C'],
  'İklim teknolojisi': ['B2B', 'Enterprise'],
  'Tarım ve Hayvancılık': [
    'Toptancılar ve Distribütörler',
    'Market ve Perakende Zincirleri',
    'Restoran, Otel ve Kafe (HORECA)',
    'Tüketici',
    'İhracat / Yurt Dışı Alıcılar',
  ],
  'Tarım teknolojisi': [
    'Toptancılar ve Distribütörler',
    'Market ve Perakende Zincirleri',
    'Restoran, Otel ve Kafe (HORECA)',
    'KOBİ',
  ],
  'İnsan kaynakları teknolojisi': ['B2B', 'Enterprise', 'KOBİ'],
  'Medya ve içerik': ['B2C', 'Tüketici', 'B2B'],
};

const STAGE_TO_PRODUCT_STATUS: Record<string, string[]> = {
  'Fikir aşaması': ['Fikir', 'MVP'],
  'MVP aşaması': ['MVP', 'Beta'],
  'İlk müşteriler': ['Beta', 'Canlı ürün', 'MVP'],
  'Gelir elde ediliyor': ['Canlı ürün', 'Ticari olarak aktif'],
  'Büyüme aşaması': ['Ticari olarak aktif', 'Ölçekleniyor', 'Canlı ürün'],
  'Ölçeklenme aşaması': ['Ölçekleniyor', 'Ticari olarak aktif'],
};

const PRODUCT_STATUS_TO_STAGE: Record<string, string[]> = {
  Fikir: ['Fikir aşaması'],
  MVP: ['MVP aşaması', 'Fikir aşaması'],
  Beta: ['MVP aşaması', 'İlk müşteriler'],
  'Canlı ürün': ['İlk müşteriler', 'Gelir elde ediliyor'],
  'Ticari olarak aktif': ['Gelir elde ediliyor', 'Büyüme aşaması'],
  Ölçekleniyor: ['Büyüme aşaması', 'Ölçeklenme aşaması'],
};

const STAGE_TO_AMOUNT: Record<string, string[]> = {
  'Fikir aşaması': ["500.000 TL'ye kadar", '500.000 - 1.000.000 TL'],
  'MVP aşaması': ['500.000 - 1.000.000 TL', '1.000.000 - 2.500.000 TL'],
  'İlk müşteriler': ['1.000.000 - 2.500.000 TL', '500.000 - 1.000.000 TL'],
  'Gelir elde ediliyor': ['1.000.000 - 2.500.000 TL', '2.500.000 - 5.000.000 TL'],
  'Büyüme aşaması': ['2.500.000 - 5.000.000 TL', '5.000.000 - 10.000.000 TL'],
  'Ölçeklenme aşaması': ['5.000.000 - 10.000.000 TL', '10.000.000 TL ve üzeri'],
};

const STAGE_TO_REVENUE: Record<string, string[]> = {
  'Fikir aşaması': ['Gelir yok'],
  'MVP aşaması': ['Gelir yok', 'İlk gelir'],
  'İlk müşteriler': ['İlk gelir', 'Düzenli gelir'],
  'Gelir elde ediliyor': ['Düzenli gelir', 'Büyüyen gelir'],
  'Büyüme aşaması': ['Büyüyen gelir', 'Düzenli gelir'],
  'Ölçeklenme aşaması': ['Büyüyen gelir', 'Düzenli gelir'],
};

const STAGE_TO_TRACTION: Record<string, string[]> = {
  'Fikir aşaması': ['Müşteri yok', 'Pilot'],
  'MVP aşaması': ['Pilot', 'İlk müşteriler', 'Müşteri yok'],
  'İlk müşteriler': ['İlk müşteriler', 'Pilot'],
  'Gelir elde ediliyor': ['Aktif müşteri tabanı', 'İlk müşteriler'],
  'Büyüme aşaması': ['Aktif müşteri tabanı', 'Ölçeklenen müşteri tabanı'],
  'Ölçeklenme aşaması': ['Ölçeklenen müşteri tabanı', 'Aktif müşteri tabanı'],
};

const STAGE_TO_FUNDS: Record<string, string[]> = {
  'Fikir aşaması': ['Ürün geliştirme', 'Yazılım geliştirme', 'Ar-Ge'],
  'MVP aşaması': ['Ürün geliştirme', 'Yazılım geliştirme', 'Pazarlama'],
  'İlk müşteriler': ['Ürün geliştirme', 'Pazarlama', 'Satış'],
  'Gelir elde ediliyor': ['Pazarlama', 'Satış', 'Ürün geliştirme', 'İnsan kaynakları'],
  'Büyüme aşaması': ['Pazarlama', 'Satış', 'İnsan kaynakları', 'Yeni pazar'],
  'Ölçeklenme aşaması': ['Uluslararası genişleme', 'Yeni pazar', 'Pazarlama', 'Satış'],
};

const AMOUNT_RANGE_MIDPOINTS: Record<string, number> = {
  "500.000 TL'ye kadar": 350_000,
  '500.000 - 1.000.000 TL': 750_000,
  '1.000.000 - 2.500.000 TL': 1_750_000,
  '2.500.000 - 5.000.000 TL': 3_750_000,
  '5.000.000 - 10.000.000 TL': 7_500_000,
  '10.000.000 TL ve üzeri': 15_000_000,
};

function asText(value: unknown): string {
  return String(value ?? '').trim();
}

function asList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (typeof value === 'string' && value.trim()) {
    return value.split(',').map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

/** Combine all manual free-text fields entered so far into a single signal string */
export function buildManualSignalText(context?: SeekingSmartContext): string {
  const vals = context?.values ?? {};
  return [
    asText(context?.title),
    asText(vals.title),
    asText(vals.productName),
    asText(vals.sectorOther),
    asText(vals.problem),
    asText(vals.solution),
    asText(vals.differentiation),
    asText(vals.useOfFundsDetail),
  ]
    .filter(Boolean)
    .join(' ');
}

function rankWithPriorityAndKeywords(
  options: readonly string[],
  priorityList: string[],
  signalText: string,
  keywordDict?: Record<string, string[]>,
): SmartRankedOptions {
  const list = [...options];
  const scoreMap = new Map<string, number>();

  // 1. Relational priority scores (from prior structured selections)
  priorityList.forEach((opt, idx) => {
    const bonus = Math.max(40, 110 - idx * 20);
    scoreMap.set(opt, (scoreMap.get(opt) ?? 0) + bonus);
  });

  // 2. Manual text keyword inference scores
  const normSignal = normalizeForIntentMatching(signalText);
  if (normSignal) {
    for (const opt of list) {
      const kws = keywordDict?.[opt];
      const kwScore = calculateMatchScore(signalText, opt, kws);
      if (kwScore >= 35) {
        scoreMap.set(opt, (scoreMap.get(opt) ?? 0) + kwScore);
      }
    }
  }

  const recommended = list
    .filter((opt) => (scoreMap.get(opt) ?? 0) >= 35)
    .sort((a, b) => (scoreMap.get(b) ?? 0) - (scoreMap.get(a) ?? 0));

  // Keep top 4 recommended badges clean and focused
  const topRecommended = recommended.slice(0, 4);
  const recommendedSet = new Set(topRecommended);

  const rankedOptions = [
    ...topRecommended,
    ...list.filter((opt) => !recommendedSet.has(opt)),
  ];

  return {
    rankedOptions,
    recommendedSet,
    topMatch: topRecommended[0] ?? null,
  };
}

/**
 * Context-aware option ranking for ALL Yatırım Arıyorum comboboxes (enum + multi-enum).
 */
export function rankSeekingFieldOptions(
  fieldKey: string,
  options: readonly string[],
  context?: SeekingSmartContext,
): SmartRankedOptions {
  const vals = context?.values ?? {};
  const signalText = buildManualSignalText(context);
  const sector = asText(vals.sector);
  const stage = asText(vals.stage);
  const productStatus = asText(vals.productStatus);
  const businessModels = asList(vals.businessModel);

  switch (fieldKey) {
    case 'sector':
      return rankWithPriorityAndKeywords(options, [], signalText, INVESTOR_SECTOR_KEYWORDS);

    case 'productStatus': {
      const revenue = asText(vals.revenueStatus);
      const isCommercialStage =
        stage === 'Gelir elde ediliyor' ||
        stage === 'Büyüme aşaması' ||
        stage === 'Ölçeklenme aşaması' ||
        (revenue && revenue !== 'Gelir yok');
      const filtered = isCommercialStage
        ? options.filter((opt) => opt !== 'Fikir')
        : options;
      const priority = stage ? (STAGE_TO_PRODUCT_STATUS[stage] ?? []) : [];
      return rankWithPriorityAndKeywords(filtered, priority, signalText);
    }

    case 'stage': {
      const priority = productStatus ? (PRODUCT_STATUS_TO_STAGE[productStatus] ?? []) : [];
      return rankWithPriorityAndKeywords(options, priority, signalText);
    }

    case 'businessModel': {
      const priority = sector ? (SECTOR_TO_MODELS[sector] ?? []) : [];
      return rankWithPriorityAndKeywords(options, priority, signalText, BUSINESS_MODEL_KEYWORDS);
    }

    case 'targetCustomer': {
      const fromSector = sector ? (SECTOR_TO_CUSTOMERS[sector] ?? []) : [];
      const fromModel: string[] = [];
      if (businessModels.some((m) => m === 'SaaS' || m === 'Lisans')) {
        fromModel.push('B2B', 'KOBİ', 'Enterprise');
      }
      if (businessModels.some((m) => m === 'Marketplace')) {
        fromModel.push('B2B2C', 'Pazaryeri katılımcısı');
      }
      if (businessModels.some((m) => m === 'E-ticaret' || m === 'Freemium' || m === 'Reklam')) {
        fromModel.push('B2C', 'Tüketici');
      }
      const priority = Array.from(new Set([...fromSector, ...fromModel]));
      return rankWithPriorityAndKeywords(options, priority, signalText, TARGET_CUSTOMER_KEYWORDS);
    }

    case 'investmentAmount': {
      const priority = stage ? (STAGE_TO_AMOUNT[stage] ?? []) : [];
      return rankWithPriorityAndKeywords(options, priority, '');
    }

    case 'revenueStatus': {
      const traction = asText(vals.tractionStatus);
      const isCommercialStage =
        stage === 'Gelir elde ediliyor' ||
        stage === 'Büyüme aşaması' ||
        stage === 'Ölçeklenme aşaması';
      const filtered = isCommercialStage
        ? options.filter((opt) => opt !== 'Gelir yok')
        : traction === 'Müşteri yok'
          ? options.filter((opt) => opt === 'Gelir yok')
          : options;
      const priority = stage
        ? (STAGE_TO_REVENUE[stage] ?? [])
        : productStatus === 'Fikir'
          ? ['Gelir yok']
          : [];
      return rankWithPriorityAndKeywords(filtered, priority, '');
    }

    case 'tractionStatus': {
      const revenue = asText(vals.revenueStatus);
      const hasRevenue = Boolean(revenue && revenue !== 'Gelir yok');
      const isCommercialStage =
        stage === 'Gelir elde ediliyor' ||
        stage === 'Büyüme aşaması' ||
        stage === 'Ölçeklenme aşaması';
      const filtered =
        hasRevenue || isCommercialStage
          ? options.filter((opt) => opt !== 'Müşteri yok')
          : options;

      const revenuePriority =
        revenue === 'İlk gelir'
          ? ['İlk müşteriler', 'Pilot', 'Aktif müşteri tabanı']
          : revenue === 'Düzenli gelir'
            ? ['Aktif müşteri tabanı', 'İlk müşteriler', 'Ölçeklenen müşteri tabanı']
            : revenue === 'Büyüyen gelir'
              ? ['Ölçeklenen müşteri tabanı', 'Aktif müşteri tabanı']
              : [];

      const stagePriority = stage
        ? (STAGE_TO_TRACTION[stage] ?? [])
        : productStatus === 'Fikir'
          ? ['Müşteri yok', 'Pilot']
          : [];

      const priority = revenuePriority.length > 0 ? revenuePriority : stagePriority;
      return rankWithPriorityAndKeywords(filtered, priority, '');
    }

    case 'useOfFunds': {
      const fromStage = stage ? (STAGE_TO_FUNDS[stage] ?? []) : [];
      const fromSector: string[] = [];
      if (sector === 'Yapay zeka') fromSector.push('Yapay zeka', 'Yazılım geliştirme', 'Ar-Ge');
      else if (sector === 'SaaS / Yazılım' || sector === 'Bilişim / Yazılım' || sector === 'Mobil uygulama') {
        fromSector.push('Yazılım geliştirme', 'Ürün geliştirme');
      } else if (
        sector === 'Üretim ve Sanayi' ||
        sector === 'Temiz enerji' ||
        sector === 'Tarım ve Hayvancılık' ||
        sector === 'Tarım teknolojisi'
      ) {
        fromSector.push('Üretim', 'Operasyon', 'Çalışma sermayesi', 'Donanım');
      } else if (
        sector === 'Lojistik' ||
        sector === 'Perakende' ||
        sector === 'Gıda teknolojisi' ||
        sector === 'Gıda ve İçecek'
      ) {
        fromSector.push('Operasyon', 'Çalışma sermayesi', 'Üretim');
      }
      const priority = Array.from(new Set([...fromSector, ...fromStage]));
      return rankWithPriorityAndKeywords(options, priority, signalText, USE_OF_FUNDS_KEYWORDS);
    }

    default:
      return {
        rankedOptions: [...options],
        recommendedSet: new Set<string>(),
        topMatch: null,
      };
  }
}

/**
 * Non-destructive smart cascade defaults when the user picks stage or productStatus.
 * Only fills dependent fields that are currently empty so user overrides are always respected.
 */
export function computeSeekingSmartCascade(
  changedKey: string,
  newValue: unknown,
  currentValues: Record<string, unknown>,
): Record<string, unknown> {
  const extras: Record<string, unknown> = {};
  const val = asText(newValue);
  if (!val) return extras;

  const isEmpty = (k: string) => !asText(currentValues[k]);
  const curProduct = asText(currentValues.productStatus);
  const curStage = asText(currentValues.stage);
  const curRevenue = asText(currentValues.revenueStatus);
  const curTraction = asText(currentValues.tractionStatus);

  const COMMERCIAL_STAGES = new Set(['Gelir elde ediliyor', 'Büyüme aşaması', 'Ölçeklenme aşaması']);
  const EARLY_PRODUCTS = new Set(['Fikir', 'Prototip']);

  if (changedKey === 'stage') {
    if (val === 'Fikir aşaması') {
      if (!curProduct || curProduct === 'Canlı ürün' || curProduct === 'Ticari olarak aktif' || curProduct === 'Ölçekleniyor') {
        extras.productStatus = 'Fikir';
      }
      if (!curRevenue || curRevenue !== 'Gelir yok') {
        extras.revenueStatus = 'Gelir yok';
      }
      if (!curTraction || (curTraction !== 'Müşteri yok' && curTraction !== 'Pilot')) {
        extras.tractionStatus = 'Müşteri yok';
      }
    } else if (val === 'MVP aşaması') {
      if (!curProduct || curProduct === 'Fikir' || curProduct === 'Ölçekleniyor') {
        extras.productStatus = 'MVP';
      }
      if (curRevenue === 'Büyüyen gelir') {
        extras.revenueStatus = 'İlk gelir';
      }
      if (curTraction === 'Ölçeklenen müşteri tabanı') {
        extras.tractionStatus = 'Pilot';
      }
    } else if (val === 'İlk müşteriler') {
      if (!curProduct || curProduct === 'Fikir') {
        extras.productStatus = 'Beta';
      }
      if (!curTraction || curTraction === 'Müşteri yok') {
        extras.tractionStatus = 'İlk müşteriler';
      }
    } else if (val === 'Gelir elde ediliyor') {
      if (!curProduct || EARLY_PRODUCTS.has(curProduct)) {
        extras.productStatus = 'Canlı ürün';
      }
      if (!curRevenue || curRevenue === 'Gelir yok') {
        extras.revenueStatus = 'Düzenli gelir';
      }
      if (!curTraction || curTraction === 'Müşteri yok') {
        extras.tractionStatus = 'Aktif müşteri tabanı';
      }
    } else if (val === 'Büyüme aşaması') {
      if (!curProduct || EARLY_PRODUCTS.has(curProduct) || curProduct === 'MVP') {
        extras.productStatus = 'Ticari olarak aktif';
      }
      if (!curRevenue || curRevenue === 'Gelir yok') {
        extras.revenueStatus = 'Büyüyen gelir';
      }
      if (!curTraction || curTraction === 'Müşteri yok' || curTraction === 'Pilot') {
        extras.tractionStatus = 'Aktif müşteri tabanı';
      }
    } else if (val === 'Ölçeklenme aşaması') {
      if (!curProduct || (curProduct !== 'Ticari olarak aktif' && curProduct !== 'Ölçekleniyor')) {
        extras.productStatus = 'Ölçekleniyor';
      }
      if (!curRevenue || curRevenue === 'Gelir yok' || curRevenue === 'İlk gelir') {
        extras.revenueStatus = 'Büyüyen gelir';
      }
      if (!curTraction || curTraction === 'Müşteri yok' || curTraction === 'Pilot' || curTraction === 'İlk müşteriler') {
        extras.tractionStatus = 'Ölçeklenen müşteri tabanı';
      }
    }
  }

  if (changedKey === 'productStatus') {
    if (val === 'Fikir') {
      if (!curStage || COMMERCIAL_STAGES.has(curStage) || curStage === 'İlk müşteriler') {
        extras.stage = 'Fikir aşaması';
      }
      if (!curRevenue || curRevenue !== 'Gelir yok') {
        extras.revenueStatus = 'Gelir yok';
      }
      if (!curTraction || (curTraction !== 'Müşteri yok' && curTraction !== 'Pilot')) {
        extras.tractionStatus = 'Müşteri yok';
      }
    } else if (val === 'Prototip' || val === 'MVP') {
      if (!curStage || curStage === 'Fikir aşaması' || curStage === 'Ölçeklenme aşaması') {
        extras.stage = 'MVP aşaması';
      }
    } else if (val === 'Beta') {
      if (!curStage || curStage === 'Fikir aşaması') {
        extras.stage = 'İlk müşteriler';
      }
    } else if (val === 'Canlı ürün' || val === 'Ticari olarak aktif') {
      if (!curStage || curStage === 'Fikir aşaması') {
        extras.stage = 'Gelir elde ediliyor';
        if (!curRevenue || curRevenue === 'Gelir yok') {
          extras.revenueStatus = 'İlk gelir';
        }
        if (!curTraction || curTraction === 'Müşteri yok') {
          extras.tractionStatus = 'İlk müşteriler';
        }
      }
    } else if (val === 'Ölçekleniyor') {
      if (!curStage || curStage === 'Fikir aşaması' || curStage === 'MVP aşaması') {
        extras.stage = 'Ölçeklenme aşaması';
      }
      if (!curRevenue || curRevenue === 'Gelir yok') {
        extras.revenueStatus = 'Büyüyen gelir';
      }
      if (!curTraction || curTraction === 'Müşteri yok' || curTraction === 'Pilot') {
        extras.tractionStatus = 'Ölçeklenen müşteri tabanı';
      }
    }
  }

  // Logical consistency: revenue implies paying customers (cannot stay "Müşteri yok")
  if (changedKey === 'revenueStatus') {
    if (val === 'Gelir yok') {
      if (COMMERCIAL_STAGES.has(curStage)) {
        extras.stage = curTraction === 'Müşteri yok' ? 'MVP aşaması' : 'İlk müşteriler';
      }
    } else if (val === 'İlk gelir') {
      if (!curTraction || curTraction === 'Müşteri yok') {
        extras.tractionStatus = 'İlk müşteriler';
      }
      if (curStage === 'Fikir aşaması') {
        extras.stage = 'Gelir elde ediliyor';
      }
    } else if (val === 'Düzenli gelir') {
      if (!curTraction || curTraction === 'Müşteri yok' || curTraction === 'Pilot') {
        extras.tractionStatus = 'Aktif müşteri tabanı';
      }
      if (curStage === 'Fikir aşaması' || curStage === 'MVP aşaması') {
        extras.stage = 'Gelir elde ediliyor';
      }
    } else if (val === 'Büyüyen gelir') {
      if (!curTraction || curTraction === 'Müşteri yok' || curTraction === 'Pilot') {
        extras.tractionStatus = 'Aktif müşteri tabanı';
      }
      if (curStage === 'Fikir aşaması' || curStage === 'MVP aşaması') {
        extras.stage = 'Büyüme aşaması';
      }
    }
  }

  if (changedKey === 'tractionStatus') {
    if (val === 'Müşteri yok') {
      if (curRevenue && curRevenue !== 'Gelir yok') {
        extras.revenueStatus = 'Gelir yok';
      }
      if (COMMERCIAL_STAGES.has(curStage) || curStage === 'İlk müşteriler') {
        extras.stage = curProduct === 'Fikir' ? 'Fikir aşaması' : 'MVP aşaması';
      }
    } else if (val === 'Aktif müşteri tabanı' || val === 'Ölçeklenen müşteri tabanı') {
      if (curStage === 'Fikir aşaması') {
        extras.stage = 'İlk müşteriler';
      }
    }
  }

  void isEmpty;
  return extras;
}

/**
 * Estimate implied post-money valuation from investmentAmount + equityOffered (%).
 * Returns formatted Turkish currency string (e.g. "7.500.000 TL") or null if inputs are incomplete.
 */
export function estimateValuationFromOffer(
  investmentAmount: unknown,
  investmentAmountCustom: unknown,
  equityOffered: unknown,
): string | null {
  const equityRaw = asText(equityOffered).replace('%', '').replace(',', '.');
  if (!equityRaw || equityRaw === 'Belirtilmedi') return null;
  const equity = Number(equityRaw);
  if (!Number.isFinite(equity) || equity <= 0 || equity > 100) return null;

  const customAmount = parseTurkishAmount(investmentAmountCustom);
  const rangeKey = asText(investmentAmount);
  const baseAmount = customAmount ?? AMOUNT_RANGE_MIDPOINTS[rangeKey] ?? parseTurkishAmount(rangeKey);
  if (!baseAmount || baseAmount <= 0) return null;

  const implied = (baseAmount * 100) / equity;
  if (!Number.isFinite(implied) || implied <= 0) return null;

  return formatTurkishAmount(implied);
}

const NON_PHYSICAL_SECTORS = new Set([
  'Bilişim / Yazılım',
  'SaaS / Yazılım',
  'Yapay zeka',
  'Fintech',
  'E-ticaret / Pazaryeri',
  'Mobil uygulama',
  'Eğitim teknolojisi',
  'Oyun',
  'Siber güvenlik',
  'İnsan kaynakları teknolojisi',
  'Medya ve içerik',
]);

const NON_PHYSICAL_MODELS = new Set([
  'SaaS',
  'Abonelik',
  'Freemium',
  'Lisans',
  'Reklam',
]);

/**
 * Determines whether the listing represents a non-physical / digital / online product
 * where physical city & district can optionally be marked as "Belirtilmedi".
 */
export function isNonPhysicalProductContext(input: {
  categoryId?: string | null;
  sector?: unknown;
  businessModel?: unknown;
  title?: unknown;
}): boolean {
  const catId = String(input.categoryId ?? '').toLowerCase();
  if (catId.includes('dijital') || catId.includes('digital') || catId === 'c1000001-0001-4000-8000-000000000008') {
    return true;
  }

  const sector = asText(input.sector);
  if (sector && NON_PHYSICAL_SECTORS.has(sector)) {
    return true;
  }

  const models = asList(input.businessModel);
  if (models.some((m) => NON_PHYSICAL_MODELS.has(m))) {
    return true;
  }

  const normTitle = normalizeForIntentMatching(asText(input.title));
  if (
    normTitle &&
    /(yapay zeka|\bai\b|saas|yazilim|mobil uygulama|oyun|fintech|e ticaret|eticaret|bulut|cloud|erp|crm|platform|dijital|otomasyon)/.test(
      normTitle,
    )
  ) {
    return true;
  }

  return false;
}

const ALL_SEMANTIC_OPTION_KEYWORDS: Record<string, string[]> = {
  ...INVESTOR_SECTOR_KEYWORDS,
  ...BUSINESS_MODEL_KEYWORDS,
  ...TARGET_CUSTOMER_KEYWORDS,
  ...USE_OF_FUNDS_KEYWORDS,
};

/**
 * Interactive Turkish + semantic dropdown search ranker.
 * When the user types inside any combobox (even a single letter like "w" for "web"),
 * surfaces the closest matching options by prefix, word-prefix, substring, and semantic synonym.
 */
export function filterAndRankOptionsByQuery(
  options: readonly string[],
  rawQuery: string,
  formatLabel?: (opt: string) => string,
): string[] {
  const normQuery = normalizeForIntentMatching(rawQuery);
  if (!normQuery) return [...options];

  const scored: Array<{ opt: string; score: number; index: number }> = [];

  options.forEach((opt, index) => {
    const label = formatLabel ? formatLabel(opt) : opt;
    const normLabel = normalizeForIntentMatching(label);
    const words = normLabel.split(' ').filter(Boolean);
    let score = 0;

    // 1. Direct option label matches
    if (normLabel === normQuery) {
      score += 300;
    } else if (normLabel.startsWith(normQuery)) {
      score += 220;
    } else if (words.some((w) => w.startsWith(normQuery))) {
      score += 170;
    } else if (normLabel.includes(normQuery)) {
      score += 110;
    }

    // 2. Semantic synonym / domain keyword matches (e.g. "w" / "web" -> Bilişim / Yazılım, SaaS)
    const keywords = ALL_SEMANTIC_OPTION_KEYWORDS[opt];
    if (keywords && keywords.length > 0) {
      let bestKwScore = 0;
      for (const kw of keywords) {
        const normKw = normalizeForIntentMatching(kw);
        if (!normKw) continue;
        if (normKw === normQuery) {
          bestKwScore = Math.max(bestKwScore, 160);
        } else if (normKw.startsWith(normQuery)) {
          bestKwScore = Math.max(bestKwScore, 130);
        } else if (normKw.split(' ').some((w) => w.startsWith(normQuery))) {
          bestKwScore = Math.max(bestKwScore, 105);
        } else if (normQuery.length >= 2 && normKw.includes(normQuery)) {
          bestKwScore = Math.max(bestKwScore, 80);
        }
      }
      score += bestKwScore;
    }

    // 3. Multi-word query token overlap
    const queryTokens = normQuery.split(' ').filter((t) => t.length >= 2);
    if (queryTokens.length > 1) {
      let tokenHits = 0;
      for (const qt of queryTokens) {
        if (normLabel.includes(qt)) tokenHits += 1;
      }
      if (tokenHits > 0) {
        score += tokenHits * 45;
      }
    }

    if (score > 0) {
      scored.push({ opt, score, index });
    }
  });

  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return scored.map((item) => item.opt);
}
