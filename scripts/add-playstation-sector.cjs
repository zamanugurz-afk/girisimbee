const fs = require('fs');
const path = require('path');

console.log('Adding PlayStation Cafe & Oyun Salonu to Girişimbee...');

// 1. BUSINESS_TEMPLATES in features/business-setup/data/business-setup-templates.ts
const bstPath = path.join(__dirname, '../features/business-setup/data/business-setup-templates.ts');
let bstContent = fs.readFileSync(bstPath, 'utf8');

const playstationTemplate = `  'playstation-kafe': {
    id: 'playstation-kafe',
    name: 'PlayStation Cafe & Oyun Salonu',
    emoji: '🎮',
    categoryGroup: 'Finans & Hizmet',
    defaultM2: 100,
    fitoutCostPerM2: 3400,
    legalBasis: 'İşyeri Açma ve Çalışma Ruhsatlarına İlişkin Yönetmelik (Umuma Açık İstirahat ve Eğlence Yerleri) & Emniyet İzin Şartı',
    statutoryCapital: 50000,
    mandatoryLegalItems: [
      {
        name: 'İlçe Belediyesi Umuma Açık İstirahat ve Eğlence Yeri Ruhsatı',
        cost: 24000,
        description: 'Oyun ve konsol salonu işletme ruhsat harcı'
      },
      {
        name: 'İtfaiye Yangın Güvenliği & Acil Tahliye Raporu',
        cost: 11500,
        description: 'Eğlence mekanları yangın ve acil kaçış onayı'
      },
      {
        name: 'İlçe Emniyet Müdürlüğü Güvenlik Soruşturması & Mesafe Krokisi',
        cost: 6500,
        description: 'Okul ve yurtlara 100m mesafe şartı uygunluk tespiti'
      },
      {
        name: 'Esnaf / Ticaret Odası Kayıt & Ustalık/İşletici Belgesi',
        cost: 8500,
        description: 'Mesleki oda kayıt ve sicil tasdiki'
      }
    ],
    equipments: [
      {
        id: 'fire_ext',
        name: 'Yangın Söndürme Tüpleri (6kg ABC) & Acil Kaçış Yönlendirmesi',
        category: 'mandatory',
        unitCost: 4200,
        defaultQty: 2,
        minQty: 1,
        isLocked: true,
        unitLabel: 'Set',
        scalesWithM2: true,
        m2Ratio: 50,
        regulatoryNote: 'Yangın Yönetmeliği ve umuma açık yerler güvenlik şartı.'
      },
      {
        id: 'ps5_consoles',
        name: 'Sony PlayStation 5 Konsol (1TB Slim) & Çift DualSense Oyun Kolu',
        category: 'core_tech',
        unitCost: 31000,
        defaultQty: 10,
        minQty: 4,
        isLocked: true,
        unitLabel: 'Takım',
        scalesWithM2: true,
        m2Ratio: 10,
        description: '4K 120Hz destekli PS5 konsol ve 2 adet orijinal DualSense kablosuz oyun kolu.'
      },
      {
        id: 'gaming_tvs',
        name: '55" 4K 120Hz Ultra HD HDR Düşük Gecikmeli Gaming Smart TV',
        category: 'core_tech',
        unitCost: 23500,
        defaultQty: 10,
        minQty: 4,
        isLocked: true,
        unitLabel: 'Adet',
        scalesWithM2: true,
        m2Ratio: 10,
        description: 'HDMI 2.1 ve VRR destekli oyun televizyonu.'
      },
      {
        id: 'vip_lounge_sofas',
        name: 'Özel Üretim Konforlu Çift Kişilik Deri/Kumaş Oyuncu Koltuk Grubu',
        category: 'furniture',
        unitCost: 11500,
        defaultQty: 10,
        minQty: 4,
        isLocked: false,
        unitLabel: 'Takım',
        scalesWithM2: true,
        m2Ratio: 10,
        description: 'Uzun süreli oturuma uygun ergonomik terletmez salon koltuğu ve mini sehpa.'
      },
      {
        id: 'cafe_counter',
        name: 'Müşteri Karşılama, Kasa Bankosu & İçecek/Atıştırmalık Satış Tezgahı',
        category: 'furniture',
        unitCost: 21000,
        defaultQty: 1,
        minQty: 1,
        isLocked: false,
        unitLabel: 'Adet'
      },
      {
        id: 'timer_server_pc',
        name: 'Süreli Masa/Oyun Açma-Kapatma Otomasyon Sunucusu & Yönetim Bilgisayarı',
        category: 'core_tech',
        unitCost: 28000,
        defaultQty: 1,
        minQty: 1,
        isLocked: false,
        unitLabel: 'Sistem',
        description: 'Oyun kolları ve TV güç rölelerini otomatik kontrol eden ana kasa otomasyon bilgisayarı.'
      },
      {
        id: 'cctv_security',
        name: 'Kör Noktasız 8 Kameralı NVR Güvenlik Kamera ve 30 Gün Kayıt Sistemi',
        category: 'core_tech',
        unitCost: 22000,
        defaultQty: 1,
        minQty: 1,
        isLocked: false,
        unitLabel: 'Set',
        regulatoryNote: 'Emniyet müdürlüğü umuma açık eğlence yerleri zorunlu kamera kaydı şartı.'
      },
      {
        id: 'beverage_cooler',
        name: 'Çift Kapılı Camlı Meşrubat & Enerji İçeceği Teşhir Dolabı',
        category: 'appliances',
        unitCost: 24500,
        defaultQty: 1,
        minQty: 0,
        isLocked: false,
        unitLabel: 'Adet'
      },
      {
        id: 'toast_snack_kit',
        name: 'Sanayi Tipi Tost Makinesi & Çift Hazneli Fritöz',
        category: 'appliances',
        unitCost: 12500,
        defaultQty: 1,
        minQty: 0,
        isLocked: false,
        unitLabel: 'Set'
      },
      {
        id: 'tea_coffee_station',
        name: 'Sanayi Tipi Çay Kazanı & Çekirdek Kahve Otomatı',
        category: 'appliances',
        unitCost: 14000,
        defaultQty: 1,
        minQty: 0,
        isLocked: false,
        unitLabel: 'Set'
      },
      {
        id: 'ac_unit',
        name: 'Yüksek Kapasiteli İnverter Ticari Split Klima (24.000 BTU)',
        category: 'appliances',
        unitCost: 36000,
        defaultQty: 2,
        minQty: 1,
        isLocked: false,
        unitLabel: 'Adet',
        scalesWithM2: true,
        m2Ratio: 50
      },
      {
        id: 'exhaust_ventilation',
        name: 'Yüksek Emiş Güçlü Sessiz Hava Sirkülasyon & Havalandırma Fan Sistemi',
        category: 'machinery',
        unitCost: 26000,
        defaultQty: 1,
        minQty: 1,
        isLocked: false,
        unitLabel: 'Sistem',
        regulatoryNote: 'Belediye kapalı eğlence yerleri havalandırma standardı.'
      },
      {
        id: 'neon_ambient_lights',
        name: 'RGB LED Ambiyans Gizli Tavan & Özel Neon Oyun Duvar Dekoru',
        category: 'furniture',
        unitCost: 19500,
        defaultQty: 1,
        minQty: 0,
        isLocked: false,
        unitLabel: 'Set'
      },
      {
        id: 'outdoor_led_sign',
        name: 'Dış Cephe LED Işıklı Pleksi Kutu Harf Tabela',
        category: 'core_tech',
        unitCost: 24000,
        defaultQty: 1,
        minQty: 0,
        isLocked: false,
        unitLabel: 'Adet'
      }
    ],
    initialInventoryCost: 55000,
    initialInventoryDescription: 'PS5 Popüler Dijital/Kutulu Oyun Kütüphanesi Lisansları (FC 26, NBA 2K, GTA, Mortal Kombat vb.), yedek kollar, meşrubat, soğuk kahve, enerji içeceği, cips ve atıştırmalık açılış stoku.',
    softwareLicenseCost: {
      annual: 16000,
      monthlyMaintenance: 1200,
      name: 'PlayStation Salonu Süre, Tarife & Masa Röle Otomasyon Yazılımı (Akınsoft / HandyCafe)'
    },
    recommendedStaff: [
      {
        role: 'Kasa & Salon Sorumlusu (Oyun Otomasyonu & Müşteri Karşılama)',
        count: 1,
        avgSalary: 34000,
        isMandatory: true,
        allowOwnerFulfillment: true
      },
      {
        role: 'Barista & Büfe / Servis Elemanı',
        count: 1,
        avgSalary: 28000,
        isMandatory: false
      }
    ],
    breakEvenMetric: {
      label: 'Günlük Satılan Konsol Oyun Saati',
      unitPrice: 180,
      targetUnitsPerDay: 42,
      unitLabel: 'Saat / Gün'
    },
    revenueModel: {
      periodType: 'daily',
      volumeLabel: 'Günlük Konsol Oyun Saati + İçecek/Atıştırmalık Hacmi',
      unitLabel: 'Oyun Saati',
      priceLabel: 'Ortalama Saatlik Oyun + Büfe Harcaması',
      defaultVolume: 48,
      minVolume: 15,
      maxVolume: 120,
      stepVolume: 5,
      avgTicketPrice: 220,
      grossMarginPercent: 68,
      daysPerMonth: 30,
      description: 'Saatlik PS5 konsol oyun kiralama gelirleri, grup turnuva organizasyonları ile soğuk/sıcak içecek, tost ve atıştırmalık büfe satışları.'
    }
  },
`;

if (!bstContent.includes("'playstation-kafe':")) {
  const marker = 'export const BUSINESS_SETUP_TEMPLATES';
  const idx = bstContent.indexOf(marker);
  if (idx !== -1) {
    const endBrace = bstContent.lastIndexOf('};', idx);
    bstContent = bstContent.slice(0, endBrace) + playstationTemplate + bstContent.slice(endBrace);
    fs.writeFileSync(bstPath, bstContent, 'utf8');
    console.log('✓ Added playstation-kafe to BUSINESS_TEMPLATES in business-setup-templates.ts');
  }
}

// 2. MASTER_SECTORS_LIST in features/common/master-sectors-registry.ts
const msrPath = path.join(__dirname, '../features/common/master-sectors-registry.ts');
let msrContent = fs.readFileSync(msrPath, 'utf8');

const playstationMasterSector = `  {
    id: 'playstation-kafe',
    name: 'PlayStation Cafe & Oyun Salonu',
    emoji: '🎮',
    categoryGroup: 'Finans & Hizmet',
    naceCode: '93.29.02',
    naceDescription: 'Elektronik oyun makinelerinin ve konsol oyun salonlarının işletilmesi faaliyetleri (PlayStation kafeler, video oyun salonları)',
    defaultM2: 100,
    statutoryCapital: 50000,
    isKosgebEligible: true,
    kosgebCategory: 'Geleneksel Girişimci',
    competitorPoiCategory: 'service',
    primaryAuthority: 'İlçe Belediyesi Ruhsat ve Denetim Md. & İlçe Emniyet Müdürlüğü',
  },
`;

if (!msrContent.includes("'playstation-kafe'")) {
  const marker = '];\n\n/**\n * Türkçe alfabeye göre';
  const altMarker = '];';
  const lastBracket = msrContent.lastIndexOf('];');
  if (lastBracket !== -1) {
    msrContent = msrContent.slice(0, lastBracket) + playstationMasterSector + msrContent.slice(lastBracket);
    fs.writeFileSync(msrPath, msrContent, 'utf8');
    console.log('✓ Added playstation-kafe to MASTER_SECTORS_LIST in master-sectors-registry.ts');
  }
}

// 3. ALL_LEGAL_ROADMAPS in features/legal-assistant/data/legal-application-roadmap.ts
const larPath = path.join(__dirname, '../features/legal-assistant/data/legal-application-roadmap.ts');
let larContent = fs.readFileSync(larPath, 'utf8');

const playstationLegalRoadmap = `  'playstation-kafe': {
    name: 'PlayStation Cafe & Oyun Salonu',
    emoji: '🎮',
    category: 'Finans & Hizmet',
    capital: 50000,
    cost: 50500,
    days: '10 - 15 İş Günü',
    institution3: 'İlçe Emniyet Müdürlüğü (Güvenlik Soruşturması) & Belediye',
    channel3: 'Fiziki Başvuru / Randevulu',
    step3Title: 'Umuma Açık İstirahat ve Eğlence Yeri Emniyet İzni & Mesafe Krokisi',
    step3ProTip: 'Mekan okul, yurt ve ibadethanelere mevzuata uygun mesafede (en az 100m) bulunmalı ve güvenlik kameraları kör noktasız olmalıdır.',
    step5ProTip: 'Belediye umuma açık oyun salonu işletme ruhsatı düzenler.'
  },
`;

if (!larContent.includes("'playstation-kafe':")) {
  const marker = 'for (const [key, meta] of Object.entries(SECTOR_METAS))';
  const idx = larContent.indexOf(marker);
  if (idx !== -1) {
    const endBrace = larContent.lastIndexOf('};', idx);
    larContent = larContent.slice(0, endBrace) + playstationLegalRoadmap + larContent.slice(endBrace);
    fs.writeFileSync(larPath, larContent, 'utf8');
    console.log('✓ Added playstation-kafe to SECTOR_METAS in legal-application-roadmap.ts');
  }
}

// 4. DEFAULT_NACE_MAPPING in features/grants-incentives/data/grants-incentives-data.ts
const gidPath = path.join(__dirname, '../features/grants-incentives/data/grants-incentives-data.ts');
let gidContent = fs.readFileSync(gidPath, 'utf8');

const playstationGrantProfile = `  'playstation-kafe': {"name":"PlayStation Cafe & Oyun Salonu","emoji":"🎮","category":"Finans & Hizmet","nace":"93.29.02","desc":"Elektronik Oyun Makineleri, Konsol Oyun ve Eğlence Salonları Faaliyetleri"},
`;

if (!gidContent.includes("'playstation-kafe':")) {
  const marker = 'for (const [id, def] of Object.entries(DEFAULT_NACE_MAPPING))';
  const idx = gidContent.indexOf(marker);
  if (idx !== -1) {
    const endBrace = gidContent.lastIndexOf('};', idx);
    gidContent = gidContent.slice(0, endBrace) + playstationGrantProfile + gidContent.slice(endBrace);
    fs.writeFileSync(gidPath, gidContent, 'utf8');
    console.log('✓ Added playstation-kafe to DEFAULT_NACE_MAPPING in grants-incentives-data.ts');
  }
}

// 5. AVAILABLE_EQUIPMENT_POOL in features/business-setup/data/available-equipment-pool.ts
const aepPath = path.join(__dirname, '../features/business-setup/data/available-equipment-pool.ts');
let aepContent = fs.readFileSync(aepPath, 'utf8');

const playstationEquipments = `  {
    id: 'ps_extra_controllers',
    name: 'Ekstra Sony DualSense Kablosuz Oyun Kolu & Hızlı Şarj İstasyonu',
    categoryGroup: 'Finans & Hizmet',
    category: 'core_tech',
    unitCost: 4800,
    unitLabel: 'Set',
    description: '4 kişilik FIFA/PES/NBA maçları için ek DualSense kol ve ikili şarj standı.',
    badge: 'Popüler Ekipman'
  },
  {
    id: 'ps_vr2_headset',
    name: 'PlayStation VR2 Sanal Gerçeklik Başlığı & Sense Kontrolcü Seti',
    categoryGroup: 'Finans & Hizmet',
    category: 'core_tech',
    unitCost: 32000,
    unitLabel: 'Set',
    description: 'VIP oyun odaları için 4K HDR OLED sanal gerçeklik başlığı.',
    badge: 'VIP Donanım'
  },
  {
    id: 'racing_wheel_cockpit',
    name: 'Logitech G29/G923 Direksiyon Seti & Yarış Koltuğu Kokpiti',
    categoryGroup: 'Finans & Hizmet',
    category: 'core_tech',
    unitCost: 26500,
    unitLabel: 'Takım',
    description: 'Gran Turismo ve F1 simülasyonları için vitesli direksiyon ve metal kokpit.',
    badge: 'Simülatör'
  },
`;

if (!aepContent.includes('ps_extra_controllers')) {
  const lastBracket = aepContent.lastIndexOf('];');
  if (lastBracket !== -1) {
    aepContent = aepContent.slice(0, lastBracket) + playstationEquipments + aepContent.slice(lastBracket);
    fs.writeFileSync(aepPath, aepContent, 'utf8');
    console.log('✓ Added PlayStation equipments to available-equipment-pool.ts');
  }
}

// 6. AVAILABLE_STAFF_ROLES_POOL in features/business-setup/data/available-staff-pool.ts
const aspPath = path.join(__dirname, '../features/business-setup/data/available-staff-pool.ts');
let aspContent = fs.readFileSync(aspPath, 'utf8');

const playstationStaffRoles = `  {
    role: 'Konsol Teknik Destek & Turnuva Sorumlusu',
    categoryGroup: 'Finans & Hizmet',
    sectorIds: ['playstation-kafe'],
    avgSalary: 32000,
    description: 'Konsol güncellemeleri, oyun kollarının bakımı ve haftalık e-spor/konsol turnuva yönetimi.'
  },
  {
    role: 'Oyun Kafe Kasiyeri & Müşteri Karşılama',
    categoryGroup: 'Finans & Hizmet',
    sectorIds: ['playstation-kafe'],
    avgSalary: 29000,
    description: 'Masa açılış-kapanış otomasyonu, adisyon takibi ve müşteri karşılama.'
  },
`;

if (!aspContent.includes('Konsol Teknik Destek & Turnuva Sorumlusu')) {
  const lastBracket = aspContent.lastIndexOf('];');
  if (lastBracket !== -1) {
    aspContent = aspContent.slice(0, lastBracket) + playstationStaffRoles + aspContent.slice(lastBracket);
    fs.writeFileSync(aspPath, aspContent, 'utf8');
    console.log('✓ Added PlayStation staff roles to available-staff-pool.ts');
  }
}

// 7. Update header & cockpit footer texts
const cockpitPath = path.join(__dirname, '../components/girisimco/home/HomeUnifiedCockpitSection.tsx');
if (fs.existsSync(cockpitPath)) {
  let cockpitContent = fs.readFileSync(cockpitPath, 'utf8');
  cockpitContent = cockpitContent.replace('33 sektörde m², kira', '56 sektörde m², kira');
  cockpitContent = cockpitContent.replace('55 sektörde m², kira', '56 sektörde m², kira');
  fs.writeFileSync(cockpitPath, cockpitContent, 'utf8');
  console.log('✓ Updated sector count in HomeUnifiedCockpitSection.tsx');
}

const headerPath = path.join(__dirname, '../components/girisimco/header.tsx');
if (fs.existsSync(headerPath)) {
  let headerContent = fs.readFileSync(headerPath, 'utf8');
  headerContent = headerContent.replace('55 sektör dinamik', '56 sektör dinamik');
  fs.writeFileSync(headerPath, headerContent, 'utf8');
  console.log('✓ Updated sector count in header.tsx');
}

// 8. Update test suite
const testPath = path.join(__dirname, '../tests/business-setup-expanded-catalog.test.ts');
if (fs.existsSync(testPath)) {
  let testContent = fs.readFileSync(testPath, 'utf8');
  testContent = testContent.replace('55', '56');
  testContent = testContent.replace('55', '56');
  testContent = testContent.replace('55', '56');
  if (!testContent.includes("'playstation-kafe'")) {
    testContent = testContent.replace("'dis-klinigi',", "'dis-klinigi',\n      'playstation-kafe',");
  }
  fs.writeFileSync(testPath, testContent, 'utf8');
  console.log('✓ Updated tests/business-setup-expanded-catalog.test.ts');
}

console.log('=== ALL FILES UPDATED SUCCESSFULLY! ===');
