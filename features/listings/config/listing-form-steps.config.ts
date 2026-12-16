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

export const STEP_PACKAGE_CLEAN: ListingFormStepDef = {
  id: 'package',
  title: 'Paket Seçimi',
  description: 'Yayın ve öne çıkarma planı',
  package: true,
};

export const STEP_PERMISSIONS_AND_PUBLISH: ListingFormStepDef = {
  id: 'publish',
  title: 'İzinler ve Yayınla',
  description: 'İletişim bilgileri ve onaylar',
  kvkk: true,
  publish: true,
};

export const STEP_PACKAGE_AND_PERMISSIONS: ListingFormStepDef = STEP_PERMISSIONS_AND_PUBLISH;

export const STEP_PREVIEW_AND_PUBLISH: ListingFormStepDef = STEP_PERMISSIONS_AND_PUBLISH;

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

/** Terminal flow with separate Paket Seçimi and İzinler ve Yayınla steps */
function withConsolidatedPublishFlow(...steps: ListingFormStepDef[]): ListingFormStepDef[] {
  return [
    ...steps,
    STEP_PACKAGE_CLEAN,
    STEP_PERMISSIONS_AND_PUBLISH,
  ];
}

/** Terminal flow shared by all categories: Paket Seçimi -> İzinler ve Yayınla */
function withPublishFlow(...steps: ListingFormStepDef[]): ListingFormStepDef[] {
  return [
    ...steps,
    STEP_PACKAGE_CLEAN,
    STEP_PERMISSIONS_AND_PUBLISH,
  ];
}

/** Category-specific wizard steps keyed by category ID */
export const LISTING_FORM_STEPS: Record<string, ListingFormStepDef[]> = {
  [CATEGORY_IDS.yatirimBul]: withConsolidatedPublishFlow(
    {
      id: 'identity',
      title: 'Kimlik ve Ürün',
      description: 'Ad, sektör, model ve ürün',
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
      title: 'Yatırım Hedefi',
      description: 'Aşama, gelir ve tutar',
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
      title: 'Özet ve Görsel',
      description: 'Hikaye, link ve görseller',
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
      title: 'Kimlik ve Kriterler',
      description: 'Tip, bölge ve sektörler',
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
      title: 'Bilet ve Tez',
      description: 'Tutar, aşama ve kriterler',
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
      title: 'Özet ve Görsel',
      description: 'Profil özeti ve görseller',
      coreFields: ['shortDescription', 'longDescription'],
      meta: ['images'],
    },
  ),
  [CATEGORY_IDS.ortakBul]: withConsolidatedPublishFlow(
    {
      id: 'basics',
      title: 'Temel Bilgiler',
      description: 'Başlık, özet ve sektör',
      coreFields: ['title', 'shortDescription', 'city'],
    },
    {
      id: 'partnership',
      title: 'Ortaklık Tipi',
      description: 'Model ve uzmanlık alanı',
      customFieldKeys: getPartnerFormFieldKeys('seeking'),
    },
    {
      id: 'details',
      title: 'Detay ve Görsel',
      description: 'Açıklama ve görseller',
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
      title: 'Eğitim ve Yetkinlik',
      description: 'Eğitim, dil ve beceriler',
      careerEducationEditor: true,
      careerSkillsEditor: true,
      customFieldKeys: [],
    },
    {
      id: 'preferences',
      title: 'Tercih ve Özet',
      description: 'Model, şehir, maaş ve özet',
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
    STEP_PACKAGE_CLEAN,
    STEP_PERMISSIONS_AND_PUBLISH,
  ],
  [CATEGORY_IDS.iseAl]: [
    {
      id: 'basics',
      title: 'Temel Bilgiler',
      description: 'Şirket, rol ve seviye',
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
      title: 'Rol ve Yetkinlik',
      description: 'Görev, beceri ve eğitim',
      hireRoleNeedsEditor: true,
      careerSkillsEditor: true,
      careerEducationEditor: true,
      customFieldKeys: [],
    },
    {
      id: 'offer',
      title: 'Tercih ve Detay',
      description: 'Konum, ücret ve açıklama',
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
    STEP_PACKAGE_CLEAN,
    STEP_PERMISSIONS_AND_PUBLISH,
  ],
  [CATEGORY_IDS.bayilikAl]: withConsolidatedPublishFlow(
    {
      id: 'basics',
      title: 'Marka ve Sektör',
      description: 'Marka, yıl ve konsept',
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
      title: 'Finansal Koşullar',
      description: 'Yatırım, bedel ve destekler',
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
      title: 'Şartlar ve Görsel',
      description: 'Tescil, şehir ve görseller',
      coreFields: ['longDescription'],
      customFieldKeys: [
        'trademarkStatus',
        'contractProvided',
        'minSquareMeters',
        'storeLocationType',
        'availableCities',
        'contactName',
        'mallAvailable',
        'streetStoreAvailable',
        'companyEstablishmentRequired',
      ],
      leadCustomFieldKeys: [
        'mallAvailable',
        'streetStoreAvailable',
        'companyEstablishmentRequired',
      ],
      meta: ['images'],
    },
  ),
  [CATEGORY_IDS.genelIlan]: withConsolidatedPublishFlow(
    {
      id: 'basics',
      title: 'İlan Bilgileri',
      description: 'Başlık, şehir ve özellikler',
      coreFields: ['title', 'shortDescription', 'city'],
      customFieldKeys: 'all',
    },
    {
      id: 'details',
      title: 'Detay ve Görsel',
      description: 'Açıklama ve görseller',
      coreFields: ['longDescription'],
      meta: ['images'],
    },
  ),
  [CATEGORY_IDS.dijitalAi]: withConsolidatedPublishFlow(
    {
      id: 'basics',
      title: 'Ürün ve Kimlik',
      description: 'Ad, tür, fiyat ve demo',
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
      title: 'Yetenek ve Dil',
      description: 'Özellikler ve diller',
      customFieldKeys: ['capabilities', 'supportedLanguages'],
    },
    {
      id: 'digital-ai-scope',
      title: 'Kapsam ve Görsel',
      description: 'Açıklama, şehir ve görsel',
      coreFields: ['longDescription', 'city'],
      meta: ['images'],
    },
  ),
  [CATEGORY_IDS.isletmeDevri]: withConsolidatedPublishFlow(
    {
      id: 'basics',
      title: 'İşletme Bilgileri',
      description: 'Ad, tür ve ana sektör',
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
      title: 'Finansal Koşullar',
      description: 'Bedel, kira, ciro ve durum',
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
      title: 'Kapsam ve Görsel',
      description: 'Konum, kapsam ve görsel',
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
      title: 'Usta ve Kartvizit',
      description: 'Branş, unvan ve deneyim',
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
      title: 'Konum ve Hizmetler',
      description: 'İl, ilçe, saat ve kalemler',
      coreFields: ['city'],
      customFieldKeys: [
        'workingHours',
        'emergency247',
        'servicesList',
        'serviceDistricts',
      ],
      leadCustomFieldKeys: ['emergency247'],
    },
    {
      id: 'details',
      title: 'Adres ve Referans',
      description: 'Adres, link ve görseller',
      coreFields: ['longDescription'],
      customFieldKeys: [
        'websiteUrl',
        'whatsappAvailable',
        'businessAddress',
        'neighborOffer',
      ],
      leadCustomFieldKeys: ['whatsappAvailable', 'neighborOffer'],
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
          title: 'Yetkinlik ve Değer',
          description: 'Model, beceri ve araçlar',
          customFieldKeys: partnerCustomKeys.length > 0 ? partnerCustomKeys : keys,
        },
        {
          id: 'details',
          title: 'Profil ve Konum',
          description: 'Şehir, özet ve görseller',
          coreFields: ['longDescription', 'city'],
          customFieldKeys: ['contactName'],
          meta: ['images'],
        },
      );
    }
    const basicCustomKeys = ['sector', 'sectorOther'].filter((k) => keys.includes(k));
    const partnerCustomKeys = [
      'projectStage',
      'partnershipType',
      'commitment',
      'equityOffered',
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
    ].filter((k) => keys.includes(k));
    return withConsolidatedPublishFlow(
      {
        id: 'basics',
        title: 'Temel Bilgiler',
        description: 'Başlık, özet ve sektör',
        coreFields: ['title', 'shortDescription'],
        customFieldKeys: basicCustomKeys.length > 0 ? basicCustomKeys : keys,
      },
      {
        id: 'partnership',
        title: 'Ortaklık Tipi',
        description: 'Model ve uzmanlık alanı',
        customFieldKeys: partnerCustomKeys.length > 0 ? partnerCustomKeys : keys,
      },
      {
        id: 'details',
        title: 'Detay ve Görsel',
        description: 'Konum, açıklama ve görsel',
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
          title: 'Devralma Hedefi',
          description: 'Tür, sektör ve model',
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
          description: 'Bütçe, kira ve tecrübe',
          customFieldKeys: [
            'budgetMax',
            'monthlyRentMax',
            'relevantExperience',
          ],
        },
        {
          id: 'details',
          title: 'Konum ve Profil',
          description: 'Hedef şehir ve açıklama',
          coreFields: ['longDescription', 'city'],
          customFieldKeys: ['contactName'],
        },
      );
    }

    return withConsolidatedPublishFlow(
      {
        id: 'basics',
        title: 'İşletme Bilgileri',
        description: 'Ad, tür ve ana sektör',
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
        title: 'Finansal Koşullar',
        description: 'Bedel, kira, ciro ve kapsam',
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
        title: 'Konum ve Görsel',
        description: 'Şehir, açıklama ve görsel',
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
