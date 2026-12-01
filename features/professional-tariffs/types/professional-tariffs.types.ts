/**
 * Ortalama Mesleki Ücretler ve 2026 Resmi Tarife Motoru - Tip Tanımları
 * 
 * Türkiye genelinde TBB (Barolar Birliği), TÜRMOB (SMMM), TMMOB (Mimar/Mühendis),
 * TESK (Esnaf Odaları), TDB (Diş Hekimleri) ve resmi tebliğlerle uyumlu mesleki tarife tipleri.
 */

export type TariffCategoryGroupId =
  | 'legal-finance'     // Hukuk, SMMM & Finans
  | 'engineering-arch'  // Mimarlık, Mühendislik & Gayrimenkul
  | 'crafts-technical'  // Elektrik, Tesisat, Çilingir & Usta
  | 'auto-logistics'    // Oto Servis, Ekspertiz & Nakliyat
  | 'health-medical'    // Diş Hekimi, Veteriner
  | 'digital-creative'  // Yazılım, Tasarım, Fotoğraf & Temizlik
  | 'all';

export interface TariffCategoryGroup {
  id: TariffCategoryGroupId;
  label: string;
  iconName: string;
  badge?: string;
}

export type TariffLegalBasis =
  | 'TBB_AAUT_2026'       // Türkiye Barolar Birliği Asgari Ücret Tarifesi
  | 'NOTERLIK_2026'       // Adalet Bakanlığı Noterlik Ücret Tarifesi
  | 'ARABULUCULUK_2026'   // Adalet Bakanlığı Arabuluculuk Asgari Ücret Tarifesi
  | 'TURMOB_SMMM_2026'    // TÜRMOB SMMM/YMM Asgari Ücret Tarifesi
  | 'TMMOB_MIMAR_2026'    // TMMOB Mimarlar Odası En Az Bedel Tarifesi
  | 'TMMOB_EMO_2026'      // TMMOB Elektrik Mühendisleri Odası Tarifesi
  | 'TMMOB_IMO_2026'      // TMMOB İnşaat Mühendisleri Odası Asgari Ücretleri
  | 'TMMOB_MMO_2026'      // TMMOB Makina Mühendisleri Odası Asgari Ücretleri
  | 'TMMOB_HKMO_2026'     // TMMOB Harita ve Kadastro Mühendisleri Odası
  | 'TESK_ESNAF_2026'     // TESK Türkiye Esnaf ve Sanatkarlar Konfederasyonu Tarifesi
  | 'TDB_DIS_2026'        // Türk Dişhekimleri Birliği 2026 Ücret Tarifesi
  | 'TVHB_VET_2026'       // Türk Veteriner Hekimleri Birliği 2026 Ücret Tarifesi
  | 'SPK_TDUB_2026'       // SPK / TDUB Gayrimenkul Değerleme Asgari Ücretleri
  | 'END_NAKLIYE_2026'    // Evden Eve Nakliyeciler Derneği & Ulaştırma Bakanlığı Tabanı
  | 'SAGLIK_BAKANLIGI_2026' // Sağlık Bakanlığı Özel Sağlık Kuruluşları ve Meslek Birlikleri
  | 'PIYASA_STANDARDI_2026'; // Resmi Gazete / Sektörel Piyasa Ortalaması

export interface TariffLegalBasisInfo {
  code: TariffLegalBasis;
  authority: string;         // Örn: "Türkiye Barolar Birliği (TBB)"
  regulationTitle: string;   // Örn: "2025-2026 Avukatlık Asgari Ücret Tarifesi (AAÜT)"
  gazetteDate?: string;      // Örn: "Resmi Gazete Sayı: 32675"
  vatRate: number;           // % KDV (Örn: 20 veya 10)
  withholdingApplicable: boolean; // Stopaj uygulanabilirliği (Örn: SMMM/Avukat %20)
  disclaimer: string;        // Örn: "Belirtilen taban tutar yasal asgari sınırdır; davanın karmaşıklığına göre artabilir."
}

export interface TariffJobItem {
  id: string;
  code: string;               // Madde/Kod: Örn: "AAÜT-Mad.12/1", "TÜRMOB-Kod.21"
  subCategory: string;        // Örn: "Ceza Hukuku", "Kira ve Gayrimenkul", "Aylık Defter"
  title: string;              // Örn: "Ağır Ceza Mahkemesi Sanık Müdafiliği"
  shortDescription: string;   // Örn: "Soruşturma, kovuşturma ve duruşma temsilini kapsar"
  unit: string;               // "Dava Başı", "Aylık", "Saatlik", "Adet", "m²", "Sefer"
  officialFloorFee: number;   // Yasal Taban Fiyat (TL)
  avgMarketFee: number;       // Türkiye Ortalama Piyasa Fiyatı (TL)
  ceilingFee: number;         // Kıdemli / Uzman Üst Sınır Fiyatı (TL)
  pricingModel: 'fixed' | 'monthly' | 'hourly' | 'area_m2' | 'commission_percentage';
  commissionRate?: number;    // Emlak/Aracılık ise % (Örn: 2)
  estimatedDuration?: string; // Örn: "12-18 Ay", "Aylık Düzenli", "1-3 Gün"
  tags?: string[];
  isPopular?: boolean;        // Çok aranan iş kalemi
  notes?: string;             // Özel mevzuat veya harç notu
}

export interface ProfessionTariffProfile {
  id: string;                 // Örn: "avukat", "smmm", "mimar", "cilingir"
  slug: string;
  title: string;              // Örn: "Avukatlık ve Hukuki Danışmanlık"
  shortTitle: string;         // Örn: "Avukat"
  categoryGroupId: TariffCategoryGroupId;
  categoryGroupTitle: string;
  iconEmoji: string;
  officialBadge: string;      // Örn: "TBB 2026 AAÜT"
  legalBasis: TariffLegalBasis;
  governingBody: string;      // Örn: "Türkiye Barolar Birliği ve İl Baroları"
  vatRate: number;
  subCategories: string[];    // Seçilen mesleğe ait alt uzmanlık alanları
  jobItems: TariffJobItem[];  // Olası tüm iş kalemleri ve tarife tutarları
  aiMarketIndex: number;      // 0-10 puan (Örn: 9.4)
  overview: string;           // Mesleğin ücretlendirme ve tarife mantığı açıklaması
  averageMonthlyCaseVolume?: string; // Tipik işlem hacmi
}

export type ProfessionTariff = ProfessionTariffProfile;

export interface RegionalTariffMultiplier {
  city: string;
  district: string;
  multiplier: number;         // Örn: 1.25 (Kadıköy/İstanbul) vs 0.95 (Kırşehir)
  tierName: 'Metropol Lüks' | 'Metropol Standart' | 'Büyükşehir Gelişmiş' | 'Anadolu Merkez' | 'Yerel İlçe';
  comment: string;
}

export interface SelectedTariffJob {
  jobItem: TariffJobItem;
  professionId: string;
  quantity: number;
  calculatedFloorFee: number;
  calculatedMarketFee: number;
  calculatedCeilingFee: number;
}

export interface TariffCalculationSummary {
  selectedCity: string;
  selectedDistrict: string;
  regionalMultiplier: number;
  professionTitle: string;
  legalBasisInfo: TariffLegalBasisInfo;
  selectedItemsCount: number;
  totalOfficialFloorFee: number;
  totalMarketFee: number;
  totalCeilingFee: number;
  estimatedVatAmount: number;
  estimatedTotalWithVat: number;
}
