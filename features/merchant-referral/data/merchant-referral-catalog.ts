import {
  MerchantCard,
  MerchantSectorCategory,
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
    title: 'Oto ve Sanayi',
    badge: 'Kasko / Ekspertiz',
    iconName: 'Car',
    description: 'Oto galeriler, sigorta acenteleri, ekspertiz ve oto servisleri',
  },
  {
    id: 'real-estate',
    title: 'Emlak ve Tadilat',
    badge: 'DASK / Taşınma',
    iconName: 'Home',
    description: 'Emlak danışmanları, sigortacılar, nakliyat ve tadilat ustaları',
  },
  {
    id: 'corporate-finance',
    title: 'Finans ve Hukuk',
    badge: 'SMMM / Avukat',
    iconName: 'Building2',
    description: 'Mali müşavirler, hukuk büroları, sanal ofis ve dijital ajanslar',
  },
  {
    id: 'food-hospitality',
    title: 'Yeme - İçme ve Kafe',
    badge: 'Tedarik / İkram',
    iconName: 'Coffee',
    description: 'Butik kafeler, fırınlar, gurme şarküteri ve toplu ikram tedarikçileri',
  },
  {
    id: 'wedding-events',
    title: 'Düğün ve Etkinlik',
    badge: 'Davet / Çekim',
    iconName: 'HeartHandshake',
    description: 'Davet salonları, fotoğrafçılar, çiçekçiler ve organizatörler',
  },
  {
    id: 'pet-care',
    title: 'Evcil Hayvan ve Pet',
    badge: 'Klinik / Pansiyon',
    iconName: 'Dog',
    description: 'Veteriner klinikleri, pet otelleri, kuaförler ve pet shoplar',
  },
  {
    id: 'craft-services',
    title: 'Usta ve Zanaat',
    badge: 'Hızlı Müdahale',
    iconName: 'Wrench',
    description: 'Çilingirler, terziler, elektrik ve sıhhi tesisat zanaatkarları',
  },
  {
    id: 'dijital-ai',
    title: 'Dijital ve Yapay Zekâ',
    badge: 'SaaS / Yazılım',
    iconName: 'Cpu',
    description: 'Web geliştiriciler, yapay zekâ ajansları, SEO ve dijital çözüm ortakları',
  },
];

export const INITIAL_MERCHANT_CARDS: MerchantCard[] = [
  // 1. OTO ve SİGORTA KÜMESİ
  {
    id: 'card-sigorta-guven',
    businessName: 'Kadıköy Güven Sigorta Acenteliği',
    ownerName: 'Ahmet Yılmaz',
    ownerTitle: 'Acente Müdürü ve Kurucu',
    sectorCategory: 'automotive',
    sectorTitle: 'Sigorta Acentesi',
    profession: 'Kasko, Trafik ve DASK Uzmanı',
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
    businessName: 'Elit Motorlu Araçlar ve Galeri',
    ownerName: 'Murat Demir',
    ownerTitle: 'İşletme Sahibi ve Galeri Müdürü',
    sectorCategory: 'automotive',
    sectorTitle: 'Oto Galeri',
    profession: '2. El Premium ve Ticari Araç Alım-Satım',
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
    symbioticPartners: ['Sigorta Acenteleri', 'Oto Ekspertiz', 'Oto Yıkama ve Detailing'],
    specialNeighborOffer: 'Komşu esnaf yönlendirmelerinde alım-satım noter masrafları tarafımızdan karşılanır',
  },
  {
    id: 'card-oto-pro-ekspertiz',
    businessName: 'ProTest Bağımsız Oto Ekspertiz',
    ownerName: 'Serkan Öztürk',
    ownerTitle: 'TSE Onaylı Baş Eksper',
    sectorCategory: 'automotive',
    sectorTitle: 'Oto Ekspertiz',
    profession: '4x4 Dinamo, Kaporta ve Motor Teşhis',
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

  // 2. EMLAK ve TADİLAT KÜMESİ
  {
    id: 'card-emlak-vadi',
    businessName: 'Vadi Gayrimenkul ve Yatırım',
    ownerName: 'Meltem Karaca',
    ownerTitle: 'Broker ve Değerleme Uzmanı',
    sectorCategory: 'real-estate',
    sectorTitle: 'Emlak Danışmanlığı',
    profession: 'Konut, Ticari Mülk ve Devir Danışmanlığı',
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
    symbioticPartners: ['Sigortacılar (DASK)', 'Evden Eve Nakliyat', 'Tadilat ve Boya Ustaları'],
    specialNeighborOffer: 'Komşu esnaflara ücretsiz rayiç değerleme ve devir ilan danışmanlığı',
  },
  {
    id: 'card-nakliyat-lider',
    businessName: 'Lider Asansörlü Evden Eve Nakliyat',
    ownerName: 'Kemal Arslan',
    ownerTitle: 'Filo Yöneticisi ve Kurucu',
    sectorCategory: 'real-estate',
    sectorTitle: 'Evden Eve Nakliyat',
    profession: 'Şehir İçi / Dışı Sigortalı Taşıma ve Depolama',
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
    businessName: 'UstaMim İç Mimarlık ve Anahtar Teslim Tadilat',
    ownerName: 'Oğuzhan Kaya',
    ownerTitle: 'İç Mimar',
    sectorCategory: 'real-estate',
    sectorTitle: 'Tadilat ve Mimarlık',
    profession: 'Komple Ev ve Ofis Renovasyonu, Boya ve Parke',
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
    symbioticPartners: ['Emlakçılar', 'Sıhhi Tesisatçılar', 'Mutfak ve Banyo İmalatçıları'],
    specialNeighborOffer: 'Komşu esnaf dükkan tadilatlarında malzeme maliyetine işçilik garantisi',
  },

  // 3. FİNANS ve HUKUK KÜMESİ
  {
    id: 'card-smmm-denetim',
    businessName: 'Kaya ve Ortakları Mali Müşavirlik ve SMMM',
    ownerName: 'Süreyya Kaya',
    ownerTitle: 'Kıdemli Mali Müşavir ve Bağımsız Denetçi',
    sectorCategory: 'corporate-finance',
    sectorTitle: 'Mali Müşavirlik (SMMM)',
    profession: 'Şirket Kuruluşu, Bordrolama ve Vergi Planlaması',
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
    symbioticPartners: ['Avukatlar', 'Sanal Ofis Sağlayıcıları', 'Web ve Yazılım Ajansları'],
    specialNeighborOffer: 'Yeni şirket kuracak girişimcilere ilk 2 ay ön muhasebe ve beyanname ücretsiz',
  },
  {
    id: 'card-avukat-hukuk',
    businessName: 'Bozkurt Hukuk ve Danışmanlık Bürosu',
    ownerName: 'Av. Elif Bozkurt',
    ownerTitle: 'Kurucu Avukat',
    sectorCategory: 'corporate-finance',
    sectorTitle: 'Hukuk Bürosu',
    profession: 'Ticaret Hukuku, Sözleşmeler ve Kira Uyuşmazlıkları',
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
    id: 'card-avukat-maltepe',
    businessName: 'Maltepe Hukuk ve Arabuluculuk Ortaklığı',
    ownerName: 'Av. Selim Aktaş',
    ownerTitle: 'Kıdemli Avukat ve Uzman Arabulucu',
    sectorCategory: 'corporate-finance',
    sectorTitle: 'Hukuk Bürosu',
    profession: 'İş Hukuku, Ticari Sözleşmeler ve Gayrimenkul Davaları',
    city: 'İstanbul',
    district: 'Maltepe',
    addressSummary: 'Bağdat Cad. Maltepe Plaza No:142 K:3',
    addressFull: 'Bağdat Cad. Maltepe Plaza No:142 K:3, 34840 Maltepe, İstanbul',
    latitude: 40.9255,
    longitude: 29.1360,
    phoneMasked: '+90 533 120 40 50',
    phoneUnmasked: '+90 533 120 40 50',
    emailMasked: 'selim.aktas@maltepehukuk.av.tr',
    emailUnmasked: 'selim.aktas@maltepehukuk.av.tr',
    website: 'www.maltepehukuk.av.tr',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2017,
    referralCount: 39,
    rating: 4.9,
    cardTheme: 'indigo',
    servicesSummary:
      'İşçi-işveren uyuşmazlıkları, şirket ana sözleşmeleri, kira tahliye davaları ve Maltepe adliyesi arabuluculuk süreçleri.',
    targetReferrals:
      'Mali müşavirler, sanal ofisler ve insan kaynakları yöneticileri; hukuki danışmanlık işlerini paslayabilirsiniz.',
    symbioticPartners: ['Mali Müşavirler (SMMM)', 'Sanal Ofisler', 'Emlak Danışmanları'],
    specialNeighborOffer: 'Komşu esnaflara ilk ticari sözleşme risk analizi ücretsiz',
  },
  {
    id: 'card-sanal-ofis',
    businessName: 'Kolektif Hub Sanal Ofis ve Coworking',
    ownerName: 'Can Berk Tunç',
    ownerTitle: 'Operasyon Yöneticisi',
    sectorCategory: 'corporate-finance',
    sectorTitle: 'Sanal Ofis',
    profession: 'Prestijli Yasal Adres, Posta ve Toplantı Odası',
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

  // 4. YEME - İÇME ve KAFE KÜMESİ
  {
    id: 'card-firin-tatli',
    businessName: 'Artisan Moda Ekmek ve Pastacılık',
    ownerName: 'Burak Sezgin',
    ownerTitle: 'Şef ve Fırıncı',
    sectorCategory: 'food-hospitality',
    sectorTitle: 'Fırın ve Butik Pastane',
    profession: 'Ekşi Mayalı Ekmek, Kruvasan ve Toptan Pasta',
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

  // 5. DÜĞÜN ve ETKİNLİK KÜMESİ
  {
    id: 'card-foto-studio',
    businessName: 'Işık ve An Düğün ve Moda Fotoğrafçılığı',
    ownerName: 'Ece ve Barış Doğan',
    ownerTitle: 'Sanat Yönetmeni ve Fotoğrafçı',
    sectorCategory: 'wedding-events',
    sectorTitle: 'Fotoğraf Stüdyosu',
    profession: 'Düğün Hikayesi, Dış Çekim ve Dron Çekimi',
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
    symbioticPartners: ['Düğün Salonları', 'Gelinlik ve Moda Evleri', 'Çiçekçiler'],
    specialNeighborOffer: 'Paslanan her çifte özel ahşap anı albümü hediye + esnafa referans teşekkürü',
  },

  // 6. EVCİL HAYVAN KÜMESİ
  {
    id: 'card-vet-can',
    businessName: 'Can Dostum 7/24 Veteriner Polikliniği',
    ownerName: 'Uzm. Vet. Hek. Deniz Çetin',
    ownerTitle: 'Başhekim ve Kurucu Hekim',
    sectorCategory: 'pet-care',
    sectorTitle: 'Veteriner Kliniği',
    profession: 'Cerrahi, Dahiliye, Röntgen ve 7/24 Acil Müdahale',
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
  {
    id: 'card-vet-moda',
    businessName: 'Moda Pati Veteriner Kliniği ve Cerrahi',
    ownerName: 'Vet. Hek. Ece Soydan',
    ownerTitle: 'Kurucu Veteriner Hekim',
    sectorCategory: 'pet-care',
    sectorTitle: 'Veteriner Kliniği',
    profession: 'Kedi-Köpek Dahiliye, Aşı Takvimi ve Pet Diş Tedavisi',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Moda Cad. Ferit Tek Sk. No:16/A',
    addressFull: 'Moda Cad. Ferit Tek Sk. No:16/A, 34710 Kadıköy, İstanbul',
    latitude: 40.9840,
    longitude: 29.0280,
    phoneMasked: '+90 534 765 43 21',
    phoneUnmasked: '+90 534 765 43 21',
    emailMasked: 'ece.soydan@modapativet.com',
    emailUnmasked: 'ece.soydan@modapativet.com',
    website: 'www.modapativet.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2020,
    referralCount: 45,
    rating: 4.9,
    cardTheme: 'emerald',
    servicesSummary:
      'Genel muayene, ultrasonografi, microchip uygulaması, parazit ve aşı protokolleri, pet diş sağlığı ve kuaför.',
    targetReferrals:
      'Pet pansiyonları, kedi/köpek eğitmenleri ve hayvansever esnaf komşularımız ile ortak yönlendirme ağı.',
    symbioticPartners: ['Pet Shoplar', 'Pet Otelleri', 'Organik Mama Tedarikçileri'],
    specialNeighborOffer: 'Komşu esnaf patilerine yıllık aşı protokolünde %15 indirim',
  },

  // 7. USTA ve ZANAAT KÜMESİ
  {
    id: 'card-tesisat-kemal',
    businessName: 'Usta Kemal Sıhhi Tesisat ve Doğalgaz',
    ownerName: 'Kemal Usta (Şimşek)',
    ownerTitle: 'Kıdemli Sıhhi Tesisat ve Doğalgaz Ustası',
    sectorCategory: 'craft-services',
    sectorTitle: 'Sıhhi Tesisat ve Kombi',
    profession: 'Termal Kamera ile Su Kaçağı ve Robotla Tıkanıklık Açma',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Caferağa Mah. Sakız Sk. No:11',
    addressFull: 'Caferağa Mah. Sakız Sk. No:11, 34710 Kadıköy, İstanbul',
    latitude: 40.9870,
    longitude: 29.0275,
    phoneMasked: '+90 532 411 78 92',
    phoneUnmasked: '+90 532 411 78 92',
    emailMasked: 'kemal.usta@kemaltesisat.com',
    emailUnmasked: 'kemal.usta@kemaltesisat.com',
    website: 'www.kemaltesisat.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2013,
    referralCount: 78,
    rating: 4.9,
    cardTheme: 'amber',
    servicesSummary:
      'Kırmadan dökmeden akustik ve termal cihazla noktasal su kaçağı tespiti, robot spiral pimaş açma ve kombi petek temizliği.',
    targetReferrals:
      'Emlakçı ve bina yöneticisi komşularımız; acil su sızıntısı ve daire yenileme işlerini güvenle yönlendirebilir.',
    symbioticPartners: ['Emlak Danışmanları', 'Boya Badana Ustaları', 'Yönetim Şirketleri'],
    specialNeighborOffer: 'Komşu esnaf dükkanlarına acil tesisat müdahalelerinde keşif ve kontrol ücretsiz',
  },
  {
    id: 'card-tesisat-teknik',
    businessName: 'Moda Teknik Tesisat ve Isıtma Sistemleri',
    ownerName: 'Murat Usta (Akın)',
    ownerTitle: 'Tesisat Teknisyeni',
    sectorCategory: 'craft-services',
    sectorTitle: 'Sıhhi Tesisatçı',
    profession: 'Kombi Montajı, Doğalgaz Proje Revizyonu ve Tesisat',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Moda Cad. Ferit Tek Sk. No:9',
    addressFull: 'Moda Cad. Ferit Tek Sk. No:9, 34710 Kadıköy, İstanbul',
    latitude: 40.9845,
    longitude: 29.0285,
    phoneMasked: '+90 533 555 90 23',
    phoneUnmasked: '+90 533 555 90 23',
    emailMasked: 'murat.usta@modatekniktesisat.com',
    emailUnmasked: 'murat.usta@modatekniktesisat.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2017,
    referralCount: 52,
    rating: 4.8,
    cardTheme: 'sky',
    servicesSummary:
      'Daire içi sıcak-soğuk su borusu yenileme, petek yıkama, vitrifiye ve rezervuar montajı garantili işçilik.',
    targetReferrals:
      'Tadilat ustaları ve elektrikçiler; sıhhi tesisat aşamalarını ortak paslaşabiliriz.',
    symbioticPartners: ['Elektrik Ustaları', 'Mutfak ve Banyo İmalatı', 'Fayans Ustaları'],
    specialNeighborOffer: 'Komşu esnafa petek ve vana değişiminde %15 indirim',
  },
  {
    id: 'card-elektrik-volkan',
    businessName: 'Volkan 7/24 Elektrik ve Akıllı Aydınlatma',
    ownerName: 'Volkan Usta (Çelik)',
    ownerTitle: 'Usta Elektrik Teknisyeni',
    sectorCategory: 'craft-services',
    sectorTitle: 'Elektrikçi ve Tesisat',
    profession: '7/24 Elektrik Arıza, Sigorta Panosu ve LED Aydınlatma',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Osmanağa Mah. Söğütlüçeşme Cad. No:84',
    addressFull: 'Osmanağa Mah. Söğütlüçeşme Cad. No:84, 34714 Kadıköy, İstanbul',
    latitude: 40.9908,
    longitude: 29.0325,
    phoneMasked: '+90 536 820 14 30',
    phoneUnmasked: '+90 536 820 14 30',
    emailMasked: 'volkan.celik@volkanelektrik.com',
    emailUnmasked: 'volkan.celik@volkanelektrik.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2015,
    referralCount: 64,
    rating: 4.9,
    cardTheme: 'amber',
    servicesSummary:
      'Kaçak akım rölesi montajı, kısa devre tespiti, internet kablolama, avize montajı ve bina elektrik altyapısı.',
    targetReferrals:
      'Sanal ofisler, kafeler ve emlakçılar; elektrik arıza ve aydınlatma ihtiyaçlarınızı anında çözelim.',
    symbioticPartners: ['Sıhhi Tesisatçılar', 'Kafeler', 'Tadilat Ustaları'],
    specialNeighborOffer: 'Komşu esnaf dükkanlarına acil elektrik sigorta değişiminde malzeme fiyatına servis',
  },
  {
    id: 'card-boya-hasan',
    businessName: 'Kadıköy Master Boya ve Alçıpan Dekorasyon',
    ownerName: 'Hasan Usta (Yurt)',
    ownerTitle: 'Usta Boyacı ve Dekoratör',
    sectorCategory: 'craft-services',
    sectorTitle: 'Boya ve Badana Ustası',
    profession: 'Tozsuz Zımpara ile Daire Boya, Alçı ve Duvar Kağıdı',
    city: 'İstanbul',
    district: 'Kadıköy',
    addressSummary: 'Rasimpaşa Mah. Karakol Sk. No:19',
    addressFull: 'Rasimpaşa Mah. Karakol Sk. No:19, 34716 Kadıköy, İstanbul',
    latitude: 40.9940,
    longitude: 29.0290,
    phoneMasked: '+90 537 901 22 55',
    phoneUnmasked: '+90 537 901 22 55',
    emailMasked: 'hasan.yurt@masterboya.com',
    emailUnmasked: 'hasan.yurt@masterboya.com',
    whatsappAvailable: true,
    isVerified: true,
    verifiedYear: 2016,
    referralCount: 46,
    rating: 4.8,
    cardTheme: 'rose',
    servicesSummary:
      '1 günde daire boya badana teslimi, eşyaların titizlikle maskelenmesi, su bazlı silinebilir antibakteriyel boyalar.',
    targetReferrals:
      'Emlakçılar ve iç mimarlar; boş daire boya işlerinizi temiz ve zamanında teslim edelim.',
    symbioticPartners: ['Emlak Danışmanları', 'İç Mimarlar', 'Temizlik Şirketleri'],
    specialNeighborOffer: 'Emlakçı komşularımızın kiralık dairelerine %15 ekspres indirim',
  },
  {
    id: 'card-cilingir-kale',
    businessName: 'Kale Çilingir ve Kasa Güvenlik Sistemleri',
    ownerName: 'Hüseyin Usta',
    ownerTitle: 'Usta Kilit Teknisyeni',
    sectorCategory: 'craft-services',
    sectorTitle: 'Çilingir ve Güvenlik',
    profession: '15 Dk Kapı Açma, Çelik Kapı Göbeği ve Akıllı Kilit',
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
    businessName: 'Başkent Kurumsal Hukuk ve Arabuluculuk',
    ownerName: 'Av. Hakan Yıldız',
    ownerTitle: 'Kurucu Avukat ve Uzman Arabulucu',
    sectorCategory: 'corporate-finance',
    sectorTitle: 'Hukuk ve Arabuluculuk',
    profession: 'Ticaret Hukuku, Şirket Sözleşmeleri ve Tahkim',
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
    businessName: 'Ege Dijital Web ve Yazılım Çözümleri',
    ownerName: 'Selin Arda',
    ownerTitle: 'Dijital Ajans Başkanı ve Yazılım Mimarı',
    sectorCategory: 'corporate-finance',
    sectorTitle: 'Web Yazılım ve E-Ticaret',
    profession: 'Kurumsal Web Sitesi, E-Ticaret ve Google SEO',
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
    businessName: 'Nilüfer Mekanik Servis ve Yedek Parça',
    ownerName: 'İsmail Usta',
    ownerTitle: 'Baş Usta ve Servis Müdürü',
    sectorCategory: 'automotive',
    sectorTitle: 'Oto Mekanik ve Bakım',
    profession: 'Periyodik Bakım, Fren ve Bilgisayarlı Arıza Tespit',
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
// DERİNLEMESİNE SEKTÖREL ÖNERİLER (UZMANLIKLAR, ÇAPRAZ/PARALEL KOMŞULAR ve JESTLER)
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
      'Sigorta Acentesi ve Aracılık',
      'Oto Ekspertiz ve Raporlama',
      'Oto Mekanik ve Periyodik Bakım',
      'Oto Galeri ve 2. El Araç Alım-Satım',
      'Oto Lastik, Jant ve Rot Balans',
      'Kaporta, Boya ve Mini Onarım',
      'Oto Elektrik ve Akü Servisi',
      'Oto Yıkama ve Detailing / Boya Koruma',
      'Oto Kurtarıcı ve 7/24 Çekici Hizmeti',
      'Oto Yedek Parça ve Aksesuar',
      'Araç Kiralama (Rent a Car)',
      'Oto Cam ve Film Servisi',
    ],
    partners: [
      'Oto Galeriler ve 2. El Araç',
      'Oto Ekspertiz Merkezleri',
      'Sigorta Acenteleri',
      'Oto Mekanik ve Bakım Servisleri',
      'Oto Lastik ve Rot Balansçılar',
      'Oto Yıkama ve Detailing Merkezleri',
      '7/24 Oto Çekici ve Kurtarıcılar',
      'Oto Elektrik ve Akü Bayileri',
      'Kaporta ve Boya Atölyeleri',
      'Araç Kiralama (Rent a Car) Ofisleri',
      'Oto Yedek Parçacılar ve Nalburlar',
      'Akaryakıt İstasyonları ve Dinlenme Tesisleri',
    ],
    offers: [
      '%15 Komşu Esnaf İndirimi',
      'Ücretsiz 24 Nokta Mekanik Arıza Tespiti',
      'Nöbetçi 7/24 Çekici Önceliği ve %20 İndirim',
      'Ücretsiz İç-Dış Ozon Dezenfeksiyonu',
    ],
  },
  'real-estate': {
    professions: [
      'Emlak Danışmanı ve Broker',
      'Ticari Gayrimenkul ve Yatırım Danışmanı',
      'Evden Eve Nakliyat ve Eşya Depolama',
      'İç Mimar ve Anahtar Teslim Tadilat',
      'Usta Kilit ve Çilingir Servisi',
      'Boya, Badana ve Alçı / Kartonpiyer',
      'Elektrik Tesisatı ve Akıllı Ev Sistemleri',
      'Sıhhi Tesisat, Kombi ve Doğalgaz',
      'Mutfak ve Banyo Dolap / Mobilya İmalatı',
      'Cam Balkon, PVC ve Alüminyum Doğrama',
      'Gayrimenkul Değerleme / Ekspertiz',
      'Apartman ve Site Profesyonel Yönetimi',
    ],
    partners: [
      'Emlak Ofisleri ve Brokerlar',
      'Evden Eve Nakliyat ve Depolama Şirketleri',
      'Usta Kilit ve Çilingirler',
      'İç Mimar ve Dekorasyon Ustaları',
      'Boya, Badana ve Tadilat Ekipleri',
      'Elektrik ve Sıhhi Tesisatçılar',
      'Sigorta Acenteleri (DASK ve Konut)',
      'Mali Müşavirler (Tapu Harcı ve Kira Beyanı)',
      'Apartman ve Site Yöneticileri',
      'Mobilya ve Beyaz Eşya Mağazaları',
      'Temizlik ve Halı Yıkama Şirketleri',
      'Hukuk Büroları (Kira ve Gayrimenkul Hukuku)',
    ],
    offers: [
      'Yeni Taşınan Komşuya İlk Kilit Değişimi %20 İndirimli',
      'Ücretsiz Gayrimenkul Rayiç Değerleme Raporu',
      'Taşınma Sonrası İlk Ev Temizliğinde %15 Jest',
      'Tadilat ve Boya Keşif Hizmeti Ücretsiz',
    ],
  },
  'corporate-finance': {
    professions: [
      'Mali Müşavir (SMMM ve Bağımsız Denetçi)',
      'Hukuk ve Şirketler Danışmanı (Avukat)',
      'Marka, Patent ve Tasarım Vekili',
      'Sanal Ofis, Hazır Ofis ve Coworking',
      'KOSGEB ve Hibe / Teşvik Danışmanı',
      'Yeminli Tercüme ve Noter Takipçisi',
      'Web Tasarım ve Yazılım Ajansı',
      'Dijital Pazarlama ve Sosyal Medya Yönetimi',
      'Matbaa, Dijital Baskı ve Promosyon',
      'İK, Bordrolama ve Bordro Denetimi',
      'Gümrük Müşaviri ve Dış Ticaret Danışmanı',
      'Sigorta Acentesi (Ticari ve Mesleki Sorumluluk)',
    ],
    partners: [
      'Yeni Kurulan Girişimler ve KOBİler',
      'Mali Müşavirler ve Denetçiler',
      'Hukuk ve Avukatlık Büroları',
      'Sanal Ofis ve İş Merkezleri',
      'Web Tasarım ve Yazılım Ajansları',
      'Emlak Ofisleri (Ofis Kiralama/Satış)',
      'Sigorta Acenteleri (İşyeri ve Sorumluluk)',
      'Matbaa ve Reklam Ajansları',
      'Yeminli Tercümanlar',
      'Bilişim ve Siber Güvenlik Firmaları',
      'Yatırımcılar ve Melek Ağları',
      'Bankalar ve Kredi Danışmanları',
    ],
    offers: [
      'İlk Şirket Kuruluşu Danışmanlığı Ücretsiz',
      'Komşu Esnafa %20 İndirimli Defter Tutma Bedeli',
      'Sözleşme ve KVKK Uyum Ön İncelemesi Ücretsiz',
      'İlk Ay Sanal Ofis ve Sekreterya Hizmeti %25 İndirimli',
    ],
  },
  'food-hospitality': {
    professions: [
      'Nitelikli 3. Dalga Kahveci ve Kafe',
      'Gurme Fırın ve Butik Pastane',
      'Catering ve Toplu Yemek Hizmetleri',
      'Geleneksel Kebap, Pide ve Lahmacun',
      'Şarküteri, Yöresel Ürün ve Gurme Peynir',
      'Ev Yemekleri ve Butik Tabldot',
      'Çiğköfte, Dürüm ve Hızlı Lezzet',
      'Döner ve Izgara Lezzetleri',
      'Meyve Sebze ve Organik Manav',
      'Kasap ve Gurme Et Satışı',
      'Tatlıcı, Baklavacı ve Dondurmacı',
      'Balık Restoranı ve Günlük Taze Balık',
    ],
    partners: [
      'Plaza ve Ofis Binaları (Toplu Yemek/Toplantı)',
      'Tasarım ve Yazılım Ofisleri',
      'Düğün ve Davet Organizasyon Şirketleri',
      'Çiçekçiler ve Hediye Dükkanları',
      'Gelinlikçiler ve Kuaförler',
      'Butik Oteller ve Pansiyonlar',
      'Spor Salonları ve Pilates Stüdyoları (Sağlıklı Menü)',
      'Apartman ve Site Yönetimleri',
      'Oto Sanayi ve Sanayi Esnafı (Öğle Yemeği)',
      'Etkinlik ve Parti Malzemecileri',
      'Gıda Toptancıları ve Şarküteriler',
      'Kurye ve Hızlı Teslimat Ekipleri',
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
      'Düğün, Nişan ve Dış Çekim Fotoğrafçısı',
      'Çiçek Tasarım, Gelin Buketi ve Davet',
      'Kır Düğünü Alanı ve Davet Salonu',
      'Gelinlik, Bindallı ve Kaftan Tasarım Atölyesi',
      'Damatlık ve Özel Dikim Terzisi',
      'Kına, Nişan ve Düğün Organizasyon Firması',
      'Ses, Işık ve Canlı Müzik / DJ Grubu',
      'Davetiye, Nikah Şekeri ve Özel Hediyelik',
      'Gelin Saçı ve Profesyonel Porselen Makyaj',
      'Kuyumcu ve Alyans / Mücevher Uzmanı',
      'Butik Düğün Pastası ve Candy Bar Tasarımı',
      'Klasik ve VIP Gelin Arabası Kiralama',
    ],
    partners: [
      'Kuaför ve Güzellik Merkezleri',
      'Kuyumcular ve Mücevheratçılar',
      'Gelinlik ve Damatlık Mağazaları',
      'Düğün ve Davet Salonları / Kır Alanları',
      'Çiçekçiler ve Gelin Arabası Tasarımcıları',
      'Düğün Fotoğrafçıları ve Kameramanlar',
      'Catering ve Butik Pastaneler',
      'Müzik Grubu ve DJ Ekipleri',
      'Davetiye ve Matbaa Atölyeleri',
      'Estetisyenler ve Cilt Bakım Merkezleri',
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
      'Veteriner Hekim ve Cerrahi Klinik',
      'Pet Kuaför, Banyo ve Medikal Spa',
      'Köpek Eğitmeni ve Davranış Terapisti',
      'Pet Oteli, Pansiyon ve Gündüz Bakımevi',
      'Pet Shop, Premium Mama ve Aksesuar',
      'Kedi Evi ve Butik Kedi Pansiyonu',
      'Pet Taksi ve Acil Hayvan Nakil Servisi',
      'Akvaryum ve Egzotik Hayvan Bakımı',
      'Doğal Ev Yapımı Köpek Ödül ve Yaş Mama',
      'Mobil Veteriner ve Yerinde Aşı / Muayene',
      'Evcil Hayvan Kayıp ve Güvenlik Takip',
      'Pet Fotoğrafçılığı ve Hatıra Albümü',
    ],
    partners: [
      'Site ve Apartman Yöneticileri',
      'Park ve Sahil Çevresindeki Kafeler',
      'Pet Dostu Restoranlar ve Oteller',
      'Veteriner Klinikleri ve Pet Kuaförleri',
      'Köpek Eğitim Merkezleri ve Oteller',
      'Pet Sahipleri Toplulukları',
      'Evcil Hayvan Sigorta Acenteleri',
      'Doğasever ve Spor Kulüpleri',
      'Bahçe ve Peyzaj Düzenleme Firmaları',
      'Pet Taksi ve Kurye Hizmetleri',
      'Çevre Sakinleri ve Hayvansever Dernekleri',
      'Pet Butik ve Aksesuar Üreticileri',
    ],
    offers: [
      'Komşu Esnafın Evcil Hayvanına İlk Genel Muayene Ücretsiz',
      'Yıllık Aşı Takviminde %15 Sürekli İndirim',
      'İlk Tüy Kesimi ve Banyo Paketinde %20 Komşu Jest',
      'Acil Durum Gece Nöbet Çağrısında İndirimli Standart Tarife',
    ],
  },
  'craft-services': {
    professions: [
      'Usta Kilit ve 7/24 Çilingir Servisi',
      'Elektrik Arıza, Aydınlatma ve Akıllı Ev',
      'Kombi ve Klima Yetkili Servisi / Montaj',
      'Sıhhi Tesisat, Su Kaçağı ve Tıkanıklık Açma',
      'Beyaz Eşya Teknik Servisi ve Tamiri',
      'Marangoz ve Özel Ahşap Mobilya İmalatı',
      'Alüminyum Doğrama, Sineklik ve Cam Balkon',
      'Koltuk Döşeme, Tamir ve Yenileme',
      'Terzi, Kuru Temizleme ve Lostra',
      'Güneş Enerjisi ve Su Arıtma Sistemleri',
      'Çatı İzolasyon ve Su Yalıtım Ustası',
      'Demir Doğrama, Ferforje ve Kepenk Ustası',
    ],
    partners: [
      'Apartman ve Site Yöneticileri',
      'Emlak Danışmanları ve Brokerlar',
      'Mahalle Bakkalları ve Muhtarlıklar',
      'Nalburlar ve Yapı Marketler',
      'İç Mimarlar ve Müteahhitler',
      'Boya ve Badana Ekipleri',
      'Evden Eve Nakliyat Şirketleri',
      'Güvenlik ve Alarm Sistemleri Firmaları',
      'Oto Sanayi Esnafı ve Çekiciler',
      'Kafeler, Restoranlar ve Fırınlar (Periyodik Bakım)',
      'Kuru Temizleme ve Terziler',
      'Sigorta Acenteleri (Konut Hasar Onarımı)',
    ],
    offers: [
      'Komşu Esnafa 7/24 Acil Çağrılarda Standart Gündüz Tarifesi',
      'İlk Servis Çağrısında Servis ve Tespit Ücreti Muafiyeti',
      'Yıllık Kombi / Klima Bakımında %20 İndirimli Komşu Paketi',
      'Kilit Değişimlerinde 3 Adet Yüksek Güvenlikli Yedek Anahtar Hediye',
    ],
  },
  'health-beauty': {
    professions: [
      'Güzellik Uzmanı ve Medikal Cilt Bakımı',
      'Lazer Epilasyon ve İğneli Epilasyon Merkezi',
      'Kadın Kuaförü, Saç Tasarım ve Renklendirme',
      'Erkek Berberi, Saç ve Sakal Stilisti',
      'Klinik Pilates ve Omurga Sağlığı Stüdyosu',
      'Diyetisyen ve Fonksiyonel Beslenme Danışmanı',
      'Fizyoterapist, Manuel Terapi ve Kayropraktik',
      'Tırnak Tasarım, Protez ve Kalıcı Oje',
      'Bölgesel İncelme ve G5 / Lenf Drenaj Masajı',
      'Kalıcı Makyaj ve İpek Kirpik Uzmanı',
      'Psikolog ve Aile / Çift Danışmanı',
      'Optisyen ve Gözlük Tasarım Butiği',
    ],
    partners: [
      'Kadın ve Erkek Giyim Butikleri',
      'Spor Salonları ve Fitness Merkezleri',
      'Düğün ve Kına Organizasyon Şirketleri',
      'Gelinlik ve Damatlık Tasarımcıları',
      'Fotoğraf Stüdyoları ve Ajanslar',
      'Eczaneler ve Kozmetik Mağazaları',
      'Ofis Binaları ve Kurumsal Çalışanlar',
      'Diyetisyenler ve Sağlıklı Yaşam Kafeleri',
      'Kuyumcular ve Takı Tasarımcıları',
      'Yoga ve Meditasyon Merkezleri',
      'Ayakkabı ve Çanta Butikleri',
      'Özel Klinikler ve Diş Hekimleri',
    ],
    offers: [
      'Komşu Esnafa İlk Seans Cilt Analizi ve Mini Bakım Ücretsiz',
      'Komşu Kartvizitiyle Gelen Müşterilere %20 İndirim',
      'İlk Pilates Duruş Analizi ve Deneme Seansı Hediye',
      'Saç Bakımında Keratin / Nem Terapisi İkramı',
    ],
  },
  'dijital-ai': {
    professions: [
      'Web Tasarım ve E-Ticaret Geliştirici',
      'Mobil Uygulama ve SaaS Geliştirici',
      'Yapay Zekâ (AI) ve Otomasyon Uzmanı',
      'SEO ve Google Haritalar / Ads Uzmanı',
      'Sosyal Medya ve İçerik Üreticisi',
      'Grafik Tasarım ve Marka Kimliği Uzmanı',
      'UI/UX Tasarımcısı ve Ürün Mimarı',
      'Bilişim Hukuku ve KVKK Danışmanı',
      'E-İhracat ve Pazaryeri Entegrasyon Uzmanı',
      'Siber Güvenlik ve Sunucu Yönetimi Uzmanı',
      'Video Prodüksiyon ve Reels / TikTok Çekimi',
      'No-Code / Low-Code Çözüm Mimarı',
    ],
    partners: [
      'Mali Müşavirler (Yeni Şirket Kuranlar)',
      'Reklam ve Medya Satın Alma Ajansları',
      'KOBİler, Esnaflar ve Yerel İşletmeler',
      'Melek Yatırımcılar ve Kuluçka Merkezleri',
      'Emlak ve Gayrimenkul Ofisleri (3D/Sanal Tur)',
      'Restoranlar ve Kafeler (QR Menü ve Sosyal Medya)',
      'Hukuk Büroları (Bilişim ve Sözleşme)',
      'Düğün ve Etkinlik Fotoğrafçıları',
      'E-ticaret Kargo ve Lojistik Şirketleri',
      'Baskı ve Matbaa Merkezleri',
      'Donanım ve Bilgisayar Teknik Servisleri',
      'Sanal Ofis ve Ortak Çalışma Alanları',
    ],
    offers: [
      'Komşu Esnafa Ücretsiz Google Harita SEO ve İşletme Optimizasyonu',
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
  // 1. Sigorta ve Finans ve Hukuk
  { id: 'sigorta-acentesi', title: 'Sigorta Acentesi', emoji: '🛡️', category: 'automotive', searchKeywords: ['kasko', 'trafik', 'dask', 'sigortacı', 'poliçe'] },
  { id: 'mali-musavir', title: 'Mali Müşavir (SMMM)', emoji: '📊', category: 'corporate-finance', searchKeywords: ['muhasebe', 'smmm', 'vergi', 'şirket kuruluşu', 'muhasebeci'] },
  { id: 'avukat-hukuk', title: 'Avukat ve Hukuk Bürosu', emoji: '⚖️', category: 'corporate-finance', searchKeywords: ['hukuk', 'dava', 'avukat', 'arabulucu', 'sözleşme', 'arabuluculuk'] },
  { id: 'ymm-denetim', title: 'Yeminli Mali Müşavir (YMM)', emoji: '📑', category: 'corporate-finance', searchKeywords: ['ymm', 'kdv iadesi', 'tam tasdik'] },
  { id: 'sanal-ofis', title: 'Sanal Ofis ve Hazır Ofis', emoji: '🏢', category: 'corporate-finance', searchKeywords: ['yasal adres', 'coworking', 'toplantı odası'] },
  { id: 'kosgeb-danisman', title: 'KOSGEB ve Hibe Danışmanı', emoji: '🏛️', category: 'corporate-finance', searchKeywords: ['teşvik', 'kalkınma ajansı', 'proje'] },
  { id: 'marka-patent', title: 'Marka ve Patent Vekili', emoji: '®️', category: 'corporate-finance', searchKeywords: ['patent', 'tescil', 'marka tescil'] },

  // 2. Otomotiv ve Sanayi
  { id: 'oto-galeri', title: 'Oto Galeri ve 2. El Araç', emoji: '🚗', category: 'automotive', searchKeywords: ['araba', 'galerici', '2. el', 'vasıta'] },
  { id: 'oto-ekspertiz', title: 'Oto Ekspertiz', emoji: '🔍', category: 'automotive', searchKeywords: ['eksper', 'dyno', 'kaporta kontrol'] },
  { id: 'oto-mekanik', title: 'Oto Mekanik ve Bakım Servisi', emoji: '🔧', category: 'automotive', searchKeywords: ['tamirci', 'usta', 'motor', 'periyodik bakım', 'fren'] },
  { id: 'oto-lastik', title: 'Oto Lastik ve Rot Balans', emoji: '🛞', category: 'automotive', searchKeywords: ['lastikçi', 'jant', 'balans'] },
  { id: 'kaporta-boya', title: 'Kaporta ve Fırın Boya', emoji: '🎨', category: 'automotive', searchKeywords: ['kaportacı', 'mini onarım', 'göçük düzeltme'] },
  { id: 'oto-elektrik', title: 'Oto Elektrik ve Akü', emoji: '⚡', category: 'automotive', searchKeywords: ['akücü', 'marş', 'şarj dinamosu'] },
  { id: 'oto-yikama', title: 'Oto Yıkama ve Detailing', emoji: '🧼', category: 'automotive', searchKeywords: ['pasta cila', 'seramik kaplama', 'oto kuaför'] },
  { id: 'oto-cekici', title: '7/24 Oto Çekici ve Kurtarıcı', emoji: '🚨', category: 'automotive', searchKeywords: ['yol yardım', 'çekici', 'kurtarıcı'] },
  { id: 'oto-kiralama', title: 'Araç Kiralama (Rent a Car)', emoji: '🚙', category: 'automotive', searchKeywords: ['araba kiralama', 'filo', 'rentacar'] },
  { id: 'oto-yedek-parca', title: 'Oto Yedek Parça ve Aksesuar', emoji: '🔩', category: 'automotive', searchKeywords: ['parçacı', 'filtre', 'balata'] },

  // 3. Emlak, Gayrimenkul ve Nakliyat
  { id: 'emlak-danismani', title: 'Emlak Danışmanı ve Broker', emoji: '🏠', category: 'real-estate', searchKeywords: ['emlakçı', 'gayrimenkul', 'kiralık', 'satılık', 'arsa'] },
  { id: 'evden-eve-nakliyat', title: 'Evden Eve Nakliyat ve Depolama', emoji: '📦', category: 'real-estate', searchKeywords: ['nakliyeci', 'taşımacılık', 'asansörlü nakliyat'] },
  { id: 'gayrimenkul-degerleme', title: 'Gayrimenkul Değerleme Uzmanı', emoji: '📐', category: 'real-estate', searchKeywords: ['rayiç', 'ekspertiz', 'konut değerleme'] },
  { id: 'apartman-yonetimi', title: 'Profesyonel Bina ve Site Yönetimi', emoji: '🏢', category: 'real-estate', searchKeywords: ['apartman yöneticisi', 'aidat', 'site'] },

  // 4. İnşaat, Tadilat ve Usta Zanaatkar
  { id: 'ic-mimar-tadilat', title: 'İç Mimar ve Anahtar Teslim Tadilat', emoji: '🔨', category: 'real-estate', searchKeywords: ['dekorasyon', 'renovasyon', 'mimar', 'banyo mutfak', 'tadilat'] },
  { id: 'cilingir-guvenlik', title: 'Çilingir ve Kilit Servisi', emoji: '🔑', category: 'craft-services', searchKeywords: ['anahtarcı', 'kapı açma', 'kale kilit'] },
  { id: 'elektrik-tesisati', title: 'Elektrikçi ve Tesisat Ustası', emoji: '💡', category: 'craft-services', searchKeywords: ['elektrik arıza', 'aydınlatma', 'priz', 'elektrik'] },
  { id: 'sihhi-tesisat', title: 'Sıhhi Tesisatçı ve Kombi Ustası', emoji: '🚿', category: 'craft-services', searchKeywords: ['su tesisatı', 'kombi', 'doğalgaz', 'petek', 'tesisat'] },
  { id: 'boya-badana', title: 'Boya ve Badana Ustası', emoji: '🖌️', category: 'craft-services', searchKeywords: ['boyacı', 'alçı', 'kartonpiyer'] },
  { id: 'marangoz-mobilya', title: 'Marangoz ve Özel Mobilya', emoji: '🪚', category: 'craft-services', searchKeywords: ['mobilyacı', 'dolap', 'ahşap'] },
  { id: 'cam-balkon-pvc', title: 'Cam Balkon, PVC ve Alüminyum', emoji: '🪟', category: 'real-estate', searchKeywords: ['pimapen', 'doğrama', 'panjur'] },
  { id: 'fayans-seramik', title: 'Fayans ve Seramik Ustası', emoji: '🧱', category: 'craft-services', searchKeywords: ['seramikçi', 'kalebodur'] },
  { id: 'cati-yalitim', title: 'Çatı ve İzolasyon Ustası', emoji: '🏠', category: 'craft-services', searchKeywords: ['çatıcı', 'su yalıtımı', 'mantolama'] },

  // 5. Yeme - İçme ve Gıda
  { id: 'firin-pastane', title: 'Fırın ve Butik Pastane', emoji: '🥖', category: 'food-hospitality', searchKeywords: ['fırıncı', 'pasta', 'ekmek', 'kruvasan', 'börek'] },
  { id: 'kafe-kahve', title: 'Kafe ve Kahve Dükkanı', emoji: '☕', category: 'food-hospitality', searchKeywords: ['cafe', 'kahve', 'çay', 'tatlı'] },
  { id: 'restoran-lokanta', title: 'Restoran ve Lokanta', emoji: '🍽️', category: 'food-hospitality', searchKeywords: ['ev yemekleri', 'yemek', 'ızgara'] },
  { id: 'kasap-sarkuteri', title: 'Kasap ve Şarküteri', emoji: '🥩', category: 'food-hospitality', searchKeywords: ['et', 'tavuk', 'şarküteri', 'peynir'] },
  { id: 'doner-kebap', title: 'Döner, Kebap ve Pide', emoji: '🥙', category: 'food-hospitality', searchKeywords: ['dönerci', 'kebapçı', 'lahmacun', 'pide'] },
  { id: 'tatlici-baklavaci', title: 'Tatlıcı ve Baklavacı', emoji: '🥮', category: 'food-hospitality', searchKeywords: ['baklava', 'künefe', 'kadayıf'] },
  { id: 'catering-toplu-yemek', title: 'Catering ve Toplu Yemek', emoji: '🥘', category: 'food-hospitality', searchKeywords: ['tabldot', 'kurumsal yemek'] },

  // 6. Düğün, Fotoğraf ve Etkinlik
  { id: 'fotografci-studyo', title: 'Fotoğrafçı ve Düğün Stüdyosu', emoji: '📸', category: 'wedding-events', searchKeywords: ['düğün fotoğrafçısı', 'dış çekim', 'stüdyo', 'vesikalık'] },
  { id: 'dugun-davet-salonu', title: 'Düğün ve Davet Salonu', emoji: '💍', category: 'wedding-events', searchKeywords: ['kına salonu', 'düğün salonu', 'balo'] },
  { id: 'cicekci-botanik', title: 'Çiçekçi ve Botanik', emoji: '💐', category: 'wedding-events', searchKeywords: ['çiçek', 'buket', 'canlı çiçek', 'gelin çiçeği'] },
  { id: 'organizasyon-kina', title: 'Organizasyon ve Kına Şirketi', emoji: '🎉', category: 'wedding-events', searchKeywords: ['etkinlik', 'kına gecesi', 'süsleme', 'ses ışık'] },
  { id: 'gelinlik-moda-evi', title: 'Gelinlik ve Moda Evi', emoji: '👗', category: 'wedding-events', searchKeywords: ['gelinlikçi', 'damatlık', 'abiye'] },

  // 7. Evcil Hayvan ve Veteriner
  { id: 'veteriner-klinik', title: 'Veteriner Hekim ve Klinik', emoji: '🐾', category: 'pet-care', searchKeywords: ['veteriner', 'klinik', 'aşı', 'acil vet'] },
  { id: 'pet-shop', title: 'Pet Shop ve Evcil Hayvan', emoji: '🐶', category: 'pet-care', searchKeywords: ['mama', 'kedi', 'köpek', 'akvaryum'] },
  { id: 'pet-kuafor', title: 'Pet Kuaförü ve Pansiyon', emoji: '✂️', category: 'pet-care', searchKeywords: ['kedi kuaförü', 'köpek tıraşı', 'pet oteli'] },

  // 8. Sağlık, Güzellik ve Bakım
  { id: 'kadin-kuaforu', title: 'Kadın Kuaförü ve Saç Tasarım', emoji: '💇‍♀️', category: 'health-beauty', searchKeywords: ['kuaför', 'fön', 'boya', 'ombre', 'röfle', 'gelin başı'] },
  { id: 'erkek-berberi', title: 'Erkek Berberi ve Stilisti', emoji: '💈', category: 'health-beauty', searchKeywords: ['berber', 'sakal tıraşı', 'saç kesimi'] },
  { id: 'guzellik-cilt-bakimi', title: 'Güzellik ve Medikal Cilt Bakımı', emoji: '✨', category: 'health-beauty', searchKeywords: ['estetik', 'lazer epilasyon', 'cilt bakımı'] },
  { id: 'tirnak-protez', title: 'Tırnak Tasarım ve Protez Tırnak', emoji: '💅', category: 'health-beauty', searchKeywords: ['manikür', 'pedikür', 'kalıcı oje'] },
  { id: 'diyetisyen', title: 'Diyetisyen ve Beslenme Uzmanı', emoji: '🥗', category: 'health-beauty', searchKeywords: ['kilo verme', 'beslenme danışmanı'] },
  { id: 'fizyoterapist', title: 'Fizyoterapist ve Manuel Terapi', emoji: '🩺', category: 'health-beauty', searchKeywords: ['fizik tedavi', 'bel boyun fıtığı', 'kayropraktik'] },
  { id: 'dis-hekimi', title: 'Diş Hekimi ve Poliklinik', emoji: '🦷', category: 'health-beauty', searchKeywords: ['dişçi', 'implant', 'zirkonyum'] },
  { id: 'eczane', title: 'Eczane ve Sağlık Ürünleri', emoji: '💊', category: 'health-beauty', searchKeywords: ['eczacı', 'ilaç', 'dermokozmetik'] },
  { id: 'optisyen', title: 'Optisyen ve Gözlükçü', emoji: '👓', category: 'health-beauty', searchKeywords: ['gözlük', 'lens', 'çerçeve'] },
  { id: 'pilates-yoga', title: 'Pilates ve Yoga Stüdyosu', emoji: '🧘', category: 'health-beauty', searchKeywords: ['reformer pilates', 'aletli pilates', 'yoga'] },
  { id: 'spor-salonu', title: 'Fitness ve Spor Salonu', emoji: '🏋️', category: 'health-beauty', searchKeywords: ['fitness', 'gym', 'vücut geliştirme'] },
  { id: 'psikolog', title: 'Psikolog ve Aile Danışmanı', emoji: '🧠', category: 'health-beauty', searchKeywords: ['terapist', 'çift terapisi', 'çocuk psikoloğu'] },

  // 9. Dijital, Yazılım ve Yapay Zekâ
  { id: 'web-tasarim-yazilim', title: 'Web Tasarım ve Yazılım Ajansı', emoji: '💻', category: 'dijital-ai', searchKeywords: ['yazılımcı', 'web sitesi', 'e-ticaret', 'wordpress'] },
  { id: 'mobil-uygulama', title: 'Mobil Uygulama ve SaaS Geliştirici', emoji: '📱', category: 'dijital-ai', searchKeywords: ['app', 'ios', 'android', 'yazılım'] },
  { id: 'yapay-zeka-otomasyon', title: 'Yapay Zekâ ve Otomasyon Uzmanı', emoji: '🤖', category: 'dijital-ai', searchKeywords: ['ai', 'chatbot', 'otomasyon', 'chatgpt'] },
  { id: 'seo-google-ads', title: 'SEO ve Google Ads Uzmanı', emoji: '📈', category: 'dijital-ai', searchKeywords: ['harita seo', 'reklam', 'dijital pazarlama'] },
  { id: 'sosyal-medya-ajansi', title: 'Sosyal Medya ve İçerik Ajansı', emoji: '📣', category: 'dijital-ai', searchKeywords: ['reels', 'instagram yönetimi', 'içerik üreticisi'] },
  { id: 'grafik-tasarim-logo', title: 'Grafik Tasarım ve Marka Kimliği', emoji: '🎨', category: 'dijital-ai', searchKeywords: ['logo tasarımı', 'kurumsal kimlik', 'afiş'] },
  { id: 'bilgisayar-tamir', title: 'Bilgisayar ve Laptop Teknik Servis', emoji: '🖥️', category: 'dijital-ai', searchKeywords: ['bilgisayarcı', 'format', 'donanım', 'anakart'] },

  // 10. Hizmet ve Zanaat
  { id: 'terzi-kuru-temizleme', title: 'Terzi ve Kuru Temizleme', emoji: '👔', category: 'craft-services', searchKeywords: ['ütü', 'tadilat', 'paça boyu', 'lostra'] },
  { id: 'matbaa-dijital-baski', title: 'Matbaa ve Dijital Baskı', emoji: '🖨️', category: 'craft-services', searchKeywords: ['kartvizit baskı', 'tabela', 'ozalit', 'fotokopi'] },
  { id: 'guvenlik-kamera', title: 'Güvenlik Sistemleri ve Kamera', emoji: '📹', category: 'craft-services', searchKeywords: ['alarm', 'kamera montajı', 'yangın alarmı'] },
  { id: 'nalbur-hirdavat', title: 'Nalbur ve Hırdavatçı', emoji: '🧰', category: 'craft-services', searchKeywords: ['vida', 'boya', 'el aletleri', 'inşaat malzemesi'] },
  { id: 'surucu-kursu', title: 'Sürücü Kursu', emoji: '🚦', category: 'corporate-finance', searchKeywords: ['ehliyet', 'direksiyon dersi'] },
  { id: 'tercume-burosu', title: 'Tercüme Bürosu ve Yeminli Çevirmen', emoji: '🌐', category: 'corporate-finance', searchKeywords: ['çeviri', 'noter onaylı tercüme', 'ingilizce'] },
  { id: 'peyzaj-bahce', title: 'Peyzaj ve Bahçe Düzenleme', emoji: '🌱', category: 'real-estate', searchKeywords: ['bahçıvan', 'çim biçme', 'otomatik sulama'] },
];

// =============================================================================
// TÜM TÜRKİYE MESLEK VE UZMANLIK ALANLARI HAVUZU (ARANABİLİR ve SEÇİLEBİLİR)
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
  'Sigorta Acentesi ve Aracılık': 98,
  'Sigorta Acentesi': 98,
  'Emlak Danışmanı ve Broker': 96,
  'Mali Müşavir (SMMM)': 94,
  'Mali Müşavir ve Bağımsız Denetçi': 94,
  'Avukat ve Hukuk Bürosu': 90,
  'Oto Ekspertiz ve Raporlama': 88,
  'Oto Ekspertiz': 88,
  'Oto Galeri ve 2. El Araç Alım-Satım': 86,
  'Oto Galeri ve 2. El Araç': 86,
  'Oto Mekanik ve Periyodik Bakım': 84,
  'Oto Mekanik ve Bakım Servisi': 84,
  'Veteriner Hekim ve Klinik': 82,
  'İç Mimar ve Anahtar Teslim Tadilat': 80,
  'Evden Eve Nakliyat ve Eşya Depolama': 78,
  'Evden Eve Nakliyat ve Depolama': 78,
  'Web Tasarım ve E-Ticaret Geliştirici': 76,
  'Web Tasarım ve Yazılım Ajansı': 76,
  'Kasap ve Şarküteri': 74,
  'Fırın ve Butik Pastane': 72,
  'Çilingir ve Kilit Servisi': 70,
  'Usta Kilit ve Çilingir Servisi': 70,
  'Oto Lastik, Jant ve Rot Balans': 68,
  'Oto Lastik ve Rot Balans': 68,
  'Kaporta, Boya ve Mini Onarım': 66,
  'Kaporta ve Fırın Boya': 66,
  'Fotoğrafçı ve Düğün Stüdyosu': 64,
  'Oto Yıkama ve Detailing / Boya Koruma': 62,
  'Oto Yıkama ve Detailing': 62,
  'Elektrikçi ve Tesisat Ustası': 60,
  'Elektrik Tesisatı ve Akıllı Ev Sistemleri': 60,
  'Sıhhi Tesisatçı ve Kombi Ustası': 58,
  'Sıhhi Tesisat, Kombi ve Doğalgaz': 58,
  'Kafe ve Kahve Dükkanı': 56,
  'Restoran ve Lokanta': 54,
  'Kadın Kuaförü ve Saç Tasarım': 52,
  'Erkek Berberi ve Stilisti': 50,
  'Boya, Badana ve Alçı / Kartonpiyer': 48,
  'Boya ve Badana Ustası': 48,
  'Yapay Zekâ (AI) ve Otomasyon Uzmanı': 46,
  'Yapay Zekâ ve Otomasyon Uzmanı': 46,
  'SEO ve Google Haritalar / Ads Uzmanı': 44,
  'SEO ve Google Ads Uzmanı': 44,
  'Sanal Ofis ve Hazır Ofis': 42,
  'Prestijli Yasal Adres ve Sanal Ofis': 42,
  'Pet Shop ve Evcil Hayvan': 40,
  'Güzellik ve Medikal Cilt Bakımı': 38,
  'Diyetisyen ve Beslenme Uzmanı': 36,
  'Diş Hekimi ve Poliklinik': 34,
  'Eczane ve Sağlık Ürünleri': 32,
  'Fitness ve Spor Salonu': 30,
  'Psikolog ve Aile Danışmanı': 28,
  'Marangoz ve Özel Mobilya': 26,
  'Cam Balkon, PVC ve Alüminyum': 24,
  'Düğün ve Davet Salonu': 22,
  'Çiçekçi ve Botanik': 20,
  'Organizasyon ve Kına Şirketi': 18,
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

