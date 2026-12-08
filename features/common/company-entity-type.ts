export type CompanyEntityType = 'sahis' | 'limited' | 'anonim';

export interface CompanyEntityConfig {
  id: CompanyEntityType;
  shortLabel: string;
  label: string;
  minStatutoryCapital: number;
  /** Limited Şirket (1.0x) baz alınarak kuruluş/tescil harç çarpanı */
  legalFeeMultiplier: number;
  /** Limited Şirket (1.0x) baz alınarak aylık SMMM muhasebe ücreti çarpanı */
  accountingMultiplier: number;
  /** 18-29 yaş Genç Girişimci Gelir Vergisi ve Bağ-Kur muafiyeti yalnızca şahıs işletmelerinde geçerlidir */
  youngEntrepreneurEligible: boolean;
  legalRef: string;
  setupDuration: string;
}

export interface SectorCompanyRule {
  allowed: readonly CompanyEntityType[];
  recommended: CompanyEntityType;
  reason: string;
}

export const COMPANY_ENTITY_OPTIONS: readonly CompanyEntityConfig[] = [
  {
    id: 'sahis',
    shortLabel: 'Şahıs',
    label: 'Şahıs Şirketi',
    minStatutoryCapital: 0,
    legalFeeMultiplier: 0.45,
    accountingMultiplier: 0.72,
    youngEntrepreneurEligible: true,
    legalRef: 'Gelir Vergisi Kanunu · Şahıs İşletmesi',
    setupDuration: '1–2 İş Günü',
  },
  {
    id: 'limited',
    shortLabel: 'Limited',
    label: 'Limited Şirket (Ltd.)',
    minStatutoryCapital: 50000,
    legalFeeMultiplier: 1.0,
    accountingMultiplier: 1.0,
    youngEntrepreneurEligible: false,
    legalRef: '6102 Sayılı TTK Md. 580 (Asgari 50.000 ₺)',
    setupDuration: '3–5 İş Günü',
  },
  {
    id: 'anonim',
    shortLabel: 'Anonim',
    label: 'Anonim Şirket (A.Ş.)',
    minStatutoryCapital: 250000,
    legalFeeMultiplier: 1.45,
    accountingMultiplier: 1.35,
    youngEntrepreneurEligible: false,
    legalRef: '6102 Sayılı TTK Md. 332 (Asgari 250.000 ₺)',
    setupDuration: '5–8 İş Günü',
  },
] as const;

/**
 * 55 sektörün 2026 Türk Ticaret Kanunu ve özel meslek mevzuatlarına göre
 * şirket türü uygunluk haritası (uygun olmayan türler arayüzde pasif olur).
 */
const SAHIS_ONLY_ECZANE: SectorCompanyRule = {
  allowed: ['sahis'],
  recommended: 'sahis',
  reason: '6197 sayılı kanun gereği eczane yalnızca şahıs olarak açılabilir.',
};

const SAHIS_ONLY_HUKUK: SectorCompanyRule = {
  allowed: ['sahis'],
  recommended: 'sahis',
  reason: '1136 sayılı Avukatlık Kanunu gereği Ltd. veya A.Ş. kurulamaz.',
};

const CORPORATE_ONLY = (reason: string): SectorCompanyRule => ({
  allowed: ['limited', 'anonim'],
  recommended: 'limited',
  reason,
});

const SAHIS_OR_LIMITED = (recommended: 'sahis' | 'limited', reason: string): SectorCompanyRule => ({
  allowed: ['sahis', 'limited'],
  recommended,
  reason,
});

const ALL_ALLOWED = (recommended: CompanyEntityType, reason: string): SectorCompanyRule => ({
  allowed: ['sahis', 'limited', 'anonim'],
  recommended,
  reason,
});

export const SECTOR_COMPANY_RULES: Record<string, SectorCompanyRule> = {
  // 1. Kanunen Yalnızca Şahıs / Serbest Meslek
  'eczane-medikal': SAHIS_ONLY_ECZANE,
  'hukuk-burosu': SAHIS_ONLY_HUKUK,

  // 2. Kanunen / Regülasyon Gereği Yalnızca Limited veya Anonim (Şahıs Pasif)
  'turizm-seyahat-acentesi': CORPORATE_ONLY('1618 sayılı TÜRSAB Kanunu gereği Ltd. veya A.Ş. şarttır.'),
  'sigorta-acentesi': CORPORATE_ONLY('SEDDK levha ve sermaye şartları nedeniyle Ltd. veya A.Ş. uygundur.'),
  'oto-ekspertiz': CORPORATE_ONLY('TSE HYB ve hukuki sorumluluk nedeniyle Ltd. veya A.Ş. uygundur.'),
  'kuyumcu-sarraf': CORPORATE_ONLY('Yüksek emtia hacmi ve MASAK yükümlülüğü için Ltd. veya A.Ş. gerekir.'),
  'surucu-kursu': CORPORATE_ONLY('MEB MTSK ruhsatı ve filo yükümlülüğü için Ltd. veya A.Ş. uygundur.'),
  'kres-gunduz-bakimevi': CORPORATE_ONLY('Kurumsal ruhsat ve yüksek sorumluluk için Ltd. veya A.Ş. uygundur.'),
  'oto-kiralama-rentacar': CORPORATE_ONLY('KABİS ve filo sorumluluğu nedeniyle Ltd. veya A.Ş. uygundur.'),

  // 3. Şahıs veya Limited (Anonim bu ölçek için pasif)
  'muhasebe-smmm': SAHIS_OR_LIMITED('sahis', 'SMMM faaliyetinde Şahıs veya Limited Şirket standarttır.'),
  'psikolojik-danismanlik': SAHIS_OR_LIMITED('sahis', 'Serbest meslek başlangıcı için Şahıs, klinik için Limited önerilir.'),
  'diyetisyen-beslenme-klinigi': SAHIS_OR_LIMITED('sahis', 'Düşük başlangıç gideri için Şahıs, ekip için Limited uygundur.'),
  'cigkofte-subesi': SAHIS_OR_LIMITED('sahis', 'Hızlı kuruluş ve düşük vergi yükü için Şahıs önerilir.'),
  'waffle-cikolata': SAHIS_OR_LIMITED('sahis', 'Tek şubeli başlangıç için Şahıs, çoklu şube için Limited uygundur.'),
  'bubble-tea-bar': SAHIS_OR_LIMITED('sahis', 'Kiosk/butik başlangıç için Şahıs, şubeleşme için Limited uygundur.'),
  'dondurma-gelato': SAHIS_OR_LIMITED('sahis', 'Butik imalat için Şahıs, çoklu şube için Limited uygundur.'),
  'yeni-nesil-berber': SAHIS_OR_LIMITED('sahis', 'Esnaf/Şahıs kuruluşu en hızlı ve ekonomik seçenektir.'),
  'nail-art-protez-tirnak': SAHIS_OR_LIMITED('sahis', 'Stüdyo başlangıcı için Şahıs, büyümede Limited önerilir.'),
  'cilingir-anahtar': SAHIS_OR_LIMITED('sahis', 'Esnaf odası ve Şahıs işletmesi en uygun yapıdır.'),
  'kuru-temizleme': SAHIS_OR_LIMITED('sahis', 'Tek şube için Şahıs, kurumsal anlaşmalar için Limited uygundur.'),
  'cicekci-botanik': SAHIS_OR_LIMITED('sahis', 'Düşük sabit maliyet için Şahıs, kurumsal satış için Limited uygundur.'),
  'kirtasiye-kitap': SAHIS_OR_LIMITED('sahis', 'Perakende başlangıcı için Şahıs, ihale/B2B için Limited uygundur.'),
  'telefon-aksesuar': SAHIS_OR_LIMITED('sahis', 'Hızlı başlangıç için Şahıs, yüksek ciroda Limited önerilir.'),
  'petshop-urunleri': SAHIS_OR_LIMITED('sahis', 'Tek mağaza için Şahıs, e-ticaret büyümesinde Limited uygundur.'),
  'pilates-yoga': SAHIS_OR_LIMITED('sahis', 'Stüdyo açılışında Şahıs, çoklu eğitmende Limited uygundur.'),
  'oto-yikama': SAHIS_OR_LIMITED('sahis', 'Hızlı kurulum için Şahıs, filo anlaşmalarında Limited uygundur.'),
  'lastik-servisi': SAHIS_OR_LIMITED('limited', 'Yüksek ekipman ve stok tutarı nedeniyle Limited önerilir.'),
  'corbaci-paca': SAHIS_OR_LIMITED('sahis', 'Tek şube için Şahıs, yüksek ciroda Limited avantajlıdır.'),
  'kahvalti-borek-salonu': SAHIS_OR_LIMITED('sahis', 'İlk şube için Şahıs, şubeleşme hedefinde Limited uygundur.'),
  'butik-burger': SAHIS_OR_LIMITED('limited', 'Markalaşma ve yüksek ciro beklentisi için Limited önerilir.'),
  'parti-cocuk-oyun-evi': SAHIS_OR_LIMITED('limited', 'Sorumluluk sınırı nedeniyle Limited Şirket önerilir.'),

  // 4. Üç Şirket Türüne de Uygun (En Uygun Önerilen Belirtili)
  'kafe-kahve': ALL_ALLOWED('limited', 'Yüksek ciro ve franchise/yatırım potansiyeli için Limited önerilir.'),
  'restoran-lokanta': ALL_ALLOWED('limited', 'Personel ve ciro hacmi nedeniyle Limited Şirket önerilir.'),
  'market-bakkal': ALL_ALLOWED('limited', 'Yüksek stok/tedarik hacmi nedeniyle Limited Şirket önerilir.'),
  'donerci-kebapci': ALL_ALLOWED('limited', 'Yüksek günlük ciro ve şubeleşme için Limited önerilir.'),
  'kuafor-guzellik': ALL_ALLOWED('limited', 'Ekip ve cihaz yatırımı nedeniyle Limited Şirket önerilir.'),
  'emlak-gayrimenkul': ALL_ALLOWED('sahis', 'Bireysel ofis için Şahıs, ekip/franchise için Limited uygundur.'),
  'butik-giyim': ALL_ALLOWED('sahis', 'İlk mağaza için Şahıs, marka/e-ticaret ölçeğinde Limited uygundur.'),
  'firin-unlu-mamuller': ALL_ALLOWED('limited', 'İmalathane ve personel ölçeği nedeniyle Limited önerilir.'),
  'tatlici-pastane': ALL_ALLOWED('limited', 'Üretim ve şubeleşme potansiyeli için Limited önerilir.'),
  'guzellik-lazer-merkezi': ALL_ALLOWED('limited', 'Cihaz yatırımı ve yasal sorumluluk için Limited önerilir.'),
  'dis-klinigi': ALL_ALLOWED('limited', 'Poliklinik ruhsatı ve ortaklık yapısı için Limited önerilir.'),
  'veteriner-klinigi': ALL_ALLOWED('limited', 'Klinik/hastane yatırımı ve ekip yapısı için Limited önerilir.'),
  'optik-magazasi': ALL_ALLOWED('limited', 'SGK anlaşması ve yüksek stok değeri için Limited önerilir.'),
  'yazilim-ajans': ALL_ALLOWED('limited', 'Kurumsal B2B faturalama ve yatırım için Limited veya A.Ş. önerilir.'),
  'dijital-pazarlama-ajansi': ALL_ALLOWED('sahis', 'Tek kurucu için Şahıs, kurumsal ajans büyümesinde Limited önerilir.'),
  'lojistik-kurye': ALL_ALLOWED('limited', 'K1/P1 yetki belgeleri ve filo yapısı için Limited önerilir.'),
  'mimarlik-muhendislik': ALL_ALLOWED('limited', 'Proje sorumluluğu ve kurumsal ihaleler için Limited önerilir.'),
  'nalbur-yapi-market': ALL_ALLOWED('limited', 'Yüksek emtia hacmi ve B2B satış için Limited önerilir.'),
  'zuccaciye-ev-esyalari': ALL_ALLOWED('limited', 'Stok büyüklüğü ve tedarik koşulları için Limited önerilir.'),
  'mobilya-dekorasyon': ALL_ALLOWED('limited', 'Showroom ve üretim hacmi nedeniyle Limited önerilir.'),
  'dijital-baski-matbaa': ALL_ALLOWED('limited', 'Makine parkuru ve kurumsal müşteriler için Limited önerilir.'),
  'dil-okulu-kurs': ALL_ALLOWED('limited', 'MEB kurumsal ruhsatı ve ekip yapısı için Limited önerilir.'),
  'oto-yedek-parca': ALL_ALLOWED('limited', 'Yüksek stok ve B2B servis tedariki için Limited önerilir.'),
  'oto-tamir-mekanik': ALL_ALLOWED('limited', 'Kasko/servis anlaşmaları ve sorumluluk için Limited önerilir.'),
};

const DEFAULT_SECTOR_RULE: SectorCompanyRule = {
  allowed: ['sahis', 'limited', 'anonim'],
  recommended: 'limited',
  reason: 'Genel ticari faaliyetler için Limited Şirket önerilir.',
};

export function resolveSectorCompanyRules(sectorId: string): SectorCompanyRule {
  return SECTOR_COMPANY_RULES[sectorId] ?? DEFAULT_SECTOR_RULE;
}

export function getCompanyEntityConfig(type: CompanyEntityType = 'limited'): CompanyEntityConfig {
  return COMPANY_ENTITY_OPTIONS.find((item) => item.id === type) ?? COMPANY_ENTITY_OPTIONS[1];
}

/**
 * Sektörel özel sermaye şartı ile TTK şirket türü taban sermayesini birleştirir.
 * Şahıs şirketinde standart 50.000 ₺ Limited tabanı sıfırlanır; özel regüle sektör tabanları (>50.000 ₺) korunur.
 */
export function resolveEffectiveStatutoryCapital(
  sectorStatutoryCapital: number,
  companyType: CompanyEntityType = 'limited',
): number {
  const cfg = getCompanyEntityConfig(companyType);
  if (companyType === 'sahis') {
    return sectorStatutoryCapital > 50000 ? sectorStatutoryCapital : 0;
  }
  return Math.max(sectorStatutoryCapital || 0, cfg.minStatutoryCapital);
}
