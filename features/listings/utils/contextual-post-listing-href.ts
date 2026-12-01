import { CATEGORY_IDS } from '@/features/listings/config/listing-type-config';
import { categoryRegistry } from '@/features/listings/config/category-registry';

/**
 * Resolves the contextual target URL for the "+ İlan Ver" CTA button
 * based on current page pathname and search parameters.
 *
 * Scenarios:
 * 1. /is?flow=seek (or jobFlow=seek) -> /ilan/olustur?category=is-bul (directly opens İş Arıyorum form)
 * 2. /is?flow=hire (or jobFlow=hire) -> /ilan/olustur?category=ise-al (directly opens İşe Alıyorum form)
 * 3. /is (no flow) -> /ilan/olustur?hub=career (opens career sub-hub: seek vs hire)
 * 4. /girisim-ortaklik or /ortaklik-devir -> /ilan/olustur?hub=venture (opens venture sub-hub: Ortaklık vs İşletme Devri)
 * 5. /isletme-devri or /kategori/isletme-devret or /kategori/isletme-devral -> /ilan/olustur?category=isletme-devri&intent=sell (or buy)
 * 6. /kategori/ortaklik or /kategori/ortak-bul -> /ilan/olustur?category=ortak-bul&intent=seeking
 * 7. /kategori/yatirim-ara -> /ilan/olustur?category=yatirim-ara
 * 8. /kategori/yatirimci -> /ilan/olustur?category=yatirim-ara
 * 9. /franchise or /kategori/bayilik-ver or /bayilik-al -> /ilan/olustur?category=franchise
 * 10. /kategori/hizmetler -> /ilan/olustur?category=hizmetler
 * 11. /kategori/dijital-ai or /market -> /ilan/olustur?category=dijital-ai
 * 12. Fallback: /ilan/olustur
 */
export function resolveContextualPostListingHref(
  pathname: string | null | undefined,
  searchParams?: URLSearchParams | null | string
): string {
  if (!pathname || pathname === '/') {
    return '/ilan/olustur';
  }

  // If already on creation wizard, keep as-is
  if (pathname === '/ilan/olustur' || pathname.startsWith('/ilan/olustur/')) {
    return '/ilan/olustur';
  }

  const sp = typeof searchParams === 'string'
    ? new URLSearchParams(searchParams)
    : (searchParams ?? null);

  const cleanPath = pathname.toLowerCase().replace(/\/+$/, '') || '/';

  // 1. Kariyer & İş İlanları
  const flowParam = (sp?.get('flow') || sp?.get('jobFlow') || sp?.get('tab') || '').toLowerCase();
  
  if (cleanPath === '/is' || cleanPath.startsWith('/is/')) {
    if (flowParam === 'seek') {
      return '/ilan/olustur?category=is-bul';
    }
    if (flowParam === 'hire') {
      return '/ilan/olustur?category=ise-al';
    }
    // Landing hub without flow selection
    return '/ilan/olustur?hub=career';
  }

  if (
    cleanPath === '/kategori/is-bul' ||
    cleanPath === '/is-bul' ||
    cleanPath === '/is-ariyorum'
  ) {
    return '/ilan/olustur?category=is-bul';
  }

  if (cleanPath === '/kategori/ise-al' || cleanPath === '/ise-al') {
    return '/ilan/olustur?category=ise-al';
  }

  // 2. Ortaklık ve Devir
  // 2.A Hub Landing (Image 3: Ortaklık ve Devir seçimi henüz yapılmamış)
  if (cleanPath === '/girisim-ortaklik' || cleanPath === '/ortaklik-devir') {
    return '/ilan/olustur?hub=venture';
  }

  // 2.B İşletme Devri (Business Transfer)
  if (
    cleanPath === '/isletme-devri' ||
    cleanPath.startsWith('/isletme-devri/') ||
    cleanPath === '/kategori/isletme-devret' ||
    cleanPath === '/kategori/isletme-devral' ||
    cleanPath === '/kategori/isletme-devri' ||
    cleanPath === '/devren-isletme'
  ) {
    const isDevral = cleanPath.includes('devral') || sp?.get('intent') === 'buy' || sp?.get('intent') === 'devral';
    return isDevral
      ? '/ilan/olustur?category=isletme-devri&intent=buy'
      : '/ilan/olustur?category=isletme-devri&intent=sell';
  }

  // 2.C Ortaklık (Founders / Partners)
  if (
    cleanPath === '/kategori/ortaklik' ||
    cleanPath === '/kategori/ortak-bul' ||
    cleanPath === '/ortaklik' ||
    cleanPath === '/ortak-bul' ||
    cleanPath === '/partners' ||
    cleanPath.startsWith('/partners/')
  ) {
    const intent = sp?.get('intent') || 'seeking';
    return `/ilan/olustur?category=ortak-bul&intent=${intent}`;
  }

  // 3. Yatırım ve Girişim
  if (cleanPath === '/kategori/yatirim-ara' || cleanPath === '/yatirim-ara' || cleanPath === '/kategori/yatirim-bul') {
    return '/ilan/olustur?category=yatirim-ara';
  }

  if (cleanPath === '/kategori/yatirimci' || cleanPath === '/yatirimci' || cleanPath === '/investors') {
    return '/ilan/olustur?category=yatirim-ara';
  }

  // 4. Franchise ve Bayilik
  if (
    cleanPath === '/franchise' ||
    cleanPath.startsWith('/franchise/') ||
    cleanPath === '/kategori/bayilik-ver' ||
    cleanPath === '/kategori/bayilik-al' ||
    cleanPath === '/bayilik-ver' ||
    cleanPath === '/bayilik-al'
  ) {
    if (cleanPath.includes('give') || cleanPath.includes('bayilik-ver')) {
      return '/ilan/olustur?category=franchise&intent=give';
    }
    if (cleanPath.includes('buy') || cleanPath.includes('bayilik-al')) {
      return '/ilan/olustur?category=franchise&intent=buy';
    }
    return '/ilan/olustur?category=franchise';
  }

  // 5. Ustalar ve Hizmetler
  if (cleanPath === '/kategori/hizmetler' || cleanPath === '/hizmetler' || cleanPath === '/ustalar-hizmetler') {
    return '/ilan/olustur?category=hizmetler';
  }

  // 6. Dijital ve AI
  if (
    cleanPath === '/kategori/dijital-ai' ||
    cleanPath === '/dijital-ai' ||
    cleanPath === '/market' ||
    cleanPath.startsWith('/market/')
  ) {
    return '/ilan/olustur?category=dijital-ai';
  }

  // 7. Parametre tabanlı arama / keşfet sayfaları (örn: /kesfet?category=is-bul)
  if (cleanPath === '/kesfet' || cleanPath === '/ara') {
    const catQuery = sp?.get('category');
    if (catQuery) {
      const resolvedId = categoryRegistry.resolveCategoryId(catQuery);
      if (resolvedId === CATEGORY_IDS.isBul) return '/ilan/olustur?category=is-bul';
      if (resolvedId === CATEGORY_IDS.iseAl) return '/ilan/olustur?category=ise-al';
      if (resolvedId === CATEGORY_IDS.isletmeDevri) return '/ilan/olustur?category=isletme-devri&intent=sell';
      if (resolvedId === CATEGORY_IDS.ortakBul) return '/ilan/olustur?category=ortak-bul&intent=seeking';
      if (resolvedId === CATEGORY_IDS.bayilikAl) return '/ilan/olustur?category=franchise';
      if (resolvedId === CATEGORY_IDS.hizmetler) return '/ilan/olustur?category=hizmetler';
      if (resolvedId === CATEGORY_IDS.dijitalAi) return '/ilan/olustur?category=dijital-ai';
      if (resolvedId === CATEGORY_IDS.yatirimBul) return '/ilan/olustur?category=yatirim-ara';
    }
    if (flowParam === 'seek') return '/ilan/olustur?category=is-bul';
    if (flowParam === 'hire') return '/ilan/olustur?category=ise-al';
  }

  // 8. Genel dinamik /kategori/[slug] rotası
  if (cleanPath.startsWith('/kategori/')) {
    const slug = cleanPath.replace('/kategori/', '').split('/')[0];
    const resolvedId = categoryRegistry.resolveCategoryId(slug);
    if (resolvedId === CATEGORY_IDS.isBul) return '/ilan/olustur?category=is-bul';
    if (resolvedId === CATEGORY_IDS.iseAl) return '/ilan/olustur?category=ise-al';
    if (resolvedId === CATEGORY_IDS.isletmeDevri) return '/ilan/olustur?category=isletme-devri&intent=sell';
    if (resolvedId === CATEGORY_IDS.ortakBul) return '/ilan/olustur?category=ortak-bul&intent=seeking';
    if (resolvedId === CATEGORY_IDS.bayilikAl) return '/ilan/olustur?category=franchise';
    if (resolvedId === CATEGORY_IDS.hizmetler) return '/ilan/olustur?category=hizmetler';
    if (resolvedId === CATEGORY_IDS.dijitalAi) return '/ilan/olustur?category=dijital-ai';
    if (resolvedId === CATEGORY_IDS.yatirimBul || resolvedId === CATEGORY_IDS.yatirimYap) return '/ilan/olustur?category=yatirim-ara';
  }

  return '/ilan/olustur';
}
