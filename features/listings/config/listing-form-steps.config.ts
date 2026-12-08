/**
 * Per-category step definitions for listing create/edit wizards.
 */
import type { CategoryId } from '@/lib/domain/ids';
import type { CoreListingFieldsInput } from '@/features/listings/form/build-dynamic-schema';
import { getPartnerFormFieldKeys } from '@/features/founders/partnership-form';
import { CATEGORY_IDS, LISTING_TYPE_IDS } from '@/features/listings/config/listing-type-config';
import type { ListingTypeId } from '@/lib/domain/ids';
import type { PartnershipIntent } from '@/features/founders/partnership-intent';

export type CoreFieldKey = keyof CoreListingFieldsInput;
export type MetaFieldKey = 'tags' | 'images';

export interface ListingFormStepDef {
  id: string;
  title: string;
  description?: string;
  coreFields?: CoreFieldKey[];
  /** Subset of custom field keys, or 'all' for the category schema */
  customFieldKeys?: 'all' | string[];
  /** Custom fields rendered above core fields (e.g. company name first) */
  leadCustomFieldKeys?: string[];
  meta?: MetaFieldKey[];
  /** CV upload step (legacy — unused by anonymous career profile) */
  cv?: boolean;
  /** KVKK consent step (job seeker legacy) */
  kvkk?: boolean;
  /** Anonymous multi-experience editor (İş Arıyorum) */
  experienceEditor?: boolean;
  /** Taxonomy-driven skills picker (İş Arıyorum / İşe Alıyorum) */
  careerSkillsEditor?: boolean;
  /** Education field + languages + certificates editors */
  careerEducationEditor?: boolean;
  /** Experience-ranked preferred sector / role pickers (İş Arıyorum) */
  careerPreferenceEditor?: boolean;
  /** Hire: position-catalog responsibilities / expected achievements */
  hireRoleNeedsEditor?: boolean;
  /** Final read-only review step */
  preview?: boolean;
  /** Homepage placement package selection (before publish) */
  package?: boolean;
  /** Final publish action step */
  publish?: boolean;
}

const STEP_BASICS: ListingFormStepDef = {
  id: 'basics',
  title: 'Temel Bilgiler',
  description: 'Başlık ve kısa özet — kartlarda bu metinler görünür',
  coreFields: ['title', 'shortDescription'],
};

const STEP_DETAILS: ListingFormStepDef = {
  id: 'details',
  title: 'Detaylı Açıklama',
  description: 'Kapsamı ve beklentileri detaylı anlatın',
  coreFields: ['longDescription'],
};

const STEP_DETAILS_WITH_CITY: ListingFormStepDef = {
  id: 'details',
  title: 'Detaylı Açıklama',
  description: 'Kapsamı, beklentileri ve konum bilgisini girin',
  coreFields: ['longDescription', 'city'],
};

const STEP_LOCATION: ListingFormStepDef = {
  id: 'location',
  title: 'Konum',
  description: 'Çalışmak istediğiniz şehri seçin',
  coreFields: ['city'],
};

const STEP_IMAGES: ListingFormStepDef = {
  id: 'images',
  title: 'Görseller',
  description: 'İsteğe bağlı — ilanınızı görselle destekleyin',
  meta: ['images'],
};

const STEP_LANGUAGE_TAGS: ListingFormStepDef = {
  id: 'language',
  title: 'Dil',
  description: 'Pozisyon için gerekli dil tercihlerini seçin',
  meta: ['tags'],
};

const STEP_CV: ListingFormStepDef = {
  id: 'cv',
  title: 'Özgeçmiş',
  description: 'PDF veya DOCX formatında özgeçmişinizi yükleyin',
  cv: true,
};

const STEP_KVKK: ListingFormStepDef = {
  id: 'kvkk',
  title: 'Yayın Onayları',
  description: 'Telefon paylaşımı ve KVKK onayları — iletişim yalnızca telefon ile yapılır',
  kvkk: true,
};

const STEP_PREVIEW: ListingFormStepDef = {
  id: 'preview',
  title: 'Önizleme',
  description: 'İlanınızın yayınlanmadan önce son hali.',
  preview: true,
};

const STEP_PACKAGE: ListingFormStepDef = {
  id: 'package',
  title: 'Paket Seç',
  description:
    'Standart yayın 30 gün ve kategori başına 1 ücretsizdir. Ek ilan / yenileme 99 TL. İsterseniz Vitrin veya Acil doping ekleyebilirsiniz.',
  package: true,
};

const STEP_PUBLISH: ListingFormStepDef = {
  id: 'publish',
  title: 'Yayınla',
  description: 'İlanınızı yayınlamaya hazırsınız.',
  publish: true,
};

export const STEP_PACKAGE_AND_PERMISSIONS: ListingFormStepDef = {
  id: 'package',
  title: 'Paket ve İzinler',
  description: 'Yayın paketi seçimi, iletişim ve yasal onaylar',
  package: true,
  kvkk: true,
  publish: true,
};

export const STEP_PREVIEW_AND_PUBLISH: ListingFormStepDef = STEP_PACKAGE_AND_PERMISSIONS;

export const STEP_CAREER_PREVIEW_AND_PUBLISH: ListingFormStepDef = {
  id: 'package',
  title: 'Paket ve İzinler',
  description: 'Yayın paketi seçimi, iletişim ve yasal onaylar',
  careerPreferenceEditor: true,
  customFieldKeys: [
    'workType',
    'workplacePreference',
    'preferredCity',
    'preferredDistrict',
    'preferredDistrictOther',
    'salaryExpectation',
    'availability',
  ],
  package: true,
  kvkk: true,
  publish: true,
};

/** Terminal flow with 4-step consolidation (isBul, iseAl, ortakBul) */
function withConsolidatedPublishFlow(...steps: ListingFormStepDef[]): ListingFormStepDef[] {
  return [
    ...steps,
    STEP_PACKAGE_AND_PERMISSIONS,
  ];
}

/** Terminal flow shared by all categories: paket seçimi + yasal izinler + yayınlama */
function withPublishFlow(...steps: ListingFormStepDef[]): ListingFormStepDef[] {
  return [
    ...steps,
    STEP_PACKAGE_AND_PERMISSIONS,
  ];
}

/** Category-specific wizard steps keyed by category ID */
export const LISTING_FORM_STEPS: Record<string, ListingFormStepDef[]> = {
  [CATEGORY_IDS.yatirimBul]: withConsolidatedPublishFlow(
    {
      id: 'identity',
      title: 'Girişim Kimliği ve Ürün',
      description: 'Girişim adı, sektör, iş modeli, problem, çözüm ve konum bilgileri',
      coreFields: ['title', 'city'],
      customFieldKeys: [
        'productName',
        'sector',
        'foundedYear',
        'businessModel',
        'targetCustomer',
        'problem',
        'solution',
        'differentiation',
        'productStatus',
      ],
    },
    {
      id: 'funding',
      title: 'Durum ve Yatırım Hedefi',
      description: 'Aşama, aranan yatırım, hisse, mevcut gelir/büyüme ve fon kullanımı',
      customFieldKeys: [
        'stage',
        'investmentAmount',
        'investmentAmountCustom',
        'equityOffered',
        'valuation',
        'revenueStatus',
        'tractionStatus',
        'monthlyRevenue',
        'mrr',
        'activeCustomers',
        'users',
        'growthRate',
        'gmv',
        'useOfFunds',
        'useOfFundsDetail',
      ],
    },
    {
      id: 'summary',
      title: 'Özet, Hikaye ve Görseller',
      description: 'Yatırımcının okuyacağı detaylı açıklama, sunum bağlantıları ve görseller',
      coreFields: ['longDescription'],
      customFieldKeys: [
        'pitchDeckUrl',
        'demoUrl',
        'financialProjectionsSummary',
        'exitStrategy',
        'competitiveAdvantage',
      ],
      meta: ['images'],
    },
  ),
  [CATEGORY_IDS.yatirimYap]: withConsolidatedPublishFlow(
    {
      id: 'identity',
      title: 'Yatırımcı Kimliği ve Kriterler',
      description: 'Profil başlığı, yatırımcı tipi, hedef coğrafya, sektör ve ürün kriterleri',
      coreFields: ['title'],
      customFieldKeys: [
        'investorType',
        'revenueExpectation',
        'tractionExpectation',
        'preferredGeographies',
        'sectors',
        'preferredProductStatuses',
        'preferredBusinessModels',
        'preferredTargetCustomers',
      ],
    },
    {
      id: 'ticket',
      title: 'Bilet, Aşama ve Yatırım Tezi',
      description: 'Yatırım bileti, aşama tercihleri, hisse yaklaşımı ve yatırım tezi',
      customFieldKeys: [
        'investmentAmount',
        'investmentAmountCustom',
        'ticketMin',
        'ticketMax',
        'equityPreference',
        'valuationApproach',
        'preferredStages',
        'preferredUseOfFunds',
        'investmentThesis',
        'mustHaveSignals',
        'dealBreakers',
      ],
    },
    {
      id: 'thesis',
      title: 'Özet ve Görseller',
      description: 'Yatırımcı özeti, detaylı tanıtım ve görseller',
      coreFields: ['shortDescription', 'longDescription'],
      meta: ['images'],
    },
  ),
  [CATEGORY_IDS.ortakBul]: withConsolidatedPublishFlow(
    {
      id: 'basics',
      title: 'Temel Bilgiler',
      description: 'Girişim başlığı, kısa özet ve sektör',
      coreFields: ['title', 'shortDescription', 'city'],
    },
    {
      id: 'partnership',
      title: 'Girişim ve Ortaklık Tipi',
      description: 'Aradığınız ortaklık tipi, uzmanlık ve iş birliği beklentilerinizi belirleyin.',
      customFieldKeys: getPartnerFormFieldKeys('seeking'),
    },
    {
      id: 'details',
      title: 'Koşullar ve Detay',
      description: 'Detaylı açıklama, vizyon, ekip ve ortaklık modeli',
      coreFields: ['longDescription'],
      meta: ['images'],
    },
  ),
  [CATEGORY_IDS.isBul]: [
    {
      id: 'basics',
      title: 'Genel Bilgiler',
      description: 'Pozisyon, sektör, lokasyon ve demografi',
      cv: true,
      customFieldKeys: [
        'fullName',
        'desiredRole',
        'desiredRoleOther',
        'primarySector',
        'sectorOther',
        'experienceLevel',
        'profileGender',
        'birthDate',
        'residenceCity',
        'residenceDistrict',
      ],
    },
    {
      id: 'experiences',
      title: 'Deneyimlerin',
      description: 'İş tecrübeleri ve sorumluluklar',
      experienceEditor: true,
      customFieldKeys: [],
    },
    {
      id: 'education',
      title: 'Eğitim, Dil ve Uzmanlıklar',
      description: 'Eğitim geçmişi, yabancı dil, sertifikalar, mesleki yetkinlikler ve araçlar',
      careerEducationEditor: true,
      careerSkillsEditor: true,
      customFieldKeys: [],
    },
    {
      id: 'preferences',
      title: 'Tercihler ve Kariyer Özeti',
      description: 'Çalışma modeli, şehir, maaş beklentisi, başlangıç zamanı ve kendinizi tanıtan özet',
      careerPreferenceEditor: true,
      coreFields: ['longDescription'],
      customFieldKeys: [
        'workType',
        'workplacePreference',
        'preferredCity',
        'preferredDistrict',
        'preferredDistrictOther',
        'salaryExpectation',
        'availability',
      ],
    },
    {
      id: 'package',
      title: 'Paket ve İzinler',
      description: 'Yayın paketi seçimi, iletişim ve yasal onaylar',
      package: true,
      kvkk: true,
      publish: true,
    },
  ],
  [CATEGORY_IDS.iseAl]: [
    {
      id: 'basics',
      title: 'Temel Bilgiler',
      description: 'Şirket, pozisyon, sektör ve seviye',
      customFieldKeys: [
        'companyName',
        'desiredRole',
        'desiredRoleOther',
        'primarySector',
        'sectorOther',
        'experienceLevel',
      ],
    },
    {
      id: 'profile',
      title: 'Pozisyon, Yetkinlik ve Eğitim',
      description: 'İş tanımı, aranan sorumluluklar, yetkinlikler, eğitim seviyesi ve diller',
      hireRoleNeedsEditor: true,
      careerSkillsEditor: true,
      careerEducationEditor: true,
      customFieldKeys: [],
    },
    {
      id: 'offer',
      title: 'Tercihler ve İlan Detayları',
      description: 'Lokasyon, çalışma modeli, ücret aralığı ve iş ilanı genel açıklaması',
      coreFields: ['longDescription'],
      customFieldKeys: [
        'workType',
        'workplacePreference',
        'preferredCity',
        'preferredDistrict',
        'preferredDistrictOther',
        'salaryRange',
        'availability',
      ],
    },
    {
      id: 'package',
      title: 'Paket ve İzinler',
      description: 'Yayın paketi seçimi, iletişim ve yasal onaylar',
      package: true,
      kvkk: true,
      publish: true,
    },
  ],
  [CATEGORY_IDS.bayilikAl]: withConsolidatedPublishFlow(
    {
      id: 'basics',
      title: 'Marka ve Sektör',
      description: 'Marka adı, kuruluş yılı, konsept türü ve ana sektör',
      coreFields: ['title', 'shortDescription'],
      customFieldKeys: [
        'companyName',
        'establishmentYear',
        'franchiseModel',
        'sector',
        'branchCount',
        'website',
      ],
    },
    {
      id: 'financials',
      title: 'Yatırım ve Finansal Koşullar',
      description: 'Toplam yatırım, isim hakkı, ciro payı ve sunulan destekler',
      customFieldKeys: [
        'totalInvestment',
        'franchiseFee',
        'profitMargin',
        'advertisingFee',
        'averageSetupDuration',
        'returnPeriod',
        'minCapitalRequirement',
        'royaltyFee',
        'trainingSupport',
        'operationalSupport',
        'marketingSupport',
        'locationSupport',
        'logisticsSupport',
        'exclusiveTerritory',
      ],
    },
    {
      id: 'details',
      title: 'Lokasyon ve Hukuki Şartlar',
      description: 'Marka tescili, sözleşme şartları, mağaza tipi ve detaylı açıklama',
      coreFields: ['longDescription'],
      customFieldKeys: [
        'trademarkStatus',
        'contractProvided',
        'minSquareMeters',
        'storeLocationType',
        'availableCities',
        'contactName',
      ],
      meta: ['images'],
    },
  ),
  [CATEGORY_IDS.genelIlan]: withConsolidatedPublishFlow(
    {
      id: 'basics',
      title: 'İlan Bilgileri ve Detaylar',
      description: 'Başlık, kısa özet, şehir, tür, durum, fiyat ve sektör bilgileri',
      coreFields: ['title', 'shortDescription', 'city'],
      customFieldKeys: 'all',
    },
    {
      id: 'details',
      title: 'Açıklama ve Görseller',
      description: 'Detaylı açıklama ve isteğe bağlı ilan görselleri',
      coreFields: ['longDescription'],
      meta: ['images'],
    },
  ),
  [CATEGORY_IDS.dijitalAi]: withConsolidatedPublishFlow(
    {
      id: 'basics',
      title: 'Ürün Özeti ve Kimliği',
      description: 'Çözüm adı, kısa tanıtım, tür, teslim modeli, hedef kitle, fiyat ve demo bağlantısı',
      coreFields: ['title', 'shortDescription'],
      customFieldKeys: [
        'solutionType',
        'deliveryModel',
        'targetAudience',
        'priceRange',
        'demoUrl',
      ],
    },
    {
      id: 'digital-ai-capabilities',
      title: 'Yetenekler ve Diller',
      description: 'Çözüm yetenekleri (en az birini seçin) ve desteklenen diller',
      customFieldKeys: ['capabilities', 'supportedLanguages'],
    },
    {
      id: 'digital-ai-scope',
      title: 'Kapsam, Konum ve Görseller',
      description: 'Detaylı açıklama, şehir ve çözüm görselleri',
      coreFields: ['longDescription', 'city'],
      meta: ['images'],
    },
  ),
  [CATEGORY_IDS.isletmeDevri]: withConsolidatedPublishFlow(
    {
      id: 'basics',
      title: 'İşletme Bilgileri',
      description: 'İşletme adı, türü ve ana sektör',
      coreFields: ['title', 'shortDescription'],
      customFieldKeys: [
        'businessName',
        'businessType',
        'businessTypeOther',
        'sector',
        'preferredBusinessTypes',
        'preferredBusinessTypesOther',
        'preferredSectors',
      ],
    },
    {
      id: 'financials',
      title: 'Devir ve Finansal Koşullar',
      description: 'Devir bedeli, bütçe, kira ve faaliyet durumu',
      customFieldKeys: [
        'transferPrice',
        'budgetMax',
        'monthlyRent',
        'monthlyRevenue',
        'profitMargin',
        'businessAge',
        'employeeCount',
        'operationalStatus',
        'reasonForTransfer',
        'preferredStatus',
        'operationalPreference',
      ],
    },
    {
      id: 'details',
      title: 'Kapsam ve Lokasyon',
      description: 'Lokasyon, devir kapsamı ve detaylı açıklama',
      coreFields: ['longDescription', 'city'],
      customFieldKeys: [
        'transferScope',
        'relevantExperience',
      ],
      meta: ['images'],
    },
  ),
  [CATEGORY_IDS.hizmetler]: withConsolidatedPublishFlow(
    {
      id: 'basics',
      title: 'Usta ve Kartvizit Bilgileri',
      description: 'Hizmet alanı, işletme unvanı, usta adı ve deneyim (yayınlandığında Benim Referansım kartviziti otomatik oluşturulur)',
      coreFields: ['title'],
      customFieldKeys: [
        'serviceCategory',
        'craftsmanTitle',
        'ownerFullName',
        'experienceYears',
        'pricingType',
      ],
    },
    {
      id: 'scope',
      title: 'Konum, Hizmet Kapsamı ve Saatler',
      description: 'Harita merkez il/ilçe, çalışma saatleri, verilen hizmet kalemleri ve gidilen bölgeler',
      coreFields: ['city'],
      customFieldKeys: [
        'workingHours',
        'emergency247',
        'servicesList',
        'serviceDistricts',
      ],
    },
    {
      id: 'details',
      title: 'Kartvizit Detayları, Adres ve Referanslar',
      description: 'Kartvizitte görünecek web sitesi, adres, komşu jesti, detaylı tanıtım ve referans fotoğrafları (telefon ve e-posta son adımdan otomatik alınır)',
      coreFields: ['longDescription'],
      customFieldKeys: [
        'websiteUrl',
        'whatsappAvailable',
        'businessAddress',
        'neighborOffer',
      ],
      meta: ['images'],
    },
  ),
};

export function getListingFormSteps(
  categoryId: CategoryId,
  options?: {
    partnershipIntent?: PartnershipIntent;
    listingTypeId?: ListingTypeId | null;
    businessTransferIntent?: 'sell' | 'buy' | null;
  },
): ListingFormStepDef[] {
  if (categoryId === CATEGORY_IDS.ortakBul) {
    const intent = options?.partnershipIntent ?? 'seeking';
    const keys = getPartnerFormFieldKeys(intent);
    if (intent === 'joining') {
      const basicCustomKeys = [
        'sectors',
        'sectorOther',
        'partnershipType',
        'projectStage',
        'commitment',
        'experience',
        'equityOffered',
      ].filter((k) => keys.includes(k));
      const partnerCustomKeys = [
        'partnershipTypes',
        'partnershipTypesOther',
        'professionalSkills',
        'professionalSkillsOther',
        'technicalSkills',
        'technicalSkillsOther',
        'tools',
        'toolsOther',
        'expertise',
        'expertiseOther',
        'offeredSkills',
        'offeredSkillsOther',
      ].filter((k) => keys.includes(k));
      return withConsolidatedPublishFlow(
        {
          id: 'basics',
          title: 'Profiliniz',
          description: 'Kartlarda görünecek başlık ve kısa tanıtım',
          coreFields: ['title', 'shortDescription'],
          customFieldKeys: basicCustomKeys.length > 0 ? basicCustomKeys : keys,
        },
        {
          id: 'partnership',
          title: 'Sunduğum Değer ve Yetkinlikler',
          description: 'Ortaklık modeli, uzmanlık, yetkinlik ve kullanabildiğiniz araçları belirleyin.',
          customFieldKeys: partnerCustomKeys.length > 0 ? partnerCustomKeys : keys,
        },
        {
          id: 'details',
          title: 'Kendinizi Tanıtın',
          description: 'Kısa profil, lokasyon, deneyimler ve detaylı açıklama',
          coreFields: ['longDescription', 'city'],
          customFieldKeys: ['contactName'],
          meta: ['images'],
        },
      );
    }
    const basicCustomKeys = ['sector', 'projectStage', 'partnershipType', 'commitment', 'equityOffered'].filter((k) => keys.includes(k));
    const partnerCustomKeys = ['expertise', 'expertiseOther'].filter((k) => keys.includes(k));
    return withConsolidatedPublishFlow(
      {
        id: 'basics',
        title: 'Temel Bilgiler',
        description: 'Girişim başlığı, kısa özet ve sektör',
        coreFields: ['title', 'shortDescription'],
        customFieldKeys: basicCustomKeys.length > 0 ? basicCustomKeys : keys,
      },
      {
        id: 'partnership',
        title: 'Girişim ve Ortaklık Tipi',
        description: 'Aradığınız ortaklık tipi, uzmanlık ve iş birliği beklentilerinizi belirleyin.',
        customFieldKeys: partnerCustomKeys.length > 0 ? partnerCustomKeys : keys,
      },
      {
        id: 'details',
        title: 'Koşullar ve Detay',
        description: 'Detaylı açıklama, vizyon, ekip, konum ve ortaklık modeli',
        coreFields: ['longDescription', 'city'],
        customFieldKeys: ['contactName'],
        meta: ['images'],
      },
    );
  }

  if (categoryId === CATEGORY_IDS.isletmeDevri) {
    const hasExplicitOption = Boolean(options?.businessTransferIntent || options?.listingTypeId);
    if (!hasExplicitOption) {
      return LISTING_FORM_STEPS[CATEGORY_IDS.isletmeDevri];
    }

    const isBuy =
      options?.businessTransferIntent === 'buy' ||
      options?.listingTypeId === LISTING_TYPE_IDS.businessTransferBuyDefault;

    if (isBuy) {
      return withConsolidatedPublishFlow(
        {
          id: 'basics',
          title: 'Devralma Hedefleri',
          description: 'Aradığınız işletme türleri, sektörler ve yönetim modeli',
          coreFields: ['title', 'shortDescription'],
          customFieldKeys: [
            'preferredBusinessTypes',
            'preferredBusinessTypesOther',
            'preferredSectors',
            'preferredStatus',
            'operationalPreference',
          ],
        },
        {
          id: 'financials',
          title: 'Bütçe ve Deneyim',
          description: 'Devralma bütçesi, kira toleransı ve işletmecilik deneyimi',
          customFieldKeys: [
            'budgetMax',
            'monthlyRentMax',
            'relevantExperience',
          ],
        },
        {
          id: 'details',
          title: 'Hedef Lokasyon ve Profil',
          description: 'Hedef il, ilçe ve kendinizi tanıtan detaylı açıklama',
          coreFields: ['longDescription', 'city'],
          customFieldKeys: ['contactName'],
        },
      );
    }

    return withConsolidatedPublishFlow(
      {
        id: 'basics',
        title: 'İşletme Bilgileri',
        description: 'İşletme adı, türü ve ana sektör',
        coreFields: ['title', 'shortDescription'],
        customFieldKeys: [
          'businessName',
          'businessType',
          'businessTypeOther',
          'sector',
        ],
      },
      {
        id: 'financials',
        title: 'Devir Koşulları ve Finansallar',
        description: 'Devir bedeli, aylık kira, ciro, kâr marjı ve devir kapsamı',
        customFieldKeys: [
          'transferPrice',
          'monthlyRent',
          'monthlyRevenue',
          'profitMargin',
          'businessAge',
          'employeeCount',
          'operationalStatus',
          'reasonForTransfer',
          'transferScope',
        ],
      },
      {
        id: 'details',
        title: 'Lokasyon ve Tanıtım',
        description: 'İl, ilçe ve işletmenizi tanıtan detaylı açıklama',
        coreFields: ['longDescription', 'city'],
        customFieldKeys: ['contactName'],
        meta: ['images'],
      },
    );
  }

  return LISTING_FORM_STEPS[categoryId] ?? withConsolidatedPublishFlow(
    STEP_BASICS,
    STEP_DETAILS,
    { id: 'custom', title: 'Ek Bilgiler', customFieldKeys: 'all' },
  );
}

export function resolveStepCustomFields(
  step: ListingFormStepDef,
  allFieldKeys: string[],
): string[] {
  if (!step.customFieldKeys) return [];
  if (step.customFieldKeys === 'all') return allFieldKeys;
  return step.customFieldKeys.filter((k) => allFieldKeys.includes(k));
}

/** Field paths rendered in the wizard (excludes hidden/system-only fields). */
export function collectWizardVisibleFieldPaths(
  steps: ListingFormStepDef[],
  allFieldKeys: string[],
): Set<string> {
  const paths = new Set<string>();

  for (const step of steps) {
    if (step.publish || step.package || (step.preview && !step.coreFields && !step.customFieldKeys) || (step.kvkk && !step.coreFields && !step.customFieldKeys) || (step.cv && !step.customFieldKeys && !step.coreFields)) continue;

    step.coreFields?.forEach((key) => {
      paths.add(`core.${key}`);
      paths.add(key);
    });

    resolveStepCustomFields(step, allFieldKeys).forEach((key) => {
      paths.add(`customFields.${key}`);
      paths.add(key);
    });

    if (step.experienceEditor) {
      paths.add('customFields.experiences');
      paths.add('experiences');
    }

    if (step.hireRoleNeedsEditor) {
      for (const key of [
        'requiredResponsibilities',
        'requiredResponsibilitiesOther',
        'requiredAchievements',
        'requiredAchievementsOther',
      ]) {
        paths.add(`customFields.${key}`);
        paths.add(key);
      }
    }

    if (step.careerSkillsEditor) {
      for (const key of [
        'professionalSkills',
        'professionalSkillsOther',
        'technicalSkills',
        'technicalSkillsOther',
        'leadershipExperience',
        'tools',
        'toolsOther',
      ]) {
        paths.add(`customFields.${key}`);
        paths.add(key);
      }
    }

    if (step.careerEducationEditor) {
      for (const key of [
        'educationLevel',
        'educationField',
        'educationFieldOther',
        'languages',
        'certificates',
        'certificatesOther',
      ]) {
        paths.add(`customFields.${key}`);
        paths.add(key);
      }
    }

    if (step.careerPreferenceEditor) {
      for (const key of [
        'preferredSectors',
        'sectorOther',
        'preferredRoles',
        'preferredRolesOther',
      ]) {
        paths.add(`customFields.${key}`);
        paths.add(key);
      }
    }

    step.meta?.forEach((key) => paths.add(key));
  }

  return paths;
}
