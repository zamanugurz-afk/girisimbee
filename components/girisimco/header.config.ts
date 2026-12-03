export type HeaderAccent = 'emerald' | 'amber' | 'sky' | 'indigo' | 'rose' | 'purple';

export type HeaderIconName =
  | 'briefcase'
  | 'users'
  | 'handshake'
  | 'store'
  | 'coffee'
  | 'wrench'
  | 'shopping-bag'
  | 'flame'
  | 'sparkles'
  | 'compass'
  | 'calculator'
  | 'scale'
  | 'landmark'
  | 'badge-check'
  | 'zap'
  | 'megaphone';

export interface HeaderMenuItem {
  title: string;
  description: string;
  href: string;
  icon: HeaderIconName;
  accent: HeaderAccent;
}

export interface HeaderMenuGroup {
  id: string;
  title: string;
  icon: HeaderIconName;
  accent: HeaderAccent;
  items: HeaderMenuItem[];
}

/**
 * 1. İLANLARI KEŞFET — 3 sütun × 3 aktif kategori (yeni 4 Bento + Market yapısı)
 */
export const HEADER_DISCOVER_GROUPS: HeaderMenuGroup[] = [
  {
    id: 'career',
    title: 'Kariyer ve Yetenek',
    icon: 'briefcase',
    accent: 'emerald',
    items: [
      {
        title: 'Kariyer ve İş Fırsatları',
        description: 'İş arayan ve işveren kariyer üssü',
        href: '/is',
        icon: 'briefcase',
        accent: 'emerald',
      },
      {
        title: 'Açık İş İlanları',
        description: 'Şirketlerin güncel açık pozisyonları',
        href: '/is?flow=hire',
        icon: 'sparkles',
        accent: 'sky',
      },
      {
        title: 'Aday ve Yetenek Havuzu',
        description: 'Gizlilik korumalı profesyonel profiller',
        href: '/is?flow=seek',
        icon: 'users',
        accent: 'purple',
      },
    ],
  },
  {
    id: 'venture',
    title: 'Ortaklık ve Devir',
    icon: 'handshake',
    accent: 'amber',
    items: [
      {
        title: 'Ortaklık ve Devir Merkezi',
        description: 'Ortaklık ve işletme devri ana akışı',
        href: '/girisim-ortaklik',
        icon: 'handshake',
        accent: 'amber',
      },
      {
        title: 'Ortak Arayanlar',
        description: 'Kurucu, teknik ve sermaye ortaklığı',
        href: '/partners',
        icon: 'users',
        accent: 'sky',
      },
      {
        title: 'Devren İşletmeler',
        description: 'Hazır kârlı dükkan ve faal şirketler',
        href: '/isletme-devri',
        icon: 'store',
        accent: 'emerald',
      },
    ],
  },
  {
    id: 'business',
    title: 'Franchise, Hizmet ve Market',
    icon: 'store',
    accent: 'indigo',
    items: [
      {
        title: 'Franchise ve Bayilik',
        description: 'Kanıtlanmış şube ağları ve bayilikler',
        href: '/franchise/buy',
        icon: 'coffee',
        accent: 'rose',
      },
      {
        title: 'Ustalar ve Hizmetler',
        description: 'Tadilat, tesisat, nakliye ve ustalar',
        href: '/kategori/hizmetler',
        icon: 'wrench',
        accent: 'indigo',
      },
      {
        title: 'Girişimbee Market',
        description: 'Seçili kurumsal fırsat ve çözümler',
        href: '/market',
        icon: 'shopping-bag',
        accent: 'amber',
      },
    ],
  },
];

/**
 * 2. İŞ FİKİRLERİ — Trend İş Fikirleri, Market, Bütçe ve Reklam
 */
export const HEADER_IDEAS_ITEMS: HeaderMenuItem[] = [
  {
    title: 'Trend ve Yeni İş Fikirleri',
    description: '2026 niş modeller ve amortisman',
    href: '/trend-fikirler',
    icon: 'flame',
    accent: 'amber',
  },
  {
    title: 'Girişimbee Market',
    description: 'Seçili kurumsal çözüm ve fırsatlar',
    href: '/market',
    icon: 'shopping-bag',
    accent: 'emerald',
  },
  {
    title: 'İş Kurma Asistanı',
    description: '55 sektörde anahtar teslim bütçe',
    href: '/is-kurma-asistani',
    icon: 'calculator',
    accent: 'sky',
  },
  {
    title: 'Reklam ve İş Birliği',
    description: 'Market vitrininde öne çıkın',
    href: '/reklam',
    icon: 'megaphone',
    accent: 'indigo',
  },
];

/**
 * 3. GİRİŞİM İŞ RADARI — 7 Sekmeli Kokpit Mimarisi (Kokpit 1 + Kokpit 2)
 */
export const HEADER_RADAR_GROUPS: HeaderMenuGroup[] = [
  {
    id: 'cockpit-1',
    title: 'İş Radarı ve Kurulum',
    icon: 'compass',
    accent: 'amber',
    items: [
      {
        title: 'Lokasyon Radarı',
        description: '81 il, 973 ilçe canlı demografi ve rakip haritası',
        href: '/radar',
        icon: 'compass',
        accent: 'amber',
      },
      {
        title: 'İş Kurma Asistanı',
        description: '55 sektör dinamik maliyet ve demirbaş robotu',
        href: '/is-kurma-asistani',
        icon: 'calculator',
        accent: 'sky',
      },
      {
        title: 'Resmi Başvuru Süreci',
        description: 'MERSİS, ruhsat ve 5 adımlı yol haritası',
        href: '/resmi-basvuru',
        icon: 'scale',
        accent: 'indigo',
      },
      {
        title: 'Hibe ve Teşvik Radarı',
        description: '2026 KOSGEB ve bölgesel teşvik analizi',
        href: '/hibe-tesvik',
        icon: 'landmark',
        accent: 'emerald',
      },
    ],
  },
  {
    id: 'cockpit-2',
    title: 'Referans ve Teklif Ağı',
    icon: 'badge-check',
    accent: 'emerald',
    items: [
      {
        title: 'Benim Referansım',
        description: 'Komşu esnaf dijital kartvizit ve iş paslaşma ağı',
        href: '/referans',
        icon: 'badge-check',
        accent: 'amber',
      },
      {
        title: 'Ortalama Mesleki Ücretler',
        description: '2026 resmi asgari tarifeler ve ilçe rayiçleri',
        href: '/mesleki-ucretler',
        icon: 'scale',
        accent: 'sky',
      },
      {
        title: 'Teklif Al ve Karşılaştır',
        description: 'Yerel ustalardan şeffaf ve karşılaştırmalı teklif',
        href: '/#teklif-al-section',
        icon: 'zap',
        accent: 'emerald',
      },
    ],
  },
];
