/**
 * GİRİŞİMBEE - SEKTÖRE GÖRE DİNAMİK PERSONEL ve KADRO HAVUZU
 * 
 * Bu havuz, şablonda önceden önerilen personellerin dışında kullanıcının
 * combobox üzerinden işletmesine uygun ek personeller (Satış Danışmanı, Kasiyer,
 * Temizlik Görevlisi, Garson, Barista, vb.) seçebilmesini sağlar.
 */

import { SetupStaffRole } from '../types/business-setup.types';

export interface PoolStaffRole {
  role: string;
  categoryGroup: 'all' | 'Yeme - İçme' | 'Perakende ve Mağazacılık' | 'Perakende ve Zanaat' | 'Finans ve Hizmet' | 'Kişisel Bakım ve Sağlık';
  sectorIds?: string[];
  avgSalary: number; // 2026 Net Maaş (₺)
  description: string;
}

export const AVAILABLE_STAFF_ROLES_POOL: PoolStaffRole[] = [
  // ==========================================
  // 1. GENEL DESTEK ve OPERASYON (HER SEKTÖRDE GEÇERLİ)
  // ==========================================
  {
    role: 'Temizlik ve Hijyen Görevlisi',
    categoryGroup: 'all',
    avgSalary: 28000,
    description: 'İşletme genel temizliği, hijyen standartları ve düzeni',
  },
  {
    role: 'Kasiyer ve Kasa Sorumlusu',
    categoryGroup: 'all',
    avgSalary: 30000,
    description: 'Nakit/kredi kartı tahsilatı, POS gün sonu ve faturalandırma',
  },
  {
    role: 'Satış Danışmanı ve Müşteri Karşılama',
    categoryGroup: 'all',
    avgSalary: 32000,
    description: 'Ürün/hizmet tanıtımı, danışmanlık ve sıcak satış',
  },
  {
    role: 'Ön Muhasebe ve Ofis Asistanı',
    categoryGroup: 'all',
    avgSalary: 34000,
    description: 'Fatura giriş-çıkışları, cari mutabakat ve telefon trafiği',
  },
  {
    role: 'Depo, Sayım ve Sevkiyat Görevlisi',
    categoryGroup: 'all',
    avgSalary: 30000,
    description: 'Mal kabul, stok sayımı, raf düzeni ve koli hazırlığı',
  },
  {
    role: 'Sosyal Medya ve İçerik Uzmanı',
    categoryGroup: 'all',
    avgSalary: 36000,
    description: 'Instagram/TikTok çekimleri, müşteri mesajları ve reklam yönetimi',
  },
  {
    role: 'Güvenlik Görevlisi',
    categoryGroup: 'all',
    avgSalary: 32000,
    description: 'Giriş-çıkış kontrolü, mağaza içi güvenlik ve gözetim',
  },

  // ==========================================
  // 2. YEME - İÇME ve GASTRONOMİ ROLLERİ
  // ==========================================
  {
    role: 'Garson / Servis Elemanı',
    categoryGroup: 'Yeme - İçme',
    avgSalary: 29000,
    description: 'Masa siparişi, salon servisi ve müşteri memnuniyeti',
  },
  {
    role: 'Komi / Servis Yardımcısı',
    categoryGroup: 'Yeme - İçme',
    avgSalary: 28000,
    description: 'Masa toplama, servis hazırlığı ve su/ekmek servisi',
  },
  {
    role: 'Barista ve İçecek Hazırlayıcı',
    categoryGroup: 'Yeme - İçme',
    avgSalary: 32000,
    description: 'Espresso bazlı sıcak/soğuk kahveler ve özel içecek reçeteleri',
  },
  {
    role: 'Mutfak Yardımcısı ve Bulaşıkhane',
    categoryGroup: 'Yeme - İçme',
    avgSalary: 28000,
    description: 'Sebze/malzeme hazırlığı ve endüstriyel bulaşık operasyonu',
  },
  {
    role: 'Motorlu Kurye / Paket Servis',
    categoryGroup: 'Yeme - İçme',
    avgSalary: 33000,
    description: 'Yemek/içecek siparişlerinin hızlı ve sıcak teslimatı',
  },
  {
    role: 'Şef Yardımcısı ve Izgara Kalfası',
    categoryGroup: 'Yeme - İçme',
    avgSalary: 35000,
    description: 'Pişirme istasyonu, ızgara yönetimi ve porsiyon kontrolü',
  },
  {
    role: 'Tatlı ve Waffle Hazırlama Personeli',
    categoryGroup: 'Yeme - İçme',
    avgSalary: 30000,
    description: 'Hamur ve tatlı porsiyonlama, sunum ve süsleme',
  },

  // ==========================================
  // 3. PERAKENDE ve MAĞAZACILIK ROLLERİ
  // ==========================================
  {
    role: 'Reyon Görevlisi ve Raf Düzenleyici',
    categoryGroup: 'Perakende ve Mağazacılık',
    avgSalary: 29000,
    description: 'Ürün dizilimi, etiket kontrolü ve reyon doluluğu',
  },
  {
    role: 'Mağaza Müdür Yardımcısı',
    categoryGroup: 'Perakende ve Mağazacılık',
    avgSalary: 42000,
    description: 'Vardiya planlama, kasa açılış-kapanış ve personel yönetimi',
  },
  {
    role: 'E-Ticaret ve Kargo Paketleme Elemanı',
    categoryGroup: 'Perakende ve Mağazacılık',
    avgSalary: 29000,
    description: 'Pazaryeri siparişlerinin toplanması, faturalanması ve kargolanması',
  },
  {
    role: 'Vitrin ve Görsel Tasarım Sorumlusu',
    categoryGroup: 'Perakende ve Mağazacılık',
    avgSalary: 33000,
    description: 'Manken giydirme, vitrin dekoru ve kampanya panoları',
  },

  // ==========================================
  // 4. KİŞİSEL BAKIM ve SAĞLIK ROLLERİ
  // ==========================================
  {
    role: 'Danışma, Randevu ve Karşılama Sekreteri',
    categoryGroup: 'Kişisel Bakım ve Sağlık',
    avgSalary: 30000,
    description: 'Telefon randevu yönetimi, danışan karşılama ve hasta kaydı',
  },
  {
    role: 'Kalfa ve Sterilizasyon Asistanı',
    categoryGroup: 'Kişisel Bakım ve Sağlık',
    avgSalary: 29000,
    description: 'Ekipman dezenfeksiyonu, salon hijyeni ve malzeme hazırlığı',
  },
  {
    role: 'Manikür / Pedikür ve Tırnak Teknikeri',
    categoryGroup: 'Kişisel Bakım ve Sağlık',
    avgSalary: 33000,
    description: 'El-ayak bakımı, protez tırnak ve kalıcı oje uygulamaları',
  },
  {
    role: 'Masör / Masöz ve Spa Terapisti',
    categoryGroup: 'Kişisel Bakım ve Sağlık',
    avgSalary: 35000,
    description: 'Klasik/medikal masaj ve aromaterapi seansları',
  },
  {
    role: 'Stüdyo Asistanı ve Üye İlişkileri',
    categoryGroup: 'Kişisel Bakım ve Sağlık',
    avgSalary: 29000,
    description: 'Ders rezervasyonları, üyelik kayıtları ve mat/alet hazırlığı',
  },

  // ==========================================
  // 5. FİNANS, DİJİTAL ve HİZMET ROLLERİ
  // ==========================================
  {
    role: 'Yönetici Asistanı ve Sekreter',
    categoryGroup: 'Finans ve Hizmet',
    avgSalary: 33000,
    description: 'Yönetici ajanda takibi, toplantı tutanakları ve yazışmalar',
  },
  {
    role: 'Müşteri Temsilcisi ve Destek Personeli',
    categoryGroup: 'Finans ve Hizmet',
    avgSalary: 31000,
    description: 'Gelen çağrı ve e-posta taleplerinin yanıtlanması',
  },
  {
    role: 'Saha Satış ve Kurumsal Ziyaret Temsilcisi',
    categoryGroup: 'Finans ve Hizmet',
    avgSalary: 35000,
    description: 'B2B müşteri ziyaretleri, teklif sunumu ve sözleşme kapama',
  },
  {
    role: 'Junior Grafik Tasarımcı / Asistan',
    categoryGroup: 'Finans ve Hizmet',
    avgSalary: 33000,
    description: 'Banner, broşür, sunum ve temel grafik revizyonları',
  },

  // ==========================================
  // 6. ZANAAT, TAMİR ve TEKNİK ROLLER
  // ==========================================
  {
    role: 'Usta Yardımcısı ve Çırak',
    categoryGroup: 'Perakende ve Zanaat',
    avgSalary: 28000,
    description: 'Alet ve malzeme temini, montaj desteği ve işyeri düzeni',
  },
  {
    role: 'Yıkama ve Detaylı Temizlik Elemanı',
    categoryGroup: 'Perakende ve Zanaat',
    avgSalary: 29000,
    description: 'İç-dış araç yıkama, pasta-cila ve detaylı kuaför desteği',
  },
  {
    role: 'Saha Teknik Servis Elemanı',
    categoryGroup: 'Perakende ve Zanaat',
    avgSalary: 34000,
    description: 'Müşteri adresinde montaj, servis ve arıza tespiti',
  },
  {
    role: 'Konsol Teknik Destek ve Turnuva Sorumlusu',
    categoryGroup: 'Finans ve Hizmet',
    sectorIds: ['playstation-kafe'],
    avgSalary: 32000,
    description: 'Konsol güncellemeleri, oyun kollarının bakımı ve haftalık e-spor/konsol turnuva yönetimi.'
  },
  {
    role: 'Oyun Kafe Kasiyeri ve Müşteri Karşılama',
    categoryGroup: 'Finans ve Hizmet',
    sectorIds: ['playstation-kafe'],
    avgSalary: 29000,
    description: 'Masa açılış-kapanış otomasyonu, adisyon takibi ve müşteri karşılama.'
  },
];

/**
 * Seçili sektöre göre uygun personel havuzunu filtreler.
 * Zaten kadroda bulunan personeller elenir.
 */
export function getSelectableStaffRolesForSector(
  categoryGroup: string,
  currentStaffList: SetupStaffRole[]
): PoolStaffRole[] {
  const existingRoleNames = new Set(currentStaffList.map((s) => s.role.trim().toLowerCase()));

  // 1. Sektöre özel roller (aynı kategori grubundakiler)
  const sectorRoles = AVAILABLE_STAFF_ROLES_POOL.filter(
    (item) => item.categoryGroup === categoryGroup && !existingRoleNames.has(item.role.toLowerCase())
  );

  // 2. Genel roller (Temizlik, Kasiyer, Satış Danışmanı, vb.)
  const universalRoles = AVAILABLE_STAFF_ROLES_POOL.filter(
    (item) => item.categoryGroup === 'all' && !existingRoleNames.has(item.role.toLowerCase())
  );

  return [...sectorRoles, ...universalRoles];
}
