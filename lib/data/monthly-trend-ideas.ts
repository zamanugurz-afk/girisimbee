export interface PracticalBusinessIdea {
  id: string;
  monthEdition: string;
  isFeaturedThisMonth: boolean;
  title: string;
  tagline: string;
  imageUrl: string;
  category: string;
  businessModelBadge: string;
  capitalRange?: string;
  profitMarginBadge?: string;
  sourceRegion?: string;
  financials: {
    minCapital: number;
    monthlyAvgRevenue: number;
    monthlyNetProfit: number;
    paybackPeriodMonths: number;
    grossMarginPercent: number;
  };
  marketReality: {
    whyItWorks: string;
    idealLocationProfile: string;
    targetCustomer: string;
    firstMonthTractionPlan: string;
  };
  setupProfile: {
    minimumSpaceM2: number;
    requiredStaffCount: number;
    coreEquipments: string[];
  };
}

export const CURRENT_EDITION_TITLE = 'Aralık 2026 Edisyonu';

export const MONTHLY_TREND_IDEAS: PracticalBusinessIdea[] = [
  {
    id: 'mikro-kargo-soguk-zincir',
    monthEdition: 'Aralık 2026',
    isFeaturedThisMonth: true,
    title: 'E-Kargo Bisikleti ile Şehir İçi Soğuk Zincir Dağıtımı (Eco Micro-Logistics)',
    tagline: 'Avrupa metropollerinde patlayan; eczane, butik mandıra ve taze yemekleri trafiğe takılmadan elektrikli kargo bisikletiyle teslim etme modeli.',
    imageUrl: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=1200&auto=format&fit=crop&q=80',
    category: 'Lojistik ve Yeşil Enerji',
    businessModelBadge: 'Düşük Sabit Maliyet',
    capitalRange: '75.000 – 120.000 TL',
    profitMarginBadge: '%72 Brüt Marj',
    sourceRegion: 'Almanya ve Hollanda Trendi',
    financials: {
      minCapital: 85000,
      monthlyAvgRevenue: 130000,
      monthlyNetProfit: 95000,
      paybackPeriodMonths: 2,
      grossMarginPercent: 72,
    },
    marketReality: {
      whyItWorks: 'Trafik yoğunluğu ve yakıt maliyetleri nedeniyle motosiklet veya hafif ticari araçlar şehir içi acil soğuk zincirde yetersiz kalıyor. Isı yalıtımlı elektrikli kargo bisikletleri sokak aralarına 3 kat hızlı ulaşıp maliyeti %60 düşürüyor.',
      idealLocationProfile: 'Kadıköy, Beşiktaş, Şişli, Çankaya, Karşıyaka gibi yoğun cadde ve yaya aksı olan merkezi ilçeler.',
      targetCustomer: 'Eczaneler (soğuk zincir ilaçlar), organik mandıralar, pasta/tatlı butikleri ve özel diyet mutfakları.',
      firstMonthTractionPlan: 'Bölgedeki ilk 10 bağımsız eczane ve 5 butik mandırayla sabit aylık teslimat aboneliği anlaşması yapmak.',
    },
    setupProfile: {
      minimumSpaceM2: 8,
      requiredStaffCount: 1,
      coreEquipments: [
        'Ağır Yük Kapasiteli Elektrikli Kargo Bisikleti (250kg Taşıma)',
        'Dijital Sıcaklık Sensörlü Pasif/Aktif Soğutucu Termo-Kutu',
        'Canlı GPS Takip ve Rota Optimizasyon Yazılımı',
      ],
    },
  },
  {
    id: 'akilli-ev-iot-kurulum',
    monthEdition: 'Aralık 2026',
    isFeaturedThisMonth: true,
    title: 'Akıllı Ev, Enerji Tasarrufu ve IoT Kurulum Danışmanlığı (Smart Home Hub)',
    tagline: 'Doğalgaz ve elektrik faturalarını %35 düşüren akıllı termostat, priz, sensör ve güvenlik cihazlarını 2 saatte kurup anahtar teslim devretme.',
    imageUrl: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=1200&auto=format&fit=crop&q=80',
    category: 'Akıllı Teknoloji ve Enerji',
    businessModelBadge: 'Dükkansız / Hizmet',
    capitalRange: '45.000 – 75.000 TL',
    profitMarginBadge: '%82 Net Marj',
    sourceRegion: 'İngiltere ve Fransa Trendi',
    financials: {
      minCapital: 55000,
      monthlyAvgRevenue: 110000,
      monthlyNetProfit: 90000,
      paybackPeriodMonths: 1,
      grossMarginPercent: 82,
    },
    marketReality: {
      whyItWorks: 'Tüketiciler akıllı ev cihazlarını internetten alıyor ancak kombi bağlantısı, köprü (bridge) eşleştirmesi ve senaryo ayarlarını yapamadığı için profesyonel yerinde kuruluma yüksek ücret ödüyor.',
      idealLocationProfile: 'Yeni site yerleşimleri, kentsel dönüşüm bölgeleri, villa siteleri ve akıllı ofis binaları.',
      targetCustomer: 'Çalışan profesyoneller, enerji faturasını düşürmek isteyen aileler, Airbnb ev sahipleri.',
      firstMonthTractionPlan: 'Bölgesel site yöneticileriyle görüşerek "Sitenize Özel Akıllı Enerji Tasarrufu Kurulum Günü" etkinliği düzenlemek.',
    },
    setupProfile: {
      minimumSpaceM2: 0,
      requiredStaffCount: 1,
      coreEquipments: [
        'Kombi ve Akıllı Röle Montaj Test Takımı',
        'Evrensel Zigbee / Matter Ağ Test Adaptörü',
        'Tanıtım Demo Çantası (Akıllı Termostat, Kamera, Manyetik Kontak)',
      ],
    },
  },
  {
    id: 'bitki-oteli-ofis-bakim',
    monthEdition: 'Aralık 2026',
    isFeaturedThisMonth: true,
    title: 'Kurumsal Bitki Bakım Aboneliği ve "Bitki Oteli" (Urban Plant Concierge)',
    tagline: 'Ofislerdeki salon bitkilerinin haftalık periyodik bakımı ve tatile gidenlerin değerli bitkilerini misafir eden şehirli bitki oteli.',
    imageUrl: 'https://images.unsplash.com/photo-1463936575829-25148e1db1b8?w=1200&auto=format&fit=crop&q=80',
    category: 'Doğa ve Yaşam Tarzı',
    businessModelBadge: 'Tekrarlayan Gelir (Abonelik)',
    capitalRange: '35.000 – 60.000 TL',
    profitMarginBadge: '%85 Net Marj',
    sourceRegion: 'Kuzey Avrupa ve Belçika Trendi',
    financials: {
      minCapital: 42000,
      monthlyAvgRevenue: 85000,
      monthlyNetProfit: 72000,
      paybackPeriodMonths: 1,
      grossMarginPercent: 85,
    },
    marketReality: {
      whyItWorks: 'Yazılım şirketleri, mimarlık ofisleri ve klinikler iç mekan yeşilliğine binlerce lira harcıyor ama sulama/hastalık sebebiyle bitkiler kuruyor. Düzenli uzman bakım hizmeti ofislere prestij katarken düzenli aylık abonelik cirosu yaratıyor.',
      idealLocationProfile: 'Plaza bölgeleri, ortak çalışma (co-working) merkezleri, A+ konut semtleri.',
      targetCustomer: 'Teknoloji şirketleri, diş klinikleri, hukuk büroları ve sık seyahat eden ev sahipleri.',
      firstMonthTractionPlan: 'İlk 5 plazada "1 Ay Ücretsiz Bitki Sağlık Taraması" sunarak sözleşmeli aboneliğe çevirmek.',
    },
    setupProfile: {
      minimumSpaceM2: 12,
      requiredStaffCount: 1,
      coreEquipments: [
        'Toprak Nemi ve pH Dijital Ölçüm Cihazı',
        'Organik Bitki Besinleri ve Neem Yağı Püskürtücü',
        'Bitki Oteli için İklimlendirmeli LED Yetiştirme Alanı',
      ],
    },
  },
  {
    id: 'ai-yerel-restoran-fotograf',
    monthEdition: 'Aralık 2026',
    isFeaturedThisMonth: true,
    title: 'Yapay Zeka Destekli Yerel Restoran Menü ve Görselleştirme Stüdyosu',
    tagline: 'Kafelere taşınabilir mikro stüdyo ile 1 günde profesyonel Yemeksepeti/Getir/Trendyol Yemek menü fotoğrafçılığı ve AI destekli görsel tasarımı.',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80',
    category: 'Dijital Hizmet ve Gastronomi',
    businessModelBadge: 'Dükkansız / Mobil',
    capitalRange: '30.000 – 50.000 TL',
    profitMarginBadge: '%90 Net Marj',
    sourceRegion: 'ABD ve İspanya Trendi',
    financials: {
      minCapital: 38000,
      monthlyAvgRevenue: 95000,
      monthlyNetProfit: 85000,
      paybackPeriodMonths: 1,
      grossMarginPercent: 90,
    },
    marketReality: {
      whyItWorks: 'Online yemek platformlarında profesyonel iştah açıcı fotoğrafa sahip menüler sipariş oranını %140 artırıyor. Yerel esnaf ajanslara bütçe ayıramadığı için pratik, hızlı ve uygun fiyatlı paket çözümlere anında onay veriyor.',
      idealLocationProfile: 'Restoran ve paket servis yoğunluğu yüksek tüm il ve ilçeler.',
      targetCustomer: 'Butik burgerciler, kahvaltı salonları, dönerciler, tatlıcılar ve paket servis odaklı dark kitchen\'lar.',
      firstMonthTractionPlan: 'Cadde üzerindeki 15 işletmeye "En Çok Satan 2 Ürününüzü Ücretsiz Fotoğraflayalım" teklifiyle kapıdan demo yapmak.',
    },
    setupProfile: {
      minimumSpaceM2: 0,
      requiredStaffCount: 1,
      coreEquipments: [
        'Taşınabilir 60cm Işık Çadırı ve Akrilik Fon Seti',
        'Yüksek CRI Değerli Çift LED Işık Paneli ve Reflektör',
        'Yapay Zeka Otomatik Arka Plan Değiştirme ve Menü Şablon Yazılımı',
      ],
    },
  },
  {
    id: 'pup-party-box',
    monthEdition: 'Aralık 2026',
    isFeaturedThisMonth: false,
    title: 'Pet Doğum Günü ve Kutlama Paketi (Pup-Party Box)',
    tagline: 'Köpekler için şekersiz, fıstık ezmeli yaş pasta, temalı parti şapkası ve anı seti.',
    imageUrl: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=1200&auto=format&fit=crop&q=80',
    category: 'Evcil Hayvan ve Yaşam',
    businessModelBadge: 'Düşük Sabit Maliyet',
    capitalRange: '25.000 – 40.000 TL',
    profitMarginBadge: '%75 Brüt Marj',
    sourceRegion: 'Küresel Trend',
    financials: {
      minCapital: 35000,
      monthlyAvgRevenue: 80000,
      monthlyNetProfit: 60000,
      paybackPeriodMonths: 1,
      grossMarginPercent: 75,
    },
    marketReality: {
      whyItWorks: 'Evcil hayvanlarını aile üyesi gören köpek sahipleri, doğum günlerinde özel temalı kutlama ve sosyal medya içeriği üretmek için hazır kişiselleştirilmiş parti kutularını yoğun olarak sipariş ediyor.',
      idealLocationProfile: 'Evcil hayvan yoğunluğu yüksek metropoller, e-ticaret kargo ağı ve yerel veteriner anlaşmaları.',
      targetCustomer: 'Köpek sahipleri, pet influencer\'ları ve hayvan severler.',
      firstMonthTractionPlan: 'Instagram ve TikTok\'ta popüler köpek sahiplerine ücretsiz ilk parti kutusu hediye etmek ve popüler veteriner kliniklerine broşür bırakmak.',
    },
    setupProfile: {
      minimumSpaceM2: 10,
      requiredStaffCount: 1,
      coreEquipments: [
        'Özel Gıda Uyumlu Pasta Fırını ve Kalıpları',
        'Özel Baskı ve Paketleme / Kutu Şablonları',
        'Temalı Parti Aksesuarları ve Doğal Fıstık Ezmesi Stok',
      ],
    },
  },
  {
    id: 'pop-up-cinema',
    monthEdition: 'Aralık 2026',
    isFeaturedThisMonth: false,
    title: 'Mobil Gün Batımı ve Açık Hava Sinema Kurulumu (Pop-Up Cinema)',
    tagline: 'Bahçe, teras ve sahillere 2 saatte kurulan bohem şezlonglu açık hava sinema deneyimi.',
    imageUrl: 'https://images.unsplash.com/photo-1595769816263-9b910be24d5f?w=1200&auto=format&fit=crop&q=80',
    category: 'Deneyim ve Etkinlik',
    businessModelBadge: 'Dükkansız / Mobil',
    capitalRange: '45.000 – 70.000 TL',
    profitMarginBadge: '%85 Net Marj',
    sourceRegion: 'Küresel Trend',
    financials: {
      minCapital: 55000,
      monthlyAvgRevenue: 95000,
      monthlyNetProfit: 80000,
      paybackPeriodMonths: 1,
      grossMarginPercent: 85,
    },
    marketReality: {
      whyItWorks: 'Evlilik teklifleri, yıldönümleri, doğum günleri ve özel buluşmalarda otel ya da mekan kiralamak yerine kişiye özel açık hava sinema deneyimleri yüksek talep görüyor.',
      idealLocationProfile: 'Geniş bahçeli villa siteleri, teraslı konutlar, sahil kasabaları ve yazlık bölgeler.',
      targetCustomer: 'Çiftler, özel gün kutlayanlar, butik kurumsal ekipler.',
      firstMonthTractionPlan: 'İlk 5 kuruluma özel profesyonel video/drone çekimi yaparak Instagram Reels üzerinden yerel hedef kitle reklamları çıkmak.',
    },
    setupProfile: {
      minimumSpaceM2: 0,
      requiredStaffCount: 1,
      coreEquipments: [
        '4K Akıllı Taşınabilir Projeksiyon ve Şişme/Tripod Perde',
        'Bohem Kilim, Minder, Şezlong ve Fener Aydınlatma Seti',
        'Retro Patlamış Mısır Makinesi ve Bluetooth Surround Hoparlör',
      ],
    },
  },
  {
    id: 'epoksi-cicek-tablo',
    monthEdition: 'Aralık 2026',
    isFeaturedThisMonth: false,
    title: 'Özel Gün Çiçek Buketlerini Epoksi Reçine Tabloya Dönüştürme',
    tagline: 'Gelin buketi ve evlilik teklifi güllerini kristal reçine içinde sonsuz anı objesine çevirme.',
    imageUrl: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?w=1200&auto=format&fit=crop&q=80',
    category: 'Zanaat ve Hatıra',
    businessModelBadge: 'Düşük Sabit Maliyet',
    capitalRange: '25.000 – 40.000 TL',
    profitMarginBadge: '%85 Net Marj',
    sourceRegion: 'Avrupa Trendi',
    financials: {
      minCapital: 30000,
      monthlyAvgRevenue: 75000,
      monthlyNetProfit: 63000,
      paybackPeriodMonths: 1,
      grossMarginPercent: 85,
    },
    marketReality: {
      whyItWorks: 'Gelin buketleri ve teklif çiçekleri birkaç günde solarken, gelinler bu manevi anıyı sararmayan kristal reçine bloklarda ömür boyu saklamak istiyor.',
      idealLocationProfile: 'Ev atölyesi / küçük stüdyo, Türkiye geneli kargo altyapısı.',
      targetCustomer: 'Yeni evlenen gelinler, nişanlı çiftler, evlilik yıldönümü kutlayanlar.',
      firstMonthTractionPlan: 'Düğün fotoğrafçıları ve gelinlik tasarımcılarıyla komisyonlu iş birliği kurarak gelin paketlerine tanıtım kartı eklemek.',
    },
    setupProfile: {
      minimumSpaceM2: 12,
      requiredStaffCount: 1,
      coreEquipments: [
        'Silika Jel Hızlı Çiçek Kurutma Haznesi',
        'Sararmaz UV Dayanımlı Ultra Şeffaf Epoksi Reçine',
        'Silikon Döküm Kalıpları (Tepsi, Masa Saati, Kitap Desteği)',
      ],
    },
  },
  {
    id: 'mobil-ev-sarj-kurtarma',
    monthEdition: 'Aralık 2026',
    isFeaturedThisMonth: false,
    title: 'Mobil Elektrikli Araç (EV) Acil Şarj ve Kurtarma Kiti (On-Demand EV Rescue)',
    tagline: 'Yolda kalan elektrikli araçlara hafif ticari araçtan 15-20 dakikada 50-80 km acil menzil transferi.',
    imageUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&auto=format&fit=crop&q=80',
    category: 'Otomotiv ve Mobil Enerji',
    businessModelBadge: 'Dükkansız / Mobil',
    capitalRange: '180.000 – 320.000 TL',
    profitMarginBadge: '%80 Net Marj',
    sourceRegion: 'Avrupa ve İskandinav Trendi',
    financials: {
      minCapital: 250000,
      monthlyAvgRevenue: 190000,
      monthlyNetProfit: 152000,
      paybackPeriodMonths: 2,
      grossMarginPercent: 80,
    },
    marketReality: {
      whyItWorks: 'Togg, Tesla ve diğer elektrikli araçların yaygınlaşmasıyla şarjı tükenen sürücüler çekici çağırmak yerine yerinde hızlı acil şarj servisini tercih ediyor.',
      idealLocationProfile: 'Otoyol çıkışları, köprü geçiş aksları ve metropol ana arterleri.',
      targetCustomer: 'Elektrikli araç sahipleri, araç kiralama şirketleri ve kasko yol yardım sağlayıcıları.',
      firstMonthTractionPlan: 'Bölgesel yol yardım ve çekici firmalarıyla alt yüklenici anlaşması yaparak acil çağrı yönlendirmesi almak.',
    },
    setupProfile: {
      minimumSpaceM2: 0,
      requiredStaffCount: 1,
      coreEquipments: [
        'Taşınabilir Yüksek Güçlü DC Hızlı Şarj Ünitesi ve Batarya Paketi',
        'Hafif Ticari Araç İçi İnvertör ve Güvenlik Donanımı',
        'Tip 2 ve CCS2 Evrensel Şarj Kablo Seti',
      ],
    },
  },
];
