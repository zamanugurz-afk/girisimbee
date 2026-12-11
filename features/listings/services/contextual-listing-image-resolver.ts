/**
 * Intelligent Contextual Listing Image Engine for Girisimbee.
 *
 * Rules:
 * 1. If user provided a real custom photo (coverUrl or imageUrl), ALWAYS respect and use it.
 * 2. If no photo is provided, deeply analyze the ENTIRE listing content (title, description,
 *    category, sector, tags, custom fields) and match with a precision curated HD image pool.
 * 3. Enforce deterministic hashing across distinct multi-image pools so identical categories
 *    never get duplicate identical images.
 */

// Comprehensive, high-resolution, uncompressed curated photography catalog
const IMAGE_CATALOG = {
  // --- TECH, SAAS ve AI ---
  b2b_saas: [
    'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80', // Analytics Dashboard UI
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80', // Financial Software Matrix
    'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=800&q=80', // Data Metrics Graph
  ],
  ai_ml_llm: [
    'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=800&q=80', // AI Letters Neural Network
    'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80', // Machine Learning Matrix Code
    'https://images.unsplash.com/photo-1555255707-c07966088b7b?auto=format&fit=crop&w=800&q=80', // Humanoid Robot Control Room
  ],
  developer_tools_coding: [
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80', // Modern IDE Setup
    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80', // Code Syntax Dark Mode
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80', // Dual Monitor Engineering
  ],
  cloud_devops: [
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80', // Global Cloud Network
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80', // Server Data Center
    'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80', // Infrastructure Cables
  ],
  mobile_app: [
    'https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=800&q=80', // Mobile UX Device
    'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80', // iPhone App Design
  ],
  ui_ux_design: [
    'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=800&q=80', // Figma Wireframe Canvas
    'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80', // Product Design Team
    'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80', // Web Layout Moodboard
  ],

  // --- FINTECH, BANKING ve SECURITY ---
  fintech_payments: [
    'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=800&q=80', // POS Card Payment
    'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80', // Digital Banking App
    'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80', // Contactless Smart Payment
  ],
  cybersecurity: [
    'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?auto=format&fit=crop&w=800&q=80', // Cybersecurity Padlock
    'https://images.unsplash.com/photo-1510511459019-5dda7724fd87?auto=format&fit=crop&w=800&q=80', // Code Security Stream
  ],

  // --- AGRICULTURE, MUSHROOM, LIVESTOCK & REAL ESTATE ---
  mushroom_farming: [
    'https://images.unsplash.com/photo-1504545102780-2dd7ebe4c2bb?auto=format&fit=crop&w=800&q=80', // Fresh Harvested Mushrooms
    'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80', // Organic Farm Produce
  ],
  livestock_farm: [
    'https://images.unsplash.com/photo-1484557985045-edf25e08da73?auto=format&fit=crop&w=800&q=80', // Sheep Flock on Green Pasture
    'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80', // Pastoral Livestock Farm
  ],
  agriculture_greenhouse: [
    'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=800&q=80', // Modern Greenhouse Farming
    'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80', // Golden Agricultural Fields
    'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80', // Fresh Organic Harvest
  ],
  realestate_proptech: [
    'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80', // Modern Real Estate Architecture
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80', // Luxury Residential Property
  ],
  butcher_market_food: [
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80', // Fresh Grocery & Butcher Market
    'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=800&q=80', // Artisan Butcher & Culinary Display
  ],
  renovation_craftsman: [
    'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=800&q=80', // Plumber Repairing Sink
    'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80', // Electrician at Work
    'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80', // Skilled Trade Tools & Workshop
  ],
  hospitality_hotel: [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80', // Boutique Hotel Resort
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80', // Modern Hotel Lobby & Suite
  ],

  // --- GREEN ENERGY, IOT ve INDUSTRY ---
  solar_cleantech: [
    'https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=800&q=80', // Solar Panels Landscape
    'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=800&q=80', // Green Wind Turbines
    'https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=800&q=80', // Sustainable Energy Field
  ],
  industrial_3d_hardware: [
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80', // High Tech Manufacturing
    'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80', // Precision Robotics Workshop
  ],

  // --- LOGISTICS, CARGO ve SUPPLY CHAIN ---
  logistics_cargo: [
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80', // Modern Logistics Warehouse
    'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=800&q=80', // Transportation Hub
    'https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=800&q=80', // Cargo Delivery Fleet
  ],

  // --- HEALTHCARE ve MEDTECH ---
  medical_healthtech: [
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80', // Medical Technology Lab
    'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80', // Clinical Research
    'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80', // Modern Healthcare Diagnostic
  ],

  // --- LEGAL ve CONSULTING ---
  legal_corporate: [
    'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=800&q=80', // Modern Legal Office & Contract
    'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=800&q=80', // Contract Handshake
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=80', // Business Advisory Session
  ],
  accounting_finance: [
    'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=800&q=80', // Financial Accounting Audit
    'https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=800&q=80', // Tax Advisory Spreadsheets
  ],

  // --- MARKETING, SALES ve MEDIA ---
  growth_marketing: [
    'https://images.unsplash.com/photo-1533750516457-a7f992034fec?auto=format&fit=crop&w=800&q=80', // Marketing Strategy Board
    'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?auto=format&fit=crop&w=800&q=80', // Digital Growth Presentation
  ],
  video_content_social: [
    'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80', // Video Production Studio
    'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=800&q=80', // Social Media Creative Workspace
  ],
  b2b_sales_executive: [
    'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80', // Executive Meeting
    'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80', // Strategic Handshake
  ],

  // --- E-COMMERCE ve BEAUTY ---
  ecommerce_cosmetics: [
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=80', // Luxury Cosmetics Display
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80', // Organic Skincare Bottles
  ],
  beauty_aesthetic_wellness: [
    'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?auto=format&fit=crop&w=800&q=80', // Modern Aesthetic Spa Clinic
    'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80', // Wellness Treatment Lounge
  ],

  // --- FOOD ve CAFE FRANCHISE ---
  artisan_cafe: [
    'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80', // Specialty Espresso Cafe
    'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80', // Artisan Coffee Roaster
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80', // Warm Cafe Interior
  ],
  gourmet_food_burger: [
    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80', // Gourmet Burger
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80', // Fine Dining Restaurant
  ],

  // --- FITNESS ve SPORTS ---
  fitness_ems: [
    'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80', // Modern Fitness Gym
    'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=800&q=80', // Athletic Training
  ],

  // --- AUTOMOTIVE ve EXPERTISE ---
  automotive_expert: [
    'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=800&q=80', // Auto Diagnostics Workshop
    'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&w=800&q=80', // Car Inspection Bay
  ],

  // --- EDUCATION ve KINDERGARTEN ---
  education_kindergarten: [
    'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80', // Modern School / Kindergarten
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=800&q=80', // Creative Classroom Workshop
  ],

  // --- VENTURE CAPITAL ve ANGEL INVESTING ---
  venture_capital: [
    'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80', // Startup Team Pitch Session
    'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=800&q=80', // Investment Handshake Deal
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80', // Business Executive
  ],

  // --- PET CARE ve VETERINARY ---
  pet_veterinary: [
    'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=800&q=80', // Vet Examining Dog
    'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=800&q=80', // Happy Running Dogs
  ],

  // --- GENERAL FALLBACK ---
  default_corporate: [
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80', // Collaborative Open Office
  ],
};

function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash);
}

export interface ListingContentContext {
  title?: string | null;
  description?: string | null;
  categorySlug?: string | null;
  categoryName?: string | null;
  industry?: string | null;
  sector?: string | null;
  customFields?: Record<string, unknown> | null;
  coverUrl?: string | null;
  imageUrl?: string | null;
  /** Server-side (Gemini) seçimi zorunlu kılmak için */
  forcedPool?: string | null;
}

type PoolKey = keyof typeof IMAGE_CATALOG;

interface WeightedTerm {
  term: string;
  weight: number;
  wholeWord?: boolean;
}

const w = (term: string, weight = 2, wholeWord = false): WeightedTerm => ({ term, weight, wholeWord });
const W = (term: string, weight = 2): WeightedTerm => ({ term, weight, wholeWord: true });


/** Turkish semantic description of each curated image pool (used by the AI cover picker). */
export const LISTING_IMAGE_POOL_LABELS: Record<string, string> = {
  b2b_saas: 'kurumsal yazilim, SaaS paneli, analitik dashboard',
  ai_ml_llm: 'yapay zeka, makine ogrenmesi, dil modeli, sinir agi',
  developer_tools_coding: 'yazilim gelistirme, kod editörü, programlama',
  cloud_devops: 'bulut altyapi, sunucu, devops, veri merkezi',
  mobile_app: 'mobil uygulama, telefon arayuzu',
  ui_ux_design: 'arayuz tasarimi, UX, grafik tasarim, marka',
  fintech_payments: 'odeme sistemleri, fintech, POS, bankacilik',
  cybersecurity: 'siber guvenlik, veri koruma, sifreleme',
  mushroom_farming: 'mantar yetistiriciligi, istiridye mantari',
  livestock_farm: 'hayvancilik, ciftlik hayvanlari, koyun, sigir, tavuk',
  agriculture_greenhouse: 'tarim, sera, ciftlik, urun hasadi',
  realestate_proptech: 'gayrimenkul, emlak, konut, insaat projesi',
  butcher_market_food: 'kasap, sarkuteri, market, gida perakende',
  renovation_craftsman: 'tadilat, tesisat, ustalik hizmetleri, el isi',
  hospitality_hotel: 'otel, konaklama, turizm tesisi',
  solar_cleantech: 'gunes enerjisi, yenilenebilir enerji, iklim teknolojisi',
  industrial_3d_hardware: 'uretim, fabrika, endustriyel makine, 3D baski',
  logistics_cargo: 'lojistik, nakliyat, kargo, depo',
  medical_healthtech: 'saglik, klinik, medikal teknoloji, hastane',
  legal_corporate: 'hukuk, avukatlik, sozlesme, danismanlik',
  accounting_finance: 'muhasebe, mali musavirlik, vergi, finans',
  growth_marketing: 'dijital pazarlama, reklam, buyume stratejisi',
  video_content_social: 'video produksiyon, sosyal medya icerigi',
  b2b_sales_executive: 'kurumsal satis, is ortakligi, toplanti',
  ecommerce_cosmetics: 'kozmetik, cilt bakimi, e-ticaret urunu',
  beauty_aesthetic_wellness: 'guzellik merkezi, estetik, spa, kuafor',
  artisan_cafe: 'kahve dukkani, kafe, barista, pastane',
  gourmet_food_burger: 'restoran, yemek, gida isletmesi',
  fitness_ems: 'spor salonu, fitness, antrenman',
  automotive_expert: 'otomotiv servisi, oto ekspertiz, arac bakim',
  education_kindergarten: 'egitim, anaokulu, kres, kurs',
  pet_veterinary: 'veteriner, evcil hayvan bakimi, pet hizmetleri',
  venture_capital: 'yatirim, girisim sermayesi, startup sunumu',
  default_corporate: 'genel kurumsal, ofis, is dunyasi',
};

/**
 * Weighted semantic rule table. Multi-word phrases carry the highest confidence;
 * every pool is scored against the full listing content and the highest score wins,
 * instead of an order-dependent first-match chain.
 */
const POOL_RULES: Array<{ pool: PoolKey; terms: WeightedTerm[] }> = [
  {
    pool: 'mushroom_farming',
    terms: [w('istiridye mantar', 6), w('mantar', 5), w('istiridye', 4), w('mushroom', 3)],
  },
  {
    pool: 'livestock_farm',
    terms: [
      w('buyukbas', 4), w('kucukbas', 4), w('hayvancilik', 4), w('koyun', 4), w('kuzu', 4),
      w('keci', 4), w('sigir', 4), w('inek', 3), w('besici', 3), w('mandira', 4),
      w('tavuk', 4), w('kumes', 4), w('aricilik', 4), w('ciftlik hayvan', 3), w('sut uretimi', 3),
    ],
  },
  {
    pool: 'agriculture_greenhouse',
    terms: [
      w('sera', 4, true), w('tarim', 4), w('ciftlik', 4), w('agritech', 4), w('zeytin', 4),
      w('fide', 3), w('hasat', 3), w('bahce', 2), w('yetistirici', 3), w('topraksiz tarim', 5),
      w('dikey tarim', 5), w('organik tarim', 5), w('sulama', 2), w('seracilik', 4),
    ],
  },
  {
    pool: 'realestate_proptech',
    terms: [
      w('gayrimenkul', 5), w('proptech', 5), w('emlak', 5), w('konut projesi', 4),
      w('arsa', 3), w('villa', 3), w('rezidans', 3), w('kentsel donusum', 4), w('insaat', 3),
    ],
  },
  {
    pool: 'butcher_market_food',
    terms: [
      w('kasap', 6), w('sarkuteri', 5), w('manav', 5), w('bakkal', 5), w('supermarket', 4),
      W('market', 3), w('kasap dukkani', 6),
    ],
  },
  {
    pool: 'renovation_craftsman',
    terms: [
      w('tadilat', 5), w('boya badana', 5), w('su tesisat', 6), w('elektrik tesisat', 5),
      w('kombi tamir', 5), w('kombi bakim', 5), w('klima montaj', 5), w('fayans', 5),
      w('parke', 4), w('dekorasyon', 3), w('ustalik', 2), w('tesisatci', 4), w('elektrikci', 3),
      w('marangoz', 4), w('cam balkon', 4), w('celik kapi', 3), w('mutfak dolabi', 4),
      w('su kacag', 6), w('kacak tespit', 6), w('kacak bulma', 6), w('petek temizlik', 5),
      w('dogalgaz', 4), w('kalorifer', 4), w('sihhi tesisat', 6), w('musluk', 4),
      w('klima servis', 5), w('klima tamir', 5), w('buzdolabi tamir', 4), w('camasir makine', 3),
      w('beyaz esya', 4), w('kombi servis', 5), w('soba', 3), w('baca', 3),
      w('cati aktarma', 4), w('izolasyon', 3), w('alcipan', 4), w('seramik', 3),
    ],
  },
  {
    pool: 'hospitality_hotel',
    terms: [
      w('otel', 5), w('pansiyon', 5), w('butik otel', 6), w('konaklama', 4), w('turizm', 3),
      w('apart otel', 5), w('hostel', 4), w('tatil koyu', 4), w('glamping', 4), w('bungalov', 4),
    ],
  },
  {
    pool: 'solar_cleantech',
    terms: [
      w('gunes enerji', 6), w('gunes panel', 6), W('ges', 5), W('res', 4), w('ruzgar enerji', 5),
      w('ruzgar turbin', 5), w('temiz enerji', 5), w('yenilenebilir', 4), w('karbon', 3),
      w('iklim', 3), w('surdurulebilirlik', 3), W('solar', 4), w('elektrikli sarj', 3),
      w('enerji depolama', 4), w('batarya', 2),
    ],
  },
  {
    pool: 'cybersecurity',
    terms: [
      w('siber guvenlik', 6), w('siber', 3), w('pentest', 5), w('sizma testi', 5),
      w('biyometrik', 5), w('yuz tanima', 4), w('kimlik dogrulama', 4), w('guvenlik yazilimi', 4),
      w('veri guvenligi', 3), w('ransomware', 4), w('firewall', 3),
    ],
  },
  {
    pool: 'fintech_payments',
    terms: [
      w('odeme sistemi', 6), w('odeme gecidi', 6), w('fintech', 5), W('pos', 5),
      w('acik bankacilik', 5), w('dijital cuzdan', 5), w('e-fatura', 5), w('efatura', 4),
      w('kredi', 2), w('bankacilik', 4), w('temassiz odeme', 5), w('para transferi', 4),
    ],
  },
  {
    pool: 'medical_healthtech',
    terms: [
      w('saglik', 3), w('medikal', 4), w('radyoloji', 6), w('klinik', 4), w('hastane', 4),
      w('healthtech', 5), w('tibbi', 3), w('telehekim', 5), w('dis hekimi', 5), w('eczane', 5),
      w('fizyoterapi', 5), w('tup bebek', 5), w('ameliyathane', 4), w('doktor', 2),
    ],
  },
  {
    pool: 'legal_corporate',
    terms: [
      w('hukuk', 5), w('avukat', 5), w('hukuk burosu', 6), w('sozlesme', 3), w('kvkk', 4),
      W('legal', 3), w('dava', 2), w('arabulucu', 4), w('noter', 3), w('fikri mulkiyet', 4),
      w('patent', 3), w('ticaret hukuku', 5),
    ],
  },
  {
    pool: 'accounting_finance',
    terms: [
      w('mali musavir', 6), w('muhasebe', 5), w('vergi', 4), w('bordro', 5), w('defter', 4),
      w('finansal raporlama', 4), w('denetim', 2), w('yeminli mali', 5), w('smmm', 5),
      w('on muhasebe', 5),
    ],
  },
  {
    pool: 'artisan_cafe',
    terms: [
      w('kahve', 5), w('kahveci', 5), w('nitelikli kahve', 6), W('kafe', 4), w('barista', 5),
      w('espresso', 4), w('kruvasan', 4), w('pastane', 5), w('firin', 3), w('tatlici', 5),
      w('cikolata', 3), w('kahvalti', 3),
    ],
  },
  {
    pool: 'gourmet_food_burger',
    terms: [
      w('burger', 6), w('restoran', 5), w('restaurant', 4), w('lokanta', 5), w('yemek', 2),
      w('gida uretimi', 4), w('doner', 5), w('kebap', 5), w('pide', 5), w('ev yemekleri', 5),
      w('catering', 4), w('food truck', 5), w('kokorec', 6), w('tantuni', 6), w('pizza', 5),
    ],
  },
  {
    pool: 'ai_ml_llm',
    terms: [
      w('yapay zeka', 6), W('ai', 4), W('llm', 5), W('nlp', 5), w('machine learning', 5),
      w('deep learning', 5), w('makine ogrenmesi', 5), w('derin ogrenme', 5), w('chatbot', 4),
      w('gpt', 4, true), w('sinir agi', 4), w('buyuk dil modeli', 6), w('computer vision', 4),
      w('goruntu isleme', 4), w('yapay sinir', 4),
    ],
  },
  {
    pool: 'cloud_devops',
    terms: [
      w('cloud', 3), w('devops', 5), w('kubernetes', 5), W('aws', 5), w('terraform', 5),
      w('docker', 4), w('bulut', 4), w('sunucu altyapi', 4), w('sre', 3, true),
    ],
  },
  {
    pool: 'mobile_app',
    terms: [
      w('mobil uygulama', 6), w('flutter', 5), W('ios', 4), w('swift', 4), w('android', 4),
      w('react native', 5), w('mobil', 2), w('uygulama marketi', 3),
    ],
  },
  {
    pool: 'ui_ux_design',
    terms: [
      W('ux', 4), w('ui/ux', 5), w('figma', 5), w('arayuz tasarimi', 5), w('grafik tasarim', 5),
      w('tasarim', 2), W('logo', 4), w('marka kimligi', 4), w('kullanici deneyimi', 5),
    ],
  },
  {
    pool: 'growth_marketing',
    terms: [
      w('pazarlama', 4), w('growth', 3), w('meta ads', 5), w('reklam', 3), W('roas', 5),
      W('seo', 4), w('dijital pazarlama', 5), w('google ads', 5), w('sosyal medya yonetimi', 4),
      w('influencer', 3), w('performans pazarlama', 5),
    ],
  },
  {
    pool: 'video_content_social',
    terms: [
      w('video produksiyon', 6), w('reels', 4), w('tiktok', 5), w('youtube', 5),
      w('icerik uretimi', 4), w('podcast', 5), w('video cekimi', 5), w('medya produksiyon', 5),
    ],
  },
  {
    pool: 'developer_tools_coding',
    terms: [
      w('full-stack', 4), w('fullstack', 4), w('frontend', 4), w('backend', 4),
      w('yazilim gelistirme', 5), W('react', 4), W('node', 3), w('developer', 3),
      w('web gelistirme', 4), w('api gelistirme', 4),
    ],
  },
  {
    pool: 'b2b_saas',
    terms: [
      w('saas', 5), W('erp', 5), W('crm', 5), w('abonelik yazilimi', 4), w('yazilim platformu', 4),
      w('b2b yazilim', 5), w('is yazilimi', 4), w('yonetim paneli', 3), w('dashboard', 3),
    ],
  },
  {
    pool: 'automotive_expert',
    terms: [
      w('oto ekspertiz', 6), w('ekspertiz', 4), w('oto servis', 6), w('oto tamir', 6),
      w('otomotiv', 4), w('arac bakim', 5), w('oto yikama', 5), w('lastik', 3),
      w('boya koruma', 4), w('arac kiralama', 4), w('otopark', 3),
    ],
  },
  {
    pool: 'fitness_ems',
    terms: [
      W('ems', 5), w('fitness', 5), w('spor salonu', 6), W('spor', 3), w('antrenor', 4),
      W('gym', 4), w('pilates', 5), w('yoga', 5), w('personal trainer', 5), w('crossfit', 5),
    ],
  },
  {
    pool: 'education_kindergarten',
    terms: [
      w('anaokul', 6), w('kres', 5), w('montessori', 6), w('cocuk gelisimi', 5),
      w('robotik kodlama', 5), w('egitim', 3), w('okul oncesi', 5), w('etut', 4),
      w('kurs merkezi', 4), w('yabanci dil kursu', 5), w('e-learning', 4), w('akademi', 2),
    ],
  },
  {
    pool: 'ecommerce_cosmetics',
    terms: [
      w('kozmetik', 5), w('cilt bakimi', 5), w('organik urun', 3), w('serum', 5), w('krem', 4),
      w('sampuan', 4), w('makyaj', 4), w('e-ticaret', 4), w('eticaret', 3), w('parfum', 4),
    ],
  },
  {
    pool: 'beauty_aesthetic_wellness',
    terms: [
      w('guzellik merkezi', 6), w('estetik', 5), w('lazer epilasyon', 6), w('guzellik salonu', 6),
      w('wellness', 4), W('spa', 5), w('kuafor', 5), w('berber', 5), w('protez tirnak', 5),
      w('cilt bakim merkezi', 5), w('masaj salonu', 5),
    ],
  },
  {
    pool: 'logistics_cargo',
    terms: [
      w('lojistik', 5), w('kargo', 5), w('nakliyat', 6), w('evden eve', 6), w('tasimacilik', 5),
      w('depo yonetimi', 4), w('ihracat', 3), w('ithalat', 3), w('gumrukleme', 4),
      w('sofor', 2), w('kamyon', 3), w('dagitim', 3), w('tedarik zinciri', 4),
    ],
  },
  {
    pool: 'industrial_3d_hardware',
    terms: [
      W('3d', 3), w('3d yazici', 6), w('imalat', 4), w('prototip', 4), w('uretim tesisi', 5),
      w('fabrika', 5), w('sanayi', 3), w('cnc', 5, true), w('enjeksiyon', 4), w('makine uretimi', 4),
      w('endustriyel', 3), w('tekstil uretim', 4), w('mobilya uretim', 4),
    ],
  },
  {
    pool: 'pet_veterinary',
    terms: [
      w('veteriner', 6), w('evcil hayvan', 6), w('pet shop', 5), w('petshop', 5),
      w('kedi', 3), w('kopek', 3), w('hayvan bakimi', 5), w('pet otel', 5), w('pet kuaför', 5),
      w('hayvan mamasi', 5), w('evde muayene', 4),
    ],
  },
  {
    pool: 'venture_capital',
    terms: [
      w('melek yatirim', 5), w('yatirimci agi', 4), w('venture capital', 5), w('fon yonetimi', 4),
      w('startup yatirim', 4),
    ],
  },
];

/** Category-level fallback when no textual signal is found. */
const CATEGORY_FALLBACK: Record<string, PoolKey> = {
  'yatirim-ara': 'venture_capital',
  'yatirimci-ol': 'venture_capital',
  ortaklik: 'b2b_sales_executive',
  'isletme-devret': 'b2b_sales_executive',
  'bayilik-ver': 'gourmet_food_burger',
  'dijital-ai': 'ai_ml_llm',
  hizmetler: 'renovation_craftsman',
};

const STOREFRONT_SLUGS = new Set(['isletme-devret', 'isletme-devri', 'isletmeDevri']);


function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeTrText(raw: string): string {
  return raw
    .toLocaleLowerCase('tr-TR')
    .replace(/\u0307/g, '')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

function termHits(text: string, term: WeightedTerm): boolean {
  if (!text) return false;
  if (term.wholeWord) {
    return new RegExp(`\\b${escapeRegExp(term.term)}\\b`, 'i').test(text);
  }
  return text.includes(term.term);
}

function collectStringsDeep(value: unknown, depth = 0): string {
  if (value === null || value === undefined || depth > 3) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) {
    return value.map((item) => collectStringsDeep(item, depth + 1)).filter(Boolean).join(' ');
  }
  if (typeof value === 'object') {
    return Object.values(value as Record<string, unknown>)
      .map((item) => collectStringsDeep(item, depth + 1))
      .filter(Boolean)
      .join(' ');
  }
  return '';
}

export interface ScoredPoolMatch {
  pool: PoolKey;
  score: number;
}

/**
 * Scores every image pool against the listing content. Title hits weigh most,
 * then description/custom-field text, then explicit sector/industry selections.
 */
export function scoreListingImagePools(context: ListingContentContext): ScoredPoolMatch[] {
  const cf = context.customFields || {};
  const customFieldText = normalizeTrText(collectStringsDeep(cf));

  const titleText = normalizeTrText(
    [
      context.title || '',
      cf.productName || '',
      cf.businessName || '',
      cf.brandName || '',
      cf.positionTitle || '',
      cf.craftsmanTitle || '',
      cf.desiredRole || '',
    ]
      .filter((v) => typeof v === 'string' && v)
      .join(' '),
  );

  const bodyText = normalizeTrText(
    [context.description || '', customFieldText].join(' '),
  );

  const sectorText = normalizeTrText(
    [
      context.sector || '',
      context.industry || '',
      context.categoryName || '',
      collectStringsDeep((cf as Record<string, unknown>).sector),
      collectStringsDeep((cf as Record<string, unknown>).sectors),
      collectStringsDeep((cf as Record<string, unknown>).primarySector),
      collectStringsDeep((cf as Record<string, unknown>).preferredSectors),
      collectStringsDeep((cf as Record<string, unknown>).serviceCategory),
      collectStringsDeep((cf as Record<string, unknown>).businessType),
      collectStringsDeep((cf as Record<string, unknown>).preferredBusinessTypes),
      collectStringsDeep((cf as Record<string, unknown>).franchiseModel),
      collectStringsDeep((cf as Record<string, unknown>).businessCategory),
      collectStringsDeep((cf as Record<string, unknown>).solutionType),
    ].join(' '),
  );

  return POOL_RULES.map(({ pool, terms }) => {
    let score = 0;
    for (const term of terms) {
      if (termHits(titleText, term)) score += term.weight * 3;
      if (termHits(bodyText, term)) score += term.weight * 2;
      if (termHits(sectorText, term)) score += term.weight * 2;
    }
    return { pool, score };
  }).sort((a, b) => b.score - a.score);
}

export function resolveListingImagePool(context: ListingContentContext): PoolKey {
  if (context.forcedPool && context.forcedPool in IMAGE_CATALOG) {
    return context.forcedPool as PoolKey;
  }
  const cf = context.customFields || {};
  const combinedText = normalizeTrText(
    [
      context.title || '',
      context.description || '',
      context.sector || '',
      context.industry || '',
      collectStringsDeep(cf),
    ].join(' '),
  );

  const slug = context.categorySlug || '';
  const mentionsStorefront =
    combinedText.includes('devren') ||
    combinedText.includes('fiziki dukkan') ||
    combinedText.includes('dukkan') ||
    combinedText.includes('magaza');

  const [best] = scoreListingImagePools(context);
  // İçerik analizi net bir tema bulursa (kreş, kahve, spor salonu...) her zaman o kazanır;
  // vitrin/devir görseli yalnızca hiçbir konu sinyali yokken devreye girer.
  if (best && best.score > 0) return best.pool;

  if (STOREFRONT_SLUGS.has(slug) || mentionsStorefront) {
    return 'physical_storefront' as PoolKey;
  }

  const fallback = CATEGORY_FALLBACK[slug];
  return fallback || 'default_corporate';
}

/**
 * Resolves the ideal, context-tailored high-resolution image for any listing.
 * If the user provided an image, it is returned immediately.
 * Otherwise the full content is scored semantically and the best-matching
 * curated visual is picked deterministically per listing.
 */
export function resolveContextualListingImage(context: ListingContentContext): string {
  const explicit = (context.imageUrl || context.coverUrl || '').trim();
  if (
    explicit &&
    (explicit.startsWith('http') ||
      explicit.startsWith('/') ||
      explicit.startsWith('data:image/'))
  ) {
    return explicit;
  }

  const seedKey = `${context.title || ''}-${context.categorySlug || ''}`;
  const hash = simpleHash(seedKey || 'girisimbee-default');
  const pick = (pool: string[]): string => pool[hash % pool.length];

  const poolKey = resolveListingImagePool(context);
  if ((poolKey as string) === 'physical_storefront') {
    return '/images/listing-slides/business-model.jpg';
  }
  return pick(IMAGE_CATALOG[poolKey as Exclude<PoolKey, 'physical_storefront'>]);
}
