import {
  MerchantCard,
  MerchantSectorCategory,
} from '@/features/merchant-referral/types/merchant-referral.types';
import {
  INITIAL_MERCHANT_CARDS,
  getDistrictGeoCenter,
} from '@/features/merchant-referral/data/merchant-referral-catalog';
import { CURATED_LISTING_TEMPLATES } from '@/features/listings/mock/curated-seed-listings';

export const HIZMET_KARTVIZIT_STORAGE_KEY = 'girisimbee_hizmet_synced_kartvizits_v1';
export const HIZMET_KARTVIZIT_SYNC_EVENT = 'gc:kartvizit-synced';

export interface HizmetListingKartvizitSource {
  listingId: string;
  title: string;
  shortDescription?: string | null;
  longDescription?: string | null;
  city?: string | null;
  district?: string | null;
  industry?: string | null;
  customFields?: Record<string, unknown> | null;
  verifiedYear?: number;
}

interface MappedCategoryProfile {
  sectorCategory: MerchantSectorCategory;
  sectorTitle: string;
  profession: string;
  symbioticPartners: string[];
  cardTheme: MerchantCard['cardTheme'];
}

function normalizeTr(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .trim();
}

function deterministicOffset(seed: string): { latDelta: number; lngDelta: number } {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  const latNorm = ((Math.abs(hash) % 1000) / 1000 - 0.5) * 0.008;
  const lngNorm = ((Math.abs(hash >> 4) % 1000) / 1000 - 0.5) * 0.008;
  return { latDelta: latNorm, lngDelta: lngNorm };
}

export function maskPhoneForCard(rawPhone?: string | null): {
  phoneMasked: string;
  phoneUnmasked?: string;
} {
  const cleaned = (rawPhone || '').trim();
  if (!cleaned) {
    return { phoneMasked: '05•• ••• •• ••' };
  }
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length >= 10) {
    const prefix = digits.startsWith('90') ? `+90 ${digits.slice(2, 5)}` : digits.slice(0, 4);
    const suffix = digits.slice(-2);
    return {
      phoneMasked: `${prefix} ••• •• ${suffix}`,
      phoneUnmasked: cleaned,
    };
  }
  return {
    phoneMasked: `${cleaned.slice(0, 4)} ••• ••`,
    phoneUnmasked: cleaned,
  };
}

export function maskEmailForCard(rawEmail?: string | null): {
  emailMasked?: string;
  emailUnmasked?: string;
} {
  const cleaned = (rawEmail || '').trim();
  if (!cleaned || !cleaned.includes('@')) return {};
  const [user, domain] = cleaned.split('@');
  const first = user.charAt(0) || 'i';
  return {
    emailMasked: `${first}••••••@${domain}`,
    emailUnmasked: cleaned,
  };
}

export function resolveHizmetCategoryToKartvizitProfile(
  serviceCategory?: string | null,
  fallbackText?: string | null,
): MappedCategoryProfile {
  const combined = normalizeTr(`${serviceCategory || ''} ${fallbackText || ''}`);

  if (combined.includes('elektrik') || combined.includes('pano') || combined.includes('trifaze')) {
    return {
      sectorCategory: 'craft-services',
      sectorTitle: 'Elektrik ve Aydınlatma',
      profession: 'Elektrikçi ve Akıllı Ev Ustası',
      symbioticPartners: ['Emlak Danışmanları', 'İç Mimarlar', 'Boya ve Tadilat Ustaları'],
      cardTheme: 'amber',
    };
  }
  if (combined.includes('tesisat') || combined.includes('kombi') || combined.includes('beyaz esya')) {
    return {
      sectorCategory: 'craft-services',
      sectorTitle: 'Sıhhi Tesisat ve Kombi',
      profession: 'Sıhhi Tesisatçı ve Kombi Ustası',
      symbioticPartners: ['Emlak Danışmanları', 'Boya Ustaları', 'Site Yönetimleri'],
      cardTheme: 'sky',
    };
  }
  if (combined.includes('boya') || combined.includes('badana') || combined.includes('tadilat') || combined.includes('alcipan')) {
    return {
      sectorCategory: 'craft-services',
      sectorTitle: 'Tadilat ve Dekorasyon',
      profession: 'Boya, Badana ve Tadilat Ustası',
      symbioticPartners: ['Emlak Danışmanları', 'İç Mimarlar', 'Nakliyeciler'],
      cardTheme: 'amber',
    };
  }
  if (combined.includes('marangoz') || combined.includes('mobilya')) {
    return {
      sectorCategory: 'craft-services',
      sectorTitle: 'Marangoz ve Mobilya',
      profession: 'Marangoz ve Mobilya Ustası',
      symbioticPartners: ['İç Mimarlar', 'Emlak Danışmanları', 'Evden Eve Nakliyat'],
      cardTheme: 'amber',
    };
  }
  if (combined.includes('oto') || combined.includes('sanziman') || combined.includes('ekspertiz') || combined.includes('detailing')) {
    return {
      sectorCategory: 'automotive',
      sectorTitle: 'Otomotiv ve Bakım',
      profession: combined.includes('yikama') || combined.includes('detailing')
        ? 'Oto Yıkama ve Detailing'
        : 'Oto Mekanik ve Bakım Ustası',
      symbioticPartners: ['Oto Galeriler', 'Sigorta Acenteleri', 'Oto Ekspertizler'],
      cardTheme: 'slate',
    };
  }
  if (combined.includes('berber') || combined.includes('kuafor') || combined.includes('guzellik')) {
    return {
      sectorCategory: 'health-beauty',
      sectorTitle: 'Kişisel Bakım ve Güzellik',
      profession: 'Berber, Kuaför ve Güzellik Salonu',
      symbioticPartners: ['Organizasyon Firmaları', 'Fotoğraf Stüdyoları', 'Moda Butikleri'],
      cardTheme: 'rose',
    };
  }
  if (combined.includes('cilingir') || combined.includes('kilit')) {
    return {
      sectorCategory: 'craft-services',
      sectorTitle: 'Çilingir ve Kilit',
      profession: 'Çilingir ve Anahtarcı',
      symbioticPartners: ['Emlak Danışmanları', 'Site Yönetimleri', 'Güvenlik Sistemleri'],
      cardTheme: 'indigo',
    };
  }
  if (combined.includes('nakliye') || combined.includes('tasimacilik')) {
    return {
      sectorCategory: 'craft-services',
      sectorTitle: 'Nakliye ve Lojistik',
      profession: 'Nakliye ve Taşımacılık',
      symbioticPartners: ['Emlak Danışmanları', 'Mobilya Mağazaları', 'Temizlik Şirketleri'],
      cardTheme: 'sky',
    };
  }
  if (combined.includes('temizlik') || combined.includes('hali') || combined.includes('koltuk') || combined.includes('ilaclama')) {
    return {
      sectorCategory: 'craft-services',
      sectorTitle: 'Temizlik ve Hijyen',
      profession: 'Ev ve Ofis Temizlik Uzmanı',
      symbioticPartners: ['Emlak Danışmanları', 'Boya Ustaları', 'Ofis Yöneticileri'],
      cardTheme: 'emerald',
    };
  }
  if (combined.includes('cam balkon') || combined.includes('pvc') || combined.includes('demir') || combined.includes('kepenk')) {
    return {
      sectorCategory: 'craft-services',
      sectorTitle: 'Doğrama ve Cephe Sistemleri',
      profession: 'Cam Balkon ve PVC Doğrama Ustası',
      symbioticPartners: ['Müteahhitler', 'Emlak Danışmanları', 'Tadilat Ekipleri'],
      cardTheme: 'slate',
    };
  }
  if (combined.includes('bahce') || combined.includes('peyzaj')) {
    return {
      sectorCategory: 'craft-services',
      sectorTitle: 'Bahçe ve Peyzaj',
      profession: 'Bahçe Bakımı ve Peyzaj Ustası',
      symbioticPartners: ['Site Yönetimleri', 'Villa Emlak Danışmanları', 'İnşaat Firmaları'],
      cardTheme: 'emerald',
    };
  }
  if (combined.includes('asci') || combined.includes('doner') || combined.includes('kebap') || combined.includes('mutfak') || combined.includes('havalandirma') || combined.includes('gastronomi')) {
    return {
      sectorCategory: 'food-hospitality',
      sectorTitle: 'Gastronomi ve Mutfak Kurulumu',
      profession: 'Mutfak ve Gastronomi Uzmanı',
      symbioticPartners: ['Restoran İşletmecileri', 'Endüstriyel Mutfak Tedarikçileri', 'Kafe Kurucuları'],
      cardTheme: 'amber',
    };
  }

  return {
    sectorCategory: 'craft-services',
    sectorTitle: serviceCategory?.trim() || 'Ustalar ve Hizmetler',
    profession: serviceCategory?.trim() || 'Usta ve Teknik Hizmet Uzmanı',
    symbioticPartners: ['Komşu Esnaflar', 'Emlak Danışmanları', 'İşletme Sahipleri'],
    cardTheme: 'amber',
  };
}

function extractPrimaryDistrict(
  explicitDistrict?: string | null,
  serviceDistricts?: unknown,
): string {
  if (explicitDistrict && explicitDistrict.trim()) {
    return explicitDistrict.trim();
  }
  if (Array.isArray(serviceDistricts) && serviceDistricts.length > 0) {
    const first = String(serviceDistricts[0] || '').trim();
    if (first) {
      // "İstanbul / Kadıköy" veya "Kadıköy" biçiminden ilçe adını al
      const parts = first.split(/[\/\-–,]/).map((p) => p.trim()).filter(Boolean);
      return parts.length > 1 ? parts[parts.length - 1] : parts[0];
    }
  }
  return 'Merkez';
}

export function mapHizmetListingToMerchantCard(
  source: HizmetListingKartvizitSource,
): MerchantCard {
  const cf = (source.customFields ?? {}) as Record<string, unknown>;

  const serviceCategory = String(cf.serviceCategory || source.industry || '').trim();
  const profile = resolveHizmetCategoryToKartvizitProfile(
    serviceCategory,
    `${source.title} ${source.shortDescription || ''} ${String(cf.serviceScope || '')}`,
  );

  const city = String(source.city || cf.city || 'İstanbul').trim() || 'İstanbul';
  const district = extractPrimaryDistrict(
    String(cf.primaryDistrict || source.district || ''),
    cf.serviceDistricts,
  );

  const center = getDistrictGeoCenter(city, district);
  const { latDelta, lngDelta } = deterministicOffset(`${source.listingId}-${city}-${district}`);

  const businessName =
    String(cf.craftsmanTitle || cf.businessName || source.title || 'Usta İşletmesi').trim();

  const ownerName =
    String(cf.ownerFullName || cf.contactName || cf.craftsmanTitle || businessName).trim();

  const experienceSuffix = cf.experienceYears ? ` • ${String(cf.experienceYears)}` : '';
  const ownerTitle = `${profile.profession}${experienceSuffix}`;

  const servicesListArr = Array.isArray(cf.servicesList)
    ? cf.servicesList.map((s) => String(s).trim()).filter(Boolean)
    : typeof cf.serviceScope === 'string' && cf.serviceScope.trim()
      ? cf.serviceScope.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

  const servicesSummary =
    (source.shortDescription && source.shortDescription.trim()) ||
    (servicesListArr.length > 0
      ? `${servicesListArr.join(', ')} alanlarında profesyonel hizmet.`
      : (source.longDescription || source.title).slice(0, 180));

  const targetReferrals =
    servicesListArr.length > 0
      ? servicesListArr.slice(0, 4).join(', ')
      : `${profile.sectorTitle} kapsamındaki tüm işler`;

  const { phoneMasked, phoneUnmasked } = maskPhoneForCard(
    typeof cf.contactPhone === 'string' ? cf.contactPhone : undefined,
  );
  const { emailMasked, emailUnmasked } = maskEmailForCard(
    typeof cf.contactEmail === 'string' ? cf.contactEmail : undefined,
  );

  const websiteRaw = typeof cf.websiteUrl === 'string' ? cf.websiteUrl.trim() : '';
  const addressRaw = typeof cf.businessAddress === 'string' ? cf.businessAddress.trim() : '';
  const neighborOfferRaw = typeof cf.neighborOffer === 'string' ? cf.neighborOffer.trim() : '';

  return {
    id: `listing-card-${source.listingId}`,
    businessName,
    ownerName,
    ownerTitle,
    sectorCategory: profile.sectorCategory,
    sectorTitle: profile.sectorTitle,
    profession: profile.profession,
    city,
    district,
    addressSummary: `${district}, ${city}`,
    addressFull: addressRaw || `${district} Merkez, ${city}`,
    latitude: center.lat + latDelta,
    longitude: center.lng + lngDelta,
    phoneMasked,
    phoneUnmasked,
    emailMasked,
    emailUnmasked,
    website: websiteRaw || undefined,
    whatsappAvailable: Boolean(cf.whatsappAvailable ?? true),
    isVerified: true,
    verifiedYear: source.verifiedYear || new Date().getFullYear(),
    referralCount: 1,
    rating: 4.9,
    cardTheme: profile.cardTheme,
    servicesSummary,
    targetReferrals,
    symbioticPartners: profile.symbioticPartners,
    specialNeighborOffer: neighborOfferRaw || undefined,
  };
}

export function loadSyncedHizmetKartvizits(): MerchantCard[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HIZMET_KARTVIZIT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MerchantCard[]) : [];
  } catch {
    return [];
  }
}

export function persistSyncedHizmetKartvizit(card: MerchantCard): MerchantCard[] {
  if (typeof window === 'undefined') return [card];
  const existing = loadSyncedHizmetKartvizits().filter((c) => c.id !== card.id);
  const updated = [card, ...existing];
  try {
    window.localStorage.setItem(HIZMET_KARTVIZIT_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent(HIZMET_KARTVIZIT_SYNC_EVENT, { detail: card }));
  } catch {
    // Storage quota veya gizli mod — bellek içi çalışmaya devam et
  }
  return updated;
}

export function syncHizmetListingToReferansim(
  source: HizmetListingKartvizitSource,
): MerchantCard {
  const card = mapHizmetListingToMerchantCard(source);
  persistSyncedHizmetKartvizit(card);
  return card;
}

export function getCuratedHizmetKartvizits(): MerchantCard[] {
  return CURATED_LISTING_TEMPLATES.filter((item) => item.categorySlug === 'hizmetler').map(
    (item, idx) =>
      mapHizmetListingToMerchantCard({
        listingId: `curated-hizmet-${idx + 1}`,
        title: item.title,
        shortDescription: item.shortDescription,
        longDescription: item.longDescription,
        city: item.city,
        district: item.district,
        industry: item.industry,
        customFields: item.customFields,
      }),
  );
}

export function getMergedReferansMerchantCards(): MerchantCard[] {
  const userSynced = loadSyncedHizmetKartvizits();
  const curatedHizmet = getCuratedHizmetKartvizits();
  const combined = [...userSynced, ...curatedHizmet, ...INITIAL_MERCHANT_CARDS];

  const seenIds = new Set<string>();
  const deduped: MerchantCard[] = [];
  for (const card of combined) {
    if (seenIds.has(card.id)) continue;
    seenIds.add(card.id);
    deduped.push(card);
  }
  return deduped;
}
