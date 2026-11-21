import type { Metadata } from 'next';
import React from 'react';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { ZamanLiveSupport } from '@/zamansigorta/components/support/ZamanLiveSupport';

const zamanFont = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-zaman',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'ZMN Sigorta | zmnsigorta.com — Zamanında Güvence, Geleceğe Güven',
  description:
    'Türkiye Sigorta, Anadolu, Aksigorta, Sompo ve 24+ lider şirketten kasko, trafik, DASK, sağlık ve hayat poliçelerini saniyeler içinde karşılaştırın.',
  keywords: [
    'ZMN Sigorta',
    'zmnsigorta.com',
    'kasko teklifi',
    'trafik sigortası',
    'DASK',
    'tamamlayıcı sağlık sigortası',
    'özel sağlık',
    'bireysel emeklilik',
    'seyahat sağlık',
    'sigorta karşılaştırma',
  ],
  applicationName: 'ZMN Sigorta',
  openGraph: {
    title: 'ZMN Sigorta | zmnsigorta.com — Zamanında Güvence, Geleceğe Güven',
    description:
      'Türkiye’nin en iyi sigorta şirketlerini karşılaştırın, en avantajlı poliçeye 3 dakikada ulaşın.',
    url: 'https://zmnsigorta.com',
    siteName: 'zmnsigorta.com',
    locale: 'tr_TR',
    type: 'website',
  },
};

export default function ZamanSigortaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${zamanFont.variable} min-h-screen bg-slate-50 dark:bg-[#0B0F19] text-zinc-900 dark:text-zinc-100 selection:bg-blue-600/20 selection:text-blue-600 transition-colors duration-300`}
      style={{
        fontFamily:
          "var(--font-zaman), var(--font-sans), 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
        html,
        body,
        body *,
        [role="dialog"],
        [role="dialog"] *,
        [data-radix-portal],
        [data-radix-portal] *,
        [data-radix-popper-content-wrapper],
        [data-radix-popper-content-wrapper] *,
        input,
        button,
        select,
        textarea,
        optgroup,
        label,
        h1, h2, h3, h4, h5, h6,
        p, span, a, strong, b, em, small,
        svg text, svg textPath {
          font-family: var(--font-zaman), var(--font-sans), 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
        }
      `,
        }}
      />
      {children}
      <ZamanLiveSupport />
    </div>
  );
}
