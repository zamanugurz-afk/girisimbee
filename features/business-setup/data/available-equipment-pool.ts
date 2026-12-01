/**
 * GİRİŞİMBEE - SEKTÖRE GÖRE DİNAMİK DEMİRBAŞ & EKİPMAN HAVUZU
 * 
 * Bu havuz, şablonda önceden tanımlı zorunlu/temel demirbaşların dışında kullanıcının
 * işletmesine uygun ek ekipmanları (POS cihazı, kamera, klima, jeneratör, espresso makinesi,
 * çalışma masası, kuaför koltuğu, vitrin vb.) çoklu seçimle (multi-select) ekleyebilmesini sağlar.
 */

import { SetupEquipmentCategory, SetupEquipment } from '../types/business-setup.types';

export interface PoolEquipmentItem {
  id: string;
  name: string;
  categoryGroup: 'all' | 'Yeme - İçme' | 'Perakende ve Mağazacılık' | 'Perakende ve Zanaat' | 'Finans ve Hizmet' | 'Kişisel Bakım ve Sağlık';
  category: SetupEquipmentCategory;
  unitCost: number; // 2026 Piyasa Birim Bedeli (₺)
  unitLabel: string;
  description: string;
  badge?: string;
}

export const AVAILABLE_EQUIPMENT_POOL: PoolEquipmentItem[] = [
  // ==========================================
  // 1. GENEL TİCARİ, BİLİŞİM, GÜVENLİK & İKLİMLENDİRME (HER SEKTÖRDE GEÇERLİ)
  // ==========================================
  {
    id: 'eq-pool-pos-terminal',
    name: 'Dokunmatik POS Terminali ve Barkod Okuyucu',
    categoryGroup: 'all',
    category: 'core_tech',
    unitCost: 19500,
    unitLabel: 'Set',
    description: 'Hızlı satış, adisyon/fiş ve temassız banka entegrasyonlu kasa donanımı',
    badge: 'Kasa ve POS',
  },
  {
    id: 'eq-pool-thermal-printer',
    name: 'Termal Fiş ve Adisyon / Barkod Etiket Yazıcı',
    categoryGroup: 'all',
    category: 'core_tech',
    unitCost: 6500,
    unitLabel: 'Adet',
    description: '80mm yüksek hızlı termal fiş, etiket ve sipariş yazdırma ünitesi',
    badge: 'Kasa ve POS',
  },
  {
    id: 'eq-pool-steel-safe',
    name: 'Kilitli Çelik Para ve Kıymetli Evrak Kasası',
    categoryGroup: 'all',
    category: 'core_tech',
    unitCost: 16500,
    unitLabel: 'Adet',
    description: 'Yangına ve mekanik darbelere dayanıklı elektronik şifreli çelik kasa',
    badge: 'Güvenlik',
  },
  {
    id: 'eq-pool-cctv-system',
    name: '8 Kameralı Gece Görüşlü 4K CCTV Güvenlik Seti + NVR',
    categoryGroup: 'all',
    category: 'core_tech',
    unitCost: 22000,
    unitLabel: 'Set',
    description: 'Mobil izleme, 30 günlük kayıt yedekleme ve gece görüşlü güvenlik sistemi',
    badge: 'Güvenlik',
  },
  {
    id: 'eq-pool-money-counter',
    name: 'Otomatik Sahte Para Tespit ve Karışık Para Sayma Makinesi',
    categoryGroup: 'all',
    category: 'core_tech',
    unitCost: 14000,
    unitLabel: 'Adet',
    description: 'TL, USD ve EUR sahte tespiti ve toplam kupür sayım cihazı',
    badge: 'Finans',
  },
  {
    id: 'eq-pool-ups-power',
    name: 'Kesintisiz Güç Kaynağı (Online 3 kVA UPS)',
    categoryGroup: 'all',
    category: 'core_tech',
    unitCost: 16500,
    unitLabel: 'Adet',
    description: 'Elektrik dalgalanması ve kesintide sistemleri kesintisiz çalıştıran güç ünitesi',
    badge: 'Altyapı',
  },
  {
    id: 'eq-pool-generator',
    name: 'Otomatik Transfer Panolu 8.5 kVA Jeneratör',
    categoryGroup: 'all',
    category: 'machinery',
    unitCost: 42000,
    unitLabel: 'Adet',
    description: 'Şebeke kesintisinde otomatik devreye giren ticari güç jeneratörü',
    badge: 'Altyapı',
  },
  {
    id: 'eq-pool-inverter-ac',
    name: 'İnverter Split Klima (18.000 BTU A+++)',
    categoryGroup: 'all',
    category: 'appliances',
    unitCost: 29500,
    unitLabel: 'Adet',
    description: 'Düşük tüketimli, sessiz ısıtma ve soğutma sağlayan kurumsal iklimlendirme',
    badge: 'İklimlendirme',
  },
  {
    id: 'eq-pool-air-curtain',
    name: 'Giriş Kapısı Otomatik Hava Perdesi (120 cm)',
    categoryGroup: 'all',
    category: 'appliances',
    unitCost: 15000,
    unitLabel: 'Adet',
    description: 'Girişte toz, sinek, koku ve mekan ısısını koruyan yüksek debili hava perdesi',
    badge: 'İklimlendirme',
  },
  {
    id: 'eq-pool-sound-system',
    name: 'Bluetooth ve Tavan Tipi Mağaza Ambiyans Ses Sistemi',
    categoryGroup: 'all',
    category: 'core_tech',
    unitCost: 14000,
    unitLabel: 'Set',
    description: '4 adet tavan gömme hoparlör, amfi ve kablosuz müzik kontrol ünitesi',
    badge: 'Ambiyans',
  },
  {
    id: 'eq-pool-signage-board',
    name: 'Işıklı Pleksi Kutu Harf Tabela ve Dış Cephe Giydirme',
    categoryGroup: 'all',
    category: 'furniture',
    unitCost: 24000,
    unitLabel: 'Set',
    description: 'Belediye reklam yönetmeliğine uygun LED aydınlatmalı kurumsal dış tabela',
    badge: 'Görsel / Tabela',
  },
  {
    id: 'eq-pool-water-dispenser',
    name: 'Arıtmalı Sıcak-Soğuk Su Sebili',
    categoryGroup: 'all',
    category: 'appliances',
    unitCost: 6800,
    unitLabel: 'Adet',
    description: 'Doğrudan su şebekesine bağlı filtreli ve hijyenik içme suyu istasyonu',
    badge: 'Ofis / İkram',
  },

  // ==========================================
  // 2. YEME - İÇME ve KAFE ve RESTORAN EKİPMANLARI
  // ==========================================
  {
    id: 'eq-pool-espresso-machine',
    name: 'Çift Gruplu Yarı Otomatik İtalyan Espresso Makinesi',
    categoryGroup: 'Yeme - İçme',
    category: 'machinery',
    unitCost: 78000,
    unitLabel: 'Set',
    description: 'Yüksek buhar basınçlı, çift boylerli profesyonel bar makinesi',
    badge: 'Bar / Barista',
  },
  {
    id: 'eq-pool-coffee-grinder',
    name: 'Endüstriyel On-Demand Kahve Değirmeni',
    categoryGroup: 'Yeme - İçme',
    category: 'machinery',
    unitCost: 24000,
    unitLabel: 'Adet',
    description: 'Mikrometrik öğütme ayarlı, dokunmatik ekranlı porsiyonlama değirmeni',
    badge: 'Bar / Barista',
  },
  {
    id: 'eq-pool-deep-freezer',
    name: 'Sanayi Tipi Çift Kapaklı Paslanmaz Derin Dondurucu',
    categoryGroup: 'Yeme - İçme',
    category: 'appliances',
    unitCost: 46000,
    unitLabel: 'Adet',
    description: '-18°C / -22°C derin dondurucu, HACCP gıda koruma sertifikalı',
    badge: 'Mutfak',
  },
  {
    id: 'eq-pool-dishwasher-comm',
    name: 'Endüstriyel Bulaşık Yıkama Makinesi (Giyotin / Tezgah Altı)',
    categoryGroup: 'Yeme - İçme',
    category: 'appliances',
    unitCost: 38000,
    unitLabel: 'Adet',
    description: '90 saniyelik yıkama programı, parlatıcı ve deterjan dozaj pompalı',
    badge: 'Mutfak ve Hijyen',
  },
  {
    id: 'eq-pool-prep-counter',
    name: 'Paslanmaz Çelik Hazırlık Tezgahı ve Eviye Ünitesi',
    categoryGroup: 'Yeme - İçme',
    category: 'furniture',
    unitCost: 19500,
    unitLabel: 'Takım',
    description: '304 kalite gıda uyumlu çelik tezgah, taban raflı ve eviyeli',
    badge: 'Mutfak',
  },
  {
    id: 'eq-pool-gas-range',
    name: '4 Gözlü Sanayi Tipi Ocak ve Statik Fırın',
    categoryGroup: 'Yeme - İçme',
    category: 'machinery',
    unitCost: 34000,
    unitLabel: 'Adet',
    description: 'Emniyet ventilli, doğalgaz/LPG uyumlu profesyonel pişirici',
    badge: 'Pişirme',
  },
  {
    id: 'eq-pool-fryer-double',
    name: 'Endüstriyel Çift Sepetli Fritöz (2x10 Lt)',
    categoryGroup: 'Yeme - İçme',
    category: 'machinery',
    unitCost: 18500,
    unitLabel: 'Adet',
    description: 'Termostat kontrollü, tahliye musluklu paslanmaz kızartma ünitesi',
    badge: 'Pişirme',
  },
  {
    id: 'eq-pool-dining-table-set',
    name: 'Müşteri Masa ve Sandalye Grubu (4 Masa + 16 Sandalye)',
    categoryGroup: 'Yeme - İçme',
    category: 'furniture',
    unitCost: 28000,
    unitLabel: 'Set',
    description: 'Dayanıklı metal ayaklı ahşap masalar ve konforlu döşemeli sandalyeler',
    badge: 'Salon',
  },
  {
    id: 'eq-pool-blender-juicer',
    name: 'Endüstriyel Bar Blender ve Narenciye Sıkma Makinesi',
    categoryGroup: 'Yeme - İçme',
    category: 'appliances',
    unitCost: 14500,
    unitLabel: 'Set',
    description: 'Buz kırma özellikli yüksek devirli blender ve taze meyve presi',
    badge: 'Bar / Barista',
  },

  // ==========================================
  // 3. FİNANS, DANIŞMANLIK ve BİLİŞİM AJANSI EKİPMANLARI
  // ==========================================
  {
    id: 'eq-pool-exec-desk',
    name: 'Lüks Yönetici Makam Masası ve Ergonomik Deri Koltuk Takımı',
    categoryGroup: 'Finans ve Hizmet',
    category: 'furniture',
    unitCost: 26000,
    unitLabel: 'Takım',
    description: 'Yönetici çalışma masası, etajer, sehpa ve deri döner makam koltuğu',
    badge: 'Yönetim',
  },
  {
    id: 'eq-pool-conf-table',
    name: '8 Kişilik Oval Toplantı Masası ve Konferans Sandalyeleri',
    categoryGroup: 'Finans ve Hizmet',
    category: 'furniture',
    unitCost: 32000,
    unitLabel: 'Takım',
    description: 'Priz ve data kutulu kurumsal toplantı masası ve 8 adet krom ayaklı koltuk',
    badge: 'Toplantı',
  },
  {
    id: 'eq-pool-workstation-4',
    name: '4’lü Modüler Personel Çalışma İstasyonu (Workstation)',
    categoryGroup: 'Finans ve Hizmet',
    category: 'furniture',
    unitCost: 28500,
    unitLabel: 'Set',
    description: 'Akustik seperatör panelleri, kablo kanalları ve keson çekmeceli 4 kişilik masa',
    badge: 'Ofis',
  },
  {
    id: 'eq-pool-conf-display',
    name: '4K Ultra HD 65" Sunum ve Video Konferans Ekranı',
    categoryGroup: 'Finans ve Hizmet',
    category: 'core_tech',
    unitCost: 24500,
    unitLabel: 'Adet',
    description: 'Kablosuz ekran yansıtma, HDR sunum ekranı ve duvara montaj kiti',
    badge: 'Teknoloji',
  },
  {
    id: 'eq-pool-network-printer',
    name: 'Renkli Lazer Çok Fonksiyonlu Ağ Yazıcısı ve Tarayıcı (A3/A4)',
    categoryGroup: 'Finans ve Hizmet',
    category: 'core_tech',
    unitCost: 18000,
    unitLabel: 'Adet',
    description: 'Çift taraflı hızlı baskı, otomatik beslemeli tarayıcı ve Wi-Fi desteği',
    badge: 'Ofis',
  },
  {
    id: 'eq-pool-reception-desk',
    name: 'Müşteri Karşılama Bankosu ve Resepsiyon Sehpası',
    categoryGroup: 'Finans ve Hizmet',
    category: 'furniture',
    unitCost: 19000,
    unitLabel: 'Set',
    description: 'Modern LED ışıklı karşılama desk bankosu ve misafir bekleme sehpası',
    badge: 'Giriş',
  },

  // ==========================================
  // 4. KİŞİSEL BAKIM, KUAFÖR, GÜZELLİK ve KLİNİK EKİPMANLARI
  // ==========================================
  {
    id: 'eq-pool-barber-chair',
    name: 'Hidrolik Profesyonel Kuaför / Berber Koltuğu',
    categoryGroup: 'Kişisel Bakım ve Sağlık',
    category: 'furniture',
    unitCost: 18500,
    unitLabel: 'Adet',
    description: 'Yatar mekanizmalı, baş destekli ve hidrolik yükseklik ayarlı lüks koltuk',
    badge: 'Salon',
  },
  {
    id: 'eq-pool-hair-wash-unit',
    name: 'Seramik Başlıklı Masajlı Saç Yıkama Seti',
    categoryGroup: 'Kişisel Bakım ve Sağlık',
    category: 'furniture',
    unitCost: 22000,
    unitLabel: 'Set',
    description: 'Ayarlanabilir seramik lavabo, batarya ve gövdeye entegre masajlı koltuk',
    badge: 'Salon',
  },
  {
    id: 'eq-pool-uv-sterilizer',
    name: 'UV Sterilizasyon ve Alet Dezenfeksiyon Kabini',
    categoryGroup: 'Kişisel Bakım ve Sağlık',
    category: 'appliances',
    unitCost: 9500,
    unitLabel: 'Adet',
    description: 'Makas, jilet, pens ve el aletleri için ultraviyole sterilizasyon cihazı',
    badge: 'Hijyen',
  },
  {
    id: 'eq-pool-exam-bed',
    name: '3 Motorlu Ayarlanabilir Muayene ve Estetik / Sedye Yatağı',
    categoryGroup: 'Kişisel Bakım ve Sağlık',
    category: 'furniture',
    unitCost: 26000,
    unitLabel: 'Adet',
    description: 'Kumandalı sırt ve ayak kaldırma mekanizmalı profesyonel bakım sedyesi',
    badge: 'Klinik / Bakım',
  },
  {
    id: 'eq-pool-magnifying-lamp',
    name: 'LED Işıklı Ayaklı Büyüteçli Cilt Bakım Lambası (Lup)',
    categoryGroup: 'Kişisel Bakım ve Sağlık',
    category: 'core_tech',
    unitCost: 7500,
    unitLabel: 'Adet',
    description: 'Kademeli parlaklık ayarlı, 5X büyütmeli hareketli medikal inceleme lambası',
    badge: 'Klinik / Bakım',
  },
  {
    id: 'eq-pool-towel-warmer',
    name: 'Sıcak Havlu Dolabı ve Buharlı Sterilizatör',
    categoryGroup: 'Kişisel Bakım ve Sağlık',
    category: 'appliances',
    unitCost: 8500,
    unitLabel: 'Adet',
    description: 'Sürekli sıcak ve steril havlu sağlayan UV lambalı paslanmaz kabin',
    badge: 'Konfor',
  },

  // ==========================================
  // 5. PERAKENDE, ZANAAT, BUTİK ve MAĞAZA EKİPMANLARI
  // ==========================================
  {
    id: 'eq-pool-rfid-gates',
    name: 'Akusto-Manyetik Mağaza Ürün Koruma Kapı Anteni (AM Çift)',
    categoryGroup: 'Perakende ve Mağazacılık',
    category: 'core_tech',
    unitCost: 24000,
    unitLabel: 'Set',
    description: 'Ürün alarmlarını algılayan, hırsızlık önleyici sesli ve ışıklı kapı kiti',
    badge: 'Güvenlik',
  },
  {
    id: 'eq-pool-barcode-scale',
    name: 'Fiyat Hesaplamalı Barkodlu Terazi (30 kg)',
    categoryGroup: 'Perakende ve Mağazacılık',
    category: 'core_tech',
    unitCost: 18000,
    unitLabel: 'Adet',
    description: 'Etiket ve barkod basabilen, çift taraflı LED ekranlı onaylı tartım aleti',
    badge: 'Tartım ve Satış',
  },
  {
    id: 'eq-pool-wall-shelves',
    name: 'Modüler Mağaza Duvar Rafı ve Askılık Stand Seti (3 Modül)',
    categoryGroup: 'Perakende ve Mağazacılık',
    category: 'furniture',
    unitCost: 22500,
    unitLabel: 'Set',
    description: 'Yüksek taşıma kapasiteli, delikli sac ve ahşap raflı duvara monte teşhir ünitesi',
    badge: 'Teşhir',
  },
  {
    id: 'eq-pool-fitting-room',
    name: 'Kumaş Perdelik Ahşap Müşteri Soyunma Kabini ve Boy Aynası',
    categoryGroup: 'Perakende ve Mağazacılık',
    category: 'furniture',
    unitCost: 8500,
    unitLabel: 'Set',
    description: 'Akustik perde, ahşap bölme kabin, askılık ve çerçeveli tam boy ayna',
    badge: 'Müşteri',
  },
  {
    id: 'eq-pool-glass-showcase',
    name: 'Kilitli Cam Teşhir Vitrini ve LED Aydınlatma Dolabı',
    categoryGroup: 'Perakende ve Mağazacılık',
    category: 'furniture',
    unitCost: 16500,
    unitLabel: 'Adet',
    description: 'Temperli camlı, anahtarlı kilitli ve spot aydınlatmalı değerli ürün vitrini',
    badge: 'Teşhir',
  },

  // ==========================================
  // 6. ZANAAT, OTO BAKIM ve ATÖLYE EKİPMANLARI
  // ==========================================
  {
    id: 'eq-pool-air-compressor',
    name: 'Sanayi Tipi Sessiz Hava Kompresörü (100 Lt / 8 Bar)',
    categoryGroup: 'Perakende ve Zanaat',
    category: 'machinery',
    unitCost: 23500,
    unitLabel: 'Adet',
    description: 'Basınçlı hava tabancası, lastik şişirme ve pnömatik alet besleme kompresörü',
    badge: 'Atölye',
  },
  {
    id: 'eq-pool-tool-cabinet',
    name: '7 Çekmeceli Kilitli Mobil Takım Arabası ve Avadanlık Seti',
    categoryGroup: 'Perakende ve Zanaat',
    category: 'furniture',
    unitCost: 19500,
    unitLabel: 'Takım',
    description: 'Rulmanlı çekmeceler, kilitli tekerlekler ve endüstriyel anahtar takımı',
    badge: 'Atölye',
  },
  {
    id: 'eq-pool-heavy-workbench',
    name: 'Ağır Hizmet Mengene Monteli Çelik Çalışma Tezgahı',
    categoryGroup: 'Perakende ve Zanaat',
    category: 'furniture',
    unitCost: 17500,
    unitLabel: 'Adet',
    description: 'Darbe emici tabla, dövme çelik döner mengene ve çekmeceli takım dolabı',
    badge: 'Atölye',
  },
  {
    id: 'eq-pool-pressure-washer',
    name: 'Endüstriyel Sıcak-Soğuk Yüksek Basınçlı Yıkama Makinesi (200 Bar)',
    categoryGroup: 'Perakende ve Zanaat',
    category: 'machinery',
    unitCost: 31000,
    unitLabel: 'Adet',
    description: 'Tetikten durdurmalı, deterjan tanklı ve seramik pistonlu yıkama pompası',
    badge: 'Yıkama / Servis',
  },
  {
    id: 'ps_extra_controllers',
    name: 'Ekstra Sony DualSense Kablosuz Oyun Kolu ve Hızlı Şarj İstasyonu',
    categoryGroup: 'Finans ve Hizmet',
    category: 'core_tech',
    unitCost: 4800,
    unitLabel: 'Set',
    description: '4 kişilik FIFA/PES/NBA maçları için ek DualSense kol ve ikili şarj standı.',
    badge: 'Popüler Ekipman'
  },
  {
    id: 'ps_vr2_headset',
    name: 'PlayStation VR2 Sanal Gerçeklik Başlığı ve Sense Kontrolcü Seti',
    categoryGroup: 'Finans ve Hizmet',
    category: 'core_tech',
    unitCost: 32000,
    unitLabel: 'Set',
    description: 'VIP oyun odaları için 4K HDR OLED sanal gerçeklik başlığı.',
    badge: 'VIP Donanım'
  },
  {
    id: 'racing_wheel_cockpit',
    name: 'Logitech G29/G923 Direksiyon Seti ve Yarış Koltuğu Kokpiti',
    categoryGroup: 'Finans ve Hizmet',
    category: 'core_tech',
    unitCost: 26500,
    unitLabel: 'Takım',
    description: 'Gran Turismo ve F1 simülasyonları için vitesli direksiyon ve metal kokpit.',
    badge: 'Simülatör'
  },
];

/**
 * Seçili sektöre göre uygun demirbaş ve ekipman havuzunu filtreler.
 * Zaten ekipman parkurunda bulunan ekipmanlar elenir.
 */
export function getSelectableEquipmentForSector(
  categoryGroup: string,
  currentEquipmentList: Array<{ name: string }>
): PoolEquipmentItem[] {
  const existingNames = new Set(
    currentEquipmentList.map((e) => e.name.trim().toLowerCase())
  );

  // 1. Sektöre özel ekipmanlar (aynı kategori grubundakiler)
  const sectorEquipments = AVAILABLE_EQUIPMENT_POOL.filter(
    (item) => item.categoryGroup === categoryGroup && !existingNames.has(item.name.toLowerCase())
  );

  // 2. Genel ticari ekipmanlar (her sektörde geçerli olanlar)
  const universalEquipments = AVAILABLE_EQUIPMENT_POOL.filter(
    (item) => item.categoryGroup === 'all' && !existingNames.has(item.name.toLowerCase())
  );

  return [...sectorEquipments, ...universalEquipments];
}
