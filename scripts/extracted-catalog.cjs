

  MerchantCard,
  MerchantSectorTab,
} from '@/features/merchant-referral/types/merchant-referral.types';

export const MERCHANT_SECTOR_TABS: MerchantSectorTab[] = [
  {
    id: 'all',
    title: 'Tüm Kartvizitler',
    badge: '18+',
    iconName: 'LayoutGrid',
    description: 'Bölgenizdeki tüm onaylı esnaf ve işletmeci kartvizitleri',
  },
  {
    id: 'automotive',
    title: 'Oto & Sanayi',
    badge: 'Kasko / Ekspertiz',
    iconName: 'Car',
    description: 'Oto galeriler, sigorta acenteleri, ekspertiz ve oto servisleri',
  },
  {
    id: 'real-estate',
    title: 'Emlak & Tadilat',
    badge: 'DASK / Taşınma',
    iconName: 'Home',
    description: 'Emlak danışmanları, sigortacılar, nakliyat ve tadilat ustaları',
  },
  {
    id: 'corporate-finance',
    title: 'Finans & Hukuk',
    badge: 'SMMM / Avukat',
    iconName: 'Building2',
    description: 'Mali müşavirler, hukuk büroları, sanal ofis ve dijital ajanslar',
  },
  {
    id: 'food-hospitality',
    title: 'Yeme - İçme & Kafe',
    badge: 'Tedarik / İkram',
    iconName: 'Coffee',
    description: 'Butik kafeler, fırınlar, gurme şarküteri ve toplu ikram tedarikçileri',
  },
  {
    id: 'wedding-events',
    title: 'Düğün & Etkinlik',
    badge: 'Davet / Çekim',
    iconName: 'HeartHandshake',
    description: 'Davet salonları, fotoğrafçılar, çiçekçiler ve organizatörler',
  },
  {
    id: 'pet-care',
    title: 'Evcil Hayvan & Pet',
    badge: 'Klinik / Pansiyon',
    iconName: 'Dog',
    description: 'Veteriner klinikleri, pet otelleri, kuaförler ve pet shoplar',
  },
  {
    id: 'craft-services',
    title: 'Usta & Zanaat',
    badge: 'Hızlı Müdahale',
    iconName: 'Wrench',
    description: 'Çilingirler, terziler, elektrik ve sıhhi tesisat zanaatkarları',
  },
  {
    id: 'dijital-ai',
    title: 'Dijital & Yapay Zekâ',
    badge: 'SaaS / Yazılım',
    iconName: 'Cpu',
    description: 'Web geliştiriciler, yapay zekâ ajansları, SEO ve dijital çözüm ortakları',
  },
];

export const INITIAL_MERCHANT_CARDS: MerchantCard[] = [
  // 1. OTO & SİGORTA KÜMESİ
  {
    id: 'card-sigorta-guven',
    businessName: 'Kadıköy Güven Sigorta Acenteliği',
    ownerName: 'Ahmet Yılmaz',
    ownerTitle: 'Acente Müdürü & Kurucu',
    sectorCategory: 'automotive',
    sectorTitle: 'Sigorta Acentesi',
    profession: 'Kasko, Trafik & DASK Uzmanı',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Moda Cad. No:44/A',
    addressFull: 'Moda Cad. No:44/A, 34710 Kadıköy, İstanbul',
    latitude: 40.9855,
    longitude: 29.0270,
    phoneMasked: '+90 532 543 21 09',
    phoneUnmasked: '+90 532 543 21 09',
    emailMasked: 'ahmet.yilmaz@guvensigorta.com',
    emailUnmasked: 'ahmet.yilmaz@guvensigorta.com',
    website: 'www.guvensigorta.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2018,
    referralCount: 42,
    rating: 4.9,
    cardTheme: 'sky',
    servicesSummary:
      '24 yetkili sigorta şirketinden anında kasko, trafik ve DASK teklifi karşılaştırması; en uygun fiyat avantajı ve 15 dakikada anında dijital poliçe teslimi.',
    targetReferrals:
      'Araç satan oto galeriler, ev kiralayan/satan emlakçılar; kasko ve poliçe işlerinizi güvenle bize paslayabilirsiniz.',
    symbioticPartners: ['Oto Galeriler', 'Emlak Danışmanları', 'Oto Ekspertizler'],
    specialNeighborOffer: 'Komşu esnaflara ve yönlendirdiği projelere %15 ek komisyon indirimi',
  },
  {
    id: 'card-oto-elit',
    businessName: 'Elit Motorlu Araçlar & Galeri',
    ownerName: 'Murat Demir',
    ownerTitle: 'İşletme Sahibi & Galeri Müdürü',
    sectorCategory: 'automotive',
    sectorTitle: 'Oto Galeri',
    profession: '2. El Premium & Ticari Araç Alım-Satım',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Fahrettin Kerim Gökay Cad. No:118',
    addressFull: 'Fahrettin Kerim Gökay Cad. No:118, 34724 Kadıköy, İstanbul',
    latitude: 40.9902,
    longitude: 29.0410,
    phoneMasked: '+90 533 874 52 11',
    phoneUnmasked: '+90 533 874 52 11',
    emailMasked: 'murat.demir@elitaraclar.com',
    emailUnmasked: 'murat.demir@elitaraclar.com',
    website: 'www.elitaraclar.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2016,
    referralCount: 38,
    rating: 4.8,
    cardTheme: 'slate',
    servicesSummary:
      'Ekspertiz garantili, kurumsal faturalı 2. el binek ve hafif ticari araç tedariki ve takas desteği.',
    targetReferrals:
      'Araç satışı veya filo yenileme işlerini paslayan esnaf komşularımıza öncelikli takas ve komisyon.',
    symbioticPartners: ['Sigorta Acenteleri', 'Oto Ekspertiz', 'Oto Yıkama & Detailing'],
    specialNeighborOffer: 'Komşu esnaf yönlendirmelerinde alım-satım noter masrafları tarafımızdan karşılanır',
  },
  {
    id: 'card-oto-pro-ekspertiz',
    businessName: 'ProTest Bağımsız Oto Ekspertiz',
    ownerName: 'Serkan Öztürk',
    ownerTitle: 'TSE Onaylı Baş Eksper',
    sectorCategory: 'automotive',
    sectorTitle: 'Oto Ekspertiz',
    profession: '4x4 Dinamo, Kaporta & Motor Teşhis',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Hasanpaşa Sanayi Sitesi D Blok',
    latitude: 40.9965,
    longitude: 29.0425,
    phoneMasked: '0542 389 45 78',
    phoneUnmasked: '0542 389 45 78',
    emailMasked: 'serkan.ozturk@protestekspertiz.com',
    emailUnmasked: 'serkan.ozturk@protestekspertiz.com',
    website: 'www.protestekspertiz.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2020,
    referralCount: 29,
    rating: 4.9,
    cardTheme: 'sky',
    servicesSummary:
      'Tarafsız ve noter onaylı full ekspertiz raporu. Dyno test, yanal kayma, fren testi ve mikron boya kontrolü.',
    targetReferrals:
      'Oto galeri ve filo kiralama yapan esnaflar; ekspertiz gerektiren işlerinizi bekletmeden güvenle inceleyelim.',
    symbioticPartners: ['Oto Galericiler', 'Sigortacılar', 'Oto Mekanik Servisleri'],
    specialNeighborOffer: 'Komşu esnaf yönlendirmelerine Full VIP Paket %20 indirimli',
  },

  // 2. EMLAK & TADİLAT KÜMESİ
  {
    id: 'card-emlak-vadi',
    businessName: 'Vadi Gayrimenkul & Yatırım',
    ownerName: 'Meltem Karaca',
    ownerTitle: 'Broker & Değerleme Uzmanı',
    sectorCategory: 'real-estate',
    sectorTitle: 'Emlak Danışmanlığı',
    profession: 'Konut, Ticari Mülk & Devir Danışmanlığı',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Bağdat Caddesi No:280',
    addressFull: 'Bağdat Caddesi No:280, 34728 Kadıköy, İstanbul',
    latitude: 40.9685,
    longitude: 29.0610,
    phoneMasked: '+90 535 912 34 56',
    phoneUnmasked: '+90 535 912 34 56',
    emailMasked: 'meltem.karaca@vadigayrimenkul.com',
    emailUnmasked: 'meltem.karaca@vadigayrimenkul.com',
    website: 'www.vadigayrimenkul.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2017,
    referralCount: 56,
    rating: 5.0,
    cardTheme: 'emerald',
    servicesSummary:
      'Hızlı kiralama, portföy pazarlama, yatırım analizi ve tapu takip işlemleri. Doğrulanmış kurumsal portföyler.',
    targetReferrals:
      'Evini taşıyan, ofis arayan veya devren işletme satışı olan işleri paslayın; komisyonu paylaşalım.',
    symbioticPartners: ['Sigortacılar (DASK)', 'Evden Eve Nakliyat', 'Tadilat & Boya Ustaları'],
    specialNeighborOffer: 'Komşu esnaflara ücretsiz rayiç değerleme ve devir ilan danışmanlığı',
  },
  {
    id: 'card-nakliyat-lider',
    businessName: 'Lider Asansörlü Evden Eve Nakliyat',
    ownerName: 'Kemal Arslan',
    ownerTitle: 'Filo Yöneticisi & Kurucu',
    sectorCategory: 'real-estate',
    sectorTitle: 'Evden Eve Nakliyat',
    profession: 'Şehir İçi / Dışı Sigortalı Taşıma & Depolama',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Göztepe Mah. Taşdelen Sk.',
    addressFull: 'Göztepe Mah. Taşdelen Sk. No:12, 34730 Kadıköy, İstanbul',
    latitude: 40.9780,
    longitude: 29.0620,
    phoneMasked: '+90 544 650 78 90',
    phoneUnmasked: '+90 544 650 78 90',
    emailMasked: 'kemal.arslan@lidernakliyat.com',
    emailUnmasked: 'kemal.arslan@lidernakliyat.com',
    website: 'www.lidernakliyat.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2015,
    referralCount: 47,
    rating: 4.8,
    cardTheme: 'indigo',
    servicesSummary:
      'Mobilya montaj-demontaj, hijyenik koli ambalajlama ve 14. kata kadar mobil hidrolik asansörlü taşıma.',
    targetReferrals:
      'Emlakçı komşularımız kiraladığı veya sattığı evlerin nakliye işlerini bize paslayabilir.',
    symbioticPartners: ['Emlak Danışmanları', 'Depolama Şirketleri', 'Mobilya Mağazaları'],
    specialNeighborOffer: 'Emlakçı komşularımızın pasladığı ev/ofis taşıma işlerine %15 indirim + 10 adet ücretsiz koli',
  },
  {
    id: 'card-tadilat-usta',
    businessName: 'UstaMim İç Mimarlık & Anahtar Teslim Tadilat',
    ownerName: 'Oğuzhan Kaya',
    ownerTitle: 'İç Mimar',
    sectorCategory: 'real-estate',
    sectorTitle: 'Tadilat & Mimarlık',
    profession: 'Komple Ev & Ofis Renovasyonu, Boya & Parke',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Caferağa Mah. Şair Nefi Sk. No:8',
    latitude: 40.9880,
    longitude: 29.0260,
    phoneMasked: '0536 789 12 88',
    phoneUnmasked: '0536 789 12 88',
    emailMasked: 'oguzhan.kaya@ustamim.com.tr',
    emailUnmasked: 'oguzhan.kaya@ustamim.com.tr',
    website: 'www.ustamim.com.tr',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2019,
    referralCount: 34,
    rating: 4.9,
    cardTheme: 'rose',
    servicesSummary:
      'Sıhhi tesisat, elektrik, alçıpan, mutfak banyo yenileme ve 3D görselleştirme ile taahhütlü anahtar teslim.',
    targetReferrals:
      'Eski ev alan veya yeni dükkan tutan işletmecileri bize yönlendirin; referans priminizi hemen ödeyelim.',
    symbioticPartners: ['Emlakçılar', 'Sıhhi Tesisatçılar', 'Mutfak & Banyo İmalatçıları'],
    specialNeighborOffer: 'Komşu esnaf dükkan tadilatlarında malzeme maliyetine işçilik garantisi',
  },

  // 3. FİNANS & HUKUK KÜMESİ
  {
    id: 'card-smmm-denetim',
    businessName: 'Kaya & Ortakları Mali Müşavirlik & SMMM',
    ownerName: 'Süreyya Kaya',
    ownerTitle: 'Kıdemli Mali Müşavir & Bağımsız Denetçi',
    sectorCategory: 'corporate-finance',
    sectorTitle: 'Mali Müşavirlik (SMMM)',
    profession: 'Şirket Kuruluşu, Bordrolama & Vergi Planlaması',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Rıhtım Cad. Başiskele İş Merkezi K:4',
    addressFull: 'Rıhtım Cad. Başiskele İş Merkezi K:4, 34714 Kadıköy, İstanbul',
    latitude: 40.9920,
    longitude: 29.0230,
    phoneMasked: '+90 532 230 45 66',
    phoneUnmasked: '+90 532 230 45 66',
    emailMasked: 'sureyya.kaya@kayamuhasebe.com',
    emailUnmasked: 'sureyya.kaya@kayamuhasebe.com',
    website: 'www.kayamuhasebe.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2014,
    referralCount: 63,
    rating: 5.0,
    cardTheme: 'emerald',
    servicesSummary:
      'Limited, Şahıs ve A.Ş. kuruluşları, MERSİS işlemleri, vergi teşvikleri ve KOSGEB hibe danışmanlığı.',
    targetReferrals:
      'Yeni işletme kuran, avukatlık veya sanal ofis ihtiyacı olan tüm girişimcileri karşılıklı paslaşalım.',
    symbioticPartners: ['Avukatlar', 'Sanal Ofis Sağlayıcıları', 'Web & Yazılım Ajansları'],
    specialNeighborOffer: 'Yeni şirket kuracak girişimcilere ilk 2 ay ön muhasebe ve beyanname ücretsiz',
  },
  {
    id: 'card-avukat-hukuk',
    businessName: 'Bozkurt Hukuk & Danışmanlık Bürosu',
    ownerName: 'Av. Elif Bozkurt',
    ownerTitle: 'Kurucu Avukat',
    sectorCategory: 'corporate-finance',
    sectorTitle: 'Hukuk Bürosu',
    profession: 'Ticaret Hukuku, Sözleşmeler & Kira Uyuşmazlıkları',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Söğütlüçeşme Cad. No:62/5',
    latitude: 40.9910,
    longitude: 29.0340,
    phoneMasked: '0533 654 32 21',
    phoneUnmasked: '0533 654 32 21',
    emailMasked: 'elif.bozkurt@bozkurthukuk.av.tr',
    emailUnmasked: 'elif.bozkurt@bozkurthukuk.av.tr',
    website: 'www.bozkurthukuk.av.tr',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2016,
    referralCount: 41,
    rating: 4.9,
    cardTheme: 'indigo',
    servicesSummary:
      'Şirket devir sözleşmeleri, hissedarlar anlaşması, kira tahliye protokolleri ve icra-alacak takibi.',
    targetReferrals:
      'İşletme devredenler, mali müşavirler ve emlakçılar; hukuki sözleşmelerde hızlı ve hatasız çözüm ortağınızız.',
    symbioticPartners: ['Mali Müşavirler', 'Emlakçılar', 'Şirket Yöneticileri'],
    specialNeighborOffer: 'Komşu esnaflara ücretsiz ilk hukuki risk analizi ve sözleşme ön incelemesi',
  },
  {
    id: 'card-sanal-ofis',
    businessName: 'Kolektif Hub Sanal Ofis & Coworking',
    ownerName: 'Can Berk Tunç',
    ownerTitle: 'Operasyon Yöneticisi',
    sectorCategory: 'corporate-finance',
    sectorTitle: 'Sanal Ofis',
    profession: 'Prestijli Yasal Adres, Posta & Toplantı Odası',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Moda Bostan Sok. No:14',
    latitude: 40.9840,
    longitude: 29.0290,
    phoneMasked: '0541 210 98 50',
    phoneUnmasked: '0541 210 98 50',
    emailMasked: 'can.berk@kolektifhub.com',
    emailUnmasked: 'can.berk@kolektifhub.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2021,
    referralCount: 35,
    rating: 4.8,
    cardTheme: 'sky',
    servicesSummary:
      'Şirket kuruluşuna hazır yasal adres, kargo karşılama, sekreterya ve saatlik/günlük toplantı odaları.',
    targetReferrals:
      'Mali müşavirler ve dijital ajanslar; şirket kuruluşu ve sanal ofis ihtiyacı olan işleri yönlendirin.',
    symbioticPartners: ['Mali Müşavirler', 'Yazılım Geliştiriciler', 'Dijital Ajanslar'],
    specialNeighborOffer: 'Komşu esnaf yönlendirmelerinde yıllık abonelikte 3 ay ücretsiz adres kullanımı',
  },

  // 4. YEME - İÇME & KAFE KÜMESİ
  {
    id: 'card-firin-tatli',
    businessName: 'Artisan Moda Ekmek & Pastacılık',
    ownerName: 'Burak Sezgin',
    ownerTitle: 'Şef & Fırıncı',
    sectorCategory: 'food-hospitality',
    sectorTitle: 'Fırın & Butik Pastane',
    profession: 'Ekşi Mayalı Ekmek, Kruvasan & Toptan Pasta',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Caferağa Mah. Moda Cad. No:92',
    addressFull: 'Caferağa Mah. Moda Cad. No:92, 34710 Kadıköy, İstanbul',
    latitude: 40.9835,
    longitude: 29.0265,
    phoneMasked: '+90 537 418 90 19',
    phoneUnmasked: '+90 537 418 90 19',
    emailMasked: 'burak.sezgin@artisanmoda.com',
    emailUnmasked: 'burak.sezgin@artisanmoda.com',
    website: 'www.artisanmoda.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2019,
    referralCount: 52,
    rating: 4.9,
    cardTheme: 'amber',
    servicesSummary:
      'Kafeler ve restoranlar için günlük taze kruvasan, ekşi maya baget, cheesecake ve butik tatlı tedariki.',
    targetReferrals:
      'Mutfaksız üçüncü nesil kahveciler ve catering yapan komşular; taze günlük unlu mamul tedarik ediyoruz.',
    symbioticPartners: ['Kafeler', 'Etkinlik Organizatörleri', 'Kahvaltı Mekanları'],
    specialNeighborOffer: 'Komşu kafelere ilk hafta deneme ürünleri ve toptan liste fiyatından %20 indirim',
  },

  // 5. DÜĞÜN & ETKİNLİK KÜMESİ
  {
    id: 'card-foto-studio',
    businessName: 'Işık & An Düğün & Moda Fotoğrafçılığı',
    ownerName: 'Ece & Barış Doğan',
    ownerTitle: 'Sanat Yönetmeni & Fotoğrafçı',
    sectorCategory: 'wedding-events',
    sectorTitle: 'Fotoğraf Stüdyosu',
    profession: 'Düğün Hikayesi, Dış Çekim & Dron Çekimi',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Kalamış Fener Cad. No:18',
    addressFull: 'Kalamış Fener Cad. No:18, 34726 Kadıköy, İstanbul',
    latitude: 40.9760,
    longitude: 29.0380,
    phoneMasked: '+90 543 321 89 67',
    phoneUnmasked: '+90 543 321 89 67',
    emailMasked: 'ece.dogan@isikfoto.com',
    emailUnmasked: 'ece.dogan@isikfoto.com',
    website: 'www.isikfoto.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2017,
    referralCount: 48,
    rating: 5.0,
    cardTheme: 'rose',
    servicesSummary:
      'Save the Date, belgesel düğün hikayesi, stüdyo ve dış çekim, panoramik albüm baskı teslimi.',
    targetReferrals:
      'Düğün salonları, gelinlikçiler ve çiçekçiler; evlenen çiftlerin fotoğraf ihtiyaçlarını güvenle çözelim.',
    symbioticPartners: ['Düğün Salonları', 'Gelinlik & Moda Evleri', 'Çiçekçiler'],
    specialNeighborOffer: 'Paslanan her çifte özel ahşap anı albümü hediye + esnafa referans teşekkürü',
  },

  // 6. EVCİL HAYVAN KÜMESİ
  {
    id: 'card-vet-can',
    businessName: 'Can Dostum 7/24 Veteriner Polikliniği',
    ownerName: 'Uzm. Vet. Hek. Deniz Çetin',
    ownerTitle: 'Başhekim & Kurucu Hekim',
    sectorCategory: 'pet-care',
    sectorTitle: 'Veteriner Kliniği',
    profession: 'Cerrahi, Dahiliye, Röntgen & 7/24 Acil Müdahale',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Osmanağa Mah. Ali Suavi Sk. No:24',
    addressFull: 'Osmanağa Mah. Ali Suavi Sk. No:24, 34714 Kadıköy, İstanbul',
    latitude: 40.9895,
    longitude: 29.0310,
    phoneMasked: '+90 530 890 12 40',
    phoneUnmasked: '+90 530 890 12 40',
    emailMasked: 'deniz.cetin@candostumvet.com',
    emailUnmasked: 'deniz.cetin@candostumvet.com',
    website: 'www.candostumvet.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2018,
    referralCount: 60,
    rating: 4.9,
    cardTheme: 'emerald',
    servicesSummary:
      'Gelişmiş laboratuvar tahlilleri, dijital röntgen, cerrahi operasyonlar, aşı takip sistemi ve 7/24 acil servis.',
    targetReferrals:
      'Pet shop ve pet kuaförü komşularımız; aşısız veya sağlık kontrolü gereken tüm can dostları bize yönlendirebilir.',
    symbioticPartners: ['Pet Shoplar', 'Pet Kuaförleri', 'Köpek Eğitmenleri'],
    specialNeighborOffer: 'Komşu esnaf canlarına ücretsiz ilk genel muayene ve çip kontrolü',
  },

  // 7. USTA & ZANAAT KÜMESİ
  {
    id: 'card-cilingir-kale',
    businessName: 'Kale Çilingir & Kasa Güvenlik Sistemleri',
    ownerName: 'Hüseyin Usta',
    ownerTitle: 'Usta Kilit Teknisyeni',
    sectorCategory: 'craft-services',
    sectorTitle: 'Çilingir & Güvenlik',
    profession: '15 Dk Kapı Açma, Çelik Kapı Göbeği & Akıllı Kilit',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Söğütlüçeşme Tren İstasyonu Yanı',
    addressFull: 'Söğütlüçeşme Tren İstasyonu Yanı No:4, 34722 Kadıköy, İstanbul',
    latitude: 40.9930,
    longitude: 29.0370,
    phoneMasked: '+90 535 765 43 10',
    phoneUnmasked: '+90 535 765 43 10',
    emailMasked: 'huseyin.usta@kalecilingir.com',
    emailUnmasked: 'huseyin.usta@kalecilingir.com',
    website: 'www.kalecilingir.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2012,
    referralCount: 71,
    rating: 5.0,
    cardTheme: 'amber',
    servicesSummary:
      'Hasarsız kapı açma, tuzaklı kilit montajı, oto çilingir, kasa açma ve bina giriş şifreli kart sistemleri.',
    targetReferrals:
      'Emlakçılar yeni kiracıya anahtar teslim ederken; kapı göbeği değişiminde anında dükkandayız.',
    symbioticPartners: ['Emlak Danışmanları', 'Apartman Yöneticileri', 'Oto Tamircileri'],
    specialNeighborOffer: 'Emlakçı komşularımıza nöbetçi saatlerde dahi standart gündüz tarifesi',
  },

  // 8. ANKARA / ÇANKAYA ESNAFI
  {
    id: 'card-hukuk-baskent',
    businessName: 'Başkent Kurumsal Hukuk & Arabuluculuk',
    ownerName: 'Av. Hakan Yıldız',
    ownerTitle: 'Kurucu Avukat & Uzman Arabulucu',
    sectorCategory: 'corporate-finance',
    sectorTitle: 'Hukuk & Arabuluculuk',
    profession: 'Ticaret Hukuku, Şirket Sözleşmeleri & Tahkim',
    city: 'Ankara',
    district: 'Çankaya',
    addressSummary: 'Tunalı Hilmi Cad. No:82/6',
    addressFull: 'Tunalı Hilmi Cad. No:82/6, 06680 Çankaya, Ankara',
    latitude: 39.9042,
    longitude: 32.8597,
    phoneMasked: '+90 312 428 15 50',
    phoneUnmasked: '+90 312 428 15 50',
    emailMasked: 'hakan.yildiz@baskenthukuk.av.tr',
    emailUnmasked: 'hakan.yildiz@baskenthukuk.av.tr',
    website: 'www.baskenthukuk.av.tr',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2014,
    referralCount: 54,
    rating: 4.9,
    cardTheme: 'indigo',
    servicesSummary:
      'Ticari şirket sözleşmeleri, esnaf ortaklık protokolleri ve iş hukuku arabuluculuğunda hızlı çözüm.',
    targetReferrals:
      'Mali müşavirler ve sanal ofis işletmecileri; şirket kuruluşu ve ticari dava işlerini bize yönlendirebilir.',
    symbioticPartners: ['Mali Müşavirler (SMMM)', 'Sanal Ofisler', 'Emlak Brokerları'],
    specialNeighborOffer: 'Komşu esnaflara ilk sözleşme inceleme ve hukuki danışmanlık ücretsiz',
  },

  // 9. İZMİR / KONAK ESNAFI
  {
    id: 'card-dijital-ege',
    businessName: 'Ege Dijital Web & Yazılım Çözümleri',
    ownerName: 'Selin Arda',
    ownerTitle: 'Dijital Ajans Başkanı & Yazılım Mimarı',
    sectorCategory: 'corporate-finance',
    sectorTitle: 'Web Yazılım & E-Ticaret',
    profession: 'Kurumsal Web Sitesi, E-Ticaret & Google SEO',
    city: 'İzmir',
    district: 'Konak',
    addressSummary: 'Alsancak Kıbrıs Şehitleri Cad. No:45',
    addressFull: 'Alsancak Kıbrıs Şehitleri Cad. No:45, 35220 Konak, İzmir',
    latitude: 38.4382,
    longitude: 27.1438,
    phoneMasked: '+90 232 464 90 75',
    phoneUnmasked: '+90 232 464 90 75',
    emailMasked: 'selin.arda@egedijital.com',
    emailUnmasked: 'selin.arda@egedijital.com',
    website: 'www.egedijital.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2019,
    referralCount: 41,
    rating: 4.8,
    cardTheme: 'sky',
    servicesSummary:
      'Esnaflara özel 48 saatte anahtar teslim e-ticaret sitesi, kurumsal web tasarımı ve Google Harita optimizasyonu.',
    targetReferrals:
      'Mali müşavirler ve reklam ajansları; yeni açılan işletmelerin dijital kurulum işlerini bize yönlendirebilir.',
    symbioticPartners: ['Mali Müşavirler', 'Tasarımcılar', 'Fotoğrafçılar'],
    specialNeighborOffer: 'Komşu esnafa ücretsiz Google Haritalar SEO ve işletme profili kurulumu',
  },

  // 10. BURSA / NİLÜFER ESNAFI
  {
    id: 'card-oto-nilufer',
    businessName: 'Nilüfer Mekanik Servis & Yedek Parça',
    ownerName: 'İsmail Usta',
    ownerTitle: 'Baş Usta & Servis Müdürü',
    sectorCategory: 'automotive',
    sectorTitle: 'Oto Mekanik & Bakım',
    profession: 'Periyodik Bakım, Fren & Bilgisayarlı Arıza Tespit',
    city: 'Bursa',
    district: 'Nilüfer',
    addressSummary: 'Küçük Sanayi Sitesi 12. Blok No:8',
    addressFull: 'Küçük Sanayi Sitesi 12. Blok No:8, 16120 Nilüfer, Bursa',
    latitude: 40.2075,
    longitude: 28.9320,
    phoneMasked: '+90 224 441 23 90',
    phoneUnmasked: '+90 224 441 23 90',
    emailMasked: 'ismail.usta@nilufermekanik.com',
    emailUnmasked: 'ismail.usta@nilufermekanik.com',
    website: 'www.nilufermekanik.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2011,
    referralCount: 68,
    rating: 4.9,
    cardTheme: 'slate',
    servicesSummary:
      'Tüm marka ve modellerde bilgisayarlı arıza teşhisi, orijinal yedek parça ve garantili periyodik mekanik bakım.',
    targetReferrals:
      'Oto galericiler ve ekspertiz merkezleri; araç alım-satım öncesi ve sonrası mekanik revizyon işlerini bize yönlendirebilir.',
    symbioticPartners: ['Oto Ekspertizler', 'Oto Galeriler', 'Sigorta Acenteleri'],
    specialNeighborOffer: 'Komşu esnaf araçlarına ücretsiz 24 nokta mekanik check-up',
  },
];

// =============================================================================
// DERİNLEMESİNE SEKTÖREL ÖNERİLER (UZMANLIKLAR, ÇAPRAZ/PARALEL KOMŞULAR & JESTLER)
// =============================================================================
export const SECTOR_RECOMMENDATIONS: Record<
  string,
  {
    professions: string[];
    partners: string[];
    offers: string[];
  }
> = {
  automotive: {
    professions: [
      'Sigorta Acentesi & Aracılık',
      'Oto Ekspertiz & Raporlama',
      'Oto Mekanik & Periyodik Bakım',
      'Oto Galeri & 2. El Araç Alım-Satım',
      'Oto Lastik, Jant & Rot Balans',
      'Kaporta, Boya & Mini Onarım',
      'Oto Elektrik & Akü Servisi',
      'Oto Yıkama & Detailing / Boya Koruma',
      'Oto Kurtarıcı & 7/24 Çekici Hizmeti',
      'Oto Yedek Parça & Aksesuar',
      'Araç Kiralama (Rent a Car)',
      'Oto Cam & Film Servisi',
    ],
    partners: [
      'Oto Galeriler & 2. El Araç',
      'Oto Ekspertiz Merkezleri',
      'Sigorta Acenteleri',
      'Oto Mekanik & Bakım Servisleri',
      'Oto Lastik & Rot Balansçılar',
      'Oto Yıkama & Detailing Merkezleri',
      '7/24 Oto Çekici & Kurtarıcılar',
      'Oto Elektrik & Akü Bayileri',
      'Kaporta & Boya Atölyeleri',
      'Araç Kiralama (Rent a Car) Ofisleri',
      'Oto Yedek Parçacılar & Nalburlar',
      'Akaryakıt İstasyonları & Dinlenme Tesisleri',
    ],
    offers: [
      '%15 Komşu Esnaf İndirimi',
      'Ücretsiz 24 Nokta Mekanik Arıza Tespiti',
      'Nöbetçi 7/24 Çekici Önceliği & %20 İndirim',
      'Ücretsiz İç-Dış Ozon Dezenfeksiyonu',
    ],
  },
  'real-estate': {
    professions: [
      'Emlak Danışmanı & Broker',
      'Ticari Gayrimenkul & Yatırım Danışmanı',
      'Evden Eve Nakliyat & Eşya Depolama',
      'İç Mimar & Anahtar Teslim Tadilat',
      'Usta Kilit & Çilingir Servisi',
      'Boya, Badana & Alçı / Kartonpiyer',
      'Elektrik Tesisatı & Akıllı Ev Sistemleri',
      'Sıhhi Tesisat, Kombi & Doğalgaz',
      'Mutfak & Banyo Dolap / Mobilya İmalatı',
      'Cam Balkon, PVC & Alüminyum Doğrama',
      'Gayrimenkul Değerleme / Ekspertiz',
      'Apartman & Site Profesyonel Yönetimi',
    ],
    partners: [
      'Emlak Ofisleri & Brokerlar',
      'Evden Eve Nakliyat & Depolama Şirketleri',
      'Usta Kilit & Çilingirler',
      'İç Mimar & Dekorasyon Ustaları',
      'Boya, Badana & Tadilat Ekipleri',
      'Elektrik & Sıhhi Tesisatçılar',
      'Sigorta Acenteleri (DASK & Konut)',
      'Mali Müşavirler (Tapu Harcı & Kira Beyanı)',
      'Apartman & Site Yöneticileri',
      'Mobilya & Beyaz Eşya Mağazaları',
      'Temizlik & Halı Yıkama Şirketleri',
      'Hukuk Büroları (Kira & Gayrimenkul Hukuku)',
    ],
    offers: [
      'Yeni Taşınan Komşuya İlk Kilit Değişimi %20 İndirimli',
      'Ücretsiz Gayrimenkul Rayiç Değerleme Raporu',
      'Taşınma Sonrası İlk Ev Temizliğinde %15 Jest',
      'Tadilat & Boya Keşif Hizmeti Ücretsiz',
    ],
  },
  'corporate-finance': {
    professions: [
      'Mali Müşavir (SMMM & Bağımsız Denetçi)',
      'Hukuk & Şirketler Danışmanı (Avukat)',
      'Marka, Patent & Tasarım Vekili',
      'Sanal Ofis, Hazır Ofis & Coworking',
      'KOSGEB & Hibe / Teşvik Danışmanı',
      'Yeminli Tercüme & Noter Takipçisi',
      'Web Tasarım & Yazılım Ajansı',
      'Dijital Pazarlama & Sosyal Medya Yönetimi',
      'Matbaa, Dijital Baskı & Promosyon',
      'İK, Bordrolama & Bordro Denetimi',
      'Gümrük Müşaviri & Dış Ticaret Danışmanı',
      'Sigorta Acentesi (Ticari & Mesleki Sorumluluk)',
    ],
    partners: [
      'Yeni Kurulan Girişimler & KOBİler',
      'Mali Müşavirler & Denetçiler',
      'Hukuk & Avukatlık Büroları',
      'Sanal Ofis & İş Merkezleri',
      'Web Tasarım & Yazılım Ajansları',
      'Emlak Ofisleri (Ofis Kiralama/Satış)',
      'Sigorta Acenteleri (İşyeri & Sorumluluk)',
      'Matbaa & Reklam Ajansları',
      'Yeminli Tercümanlar',
      'Bilişim & Siber Güvenlik Firmaları',
      'Yatırımcılar & Melek Ağları',
      'Bankalar & Kredi Danışmanları',
    ],
    offers: [
      'İlk Şirket Kuruluşu Danışmanlığı Ücretsiz',
      'Komşu Esnafa %20 İndirimli Defter Tutma Bedeli',
      'Sözleşme & KVKK Uyum Ön İncelemesi Ücretsiz',
      'İlk Ay Sanal Ofis ve Sekreterya Hizmeti %25 İndirimli',
    ],
  },
  'food-hospitality': {
    professions: [
      'Nitelikli 3. Dalga Kahveci & Kafe',
      'Gurme Fırın & Butik Pastane',
      'Catering & Toplu Yemek Hizmetleri',
      'Geleneksel Kebap, Pide & Lahmacun',
      'Şarküteri, Yöresel Ürün & Gurme Peynir',
      'Ev Yemekleri & Butik Tabldot',
      'Çiğköfte, Dürüm & Hızlı Lezzet',
      'Döner & Izgara Lezzetleri',
      'Meyve Sebze & Organik Manav',
      'Kasap & Gurme Et Satışı',
      'Tatlıcı, Baklavacı & Dondurmacı',
      'Balık Restoranı & Günlük Taze Balık',
    ],
    partners: [
      'Plaza & Ofis Binaları (Toplu Yemek/Toplantı)',
      'Tasarım & Yazılım Ofisleri',
      'Düğün & Davet Organizasyon Şirketleri',
      'Çiçekçiler & Hediye Dükkanları',
      'Gelinlikçiler & Kuaförler',
      'Butik Oteller & Pansiyonlar',
      'Spor Salonları & Pilates Stüdyoları (Sağlıklı Menü)',
      'Apartman & Site Yönetimleri',
      'Oto Sanayi & Sanayi Esnafı (Öğle Yemeği)',
      'Etkinlik & Parti Malzemecileri',
      'Gıda Toptancıları & Şarküteriler',
      'Kurye & Hızlı Teslimat Ekipleri',
    ],
    offers: [
      'Komşu Esnaf ve Çalışanlarına %15 Sürekli İndirim',
      'Toplu Ofis Kahvaltı ve Toplantı Siparişlerinde İkram Tatlı',
      'Her 10 Kahveye 1 Gurme Kahve Hediye',
      'Özel Gün ve Toplantı Masası Rezervasyonunda Şefin İkramı',
    ],
  },
  'wedding-events': {
    professions: [
      'Düğün, Nişan & Dış Çekim Fotoğrafçısı',
      'Çiçek Tasarım, Gelin Buketi & Davet',
      'Kır Düğünü Alanı & Davet Salonu',
      'Gelinlik, Bindallı & Kaftan Tasarım Atölyesi',
      'Damatlık & Özel Dikim Terzisi',
      'Kına, Nişan & Düğün Organizasyon Firması',
      'Ses, Işık & Canlı Müzik / DJ Grubu',
      'Davetiye, Nikah Şekeri & Özel Hediyelik',
      'Gelin Saçı & Profesyonel Porselen Makyaj',
      'Kuyumcu & Alyans / Mücevher Uzmanı',
      'Butik Düğün Pastası & Candy Bar Tasarımı',
      'Klasik & VIP Gelin Arabası Kiralama',
    ],
    partners: [
      'Kuaför & Güzellik Merkezleri',
      'Kuyumcular & Mücevheratçılar',
      'Gelinlik & Damatlık Mağazaları',
      'Düğün & Davet Salonları / Kır Alanları',
      'Çiçekçiler & Gelin Arabası Tasarımcıları',
      'Düğün Fotoğrafçıları & Kameramanlar',
      'Catering & Butik Pastaneler',
      'Müzik Grubu & DJ Ekipleri',
      'Davetiye & Matbaa Atölyeleri',
      'Estetisyenler & Cilt Bakım Merkezleri',
      'Lüks / Klasik Araç Kiralama',
      'Balayı Seyahat Acenteleri',
    ],
    offers: [
      'Komşu Esnaf Yönlendirmesine %10 Ekstra Paket İndirimi',
      'Düğün Çekiminde Ücretsiz Drone Hava Çekimi ve Klip',
      'Gelin Buketi Yanında Damat Yaka Çiçeği Hediye',
      'Düğün Pastası Yanında 50 Kişilik Makaron Kulesi Jest',
    ],
  },
  'pet-care': {
    professions: [
      'Veteriner Hekim & Cerrahi Klinik',
      'Pet Kuaför, Banyo & Medikal Spa',
      'Köpek Eğitmeni & Davranış Terapisti',
      'Pet Oteli, Pansiyon & Gündüz Bakımevi',
      'Pet Shop, Premium Mama & Aksesuar',
      'Kedi Evi & Butik Kedi Pansiyonu',
      'Pet Taksi & Acil Hayvan Nakil Servisi',
      'Akvaryum & Egzotik Hayvan Bakımı',
      'Doğal Ev Yapımı Köpek Ödül & Yaş Mama',
      'Mobil Veteriner & Yerinde Aşı / Muayene',
      'Evcil Hayvan Kayıp & Güvenlik Takip',
      'Pet Fotoğrafçılığı & Hatıra Albümü',
    ],
    partners: [
      'Site & Apartman Yöneticileri',
      'Park & Sahil Çevresindeki Kafeler',
      'Pet Dostu Restoranlar & Oteller',
      'Veteriner Klinikleri & Pet Kuaförleri',
      'Köpek Eğitim Merkezleri & Oteller',
      'Pet Sahipleri Toplulukları',
      'Evcil Hayvan Sigorta Acenteleri',
      'Doğasever & Spor Kulüpleri',
      'Bahçe & Peyzaj Düzenleme Firmaları',
      'Pet Taksi & Kurye Hizmetleri',
      'Çevre Sakinleri & Hayvansever Dernekleri',
      'Pet Butik & Aksesuar Üreticileri',
    ],
    offers: [
      'Komşu Esnafın Evcil Hayvanına İlk Genel Muayene Ücretsiz',
      'Yıllık Aşı Takviminde %15 Sürekli İndirim',
      'İlk Tüy Kesimi & Banyo Paketinde %20 Komşu Jest',
      'Acil Durum Gece Nöbet Çağrısında İndirimli Standart Tarife',
    ],
  },
  'craft-services': {
    professions: [
      'Usta Kilit & 7/24 Çilingir Servisi',
      'Elektrik Arıza, Aydınlatma & Akıllı Ev',
      'Kombi & Klima Yetkili Servisi / Montaj',
      'Sıhhi Tesisat, Su Kaçağı & Tıkanıklık Açma',
      'Beyaz Eşya Teknik Servisi & Tamiri',
      'Marangoz & Özel Ahşap Mobilya İmalatı',
      'Alüminyum Doğrama, Sineklik & Cam Balkon',
      'Koltuk Döşeme, Tamir & Yenileme',
      'Terzi, Kuru Temizleme & Lostra',
      'Güneş Enerjisi & Su Arıtma Sistemleri',
      'Çatı İzolasyon & Su Yalıtım Ustası',
      'Demir Doğrama, Ferforje & Kepenk Ustası',
    ],
    partners: [
      'Apartman & Site Yöneticileri',
      'Emlak Danışmanları & Brokerlar',
      'Mahalle Bakkalları & Muhtarlıklar',
      'Nalburlar & Yapı Marketler',
      'İç Mimarlar & Müteahhitler',
      'Boya & Badana Ekipleri',
      'Evden Eve Nakliyat Şirketleri',
      'Güvenlik & Alarm Sistemleri Firmaları',
      'Oto Sanayi Esnafı & Çekiciler',
      'Kafeler, Restoranlar & Fırınlar (Periyodik Bakım)',
      'Kuru Temizleme & Terziler',
      'Sigorta Acenteleri (Konut Hasar Onarımı)',
    ],
    offers: [
      'Komşu Esnafa 7/24 Acil Çağrılarda Standart Gündüz Tarifesi',
      'İlk Servis Çağrısında Servis & Tespit Ücreti Muafiyeti',
      'Yıllık Kombi / Klima Bakımında %20 İndirimli Komşu Paketi',
      'Kilit Değişimlerinde 3 Adet Yüksek Güvenlikli Yedek Anahtar Hediye',
    ],
  },
  'health-beauty': {
    professions: [
      'Güzellik Uzmanı & Medikal Cilt Bakımı',
      'Lazer Epilasyon & İğneli Epilasyon Merkezi',
      'Kadın Kuaförü, Saç Tasarım & Renklendirme',
      'Erkek Berberi, Saç & Sakal Stilisti',
      'Klinik Pilates & Omurga Sağlığı Stüdyosu',
      'Diyetisyen & Fonksiyonel Beslenme Danışmanı',
      'Fizyoterapist, Manuel Terapi & Kayropraktik',
      'Tırnak Tasarım, Protez & Kalıcı Oje',
      'Bölgesel İncelme & G5 / Lenf Drenaj Masajı',
      'Kalıcı Makyaj & İpek Kirpik Uzmanı',
      'Psikolog & Aile / Çift Danışmanı',
      'Optisyen & Gözlük Tasarım Butiği',
    ],
    partners: [
      'Kadın & Erkek Giyim Butikleri',
      'Spor Salonları & Fitness Merkezleri',
      'Düğün & Kına Organizasyon Şirketleri',
      'Gelinlik & Damatlık Tasarımcıları',
      'Fotoğraf Stüdyoları & Ajanslar',
      'Eczaneler & Kozmetik Mağazaları',
      'Ofis Binaları & Kurumsal Çalışanlar',
      'Diyetisyenler & Sağlıklı Yaşam Kafeleri',
      'Kuyumcular & Takı Tasarımcıları',
      'Yoga & Meditasyon Merkezleri',
      'Ayakkabı & Çanta Butikleri',
      'Özel Klinikler & Diş Hekimleri',
    ],
    offers: [
      'Komşu Esnafa İlk Seans Cilt Analizi & Mini Bakım Ücretsiz',
      'Komşu Kartvizitiyle Gelen Müşterilere %20 İndirim',
      'İlk Pilates Duruş Analizi & Deneme Seansı Hediye',
      'Saç Bakımında Keratin / Nem Terapisi İkramı',
    ],
  },
  'dijital-ai': {
    professions: [
      'Web Tasarım & E-Ticaret Geliştirici',
      'Mobil Uygulama & SaaS Geliştirici',
      'Yapay Zekâ (AI) & Otomasyon Uzmanı',
      'SEO & Google Haritalar / Ads Uzmanı',
      'Sosyal Medya & İçerik Üreticisi',
      'Grafik Tasarım & Marka Kimliği Uzmanı',
      'UI/UX Tasarımcısı & Ürün Mimarı',
      'Bilişim Hukuku & KVKK Danışmanı',
      'E-İhracat & Pazaryeri Entegrasyon Uzmanı',
      'Siber Güvenlik & Sunucu Yönetimi Uzmanı',
      'Video Prodüksiyon & Reels / TikTok Çekimi',
      'No-Code / Low-Code Çözüm Mimarı',
    ],
    partners: [
      'Mali Müşavirler (Yeni Şirket Kuranlar)',
      'Reklam & Medya Satın Alma Ajansları',
      'KOBİler, Esnaflar & Yerel İşletmeler',
      'Melek Yatırımcılar & Kuluçka Merkezleri',
      'Emlak & Gayrimenkul Ofisleri (3D/Sanal Tur)',
      'Restoranlar & Kafeler (QR Menü & Sosyal Medya)',
      'Hukuk Büroları (Bilişim & Sözleşme)',
      'Düğün & Etkinlik Fotoğrafçıları',
      'E-ticaret Kargo & Lojistik Şirketleri',
      'Baskı & Matbaa Merkezleri',
      'Donanım & Bilgisayar Teknik Servisleri',
      'Sanal Ofis & Ortak Çalışma Alanları',
    ],
    offers: [
      'Komşu Esnafa Ücretsiz Google Harita SEO & İşletme Optimizasyonu',
      'İlk Web Sitesi Projesinde %20 Komşu İndirimi + 1 Yıl Ücretsiz SSL',
      'Yapay Zekâ ile Müşteri İletişim Botu Kurulumu Hediye',
      'Sosyal Medya Hesap Denetimi ve Büyüme Strateji Raporu Ücretsiz',
    ],
  },
};

// =============================================================================
// TÜM TÜRKİYE RESMİ MESLEKLER VE ESNAF FAALİYET ALANLARI KATALOĞU
// =============================================================================
export interface ProfessionItem {
  id: string;
  title: string;
  emoji: string;
  category: MerchantSectorCategory;
  searchKeywords?: string[];
}

export const TURKEY_ALL_PROFESSIONS: ProfessionItem[] = [
  // 1. Sigorta & Finans & Hukuk
  { id: 'sigorta-acentesi', title: 'Sigorta Acentesi', emoji: '🛡️', category: 'automotive', searchKeywords: ['kasko', 'trafik', 'dask', 'sigortacı', 'poliçe'] },
  { id: 'mali-musavir', title: 'Mali Müşavir (SMMM)', emoji: '📊', category: 'corporate-finance', searchKeywords: ['muhasebe', 'smmm', 'vergi', 'şirket kuruluşu', 'muhasebeci'] },
  { id: 'avukat-hukuk', title: 'Avukat & Hukuk Bürosu', emoji: '⚖️', category: 'corporate-finance', searchKeywords: ['hukuk', 'dava', 'avukat', 'arabulucu', 'sözleşme', 'arabuluculuk'] },
  { id: 'ymm-denetim', title: 'Yeminli Mali Müşavir (YMM)', emoji: '📑', category: 'corporate-finance', searchKeywords: ['ymm', 'kdv iadesi', 'tam tasdik'] },
  { id: 'sanal-ofis', title: 'Sanal Ofis & Hazır Ofis', emoji: '🏢', category: 'corporate-finance', searchKeywords: ['yasal adres', 'coworking', 'toplantı odası'] },
  { id: 'kosgeb-danisman', title: 'KOSGEB & Hibe Danışmanı', emoji: '🏛️', category: 'corporate-finance', searchKeywords: ['teşvik', 'kalkınma ajansı', 'proje'] },
  { id: 'marka-patent', title: 'Marka & Patent Vekili', emoji: '®️', category: 'corporate-finance', searchKeywords: ['patent', 'tescil', 'marka tescil'] },

  // 2. Otomotiv & Sanayi
  { id: 'oto-galeri', title: 'Oto Galeri & 2. El Araç', emoji: '🚗', category: 'automotive', searchKeywords: ['araba', 'galerici', '2. el', 'vasıta'] },
  { id: 'oto-ekspertiz', title: 'Oto Ekspertiz', emoji: '🔍', category: 'automotive', searchKeywords: ['eksper', 'dyno', 'kaporta kontrol'] },
  { id: 'oto-mekanik', title: 'Oto Mekanik & Bakım Servisi', emoji: '🔧', category: 'automotive', searchKeywords: ['tamirci', 'usta', 'motor', 'periyodik bakım', 'fren'] },
  { id: 'oto-lastik', title: 'Oto Lastik & Rot Balans', emoji: '🛞', category: 'automotive', searchKeywords: ['lastikçi', 'jant', 'balans'] },
  { id: 'kaporta-boya', title: 'Kaporta & Fırın Boya', emoji: '🎨', category: 'automotive', searchKeywords: ['kaportacı', 'mini onarım', 'göçük düzeltme'] },
  { id: 'oto-elektrik', title: 'Oto Elektrik & Akü', emoji: '⚡', category: 'automotive', searchKeywords: ['akücü', 'marş', 'şarj dinamosu'] },
  { id: 'oto-yikama', title: 'Oto Yıkama & Detailing', emoji: '🧼', category: 'automotive', searchKeywords: ['pasta cila', 'seramik kaplama', 'oto kuaför'] },
  { id: 'oto-cekici', title: '7/24 Oto Çekici & Kurtarıcı', emoji: '🚨', category: 'automotive', searchKeywords: ['yol yardım', 'çekici', 'kurtarıcı'] },
  { id: 'oto-kiralama', title: 'Araç Kiralama (Rent a Car)', emoji: '🚙', category: 'automotive', searchKeywords: ['araba kiralama', 'filo', 'rentacar'] },
  { id: 'oto-yedek-parca', title: 'Oto Yedek Parça & Aksesuar', emoji: '🔩', category: 'automotive', searchKeywords: ['parçacı', 'filtre', 'balata'] },

  // 3. Emlak, Gayrimenkul & Nakliyat
  { id: 'emlak-danismani', title: 'Emlak Danışmanı & Broker', emoji: '🏠', category: 'real-estate', searchKeywords: ['emlakçı', 'gayrimenkul', 'kiralık', 'satılık', 'arsa'] },
  { id: 'evden-eve-nakliyat', title: 'Evden Eve Nakliyat & Depolama', emoji: '📦', category: 'real-estate', searchKeywords: ['nakliyeci', 'taşımacılık', 'asansörlü nakliyat'] },
  { id: 'gayrimenkul-degerleme', title: 'Gayrimenkul Değerleme Uzmanı', emoji: '📐', category: 'real-estate', searchKeywords: ['rayiç', 'ekspertiz', 'konut değerleme'] },
  { id: 'apartman-yonetimi', title: 'Profesyonel Bina & Site Yönetimi', emoji: '🏢', category: 'real-estate', searchKeywords: ['apartman yöneticisi', 'aidat', 'site'] },

  // 4. İnşaat, Tadilat & Usta Zanaatkar
  { id: 'ic-mimar-tadilat', title: 'İç Mimar & Anahtar Teslim Tadilat', emoji: '🔨', category: 'real-estate', searchKeywords: ['dekorasyon', 'renovasyon', 'mimar', 'banyo mutfak', 'tadilat'] },
  { id: 'cilingir-guvenlik', title: 'Çilingir & Kilit Servisi', emoji: '🔑', category: 'craft-services', searchKeywords: ['anahtarcı', 'kapı açma', 'kale kilit'] },
  { id: 'elektrik-tesisati', title: 'Elektrikçi & Tesisat Ustası', emoji: '💡', category: 'craft-services', searchKeywords: ['elektrik arıza', 'aydınlatma', 'priz', 'elektrik'] },
  { id: 'sihhi-tesisat', title: 'Sıhhi Tesisatçı & Kombi Ustası', emoji: '🚿', category: 'craft-services', searchKeywords: ['su tesisatı', 'kombi', 'doğalgaz', 'petek', 'tesisat'] },
  { id: 'boya-badana', title: 'Boya & Badana Ustası', emoji: '🖌️', category: 'craft-services', searchKeywords: ['boyacı', 'alçı', 'kartonpiyer'] },
  { id: 'marangoz-mobilya', title: 'Marangoz & Özel Mobilya', emoji: '🪚', category: 'craft-services', searchKeywords: ['mobilyacı', 'dolap', 'ahşap'] },
  { id: 'cam-balkon-pvc', title: 'Cam Balkon, PVC & Alüminyum', emoji: '🪟', category: 'real-estate', searchKeywords: ['pimapen', 'doğrama', 'panjur'] },
  { id: 'fayans-seramik', title: 'Fayans & Seramik Ustası', emoji: '🧱', category: 'craft-services', searchKeywords: ['seramikçi', 'kalebodur'] },
  { id: 'cati-yalitim', title: 'Çatı & İzolasyon Ustası', emoji: '🏠', category: 'craft-services', searchKeywords: ['çatıcı', 'su yalıtımı', 'mantolama'] },

  // 5. Yeme - İçme & Gıda
  { id: 'firin-pastane', title: 'Fırın & Butik Pastane', emoji: '🥖', category: 'food-hospitality', searchKeywords: ['fırıncı', 'pasta', 'ekmek', 'kruvasan', 'börek'] },
  { id: 'kafe-kahve', title: 'Kafe & Kahve Dükkanı', emoji: '☕', category: 'food-hospitality', searchKeywords: ['cafe', 'kahve', 'çay', 'tatlı'] },
  { id: 'restoran-lokanta', title: 'Restoran & Lokanta', emoji: '🍽️', category: 'food-hospitality', searchKeywords: ['ev yemekleri', 'yemek', 'ızgara'] },
  { id: 'kasap-sarkuteri', title: 'Kasap & Şarküteri', emoji: '🥩', category: 'food-hospitality', searchKeywords: ['et', 'tavuk', 'şarküteri', 'peynir'] },
  { id: 'doner-kebap', title: 'Döner, Kebap & Pide', emoji: '🥙', category: 'food-hospitality', searchKeywords: ['dönerci', 'kebapçı', 'lahmacun', 'pide'] },
  { id: 'tatlici-baklavaci', title: 'Tatlıcı & Baklavacı', emoji: '🥮', category: 'food-hospitality', searchKeywords: ['baklava', 'künefe', 'kadayıf'] },
  { id: 'catering-toplu-yemek', title: 'Catering & Toplu Yemek', emoji: '🥘', category: 'food-hospitality', searchKeywords: ['tabldot', 'kurumsal yemek'] },

  // 6. Düğün, Fotoğraf & Etkinlik
  { id: 'fotografci-studyo', title: 'Fotoğrafçı & Düğün Stüdyosu', emoji: '📸', category: 'wedding-events', searchKeywords: ['düğün fotoğrafçısı', 'dış çekim', 'stüdyo', 'vesikalık'] },
  { id: 'dugun-davet-salonu', title: 'Düğün & Davet Salonu', emoji: '💍', category: 'wedding-events', searchKeywords: ['kına salonu', 'düğün salonu', 'balo'] },
  { id: 'cicekci-botanik', title: 'Çiçekçi & Botanik', emoji: '💐', category: 'wedding-events', searchKeywords: ['çiçek', 'buket', 'canlı çiçek', 'gelin çiçeği'] },
  { id: 'organizasyon-kina', title: 'Organizasyon & Kına Şirketi', emoji: '🎉', category: 'wedding-events', searchKeywords: ['etkinlik', 'kına gecesi', 'süsleme', 'ses ışık'] },
  { id: 'gelinlik-moda-evi', title: 'Gelinlik & Moda Evi', emoji: '👗', category: 'wedding-events', searchKeywords: ['gelinlikçi', 'damatlık', 'abiye'] },

  // 7. Evcil Hayvan & Veteriner
  { id: 'veteriner-klinik', title: 'Veteriner Hekim & Klinik', emoji: '🐾', category: 'pet-care', searchKeywords: ['veteriner', 'klinik', 'aşı', 'acil vet'] },
  { id: 'pet-shop', title: 'Pet Shop & Evcil Hayvan', emoji: '🐶', category: 'pet-care', searchKeywords: ['mama', 'kedi', 'köpek', 'akvaryum'] },
  { id: 'pet-kuafor', title: 'Pet Kuaförü & Pansiyon', emoji: '✂️', category: 'pet-care', searchKeywords: ['kedi kuaförü', 'köpek tıraşı', 'pet oteli'] },

  // 8. Sağlık, Güzellik & Bakım
  { id: 'kadin-kuaforu', title: 'Kadın Kuaförü & Saç Tasarım', emoji: '💇‍♀️', category: 'health-beauty', searchKeywords: ['kuaför', 'fön', 'boya', 'ombre', 'röfle', 'gelin başı'] },
  { id: 'erkek-berberi', title: 'Erkek Berberi & Stilisti', emoji: '💈', category: 'health-beauty', searchKeywords: ['berber', 'sakal tıraşı', 'saç kesimi'] },
  { id: 'guzellik-cilt-bakimi', title: 'Güzellik & Medikal Cilt Bakımı', emoji: '✨', category: 'health-beauty', searchKeywords: ['estetik', 'lazer epilasyon', 'cilt bakımı'] },
  { id: 'tirnak-protez', title: 'Tırnak Tasarım & Protez Tırnak', emoji: '💅', category: 'health-beauty', searchKeywords: ['manikür', 'pedikür', 'kalıcı oje'] },
  { id: 'diyetisyen', title: 'Diyetisyen & Beslenme Uzmanı', emoji: '🥗', category: 'health-beauty', searchKeywords: ['kilo verme', 'beslenme danışmanı'] },
  { id: 'fizyoterapist', title: 'Fizyoterapist & Manuel Terapi', emoji: '🩺', category: 'health-beauty', searchKeywords: ['fizik tedavi', 'bel boyun fıtığı', 'kayropraktik'] },
  { id: 'dis-hekimi', title: 'Diş Hekimi & Poliklinik', emoji: '🦷', category: 'health-beauty', searchKeywords: ['dişçi', 'implant', 'zirkonyum'] },
  { id: 'eczane', title: 'Eczane & Sağlık Ürünleri', emoji: '💊', category: 'health-beauty', searchKeywords: ['eczacı', 'ilaç', 'dermokozmetik'] },
  { id: 'optisyen', title: 'Optisyen & Gözlükçü', emoji: '👓', category: 'health-beauty', searchKeywords: ['gözlük', 'lens', 'çerçeve'] },
  { id: 'pilates-yoga', title: 'Pilates & Yoga Stüdyosu', emoji: '🧘', category: 'health-beauty', searchKeywords: ['reformer pilates', 'aletli pilates', 'yoga'] },
  { id: 'spor-salonu', title: 'Fitness & Spor Salonu', emoji: '🏋️', category: 'health-beauty', searchKeywords: ['fitness', 'gym', 'vücut geliştirme'] },
  { id: 'psikolog', title: 'Psikolog & Aile Danışmanı', emoji: '🧠', category: 'health-beauty', searchKeywords: ['terapist', 'çift terapisi', 'çocuk psikoloğu'] },

  // 9. Dijital, Yazılım & Yapay Zekâ
  { id: 'web-tasarim-yazilim', title: 'Web Tasarım & Yazılım Ajansı', emoji: '💻', category: 'dijital-ai', searchKeywords: ['yazılımcı', 'web sitesi', 'e-ticaret', 'wordpress'] },
  { id: 'mobil-uygulama', title: 'Mobil Uygulama & SaaS Geliştirici', emoji: '📱', category: 'dijital-ai', searchKeywords: ['app', 'ios', 'android', 'yazılım'] },
  { id: 'yapay-zeka-otomasyon', title: 'Yapay Zekâ & Otomasyon Uzmanı', emoji: '🤖', category: 'dijital-ai', searchKeywords: ['ai', 'chatbot', 'otomasyon', 'chatgpt'] },
  { id: 'seo-google-ads', title: 'SEO & Google Ads Uzmanı', emoji: '📈', category: 'dijital-ai', searchKeywords: ['harita seo', 'reklam', 'dijital pazarlama'] },
  { id: 'sosyal-medya-ajansi', title: 'Sosyal Medya & İçerik Ajansı', emoji: '📣', category: 'dijital-ai', searchKeywords: ['reels', 'instagram yönetimi', 'içerik üreticisi'] },
  { id: 'grafik-tasarim-logo', title: 'Grafik Tasarım & Marka Kimliği', emoji: '🎨', category: 'dijital-ai', searchKeywords: ['logo tasarımı', 'kurumsal kimlik', 'afiş'] },
  { id: 'bilgisayar-tamir', title: 'Bilgisayar & Laptop Teknik Servis', emoji: '🖥️', category: 'dijital-ai', searchKeywords: ['bilgisayarcı', 'format', 'donanım', 'anakart'] },

  // 10. Hizmet & Zanaat
  { id: 'terzi-kuru-temizleme', title: 'Terzi & Kuru Temizleme', emoji: '👔', category: 'craft-services', searchKeywords: ['ütü', 'tadilat', 'paça boyu', 'lostra'] },
  { id: 'matbaa-dijital-baski', title: 'Matbaa & Dijital Baskı', emoji: '🖨️', category: 'craft-services', searchKeywords: ['kartvizit baskı', 'tabela', 'ozalit', 'fotokopi'] },
  { id: 'guvenlik-kamera', title: 'Güvenlik Sistemleri & Kamera', emoji: '📹', category: 'craft-services', searchKeywords: ['alarm', 'kamera montajı', 'yangın alarmı'] },
  { id: 'nalbur-hirdavat', title: 'Nalbur & Hırdavatçı', emoji: '🧰', category: 'craft-services', searchKeywords: ['vida', 'boya', 'el aletleri', 'inşaat malzemesi'] },
  { id: 'surucu-kursu', title: 'Sürücü Kursu', emoji: '🚦', category: 'corporate-finance', searchKeywords: ['ehliyet', 'direksiyon dersi'] },
  { id: 'tercume-burosu', title: 'Tercüme Bürosu & Yeminli Çevirmen', emoji: '🌐', category: 'corporate-finance', searchKeywords: ['çeviri', 'noter onaylı tercüme', 'ingilizce'] },
  { id: 'peyzaj-bahce', title: 'Peyzaj & Bahçe Düzenleme', emoji: '🌱', category: 'real-estate', searchKeywords: ['bahçıvan', 'çim biçme', 'otomatik sulama'] },
];

// =============================================================================
// TÜM TÜRKİYE MESLEK VE UZMANLIK ALANLARI HAVUZU (ARANABİLİR & SEÇİLEBİLİR)
// =============================================================================
export const ALL_PROFESSIONS_CATALOG: string[] = Array.from(
  new Set([
    ...TURKEY_ALL_PROFESSIONS.map((p) => p.title),
    ...Object.values(SECTOR_RECOMMENDATIONS).flatMap((s) => s.professions),
  ])
).sort((a, b) => a.localeCompare(b, 'tr-TR'));

// =============================================================================
// TÜM KOMŞU ESNAF VE İŞ KÜMELERİ (ÇOKTAN SEÇMELİ LİSTE)
// =============================================================================
export const ALL_NEIGHBOR_PARTNERS: string[] = Array.from(
  new Set(Object.values(SECTOR_RECOMMENDATIONS).flatMap((s) => s.partners))
).sort((a, b) => a.localeCompare(b, 'tr-TR'));

// =============================================================================
// REFERANS HARİTASI İL, İLÇE VE KOORDİNAT MERKEZLERİ
// =============================================================================
export interface LocationCenter {
  lat: number;
  lng: number;
  zoom: number;
}

export const TURKEY_REFERANS_CITIES = [
  'İstanbul',
  'Ankara',
  'İzmir',
  'Bursa',
  'Antalya',
  'Adana',
  'Kocaeli',
  'Gaziantep',
  'Konya',
  'Eskişehir',
  'Muğla',
] as const;

export const TURKEY_CITY_DISTRICTS: Record<string, string[]> = {
  'İstanbul': [
    'Kadıköy',
    'Üsküdar',
    'Ataşehir',
    'Beşiktaş',
    'Şişli',
    'Maltepe',
    'Kartal',
    'Bakırköy',
    'Beyoğlu',
    'Fatih',
    'Sarıyer',
    'Pendik',
    'Ümraniye',
  ],
  'Ankara': ['Çankaya', 'Yenimahalle', 'Keçiören', 'Etimesgut', 'Mamak', 'Gölbaşı'],
  'İzmir': ['Konak', 'Karşıyaka', 'Bornova', 'Bayraklı', 'Buca', 'Çiğli', 'Alsancak'],
  'Bursa': ['Nilüfer', 'Osmangazi', 'Yıldırım', 'Mudanya'],
  'Antalya': ['Muratpaşa', 'Konyaaltı', 'Kepez', 'Alanya'],
  'Adana': ['Seyhan', 'Çukurova', 'Yüreğir'],
  'Kocaeli': ['İzmit', 'Gebze', 'Gölcük'],
  'Gaziantep': ['Şahinbey', 'Şehitkamil'],
  'Konya': ['Selçuklu', 'Meram', 'Karatay'],
  'Eskişehir': ['Tepebaşı', 'Odunpazarı'],
  'Muğla': ['Bodrum', 'Fethiye', 'Marmaris', 'Menteşe'],
};

export const DISTRICT_GEO_CENTERS: Record<string, LocationCenter> = {
  // İSTANBUL
  'İstanbul-Kadıköy': { lat: 40.9880, lng: 29.0340, zoom: 14 },
  'İstanbul-Üsküdar': { lat: 41.0265, lng: 29.0165, zoom: 14 },
  'İstanbul-Ataşehir': { lat: 40.9833, lng: 29.1167, zoom: 14 },
  'İstanbul-Beşiktaş': { lat: 41.0428, lng: 29.0077, zoom: 14 },
  'İstanbul-Şişli': { lat: 41.0600, lng: 28.9870, zoom: 14 },
  'İstanbul-Maltepe': { lat: 40.9250, lng: 29.1350, zoom: 14 },
  'İstanbul-Kartal': { lat: 40.8885, lng: 29.1855, zoom: 14 },
  'İstanbul-Bakırköy': { lat: 40.9800, lng: 28.8720, zoom: 14 },
  'İstanbul-Beyoğlu': { lat: 41.0370, lng: 28.9770, zoom: 14 },
  'İstanbul-Fatih': { lat: 41.0180, lng: 28.9490, zoom: 14 },
  'İstanbul-Sarıyer': { lat: 41.1667, lng: 29.0500, zoom: 13 },
  'İstanbul-Pendik': { lat: 40.8750, lng: 29.2330, zoom: 13 },
  'İstanbul-Ümraniye': { lat: 41.0330, lng: 29.1160, zoom: 14 },

  // ANKARA
  'Ankara-Çankaya': { lat: 39.9042, lng: 32.8597, zoom: 14 },
  'Ankara-Yenimahalle': { lat: 39.9650, lng: 32.8120, zoom: 14 },
  'Ankara-Keçiören': { lat: 39.9830, lng: 32.8650, zoom: 14 },
  'Ankara-Etimesgut': { lat: 39.9500, lng: 32.6833, zoom: 14 },
  'Ankara-Mamak': { lat: 39.9300, lng: 32.9100, zoom: 14 },
  'Ankara-Gölbaşı': { lat: 39.7900, lng: 32.8050, zoom: 14 },

  // İZMİR
  'İzmir-Konak': { lat: 38.4192, lng: 27.1287, zoom: 14 },
  'İzmir-Karşıyaka': { lat: 38.4590, lng: 27.1120, zoom: 14 },
  'İzmir-Bornova': { lat: 38.4680, lng: 27.2180, zoom: 14 },
  'İzmir-Bayraklı': { lat: 38.4625, lng: 27.1685, zoom: 14 },
  'İzmir-Buca': { lat: 38.3850, lng: 27.1750, zoom: 14 },
  'İzmir-Çiğli': { lat: 38.4950, lng: 27.0600, zoom: 14 },
  'İzmir-Alsancak': { lat: 38.4380, lng: 27.1420, zoom: 14 },

  // BURSA
  'Bursa-Nilüfer': { lat: 40.2185, lng: 28.9830, zoom: 14 },
  'Bursa-Osmangazi': { lat: 40.1885, lng: 29.0610, zoom: 14 },
  'Bursa-Yıldırım': { lat: 40.1925, lng: 29.1025, zoom: 14 },
  'Bursa-Mudanya': { lat: 40.3750, lng: 28.8833, zoom: 14 },

  // ANTALYA
  'Antalya-Muratpaşa': { lat: 36.8841, lng: 30.7056, zoom: 14 },
  'Antalya-Konyaaltı': { lat: 36.8700, lng: 30.6300, zoom: 14 },
  'Antalya-Kepez': { lat: 36.9300, lng: 30.6800, zoom: 14 },
  'Antalya-Alanya': { lat: 36.5438, lng: 31.9998, zoom: 14 },

  // ADANA
  'Adana-Seyhan': { lat: 36.9950, lng: 35.3250, zoom: 14 },
  'Adana-Çukurova': { lat: 37.0500, lng: 35.2800, zoom: 14 },
  'Adana-Yüreğir': { lat: 36.9850, lng: 35.3500, zoom: 14 },

  // KOCAELİ
  'Kocaeli-İzmit': { lat: 40.7650, lng: 29.9400, zoom: 14 },
  'Kocaeli-Gebze': { lat: 40.8028, lng: 29.4306, zoom: 14 },
  'Kocaeli-Gölcük': { lat: 40.7180, lng: 29.8250, zoom: 14 },

  // GAZİANTEP
  'Gaziantep-Şahinbey': { lat: 37.0500, lng: 37.3600, zoom: 14 },
  'Gaziantep-Şehitkamil': { lat: 37.0850, lng: 37.3800, zoom: 14 },

  // KONYA
  'Konya-Selçuklu': { lat: 37.9150, lng: 32.4850, zoom: 14 },
  'Konya-Meram': { lat: 37.8600, lng: 32.4400, zoom: 14 },
  'Konya-Karatay': { lat: 37.8700, lng: 32.5100, zoom: 14 },

  // ESKİŞEHİR
  'Eskişehir-Tepebaşı': { lat: 39.7850, lng: 30.5100, zoom: 14 },
  'Eskişehir-Odunpazarı': { lat: 39.7600, lng: 30.5300, zoom: 14 },

  // MUĞLA
  'Muğla-Bodrum': { lat: 37.0383, lng: 27.4292, zoom: 14 },
  'Muğla-Fethiye': { lat: 36.6214, lng: 29.1164, zoom: 14 },
  'Muğla-Marmaris': { lat: 36.8550, lng: 28.2740, zoom: 14 },
  'Muğla-Menteşe': { lat: 37.2153, lng: 28.3636, zoom: 14 },
};

// =============================================================================
// TÜRKİYE İL GENEL MERKEZ VE ZOOM KOORDİNATLARI (TÜMÜ SEÇİLDİĞİNDE)
// =============================================================================
export const CITY_GEO_CENTERS: Record<string, LocationCenter> = {
  'İstanbul': { lat: 41.0151, lng: 29.0200, zoom: 10 },
  'Ankara': { lat: 39.9334, lng: 32.8597, zoom: 10 },
  'İzmir': { lat: 38.4237, lng: 27.1428, zoom: 10 },
  'Bursa': { lat: 40.1885, lng: 29.0610, zoom: 10 },
  'Antalya': { lat: 36.8969, lng: 30.7133, zoom: 10 },
  'Adana': { lat: 37.0000, lng: 35.3213, zoom: 10 },
  'Kocaeli': { lat: 40.7654, lng: 29.9406, zoom: 10 },
  'Gaziantep': { lat: 37.0662, lng: 37.3833, zoom: 10 },
  'Konya': { lat: 37.8746, lng: 32.4932, zoom: 10 },
  'Eskişehir': { lat: 39.7767, lng: 30.5206, zoom: 10 },
  'Muğla': { lat: 37.0500, lng: 28.1000, zoom: 9 },
};

export function getDistrictGeoCenter(city: string, district?: string): LocationCenter {
  // Eğer "Tümü" seçildiyse veya ilçe belirtilmediyse ilin tamamını gösteren merkez koordinatları
  if (!district || district === 'all' || district === 'Tümü' || district.toLowerCase() === 'tümü') {
    if (CITY_GEO_CENTERS[city]) {
      return CITY_GEO_CENTERS[city];
    }
  }
  const key = `${city}-${district}`;
  if (DISTRICT_GEO_CENTERS[key]) {
    return DISTRICT_GEO_CENTERS[key];
  }
  // Şehir adıyla başlayan ilk ilçeyi bul
  const fallbackKey = Object.keys(DISTRICT_GEO_CENTERS).find((k) =>
    k.toLowerCase().startsWith(`${city.toLowerCase()}-`),
  );
  if (fallbackKey && DISTRICT_GEO_CENTERS[fallbackKey]) {
    return DISTRICT_GEO_CENTERS[fallbackKey];
  }
  if (CITY_GEO_CENTERS[city]) {
    return CITY_GEO_CENTERS[city];
  }
  return { lat: 40.9880, lng: 29.0340, zoom: 14 }; // Default Kadıköy
}

// =============================================================================
// MESLEK VE FAALİYET ALANLARI POPÜLERLİK SIRALAMASI
// "En çok seçilen mesleklerden en aza devam sonra A-Z"
// =============================================================================
export const PROFESSION_POPULARITY_SCORES: Record<string, number> = {
  'Sigorta Acentesi & Aracılık': 98,
  'Sigorta Acentesi': 98,
  'Emlak Danışmanı & Broker': 96,
  'Mali Müşavir (SMMM)': 94,
  'Mali Müşavir & Bağımsız Denetçi': 94,
  'Avukat & Hukuk Bürosu': 90,
  'Oto Ekspertiz & Raporlama': 88,
  'Oto Ekspertiz': 88,
  'Oto Galeri & 2. El Araç Alım-Satım': 86,
  'Oto Galeri & 2. El Araç': 86,
  'Oto Mekanik & Periyodik Bakım': 84,
  'Oto Mekanik & Bakım Servisi': 84,
  'Veteriner Hekim & Klinik': 82,
  'İç Mimar & Anahtar Teslim Tadilat': 80,
  'Evden Eve Nakliyat & Eşya Depolama': 78,
  'Evden Eve Nakliyat & Depolama': 78,
  'Web Tasarım & E-Ticaret Geliştirici': 76,
  'Web Tasarım & Yazılım Ajansı': 76,
  'Kasap & Şarküteri': 74,
  'Fırın & Butik Pastane': 72,
  'Çilingir & Kilit Servisi': 70,
  'Usta Kilit & Çilingir Servisi': 70,
  'Oto Lastik, Jant & Rot Balans': 68,
  'Oto Lastik & Rot Balans': 68,
  'Kaporta, Boya & Mini Onarım': 66,
  'Kaporta & Fırın Boya': 66,
  'Fotoğrafçı & Düğün Stüdyosu': 64,
  'Oto Yıkama & Detailing / Boya Koruma': 62,
  'Oto Yıkama & Detailing': 62,
  'Elektrikçi & Tesisat Ustası': 60,
  'Elektrik Tesisatı & Akıllı Ev Sistemleri': 60,
  'Sıhhi Tesisatçı & Kombi Ustası': 58,
  'Sıhhi Tesisat, Kombi & Doğalgaz': 58,
  'Kafe & Kahve Dükkanı': 56,
  'Restoran & Lokanta': 54,
  'Kadın Kuaförü & Saç Tasarım': 52,
  'Erkek Berberi & Stilisti': 50,
  'Boya, Badana & Alçı / Kartonpiyer': 48,
  'Boya & Badana Ustası': 48,
  'Yapay Zekâ (AI) & Otomasyon Uzmanı': 46,
  'Yapay Zekâ & Otomasyon Uzmanı': 46,
  'SEO & Google Haritalar / Ads Uzmanı': 44,
  'SEO & Google Ads Uzmanı': 44,
  'Sanal Ofis & Hazır Ofis': 42,
  'Prestijli Yasal Adres & Sanal Ofis': 42,
  'Pet Shop & Evcil Hayvan': 40,
  'Güzellik & Medikal Cilt Bakımı': 38,
  'Diyetisyen & Beslenme Uzmanı': 36,
  'Diş Hekimi & Poliklinik': 34,
  'Eczane & Sağlık Ürünleri': 32,
  'Fitness & Spor Salonu': 30,
  'Psikolog & Aile Danışmanı': 28,
  'Marangoz & Özel Mobilya': 26,
  'Cam Balkon, PVC & Alüminyum': 24,
  'Düğün & Davet Salonu': 22,
  'Çiçekçi & Botanik': 20,
  'Organizasyon & Kına Şirketi': 18,
};

export function getProfessionPopularityScore(profTitle: string): number {
  if (!profTitle) return 0;
  if (PROFESSION_POPULARITY_SCORES[profTitle] !== undefined) {
    return PROFESSION_POPULARITY_SCORES[profTitle];
  }
  const clean = profTitle.toLowerCase().trim();
  for (const [key, score] of Object.entries(PROFESSION_POPULARITY_SCORES)) {
    const cleanKey = key.toLowerCase();
    if (cleanKey === clean || clean.includes(cleanKey) || cleanKey.includes(clean)) {
      return score;
    }
  }
  return 0;
}

export function sortProfessionsByPopularityThenAlphabetical(professions: string[]): string[] {
  return [...professions].sort((a, b) => {
    const scoreA = getProfessionPopularityScore(a);
    const scoreB = getProfessionPopularityScore(b);
    if (scoreA > 0 || scoreB > 0) {
      if (scoreA !== scoreB) {
        return scoreB - scoreA; // En çok seçilen mesleklerden en aza
      }
    }
    return a.localeCompare(b, 'tr-TR'); // Sonra A-Z
  });
}


module.exports = { INITIAL_MERCHANT_CARDS, TURKEY_ALL_PROFESSIONS };
