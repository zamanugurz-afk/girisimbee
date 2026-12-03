export interface FooterLinkItem {
  label: string;
  href: string;
}

export interface FooterNavigationSection {
  title: string;
  links: FooterLinkItem[];
}

export const FOOTER_NAVIGATION_SECTIONS: FooterNavigationSection[] = [
  {
    title: 'KEŞFET',
    links: [
      { label: 'Süper Vitrin', href: '/kesfet' },
      { label: 'Kariyer ve İş Fırsatları', href: '/is' },
      { label: 'Ortaklık ve Devir', href: '/girisim-ortaklik' },
      { label: 'Franchise ve Bayilik', href: '/franchise/buy' },
      { label: 'Ustalar ve Hizmetler', href: '/kategori/hizmetler' },
      { label: 'Girişimbee Market', href: '/market' },
      { label: 'Trend ve Yeni İş Fikirleri', href: '/trend-fikirler' },
    ],
  },
  {
    title: 'ARAÇLAR VE RADAR',
    links: [
      { label: 'Lokasyon Radarı', href: '/radar' },
      { label: 'İş Kurma Asistanı', href: '/is-kurma-asistani' },
      { label: 'Resmi Başvuru Süreci', href: '/resmi-basvuru' },
      { label: 'Hibe ve Teşvik Radarı', href: '/hibe-tesvik' },
      { label: 'Benim Referansım', href: '/referans' },
      { label: 'Ortalama Mesleki Ücretler', href: '/mesleki-ucretler' },
      { label: 'Teklif Al ve Karşılaştır', href: '/#teklif-al-section' },
    ],
  },
  {
    title: 'PLATFORM',
    links: [
      { label: 'İlan Ver', href: '/ilan/olustur' },
      { label: 'İlanlarım', href: '/dashboard/ilanlarim' },
      { label: 'Favorilerim', href: '/dashboard/favorilerim' },
      { label: 'Mesajlarım', href: '/mesajlarim' },
      { label: 'Reklam ve İş Birliği', href: '/reklam' },
      { label: 'Giriş Yap', href: '/giris' },
      { label: 'Kayıt Ol', href: '/kayit' },
    ],
  },
  {
    title: 'YASAL VE GÜVENLİK',
    links: [
      { label: 'Kullanıcı Sözleşmesi', href: '/yasal/kullanici-sozlesmesi' },
      { label: 'Gizlilik Politikası', href: '/yasal/gizlilik' },
      { label: 'KVKK Aydınlatma Metni', href: '/yasal/kvkk-aydinlatma' },
      { label: 'Açık Rıza Metni', href: '/yasal/acik-riza' },
      { label: 'Çerez Politikası', href: '/yasal/cerez' },
      { label: 'Çerez Tercihleri', href: '/yasal/cerez-tercihleri' },
      { label: 'İletişim ve Mesajlaşma', href: '/yasal/iletisim-mesajlasma' },
    ],
  },
];

export const FOOTER_AUXILIARY_LINKS: FooterLinkItem[] = [
  { label: 'Destek Merkezi', href: '/destek' },
  { label: 'Reklam ve İş Birliği', href: '/reklam' },
];
