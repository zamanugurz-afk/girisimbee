import type { MetadataRoute } from 'next';
import { getAllCategoryRoutePaths } from '@/features/listings/config/marketplace.config';
import { resolveCanonicalSiteUrl } from '@/lib/site-url';
import { MONTHLY_TREND_IDEAS } from '@/lib/data/monthly-trend-ideas';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = resolveCanonicalSiteUrl();
  const staticPaths = [
    '/',
    '/kesfet',
    '/ilanlar',
    '/ara',
    '/investors',
    '/is',
    '/hire',
    '/is-ariyorum',
    '/partners',
    '/girisim-ortaklik',
    '/franchise/buy',
    '/franchise/give',
    '/isletme-devri',
    '/market',
    '/radar',
    '/is-kurma-asistani',
    '/trend-fikirler',
    '/zamansigorta',
    '/zamansigorta/kasko',
    '/zamansigorta/trafik',
    '/zamansigorta/dask',
    '/zamansigorta/saglik',
    '/reklam',
    '/destek',
    '/iletisim-talepleri',
    '/ilan/olustur',
    '/yasal/gizlilik',
    '/yasal/kvkk',
    '/yasal/kvkk-aydinlatma',
    '/yasal/acik-riza',
    '/yasal/cerez',
    '/yasal/cerez-tercihleri',
    '/yasal/kullanici-sozlesmesi',
  ];

  const categoryPaths = getAllCategoryRoutePaths();
  const trendIdeaPaths = MONTHLY_TREND_IDEAS.map((idea) => `/trend-fikirler/${idea.id}`);
  const marketItemPaths = ['market-ad-1', 'market-ad-2', 'market-ad-3', 'market-ad-4'].map(
    (id) => `/market/${id}`
  );

  const paths = Array.from(
    new Set([...staticPaths, ...categoryPaths, ...trendIdeaPaths, ...marketItemPaths])
  );

  return paths.map((path) => {
    const isTopPriority = path === '/' || path === '/kesfet' || path === '/market' || path === '/radar';
    const isDynamicContent = path.startsWith('/trend-fikirler/') || path.startsWith('/market/');
    
    return {
      url: `${siteUrl}${path === '/' ? '' : path}`,
      lastModified: new Date(),
      changeFrequency: isTopPriority ? 'daily' : isDynamicContent ? 'weekly' : 'monthly',
      priority: path === '/' ? 1.0 : isTopPriority ? 0.9 : 0.7,
    };
  });
}
