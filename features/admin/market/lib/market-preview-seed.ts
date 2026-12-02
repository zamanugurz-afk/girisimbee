import type { MarketItem } from '@/features/admin/market/types/market.types';

const NOW = '2026-12-01T09:00:00.000Z';

/**
 * Geçici yerel önizleme MARKET verileri (yalnızca development ortamında ve
 * canlı veritabanında yayınlı MARKET kaydı yoksa gösterilir; tek satırda kaldırılabilir).
 */
export const PREVIEW_MARKET_ITEMS: MarketItem[] = [
  {
    id: 'preview-market-01',
    title: 'KOBİ ve Girişimler İçin Bulut Ön Muhasebe + E-Fatura Paketi',
    description:
      'İlk 6 ay %50 Girişimbee indirimiyle sınırsız e-fatura, nakit akışı takibi ve otomatik banka entegrasyonu.',
    imageUrl: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=1200&auto=format&fit=crop&q=80',
    linkUrl: null,
    ctaLabel: 'Fırsatı İncele',
    sortOrder: 1,
    status: 'published',
    publishedAt: NOW,
    createdBy: null,
    createdAt: NOW,
    updatedAt: NOW,
    deletedAt: null,
  },
  {
    id: 'preview-market-02',
    title: 'Anahtar Teslim Yeni Nesil Kahve ve Kafe Ekipman Seti',
    description:
      'İtalyan çift gruplu espresso makinesi, öğütücü, su arıtma ve barista eğitimi dahil kurulum paketi.',
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&auto=format&fit=crop&q=80',
    linkUrl: null,
    ctaLabel: 'Fırsatı İncele',
    sortOrder: 2,
    status: 'published',
    publishedAt: NOW,
    createdBy: null,
    createdAt: NOW,
    updatedAt: NOW,
    deletedAt: null,
  },
  {
    id: 'preview-market-03',
    title: 'E-Ticaret ve Pazaryeri Hızlı Kurulum + ERP Entegrasyonu',
    description:
      'Trendyol, Hepsiburada ve kendi web sitenizi tek stok panelinde birleştiren kurumsal altyapı çözümü.',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&auto=format&fit=crop&q=80',
    linkUrl: null,
    ctaLabel: 'Fırsatı İncele',
    sortOrder: 3,
    status: 'published',
    publishedAt: NOW,
    createdBy: null,
    createdAt: NOW,
    updatedAt: NOW,
    deletedAt: null,
  },
  {
    id: 'preview-market-04',
    title: 'Kurumsal Marka Kimliği, Logo ve Web Tasarım Stüdyo Paketi',
    description:
      'Yeni açılan işletmeler için 10 iş gününde teslim kurumsal kimlik kılavuzu, sosyal medya kiti ve vitrin site.',
    imageUrl: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?w=1200&auto=format&fit=crop&q=80',
    linkUrl: null,
    ctaLabel: 'Fırsatı İncele',
    sortOrder: 4,
    status: 'published',
    publishedAt: NOW,
    createdBy: null,
    createdAt: NOW,
    updatedAt: NOW,
    deletedAt: null,
  },
  {
    id: 'preview-market-05',
    title: 'Ticari Mekanlar İçin Akıllı POS, QR Menü ve Masa Yönetimi',
    description:
      'Restoran, kafe ve perakende mağazalar için tek ekranda sipariş, mutfak ekranı ve anlık ciro raporu.',
    imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&auto=format&fit=crop&q=80',
    linkUrl: null,
    ctaLabel: 'Fırsatı İncele',
    sortOrder: 5,
    status: 'published',
    publishedAt: NOW,
    createdBy: null,
    createdAt: NOW,
    updatedAt: NOW,
    deletedAt: null,
  },
  {
    id: 'preview-market-06',
    title: 'Şirket Kuruluşu, Sanal Ofis ve Yasal Adres Çözümü',
    description:
      'İstanbul, Ankara ve İzmir prestijli iş merkezlerinde 24 saatte şirket kuruluşu ve toplantı odası kullanımı.',
    imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&auto=format&fit=crop&q=80',
    linkUrl: null,
    ctaLabel: 'Fırsatı İncele',
    sortOrder: 6,
    status: 'published',
    publishedAt: NOW,
    createdBy: null,
    createdAt: NOW,
    updatedAt: NOW,
    deletedAt: null,
  },
  {
    id: 'preview-market-07',
    title: 'KOSGEB ve TÜBİTAK Hibe Proje Yazım Danışmanlık Paketi',
    description:
      'İş planı hazırlama, bütçe kurgusu ve başvuru takibiyle hibe onay sürecini baştan sona yönetin.',
    imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1200&auto=format&fit=crop&q=80',
    linkUrl: null,
    ctaLabel: 'Fırsatı İncele',
    sortOrder: 7,
    status: 'published',
    publishedAt: NOW,
    createdBy: null,
    createdAt: NOW,
    updatedAt: NOW,
    deletedAt: null,
  },
  {
    id: 'preview-market-08',
    title: 'Girişimler İçin Yapay Zekâ Destekli Müşteri Hizmetleri Asistanı',
    description:
      'WhatsApp, Instagram ve web sohbet taleplerini 7/24 karşılayan, randevu ve teklif toplayan akıllı bot.',
    imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1200&auto=format&fit=crop&q=80',
    linkUrl: null,
    ctaLabel: 'Fırsatı İncele',
    sortOrder: 8,
    status: 'published',
    publishedAt: NOW,
    createdBy: null,
    createdAt: NOW,
    updatedAt: NOW,
    deletedAt: null,
  },
  {
    id: 'preview-market-09',
    title: 'Endüstriyel Mutfak ve Soğuk Hava Deposu Kurulum Çözümü',
    description:
      'Pastane, restoran ve gıda atölyeleri için enerji verimli paslanmaz tezgâh, fırın ve soğutma sistemleri.',
    imageUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=1200&auto=format&fit=crop&q=80',
    linkUrl: null,
    ctaLabel: 'Fırsatı İncele',
    sortOrder: 9,
    status: 'published',
    publishedAt: NOW,
    createdBy: null,
    createdAt: NOW,
    updatedAt: NOW,
    deletedAt: null,
  },
  {
    id: 'preview-market-10',
    title: 'KOBİ Filoları İçin Elektrikli Kargo Aracı ve Şarj İstasyonu Kiralama',
    description:
      'Şehir içi dağıtımda yakıt giderlerini %65 azaltan uzun dönem elektrikli ticari araç kiralama paketi.',
    imageUrl: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?w=1200&auto=format&fit=crop&q=80',
    linkUrl: null,
    ctaLabel: 'Fırsatı İncele',
    sortOrder: 10,
    status: 'published',
    publishedAt: NOW,
    createdBy: null,
    createdAt: NOW,
    updatedAt: NOW,
    deletedAt: null,
  },
];

export function isLocalMarketPreviewEnabled(): boolean {
  return process.env.NODE_ENV === 'development' && !process.env.VITEST;
}

export function findPreviewMarketItem(id: string): MarketItem | null {
  if (!isLocalMarketPreviewEnabled()) return null;
  return PREVIEW_MARKET_ITEMS.find((item) => item.id === id) ?? null;
}
