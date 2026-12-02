/** @type {import('next').NextConfig} */
// Force trigger deployment v0.3.1
const nextConfig = {
  reactStrictMode: false,
  swcMinify: true,
  compress: true,
  onDemandEntries: {
    maxInactiveAge: 60 * 1000 * 60,
    pagesBufferLength: 50,
  },
  experimental: {
    serverComponentsExternalPackages: ['pdf-parse'],
    optimizePackageImports: [
      'lucide-react',
      'date-fns',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-tooltip',
      '@radix-ui/react-popover',
      '@radix-ui/react-select',
      '@radix-ui/react-tabs',
      '@radix-ui/react-accordion',
      '@radix-ui/react-avatar',
      '@radix-ui/react-toast',
      'framer-motion',
    ],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: '/brand/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self)',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: '/super-vitrin', destination: '/kesfet?urgent=1', permanent: false },
      { source: '/fikrim-var', destination: '/trend-fikirler', permanent: false },
      { source: '/ustalar', destination: '/kategori/hizmetler', permanent: false },
      { source: '/hizmetler', destination: '/kategori/hizmetler', permanent: false },
      { source: '/dijital-ai', destination: '/market', permanent: false },
      { source: '/kategori/dijital-ai', destination: '/market', permanent: false },
      { source: '/ilanlar', destination: '/kesfet', permanent: false },
      { source: '/franchise', destination: '/franchise/buy', permanent: false },
      { source: '/yasal/gizlilik-politikasi', destination: '/yasal/gizlilik', permanent: true },
      { source: '/yasal/kullanim-kosullari', destination: '/yasal/kullanici-sozlesmesi', permanent: true },
      { source: '/yasal/cerez-politikasi', destination: '/yasal/cerez', permanent: true },
      { source: '/gizlilik-politikasi', destination: '/yasal/gizlilik', permanent: true },
      { source: '/kullanim-kosullari', destination: '/yasal/kullanici-sozlesmesi', permanent: true },
      { source: '/cerez-politikasi', destination: '/yasal/cerez', permanent: true },
      { source: '/kvkk', destination: '/yasal/kvkk-aydinlatma', permanent: true },
      { source: '/hesabim', destination: '/dashboard', permanent: false },
      { source: '/hesabim/profilim', destination: '/dashboard/profil', permanent: false },
      { source: '/hesabim/guvenlik', destination: '/dashboard/guvenlik', permanent: false },
      { source: '/hesabim/ilanlarim', destination: '/dashboard/ilanlarim', permanent: false },
      { source: '/hesabim/favorilerim', destination: '/dashboard/favorilerim', permanent: false },
      { source: '/hesabim/bildirimlerim', destination: '/dashboard/bildirimlerim', permanent: false },
      { source: '/hesabim/odemelerim', destination: '/dashboard/odemelerim', permanent: false },
      { source: '/hesabim/ayarlar', destination: '/dashboard/ayarlar', permanent: false },
      { source: '/hesabim/vitrinlerim', destination: '/dashboard/paketlerim', permanent: false },
      { source: '/bildirimler', destination: '/dashboard/bildirimlerim', permanent: false },
      { source: '/favoriler', destination: '/dashboard/favorilerim', permanent: false },
      { source: '/ilanlarim', destination: '/dashboard/ilanlarim', permanent: false },
      { source: '/ayarlar', destination: '/dashboard/ayarlar', permanent: false },
    ];
  },
  webpack: (config) => {
    config.ignoreWarnings = [
      ...(config.ignoreWarnings ?? []),
      {
        module: /node_modules\/@supabase\/supabase-js/,
        message: /Critical dependency: the request of a dependency is an expression/,
      },
    ];
    return config;
  },
};

module.exports = nextConfig;
