'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Building2, ChevronLeft, ChevronRight, Cloud, Shield, Sparkles, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useActiveCompany } from '@/features/companies';
import { cn } from '@/lib/utils';
import type { ListingType } from '@/features/listings/types/listing-type.types';
import type { CategoryId, ListingId } from '@/lib/domain/ids';
import type { CoreListingFieldsInput } from '@/features/listings/form/build-dynamic-schema';
import {
  getListingFormDefaults,
  mergeCustomFieldDefaults,
  resolveEnumOption,
  validateListingFormStep,
} from '@/features/listings/form/build-dynamic-schema';
import {
  getListingFormSteps,
  resolveStepCustomFields,
  type ListingFormStepDef,
} from '@/features/listings/config/listing-form-steps.config';
import { CATEGORY_IDS, LISTING_TYPE_IDS } from '@/features/listings/config/listing-type-config';
import type { PartnershipIntent } from '@/features/founders/partnership-intent';
import { partnerCoreFieldLabels, partnerCoreFieldUi } from '@/features/founders/partnership-form';
import { buildBusinessTransferSummaryDraft } from '@/features/listings/lib/business-transfer-summary';
import { JOB_SECTOR_OPTIONS, ALL_PARTNERSHIP_TYPES } from '@/features/listings/config/listing-field-options';
import { getCanonicalCatalog } from '@/features/shared/services/set-matching.service';
import {
  pruneUnsupportedSectors,
  getPrimarySectorForBusinessType,
} from '@/features/listings/config/business-type-sector-map';
import {
  getPrimarySectorForFranchiseModel,
} from '@/features/listings/config/franchise-model-sector-map';
import { detectBestServiceCategory } from '@/features/listings/lib/smart-field-matcher';
import { resolveListingCoverUrl } from '@/features/listings/config/listing-cover.config';
import {
  getCoreFieldLabelsForCategory,
  getCoreFieldUiOverridesForCategory,
} from '@/features/listings/form/listing-field-metadata';
import { DynamicField } from '@/features/listings/form/fields/dynamic-field';
import { CoreListingFields } from '@/features/listings/form/fields/core-fields';
import { ImagesInput } from '@/features/listings/form/fields/meta-fields';
import { StructuredTagsSelect } from '@/features/listings/form/fields/structured-tags-select';
import { CvUploadField } from '@/features/listings/form/fields/cv-upload-field';
import {
  ConversationalStepSlides,
  type ConversationalSlideItem,
} from '@/features/listings/form/components/ConversationalStepSlides';
import {
  buildGenericStepSlides,
  buildSeekingFundingSlides,
  buildSeekingSummarySlides,
  buildFounderPartnershipSlides,
  type SlideGroupBlueprint,
} from '@/features/listings/form/lib/conversational-slide-blueprint';
import { CvUploadCard } from '@/features/listings/form/fields/cv-upload-card';
import { CvExtractionHud } from '@/features/listings/form/fields/cv-extraction-hud';
import { ListingQualityChecklist } from '@/features/listings/form/fields/listing-quality-checklist';
import { StickyActionBar } from '@/features/listings/form/fields/sticky-action-bar';
import type { CvProfileDraftResult } from '@/features/candidates/cv/cv.types';
import {
  EMPTY_KVKK_CONSENTS,
  type KvkkConsentValues,
} from '@/features/listings/form/fields/kvkk-consent-fields';
import {
  EMPTY_PUBLISH_CONSENTS,
  PublishConsentFields,
  validatePublishConsents,
  type PublishConsentValues,
} from '@/features/listings/form/fields/publish-consent-fields';
import {
  resolvePublishContactPhone,
  syncMarketplaceProfilePhone,
} from '@/features/listings/lib/resolve-publish-contact-phone';
import { getListingPackageService } from '@/lib/persistence/container';
import type { UserId } from '@/lib/domain/ids';
import { FormStepIndicator } from '@/features/listings/form/form-step-indicator';
import { CareerExperienceEditor } from '@/features/candidates/components/CareerExperienceEditor';
import { CareerEducationExtras } from '@/features/candidates/components/CareerEducationExtras';
import { CareerLanguagesEditor } from '@/features/candidates/components/CareerLanguagesEditor';
import { CareerPreferenceEditor } from '@/features/candidates/components/CareerPreferenceEditor';
import { CareerProfilePreview } from '@/features/candidates/components/CareerProfilePreview';
import { maskDisplaySurname } from '@/features/candidates/lib/career-public-identity';
import { buildHydratedCustomFieldsFromCvDraft } from '@/features/candidates/cv/cv-form-hydrator';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { CareerSkillsEditor } from '@/features/candidates/components/CareerSkillsEditor';
import { CareerManualAssist } from '@/features/candidates/components/CareerManualAssist';
import { CareerAiAnalyzePanel } from '@/features/candidates/components/CareerAiAnalyzePanel';
import { acceptedCareerAiAnalysisOrNull } from '@/features/candidates/ai/career-ai-persist';
import { InvestmentAiAnalyzePanel } from '@/features/investments/components/InvestmentAiAnalyzePanel';
import { InvestmentProfilePreview } from '@/features/investments/components/InvestmentProfilePreview';
import { acceptedInvestmentAiAnalysisOrNull } from '@/features/investments/ai/investment-ai-persist';
import {
  buildInvestmentContext,
  validateInvestmentFundingFields,
} from '@/features/investments/lib/investment-context';
import { buildInvestmentCardData } from '@/features/investments/lib/investment-card';
import { buildInvestmentSummaryDraft } from '@/features/investments/lib/investment-summary';
import { buildFounderSummaryDraft } from '@/features/listings/lib/founder-summary';
import { buildServiceSummaryDraft } from '@/features/listings/lib/service-summary';
import { getMeaninglessTextError } from '@/features/listings/lib/listing-content-quality';
import { polishInvestmentText } from '@/features/investments/lib/investment-text';
import {
  displaySeekingMetricValue,
  filterVisibleSeekingCustomFields,
  hasDistinctProductName,
  materializeSeekingInvestmentFields,
  seekingFieldChangeExtras,
} from '@/features/investments/lib/seeking-form-visibility';
import {
  isNonPhysicalCategoryContext,
  reconcileCategoryFieldConsistency,
} from '@/features/listings/lib/category-smart-intelligence';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { InvestorAiAnalyzePanel } from '@/features/investors/components/InvestorAiAnalyzePanel';
import { InvestorProfilePreview } from '@/features/investors/components/InvestorProfilePreview';
import { acceptedInvestorAiAnalysisOrNull } from '@/features/investors/ai/investor-ai-persist';
import {
  buildInvestorCriteriaContext,
} from '@/features/investors/lib/investor-criteria';
import { buildInvestorCardData } from '@/features/investors/lib/investor-card';
import { buildInvestorSummaryDraft } from '@/features/investors/lib/investor-summary';
import { validateInvestorTicketFields } from '@/features/investors/lib/investor-ticket';
import { HireRoleNeedsEditor } from '@/features/employers/components/HireRoleNeedsEditor';
import { buildHiringSummaryDraft } from '@/features/employers/lib/hire-summary';
import {
  createEmptyCareerExperience,
  parseCareerExperiences,
  validateCareerExperiences,
} from '@/features/candidates/config/career-profile-fields';
import { findCareerProfileContentViolation } from '@/features/candidates/lib/career-profile-content-policy';
import {
  buildCareerSummaryDraft,
  compressCareerSummaryMeaningfully,
  polishCareerSummary,
  stripCareerContactFluff,
} from '@/features/candidates/lib/career-summary';
import {
  materializeCareerEducationFields,
  materializeCareerSkillsFields,
  materializeHireRoleNeedsFields,
  validateCareerEducationStep,
  validateCareerManualOther,
  validateCareerPreferencesStep,
  validateCareerSkillsStep,
  validateHireRoleNeedsStep,
} from '@/features/candidates/lib/career-form-step-validation';
import {
  getExperienceLevelLabel,
  getPositionsForSector,
  getSectorsForPosition,
  getAllTaxonomyPositions,
  inferEducationLevel,
  isManualCareerOption,
  parseCareerLanguages,
  serializeCareerLanguages,
  MANUAL_OPTION,
  MANUAL_OPTION_SHORT,
} from '@/features/candidates/taxonomy/career-taxonomy';
import { getSampleListingValues } from '@/features/listings/form/sample-listing-values';
import {
  useListingFormAutosave,
  buildListingDraftStorageKey,
} from '@/features/listings/hooks/use-listing-form-autosave';
import {
  DEFAULT_PAID_PUBLISH_PACKAGE_SELECTION,
  DEFAULT_PACKAGE_SELECTION,
  ListingPackageSelectionStep,
  type ListingPackageSelectionValue,
} from '@/features/listings/form/listing-package-selection-step';
import { ListingPreviewDialog } from '@/features/listings/components/listing-preview-dialog';
import { ListingFormPreviewContent } from '@/features/listings/components/listing-form-preview-content';
import { ListingLivePreviewContainer } from '@/features/listings/components/listing-live-preview-container';
import { getListingCategoryTheme } from '@/features/listings/config/listing-form-theme.config';
import {
  DIGITAL_AI_PUBLISH_CONFIG,
  FRANCHISE_PUBLISH_CONFIG,
  JOB_PUBLISH_CONFIG,
  PLACEMENT_PACKAGE_CONFIG,
  STANDARD_PUBLISH_CONFIG,
  STANDARD_REPUBLISH_CONFIG,
  formatPlacementPriceTry,
} from '@/features/monetization/types/listing-placement.types';

function packageVariantForCategory(
  categoryId: CategoryId,
): 'placement' | 'franchise' | 'dijital_ai' | 'job' {
  if (categoryId === CATEGORY_IDS.bayilikAl) return 'franchise';
  if (categoryId === CATEGORY_IDS.dijitalAi) return 'dijital_ai';
  if (categoryId === CATEGORY_IDS.iseAl) return 'job';
  return 'placement';
}

function isPaidPublishCategory(categoryId: CategoryId): boolean {
  return packageVariantForCategory(categoryId) !== 'placement';
}

/** When “Diğer” / manual fallback is selected, require a free-text explanation. */
function collectOtherDetailErrors(
  customFields: Record<string, unknown>,
  stepKeys: string[],
): Record<string, string> {
  const errors: Record<string, string> = {};
  const keys = new Set(stepKeys);

  function requireOther(parentOk: boolean, otherKey: string, label: string) {
    if (!parentOk || !keys.has(otherKey)) return;
    const text = String(customFields[otherKey] ?? '').trim();
    if (text.length < 30) {
      errors[otherKey] = `${label} en az 30 karakter olmalıdır.`;
    }
  }

  if (keys.has('desiredRoleOther')) {
    const roleOtherError = validateCareerManualOther(
      customFields.desiredRole,
      customFields.desiredRoleOther,
      'Pozisyon açıklaması',
    );
    if (roleOtherError) errors.desiredRoleOther = roleOtherError;
  }

  requireOther(
    String(customFields.positionTitle ?? '') === 'Diğer',
    'positionTitleOther',
    'Pozisyon açıklaması',
  );
  requireOther(
    Array.isArray(customFields.preferredSectors)
      && customFields.preferredSectors.map(String).some((item) => isManualCareerOption(item)),
    'sectorOther',
    'Sektör açıklaması',
  );
  requireOther(
    Array.isArray(customFields.preferredRoles)
      && customFields.preferredRoles.map(String).some((item) => isManualCareerOption(item)),
    'preferredRolesOther',
    'Pozisyon açıklaması',
  );
  requireOther(
    String(customFields.preferredDistrict ?? '') === 'Diğer',
    'preferredDistrictOther',
    'İlçe açıklaması',
  );
  requireOther(
    String(customFields.district ?? '') === 'Diğer',
    'districtOther',
    'İlçe açıklaması',
  );

  return errors;
}

function defaultPackageSelectionFor(categoryId: CategoryId): ListingPackageSelectionValue {
  return isPaidPublishCategory(categoryId)
    ? { ...DEFAULT_PAID_PUBLISH_PACKAGE_SELECTION }
    : { ...DEFAULT_PACKAGE_SELECTION };
}

function publishConfigForCategory(categoryId: CategoryId) {
  const variant = packageVariantForCategory(categoryId);
  if (variant === 'franchise') return FRANCHISE_PUBLISH_CONFIG;
  if (variant === 'dijital_ai') return DIGITAL_AI_PUBLISH_CONFIG;
  if (variant === 'job') return JOB_PUBLISH_CONFIG;
  return null;
}

import {
  filterErrorsToCurrentStep,
  findStepIndexForErrors,
  logValidationErrors,
  resolvePublishErrorMessages,
  validateListingFormBeforePublish,
  parseZodErrors,
  resolveFieldError,
  scheduleScrollToFirstError,
  type ValidationFormSnapshot,
} from '@/features/listings/form/form-validation-utils';
import { ZodError } from 'zod';

export interface ListingFormValues {
  core: CoreListingFieldsInput;
  customFields: Record<string, unknown>;
  tags: string[];
  images: { url: string; alt?: string | null; sortOrder?: number }[];
  cvUrl?: string | null;
  kvkkConsents?: KvkkConsentValues;
  /** Phone-only contact V1 — publish consents for all categories */
  publishConsents?: PublishConsentValues;
  /** Copied from profile at publish — shown on listing detail */
  contactPhone?: string | null;
  /** Homepage placement selection — simulated payment only in Phase 2 */
  packageSelection?: ListingPackageSelectionValue;
}

export interface CategoryListingFormProps {
  listingType: ListingType;
  categoryId: CategoryId;
  listingId?: ListingId;
  initialValues?: Partial<ListingFormValues>;
  userId?: string;
  onSubmit?: (values: ListingFormValues) => Promise<void>;
  onSaveDraft?: (values: ListingFormValues) => Promise<void>;
  onPublish?: (values: ListingFormValues) => Promise<void>;
  submitLabel?: string;
  disabled?: boolean;
  showDraftButton?: boolean;
  showPreviewButton?: boolean;
  showPublishButton?: boolean;
  /** Ortak-bul form variant — ignored for other categories. */
  partnershipIntent?: PartnershipIntent;
}

function stepValidationInput(
  step: ListingFormStepDef,
  fieldKeys: string[],
) {
  return {
    coreFields: step.coreFields,
    customFieldKeys: step.customFieldKeys ? fieldKeys : undefined,
    meta: step.meta,
  };
}

function formatAutosaveTime(date: Date): string {
  return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

function buildCareerCardPreviewData(
  categoryId: CategoryId,
  customFields: Record<string, unknown>,
  longDescription?: string | null,
  displayName?: string | null,
) {
  const isHire = categoryId === CATEGORY_IDS.iseAl;
  const role = isManualCareerOption(customFields.desiredRole)
    ? String(customFields.desiredRoleOther ?? '')
    : String(customFields.desiredRole ?? '');
  const name = isHire ? null : (displayName ?? null);
  return {
    variant: (isHire ? 'hire' : 'seeker') as 'hire' | 'seeker',
    companyName: isHire ? String(customFields.companyName ?? '') || null : null,
    desiredRole: role,
    experienceLevel: getExperienceLevelLabel(String(customFields.experienceLevel ?? '')),
    primarySector: String(customFields.primarySector ?? ''),
    workType: String(customFields.workType ?? ''),
    preferredSectors: customFields.preferredSectors as string[] | string,
    professionalSkills: String(customFields.professionalSkills ?? ''),
    technicalSkills: String(customFields.technicalSkills ?? ''),
    educationLevel: String(customFields.educationLevel ?? ''),
    educationField: String(customFields.educationField ?? ''),
    languages: String(customFields.languages ?? ''),
    certificates: String(customFields.certificates ?? ''),
    preferredCity: String(customFields.preferredCity ?? ''),
    workplacePreference: String(customFields.workplacePreference ?? ''),
    salaryExpectation: String(customFields.salaryExpectation ?? ''),
    salaryRange: String(customFields.salaryRange ?? ''),
    availability: String(customFields.availability ?? ''),
    requiredResponsibilities: String(customFields.requiredResponsibilities ?? ''),
    requiredAchievements: String(customFields.requiredAchievements ?? ''),
    longDescription,
    experiences: isHire ? [] : parseCareerExperiences(customFields.experiences),
    displayName: name,
    displayNameMasked: isHire ? null : maskDisplaySurname(name),
    birthDate: isHire ? '' : String(customFields.birthDate ?? ''),
    gender: isHire ? '' : String(customFields.profileGender ?? ''),
    residenceCity: isHire ? '' : String(customFields.residenceCity ?? ''),
    residenceDistrict: isHire ? '' : String(customFields.residenceDistrict ?? ''),
    personalInfoPreview: !isHire,
    coverUrl: resolveListingCoverUrl({
      listingTypeSlug: isHire ? 'ise-aliyorum' : 'is-ariyorum',
      sector: String(customFields.primarySector ?? ''),
      role,
      gender: isHire ? null : String(customFields.profileGender ?? ''),
    }),
  };
}

let globalStateTraceSeq = 0;
export function nextCvTraceSeq(): string {
  return '#' + String(++globalStateTraceSeq).padStart(3, '0');
}

export function CategoryListingForm({
  listingType,
  categoryId,
  listingId,
  initialValues,
  userId,
  onSubmit,
  onSaveDraft,
  onPublish,
  submitLabel = 'Kaydet',
  disabled,
  showDraftButton = false,
  showPreviewButton = false,
  showPublishButton = false,
  partnershipIntent,
}: CategoryListingFormProps) {
  const { user } = useAuth();
  const { activeCompany, userCompanies, switchToCompany } = useActiveCompany();
  const isBusinessTransferBuy =
    categoryId === CATEGORY_IDS.isletmeDevri &&
    listingType.id === LISTING_TYPE_IDS.businessTransferBuyDefault;
  const businessTransferIntent: 'sell' | 'buy' = isBusinessTransferBuy ? 'buy' : 'sell';

  const steps = useMemo(
    () =>
      getListingFormSteps(categoryId, {
        partnershipIntent,
        listingTypeId: listingType.id,
        businessTransferIntent,
      }),
    [categoryId, partnershipIntent, listingType.id, businessTransferIntent],
  );
  const coreFieldLabels =
    categoryId === CATEGORY_IDS.ortakBul && partnershipIntent
      ? partnerCoreFieldLabels(partnershipIntent)
      : getCoreFieldLabelsForCategory(categoryId);
  const coreFieldUi =
    categoryId === CATEGORY_IDS.ortakBul && partnershipIntent === 'joining'
      ? partnerCoreFieldUi('joining')
      : getCoreFieldUiOverridesForCategory(categoryId);
  const allFieldKeys = useMemo(
    () => listingType.fieldSchema.fields.map((f) => f.key),
    [listingType.fieldSchema],
  );
  const customFieldLabels = useMemo(
    () => new Map(listingType.fieldSchema.fields.map((field) => [field.key, field.label])),
    [listingType.fieldSchema],
  );
  const fieldByKey = useMemo(() => {
    const map = new Map(listingType.fieldSchema.fields.map((f) => [f.key, f]));
    if (categoryId === CATEGORY_IDS.ortakBul) {
      const pTypesField = map.get('partnershipTypes');
      if (pTypesField && (!pTypesField.options || pTypesField.options.length === 0)) {
        map.set('partnershipTypes', { ...pTypesField, options: [...ALL_PARTNERSHIP_TYPES] });
      }
      const profField = map.get('professionalSkills');
      if (profField && (!profField.options || profField.options.length === 0)) {
        map.set('professionalSkills', {
          ...profField,
          options: getCanonicalCatalog('professional-skills'),
        });
      }
      const techField = map.get('technicalSkills');
      if (techField && (!techField.options || techField.options.length === 0)) {
        map.set('technicalSkills', {
          ...techField,
          options: getCanonicalCatalog('technical-skills'),
        });
      }
      const toolsField = map.get('tools');
      if (toolsField && (!toolsField.options || toolsField.options.length === 0)) {
        map.set('tools', { ...toolsField, options: getCanonicalCatalog('tools') });
      }
    }
    return map;
  }, [listingType.fieldSchema, categoryId]);
  const theme = useMemo(() => getListingCategoryTheme(categoryId), [categoryId]);

  const defaults = useMemo(() => {
    const base = getListingFormDefaults(listingType.fieldSchema);
    return {
      core: { ...base.core, ...initialValues?.core },
      customFields: mergeCustomFieldDefaults(
        listingType.fieldSchema,
        initialValues?.customFields ?? base.customFields,
      ),
      tags: initialValues?.tags ?? base.tags,
      images: initialValues?.images ?? base.images,
      cvUrl: initialValues?.cvUrl ?? null,
      kvkkConsents: initialValues?.kvkkConsents ?? { ...EMPTY_KVKK_CONSENTS },
      publishConsents: initialValues?.publishConsents ?? { ...EMPTY_PUBLISH_CONSENTS },
      contactPhone: initialValues?.contactPhone ?? null,
      packageSelection:
        initialValues?.packageSelection ?? defaultPackageSelectionFor(categoryId),
    };
  }, [listingType.fieldSchema, initialValues, categoryId]);

  const storageKey = buildListingDraftStorageKey(categoryId, listingType.id, listingId);

// Disable autosave for new listings (no listingId) to prevent draft persistence
const isNewListing = !listingId;
const autosaveEnabled = !isNewListing; // enabled: true only for editing existing listings

  const [stepIndex, setStepIndex] = useState(0);
  const [core, setCore] = useState<CoreListingFieldsInput>(defaults.core);
  const [customFields, setCustomFields] = useState<Record<string, unknown>>(defaults.customFields);

  // Auto-fill active company info if fields are empty (only when activeCompany is explicitly selected, or in corporate-mandatory categories)
  useEffect(() => {
    const isCorporateCategory =
      categoryId === CATEGORY_IDS.bayilikAl || categoryId === CATEGORY_IDS.iseAl;
    const effectiveCompany = activeCompany ?? (isCorporateCategory ? userCompanies[0] : null);
    if (effectiveCompany) {
      const compMeta = (effectiveCompany.metadata ?? {}) as Record<string, unknown>;
      const compDistrict = typeof compMeta.district === 'string' ? compMeta.district.trim() : '';
      const compPhone = typeof compMeta.phone === 'string' ? compMeta.phone.replace(/\D/g, '').trim() : '';
      const primarySectorField = fieldByKey.get('primarySector');
      const allowedSectors = Array.isArray(primarySectorField?.options) ? primarySectorField.options : null;
      const validIndustry =
        effectiveCompany.industry && (!allowedSectors || allowedSectors.includes(effectiveCompany.industry))
          ? effectiveCompany.industry
          : null;

      if (fieldByKey.has('companyName')) {
        setCustomFields((prev) => {
          const patch: Record<string, unknown> = {};
          if (!prev.companyName) {
            patch.companyName = effectiveCompany.name;
            patch.companyId = effectiveCompany.id;
            patch.companySlug = effectiveCompany.slug;
          }
          if (validIndustry && !prev.primarySector) {
            patch.primarySector = validIndustry;
          }
          if (effectiveCompany.city && fieldByKey.has('preferredCity') && !prev.preferredCity) {
            patch.preferredCity = effectiveCompany.city;
          }
          if (compDistrict && fieldByKey.has('preferredDistrict') && !prev.preferredDistrict) {
            patch.preferredDistrict = compDistrict;
          }
          return Object.keys(patch).length > 0 ? { ...prev, ...patch } : prev;
        });
      }
      if (compPhone) {
        setContactPhone((prev) => prev || compPhone);
      }
      if (fieldByKey.has('businessName')) {
        setCustomFields((prev) => {
          if (!prev.businessName) {
            return {
              ...prev,
              businessName: effectiveCompany.name,
              companyId: effectiveCompany.id,
              companySlug: effectiveCompany.slug,
            };
          }
          return prev;
        });
      }
    }
  }, [activeCompany, userCompanies, fieldByKey, categoryId]);

  const mutateCustomFields = useCallback(
    (
      updater: Record<string, unknown> | ((prev: Record<string, unknown>) => Record<string, unknown>),
      sourceTag: string,
    ) => {
      const traceId = nextCvTraceSeq();
      setCustomFields((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        console.log(`[CV-TRACE ${traceId}] [CV-STATE-MUTATION]`, {
          sequence: traceId,
          source: sourceTag,
          timestamp: new Date().toISOString(),
          keysBefore: Object.keys(prev),
          keysAfter: Object.keys(next),
          fullNameBefore: prev.fullName,
          fullNameAfter: next.fullName,
          desiredRoleBefore: prev.desiredRole,
          desiredRoleAfter: next.desiredRole,
          primarySectorBefore: prev.primarySector,
          primarySectorAfter: next.primarySector,
          previous: {
            fullName: prev.fullName,
            desiredRole: prev.desiredRole,
            primarySector: prev.primarySector,
            experienceLevel: prev.experienceLevel,
            residenceCity: prev.residenceCity,
            residenceDistrict: prev.residenceDistrict,
          },
          next: {
            fullName: next.fullName,
            desiredRole: next.desiredRole,
            primarySector: next.primarySector,
            experienceLevel: next.experienceLevel,
            residenceCity: next.residenceCity,
            residenceDistrict: next.residenceDistrict,
          },
        });
        console.trace(`[CV-STATE-MUTATION TRACE ${traceId}] Source: ${sourceTag}`);
        return next;
      });
    },
    [],
  );
  const [tags, setTags] = useState<string[]>(defaults.tags);
  const [images, setImages] = useState(defaults.images);
  const [cvUrl, setCvUrl] = useState<string | null>(defaults.cvUrl ?? null);
  const [kvkkConsents, setKvkkConsents] = useState<KvkkConsentValues>(
    defaults.kvkkConsents ?? { ...EMPTY_KVKK_CONSENTS },
  );
  const [publishConsents, setPublishConsents] = useState<PublishConsentValues>(
    defaults.publishConsents ?? { ...EMPTY_PUBLISH_CONSENTS },
  );
  const [contactPhone, setContactPhone] = useState<string | null>(
    defaults.contactPhone ?? null,
  );
  const [contactEmail, setContactEmail] = useState<string>(() => {
    return (
      (defaults.customFields?.companyEmail as string) ||
      (defaults.customFields?.contactEmail as string) ||
      user?.email ||
      ''
    );
  });
  const [packageSelection, setPackageSelection] = useState<ListingPackageSelectionValue>(
    defaults.packageSelection ?? defaultPackageSelectionFor(categoryId),
  );
  /** Free categories: first listing free; false → 99 TL. Default true until loaded. */
  const [categoryFreeAvailable, setCategoryFreeAvailable] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [publishErrors, setPublishErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState<'save' | 'draft' | 'publish' | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [lastAutoSaved, setLastAutoSaved] = useState<Date | null>(null);
  const [showSampleFill, setShowSampleFill] = useState(false);
  const [restoredDraft, setRestoredDraft] = useState(false);
  const [showDistinctProductName, setShowDistinctProductName] = useState(() =>
    hasDistinctProductName(defaults.core.title, defaults.customFields.productName),
  );
  const [showUseOfFundsDetail, setShowUseOfFundsDetail] = useState(() =>
    Boolean(String(defaults.customFields.useOfFundsDetail ?? '').trim()),
  );
  const [editingInvestmentSummary, setEditingInvestmentSummary] = useState(false);
  const [isManualCvMode, setIsManualCvMode] = useState(false);
  const [cvFilledKeys, setCvFilledKeys] = useState<Set<string>>(new Set());
  const [pendingCvDraft, setPendingCvDraft] = useState<CvProfileDraftResult | null>(null);
  const [isCvApplied, setIsCvApplied] = useState(false);
  const [isUploadingCv, setIsUploadingCv] = useState(false);
  const [cvDraftInfo, setCvDraftInfo] = useState<{
    fileName?: string;
    experienceCount: number;
    educationCount: number;
    languageCount: number;
    skillCount: number;
    location?: string;
  } | null>(() => {
    const experiences = parseCareerExperiences(defaults.customFields.experiences);
    if (experiences.length > 0 && defaults.customFields.cvFileName) {
      return {
        fileName: String(defaults.customFields.cvFileName ?? ''),
        experienceCount: experiences.length,
        educationCount: defaults.customFields.educationLevel ? 1 : 0,
        languageCount: defaults.customFields.languages ? String(defaults.customFields.languages).split(',').length : 0,
        skillCount: String(defaults.customFields.professionalSkills ?? '').split(',').filter(Boolean).length,
        location: defaults.customFields.residenceCity ? String(defaults.customFields.residenceCity) : undefined,
      };
    }
    return null;
  });

  const activeCorrelationIdRef = useRef<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).__GIRISIMBEE_BUILD__ = {
        commit: '5416727',
        version: '3.0.0',
        timestamp: new Date().toISOString(),
      };
      console.log('[CV FORENSIC BUILD]', (window as any).__GIRISIMBEE_BUILD__);
    }
  }, []);

  useEffect(() => {
    console.log('[CV DEFAULTS MOUNT]', {
      timestamp: new Date().toISOString(),
      fullName: defaults.customFields?.fullName,
      primarySector: defaults.customFields?.primarySector,
      desiredRole: defaults.customFields?.desiredRole,
      experiencesCount: (defaults.customFields?.experiences as any[])?.length,
      initialValues: initialValues ? 'EXISTS' : 'UNDEFINED',
    });
  }, [defaults, initialValues]);

  useEffect(() => {
    console.log('[CV FORENSIC 06] customFields AFTER RENDER', {
      correlationId: activeCorrelationIdRef.current || 'initial_mount',
      timestamp: new Date().toISOString(),
      fullName: customFields?.fullName,
      primarySector: customFields?.primarySector,
      desiredRole: customFields?.desiredRole,
      experiencesLength: (customFields?.experiences as any[])?.length,
      isCvApplied,
    });
  }, [customFields, isCvApplied]);

  useEffect(() => {
    const rawStorage = typeof window !== 'undefined' ? localStorage.getItem(storageKey) : null;
    let parsed: any = null;
    try {
      parsed = rawStorage ? JSON.parse(rawStorage) : null;
    } catch {
      // ignore
    }
    console.log('[CV FORENSIC RELOAD]', {
      timestamp: new Date().toISOString(),
      storageKey,
      storageFullName: parsed?.customFields?.fullName,
      storageSector: parsed?.customFields?.primarySector,
      storageRole: parsed?.customFields?.desiredRole,
      storageExperiencesLength: parsed?.customFields?.experiences?.length,
      storageSkillsLength: parsed?.customFields?.professionalSkillsList?.length || parsed?.customFields?.professionalSkills?.length,
      customFieldsFullName: customFields?.fullName,
      customFieldsSector: customFields?.primarySector,
      customFieldsRole: customFields?.desiredRole,
    });
  }, [storageKey, customFields]);

  useEffect(() => {
    const userPhone =
      (user as { phone?: string | null } | null)?.phone?.trim() ||
      (activeCompany as { phone?: string | null } | null)?.phone?.trim() ||
      '';
    const userEmail =
      user?.email?.trim() ||
      (activeCompany as { email?: string | null } | null)?.email?.trim() ||
      '';
    if (!contactEmail && userEmail) {
      setContactEmail(userEmail);
    }
    if (!contactPhone && userPhone) {
      setContactPhone(userPhone);
    }
  }, [user, activeCompany, contactEmail, contactPhone]);

  const currentStep = steps[stepIndex];
  const isPreviewStep = Boolean(currentStep.preview);
  const isPackageStep = Boolean(currentStep.package);
  const isPublishStep = Boolean(currentStep.publish);
  const isCvStep = Boolean(currentStep.cv);
  const isKvkkStep = Boolean(currentStep.kvkk);
  const isExperienceStep = Boolean(currentStep.experienceEditor);
  const isCareerSkillsStep = Boolean(currentStep.careerSkillsEditor);
  const isCareerEducationStep = Boolean(currentStep.careerEducationEditor);
  const isCareerPreferenceStep = Boolean(currentStep.careerPreferenceEditor);
  const isHireRoleNeedsStep = Boolean(currentStep.hireRoleNeedsEditor);
  const isCareerSummaryStep =
    (categoryId === CATEGORY_IDS.isBul || categoryId === CATEGORY_IDS.iseAl)
    && Boolean(currentStep.coreFields?.includes('longDescription'));
  const isInvestmentSummaryStep =
    categoryId === CATEGORY_IDS.yatirimBul
    && Boolean(currentStep.coreFields?.includes('longDescription'));
  const isInvestorSummaryStep =
    categoryId === CATEGORY_IDS.yatirimYap
    && Boolean(currentStep.coreFields?.includes('longDescription'));
  const isFounderSummaryStep =
    categoryId === CATEGORY_IDS.ortakBul
    && Boolean(currentStep.coreFields?.includes('longDescription'));
  const isBusinessTransferSummaryStep =
    categoryId === CATEGORY_IDS.isletmeDevri
    && Boolean(currentStep.coreFields?.includes('longDescription'));
  const isFounderPartnershipTypeStep =
    categoryId === CATEGORY_IDS.ortakBul
    && currentStep.id === 'partnership';
  const isFormStep = !isPreviewStep && !isPackageStep && !isPublishStep;
  const usesExtendedCities =
    categoryId === CATEGORY_IDS.isBul
    || categoryId === CATEGORY_IDS.iseAl
    || categoryId === CATEGORY_IDS.bayilikAl
    || categoryId === CATEGORY_IDS.yatirimBul
    || categoryId === CATEGORY_IDS.yatirimYap
    || categoryId === CATEGORY_IDS.ortakBul
    || categoryId === CATEGORY_IDS.isletmeDevri;
  const isLastStep = stepIndex === steps.length - 1;
  const isFirstStep = stepIndex === 0;

  const [sectorsPrunedNotice, setSectorsPrunedNotice] = useState(false);

  const mergedCustomFields = useMemo(() => {
    const traceId = nextCvTraceSeq();
    const defaultsSource = defaults.customFields;
    const customFieldsSource = customFields;
    const merged = mergeCustomFieldDefaults(listingType.fieldSchema, customFields);
    console.log(`[CV-TRACE ${traceId}] [CV-MERGE]`, {
      traceId,
      correlationId: activeCorrelationIdRef.current || 'render',
      timestamp: new Date().toISOString(),
      customFields: customFieldsSource,
      defaults: defaultsSource,
      merged,
      customFieldsKeys: Object.keys(customFieldsSource || {}),
      defaultsKeys: Object.keys(defaultsSource || {}),
      mergedKeys: Object.keys(merged || {}),
      mergedFullName: merged.fullName,
      mergedDesiredRole: merged.desiredRole,
      mergedPrimarySector: merged.primarySector,
      mergedExperienceLevel: merged.experienceLevel,
      mergedResidenceCity: merged.residenceCity,
      mergedResidenceDistrict: merged.residenceDistrict,
      isCvApplied,
      sources: {
        customFields: {
          fullName: customFieldsSource?.fullName,
          primarySector: customFieldsSource?.primarySector,
          desiredRole: customFieldsSource?.desiredRole,
          experienceLevel: customFieldsSource?.experienceLevel,
          residenceCity: customFieldsSource?.residenceCity,
          residenceDistrict: customFieldsSource?.residenceDistrict,
        },
        defaults: {
          fullName: defaultsSource?.fullName,
          primarySector: defaultsSource?.primarySector,
          desiredRole: defaultsSource?.desiredRole,
          experienceLevel: defaultsSource?.experienceLevel,
          residenceCity: defaultsSource?.residenceCity,
          residenceDistrict: defaultsSource?.residenceDistrict,
        },
        schemaFieldKeys: listingType.fieldSchema.fields.map((f) => f.key),
      },
    });
    return merged;
  }, [listingType.fieldSchema, customFields, isCvApplied, defaults.customFields]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const traceId = nextCvTraceSeq();
      const fullNameInput = document.querySelector<HTMLInputElement>('#field-fullName, input[id*="fullName"], [data-field="fullName"] input');
      const primarySectorEl = document.querySelector<HTMLElement>('#field-primarySector button, [id*="primarySector"] button, [data-field="primarySector"] button');
      const desiredRoleEl = document.querySelector<HTMLElement>('#field-desiredRole button, [id*="desiredRole"] button, [data-field="desiredRole"] button');

      console.log(`[CV-STATE-TRACE ${traceId}] [CV-DOM-TRACE]`, {
        traceId,
        timestamp: new Date().toISOString(),
        fullNameDom: fullNameInput ? fullNameInput.value : 'not_found',
        fullNameInputFound: Boolean(fullNameInput),
        primarySectorDom: primarySectorEl ? primarySectorEl.textContent : 'not_found',
        desiredRoleDom: desiredRoleEl ? desiredRoleEl.textContent : 'not_found',
      });
    }, 100);

    return () => clearTimeout(timeout);
  }, [mergedCustomFields]);

  const categoryThemeColor = useMemo(() => {
    if (categoryId === CATEGORY_IDS.iseAl || categoryId === 'ise-al' || categoryId === 'hire') return 'teal';
    if (categoryId === CATEGORY_IDS.isBul || categoryId === 'is-ariyorum' || categoryId === 'seek') return 'sky';
    if (categoryId === CATEGORY_IDS.ortakBul || categoryId === 'ortak-bul' || categoryId === 'ortak-ariyorum' || categoryId === 'venture' || categoryId === 'ortaklik') return 'amber';
    if (categoryId === CATEGORY_IDS.yatirimBul || categoryId === 'yatirim-bul' || categoryId === 'girisim') return 'emerald';
    if (categoryId === CATEGORY_IDS.yatirimYap || categoryId === 'yatirim-yap' || categoryId === 'invest') return 'blue';
    if (categoryId === CATEGORY_IDS.bayilikAl || categoryId === 'bayilik-al' || categoryId === 'franchise') return 'rose';
    if (categoryId === CATEGORY_IDS.isletmeDevri || categoryId === 'isletme-devri') return 'purple';
    if (categoryId === CATEGORY_IDS.hizmetler || categoryId === 'hizmetler') return 'blue';
    if (categoryId === CATEGORY_IDS.dijitalAi || categoryId === 'dijital-ai') return 'purple';
    return 'amber';
  }, [categoryId]);

  const dynamicFieldContext = useMemo(
    () => ({
      values: {
        ...mergedCustomFields,
        title: core.title ?? '',
        sectorsPrunedNotice,
      },
      coreTitle: core.title ?? null,
      coreCity: core.city ?? null,
      coreValues: core,
      categoryId,
      themeColor: categoryThemeColor,
      onDismissPrunedNotice: () => setSectorsPrunedNotice(false),
      onCoreChange: (key: string, val: any) =>
        setCore((prev) => ({ ...prev, [key]: val })),
    }),
    [mergedCustomFields, sectorsPrunedNotice, core.title, core.city, core, categoryId, categoryThemeColor],
  );

  const qualityChecklistItems = useMemo(() => {
    if (categoryId === CATEGORY_IDS.isBul) {
      const hasRole = Boolean(mergedCustomFields.desiredRole);
      const hasSector = Boolean(mergedCustomFields.primarySector);
      const exps = parseCareerExperiences(mergedCustomFields.experiences);
      const hasSkills = Boolean(
        mergedCustomFields.professionalSkills || mergedCustomFields.technicalSkills,
      );
      const hasWorkType = Boolean(
        mergedCustomFields.workType || mergedCustomFields.workplacePreference,
      );
      const hasLocation = Boolean(mergedCustomFields.preferredCity || core.city);

      return [
        {
          id: 'role-sector',
          label: 'Pozisyon ve Sektör',
          isComplete: hasRole && hasSector,
          isRequired: true,
          stepIndex: 0,
        },
        {
          id: 'experience',
          label: exps.length > 0 ? `${exps.length} Deneyim eklendi` : 'Deneyim geçmişi ekleyin',
          isComplete: exps.length > 0,
          isRequired: true,
          stepIndex: 1,
        },
        {
          id: 'skills',
          label: 'Yetkinlikler ve Eğitim',
          isComplete: hasSkills,
          isRequired: true,
          stepIndex: 1,
        },
        {
          id: 'preferences',
          label: 'Çalışma Modeli ve Tercihler',
          isComplete: hasWorkType,
          isRequired: false,
          stepIndex: 2,
        },
        {
          id: 'location',
          label: 'Hedef Lokasyon',
          isComplete: hasLocation,
          isRequired: true,
          stepIndex: 2,
        },
      ];
    }
    if (categoryId === CATEGORY_IDS.iseAl) {
      const hasRole = Boolean(mergedCustomFields.desiredRole);
      const hasSector = Boolean(mergedCustomFields.primarySector);
      const hasCompany = Boolean(mergedCustomFields.companyName);
      const hasSkills = Boolean(
        mergedCustomFields.professionalSkills || mergedCustomFields.technicalSkills,
      );
      const hasLocation = Boolean(mergedCustomFields.preferredCity || core.city);

      return [
        {
          id: 'role-company',
          label: 'Şirket ve Pozisyon',
          isComplete: hasRole && hasSector && hasCompany,
          isRequired: true,
          stepIndex: 0,
        },
        {
          id: 'needs',
          label: 'İş Tanımı ve Yetkinlikler',
          isComplete: hasSkills,
          isRequired: true,
          stepIndex: 1,
        },
        {
          id: 'offer',
          label: 'Teklif ve Lokasyon',
          isComplete: hasLocation,
          isRequired: true,
          stepIndex: 2,
        },
      ];
    }
    if (categoryId === CATEGORY_IDS.ortakBul) {
      const hasTitle = Boolean(core.title);
      const hasShort = Boolean(core.shortDescription);
      const hasDetails = Boolean(core.longDescription);

      return [
        {
          id: 'basics',
          label: 'Girişim Başlığı ve Özet',
          isComplete: hasTitle && hasShort,
          isRequired: true,
          stepIndex: 0,
        },
        {
          id: 'partnership',
          label: 'Ortaklık Kriterleri',
          isComplete: Boolean(mergedCustomFields.partnershipType || mergedCustomFields.partnerType || mergedCustomFields.expertise),
          isRequired: true,
          stepIndex: 1,
        },
        {
          id: 'details',
          label: 'Detaylı Açıklama',
          isComplete: hasDetails,
          isRequired: true,
          stepIndex: 2,
        },
      ];
    }
    if (categoryId === CATEGORY_IDS.bayilikAl) {
      const hasTitle = Boolean(core.title);
      const hasSector = Boolean(mergedCustomFields.sector || mergedCustomFields.preferredSectors);
      const hasBudgetOrInvestment = Boolean(mergedCustomFields.totalInvestment || mergedCustomFields.budget);

      return [
        {
          id: 'basics',
          label: 'Franchise / Marka Bilgisi',
          isComplete: hasTitle && hasSector,
          isRequired: true,
          stepIndex: 0,
        },
        {
          id: 'investment',
          label: 'Yatırım / Bütçe Koşulları',
          isComplete: hasBudgetOrInvestment,
          isRequired: true,
          stepIndex: 1,
        },
        {
          id: 'location',
          label: 'Lokasyon ve Şartlar',
          isComplete: Boolean(core.city || mergedCustomFields.availableCities),
          isRequired: true,
          stepIndex: 2,
        },
      ];
    }
    if (categoryId === CATEGORY_IDS.isletmeDevri) {
      const isBuy = isBusinessTransferBuy;
      const hasTitle = Boolean(core.title);
      const hasType = Boolean(mergedCustomFields.businessType || mergedCustomFields.preferredBusinessTypes);
      const hasPriceOrBudget = Boolean(mergedCustomFields.transferPrice || mergedCustomFields.budgetMax);

      if (isBuy) {
        return [
          {
            id: 'basics',
            label: 'Devralma Hedefleri ve Tercihler',
            isComplete: hasTitle && hasType,
            isRequired: true,
            stepIndex: 0,
          },
          {
            id: 'financials',
            label: 'Bütçe ve Deneyim',
            isComplete: hasPriceOrBudget,
            isRequired: true,
            stepIndex: 1,
          },
          {
            id: 'details',
            label: 'Hedef Lokasyon ve Profil',
            isComplete: Boolean(core.city || mergedCustomFields.city),
            isRequired: true,
            stepIndex: 2,
          },
        ];
      }

      return [
        {
          id: 'basics',
          label: 'İşletme Bilgileri ve Türü',
          isComplete: hasTitle && hasType,
          isRequired: true,
          stepIndex: 0,
        },
        {
          id: 'financials',
          label: 'Devir Koşulları ve Finansallar',
          isComplete: hasPriceOrBudget,
          isRequired: true,
          stepIndex: 1,
        },
        {
          id: 'details',
          label: 'Lokasyon ve Tanıtım',
          isComplete: Boolean(core.city || mergedCustomFields.city),
          isRequired: true,
          stepIndex: 2,
        },
      ];
    }
    return [];
  }, [categoryId, isBusinessTransferBuy, mergedCustomFields, core.title, core.shortDescription, core.longDescription, core.city]);
  const lastAutoCareerSummaryRef = useRef('');
  const userEditedLongDescRef = useRef(false);
  const lastAutoInvestmentSummaryRef = useRef('');
  const lastAutoInvestmentShortRef = useRef('');
  const lastAutoInvestorSummaryRef = useRef('');
  const lastAutoInvestorShortRef = useRef('');
  const lastAutoFounderSummaryRef = useRef('');
  const lastAutoFounderShortRef = useRef('');
  const lastAutoBusinessTransferSummaryRef = useRef('');
  const lastAutoBusinessTransferShortRef = useRef('');
  const careerSummaryDraft = useMemo(() => {
    if (categoryId === CATEGORY_IDS.iseAl) {
      return buildHiringSummaryDraft({
        desiredRole: isManualCareerOption(mergedCustomFields.desiredRole)
          ? String(mergedCustomFields.desiredRoleOther ?? '')
          : String(mergedCustomFields.desiredRole ?? ''),
        experienceLevel: String(mergedCustomFields.experienceLevel ?? ''),
        primarySector: String(mergedCustomFields.primarySector ?? ''),
        workType: String(mergedCustomFields.workType ?? ''),
        professionalSkills: String(mergedCustomFields.professionalSkills ?? ''),
        technicalSkills: String(mergedCustomFields.technicalSkills ?? ''),
        educationLevel: String(mergedCustomFields.educationLevel ?? ''),
        educationField: String(mergedCustomFields.educationField ?? ''),
        languages: String(mergedCustomFields.languages ?? ''),
        preferredCity: String(mergedCustomFields.preferredCity ?? ''),
        workplacePreference: String(mergedCustomFields.workplacePreference ?? ''),
        availability: String(mergedCustomFields.availability ?? ''),
        salaryRange: String(mergedCustomFields.salaryRange ?? ''),
        requiredResponsibilities: String(mergedCustomFields.requiredResponsibilities ?? ''),
        tools: String(mergedCustomFields.tools ?? ''),
        toolsOther: String(mergedCustomFields.toolsOther ?? ''),
        preferredDistrict: String(mergedCustomFields.preferredDistrict ?? ''),
      });
    }
    if (categoryId !== CATEGORY_IDS.isBul) return '';
    return buildCareerSummaryDraft({
      desiredRole: isManualCareerOption(mergedCustomFields.desiredRole)
        ? String(mergedCustomFields.desiredRoleOther ?? '')
        : String(mergedCustomFields.desiredRole ?? ''),
      experienceLevel: String(mergedCustomFields.experienceLevel ?? ''),
      primarySector: String(mergedCustomFields.primarySector ?? ''),
      workType: String(mergedCustomFields.workType ?? ''),
      preferredSectors: mergedCustomFields.preferredSectors as string[] | string,
      professionalSkills: String(mergedCustomFields.professionalSkills ?? ''),
      technicalSkills: String(mergedCustomFields.technicalSkills ?? ''),
      educationLevel: String(mergedCustomFields.educationLevel ?? ''),
      educationField: String(mergedCustomFields.educationField ?? ''),
      languages: String(mergedCustomFields.languages ?? ''),
      preferredCity: String(mergedCustomFields.preferredCity ?? ''),
      workplacePreference: String(mergedCustomFields.workplacePreference ?? ''),
      availability: String(mergedCustomFields.availability ?? ''),
      experiences: parseCareerExperiences(mergedCustomFields.experiences),
    });
  }, [categoryId, mergedCustomFields]);

  useEffect(() => {
    if (categoryId !== CATEGORY_IDS.isBul && categoryId !== CATEGORY_IDS.iseAl) return;
    const current = core.longDescription ?? '';
    const stripped = stripCareerContactFluff(current);
    if (stripped !== current) {
      setCore((prev) => {
        const next = stripCareerContactFluff(prev.longDescription);
        return next === prev.longDescription ? prev : { ...prev, longDescription: next };
      });
    }
  }, [categoryId, core.longDescription]);

  useEffect(() => {
    if (!isCareerSummaryStep || !careerSummaryDraft) return;
    const current = polishCareerSummary(core.longDescription);
    if (!current || current === lastAutoCareerSummaryRef.current) {
      lastAutoCareerSummaryRef.current = careerSummaryDraft;
      setCore((prev) => (
        prev.longDescription === careerSummaryDraft
          ? prev
          : { ...prev, longDescription: careerSummaryDraft }
      ));
    }
  }, [careerSummaryDraft, core.longDescription, isCareerSummaryStep]);

  const applyCareerSummaryDraft = useCallback(() => {
    if (!careerSummaryDraft) return;
    lastAutoCareerSummaryRef.current = careerSummaryDraft;
    setCore((prev) => ({ ...prev, longDescription: careerSummaryDraft }));
  }, [careerSummaryDraft]);

  const investmentSummaryDraft = useMemo(() => {
    if (categoryId !== CATEGORY_IDS.yatirimBul) return null;
    return buildInvestmentSummaryDraft(
      buildInvestmentContext({
        title: core.title,
        city: core.city,
        customFields: mergedCustomFields,
      }),
    );
  }, [categoryId, core.city, core.title, mergedCustomFields]);

  useEffect(() => {
    if (!isInvestmentSummaryStep || !investmentSummaryDraft || userEditedLongDescRef.current) return;
    const currentLong = polishInvestmentText(core.longDescription);
    const currentShort = polishInvestmentText(core.shortDescription);
    const longUntouched =
      !currentLong || currentLong === lastAutoInvestmentSummaryRef.current;
    const shortUntouched =
      !currentShort || currentShort === lastAutoInvestmentShortRef.current;
    if (!longUntouched && !shortUntouched) return;
    lastAutoInvestmentSummaryRef.current = investmentSummaryDraft.longDescription;
    lastAutoInvestmentShortRef.current = investmentSummaryDraft.shortDescription;
    setCore((prev) => ({
      ...prev,
      longDescription: longUntouched
        ? investmentSummaryDraft.longDescription
        : prev.longDescription,
      shortDescription: shortUntouched
        ? investmentSummaryDraft.shortDescription
        : prev.shortDescription,
    }));
  }, [
    core.longDescription,
    core.shortDescription,
    investmentSummaryDraft,
    isInvestmentSummaryStep,
  ]);

  const investorSummaryDraft = useMemo(() => {
    if (categoryId !== CATEGORY_IDS.yatirimYap) return null;
    return buildInvestorSummaryDraft(
      buildInvestorCriteriaContext({
        title: core.title,
        customFields: mergedCustomFields,
      }),
    );
  }, [categoryId, core.title, mergedCustomFields]);

  useEffect(() => {
    if (!isInvestorSummaryStep || !investorSummaryDraft) return;
    const currentLong = polishInvestmentText(core.longDescription);
    const currentShort = polishInvestmentText(core.shortDescription);
    const longUntouched =
      !currentLong || currentLong === lastAutoInvestorSummaryRef.current;
    const shortUntouched =
      !currentShort || currentShort === lastAutoInvestorShortRef.current;
    if (!longUntouched && !shortUntouched) return;
    lastAutoInvestorSummaryRef.current = investorSummaryDraft.longDescription;
    lastAutoInvestorShortRef.current = investorSummaryDraft.shortDescription;
    setCore((prev) => ({
      ...prev,
      longDescription: longUntouched
        ? investorSummaryDraft.longDescription
        : prev.longDescription,
      shortDescription: shortUntouched
        ? investorSummaryDraft.shortDescription
        : prev.shortDescription,
    }));
  }, [
    core.longDescription,
    core.shortDescription,
    investorSummaryDraft,
    isInvestorSummaryStep,
  ]);

  const applyInvestorSummaryDraft = useCallback(() => {
    if (!investorSummaryDraft) return;
    lastAutoInvestorSummaryRef.current = investorSummaryDraft.longDescription;
    lastAutoInvestorShortRef.current = investorSummaryDraft.shortDescription;
    setCore((prev) => ({
      ...prev,
      longDescription: investorSummaryDraft.longDescription,
      shortDescription: investorSummaryDraft.shortDescription,
    }));
  }, [investorSummaryDraft]);

  const founderSummaryDraft = useMemo(() => {
    if (categoryId !== CATEGORY_IDS.ortakBul) return null;
    return buildFounderSummaryDraft({
      intent: partnershipIntent,
      title: core.title,
      sector: String(
        mergedCustomFields.sector
        || (Array.isArray(mergedCustomFields.sectors) ? mergedCustomFields.sectors.join(', ') : mergedCustomFields.sectors)
        || mergedCustomFields.primarySector
        || ''
      ),
      projectStage: String(mergedCustomFields.projectStage || mergedCustomFields.partnershipStage || ''),
      partnershipType: String(mergedCustomFields.partnershipType || ''),
      partnershipTypes: mergedCustomFields.partnershipTypes as string[] | string,
      commitment: String(mergedCustomFields.commitment || ''),
      equityOffered: mergedCustomFields.equityOffered as number | string,
      expertise: mergedCustomFields.expertise as string[] | string,
      expertiseOther: String(mergedCustomFields.expertiseOther || ''),
      professionalSkills: mergedCustomFields.professionalSkills as string[] | string,
      professionalSkillsOther: String(mergedCustomFields.professionalSkillsOther || ''),
      technicalSkills: mergedCustomFields.technicalSkills as string[] | string,
      technicalSkillsOther: String(mergedCustomFields.technicalSkillsOther || ''),
      tools: mergedCustomFields.tools as string[] | string,
      toolsOther: String(mergedCustomFields.toolsOther || ''),
      city: core.city,
      district: core.district,
    });
  }, [
    categoryId,
    partnershipIntent,
    core.city,
    core.district,
    core.title,
    mergedCustomFields.commitment,
    mergedCustomFields.equityOffered,
    mergedCustomFields.expertise,
    mergedCustomFields.expertiseOther,
    mergedCustomFields.partnershipType,
    mergedCustomFields.partnershipTypes,
    mergedCustomFields.primarySector,
    mergedCustomFields.projectStage,
    mergedCustomFields.partnershipStage,
    mergedCustomFields.professionalSkills,
    mergedCustomFields.professionalSkillsOther,
    mergedCustomFields.sector,
    mergedCustomFields.sectors,
    mergedCustomFields.technicalSkills,
    mergedCustomFields.technicalSkillsOther,
    mergedCustomFields.tools,
    mergedCustomFields.toolsOther,
  ]);

  useEffect(() => {
    if (!isFounderSummaryStep || !founderSummaryDraft) return;
    const currentLong = core.longDescription?.trim();
    const currentShort = core.shortDescription?.trim();
    const longUntouched =
      !currentLong || currentLong === lastAutoFounderSummaryRef.current;
    const shortUntouched =
      !currentShort || currentShort === lastAutoFounderShortRef.current;
    if (!longUntouched && !shortUntouched) return;
    lastAutoFounderSummaryRef.current = founderSummaryDraft.longDescription;
    lastAutoFounderShortRef.current = founderSummaryDraft.shortDescription;
    setCore((prev) => ({
      ...prev,
      longDescription: longUntouched
        ? founderSummaryDraft.longDescription
        : prev.longDescription,
      shortDescription: shortUntouched
        ? founderSummaryDraft.shortDescription
        : prev.shortDescription,
    }));
  }, [
    core.longDescription,
    core.shortDescription,
    founderSummaryDraft,
    isFounderSummaryStep,
  ]);

  const applyFounderSummaryDraft = useCallback(() => {
    if (!founderSummaryDraft) return;
    lastAutoFounderSummaryRef.current = founderSummaryDraft.longDescription;
    lastAutoFounderShortRef.current = founderSummaryDraft.shortDescription;
    setCore((prev) => ({
      ...prev,
      longDescription: founderSummaryDraft.longDescription,
      shortDescription: founderSummaryDraft.shortDescription,
    }));
  }, [founderSummaryDraft]);

  const businessTransferSummaryDraft = useMemo(() => {
    if (categoryId !== CATEGORY_IDS.isletmeDevri) return null;
    return buildBusinessTransferSummaryDraft({
      intent: businessTransferIntent,
      title: core.title,
      businessName: String(mergedCustomFields.businessName || ''),
      businessType: String(mergedCustomFields.businessType || ''),
      businessTypes: mergedCustomFields.preferredBusinessTypes as string[] | string,
      sector: String(mergedCustomFields.sector || ''),
      sectors: mergedCustomFields.preferredSectors as string[] | string,
      operationalStatus: String(mergedCustomFields.operationalStatus || ''),
      operationalPreference: String(mergedCustomFields.operationalPreference || ''),
      transferPrice: mergedCustomFields.transferPrice as number | string,
      budgetMax: mergedCustomFields.budgetMax as number | string,
      monthlyRent: (mergedCustomFields.monthlyRent || mergedCustomFields.monthlyRentMax) as number | string,
      monthlyRevenue: String(mergedCustomFields.monthlyRevenue || ''),
      profitMargin: String(mergedCustomFields.profitMargin || ''),
      businessAge: mergedCustomFields.businessAge as number | string,
      employeeCount: mergedCustomFields.employeeCount as number | string,
      transferScope: mergedCustomFields.transferScope as string[] | string,
      reasonForTransfer: String(mergedCustomFields.reasonForTransfer || ''),
      relevantExperience: String(mergedCustomFields.relevantExperience || ''),
      city: core.city,
      district: core.district,
    });
  }, [
    categoryId,
    businessTransferIntent,
    core.city,
    core.district,
    core.title,
    mergedCustomFields.budgetMax,
    mergedCustomFields.businessAge,
    mergedCustomFields.businessName,
    mergedCustomFields.businessType,
    mergedCustomFields.employeeCount,
    mergedCustomFields.monthlyRent,
    mergedCustomFields.monthlyRentMax,
    mergedCustomFields.monthlyRevenue,
    mergedCustomFields.operationalPreference,
    mergedCustomFields.operationalStatus,
    mergedCustomFields.preferredBusinessTypes,
    mergedCustomFields.preferredSectors,
    mergedCustomFields.profitMargin,
    mergedCustomFields.reasonForTransfer,
    mergedCustomFields.relevantExperience,
    mergedCustomFields.sector,
    mergedCustomFields.transferPrice,
    mergedCustomFields.transferScope,
  ]);

  useEffect(() => {
    if (!isBusinessTransferSummaryStep || !businessTransferSummaryDraft) return;
    const currentLong = core.longDescription;
    const currentShort = core.shortDescription;
    const longUntouched =
      !currentLong || currentLong === lastAutoBusinessTransferSummaryRef.current;
    const shortUntouched =
      !currentShort || currentShort === lastAutoBusinessTransferShortRef.current;
    if (!longUntouched && !shortUntouched) return;
    lastAutoBusinessTransferSummaryRef.current = businessTransferSummaryDraft.longDescription;
    lastAutoBusinessTransferShortRef.current = businessTransferSummaryDraft.shortDescription;
    setCore((prev) => ({
      ...prev,
      longDescription: longUntouched
        ? businessTransferSummaryDraft.longDescription
        : prev.longDescription,
      shortDescription: shortUntouched
        ? businessTransferSummaryDraft.shortDescription
        : prev.shortDescription,
    }));
  }, [
    core.longDescription,
    core.shortDescription,
    businessTransferSummaryDraft,
    isBusinessTransferSummaryStep,
  ]);

  const applyBusinessTransferSummaryDraft = useCallback(() => {
    if (!businessTransferSummaryDraft) return;
    lastAutoBusinessTransferSummaryRef.current = businessTransferSummaryDraft.longDescription;
    lastAutoBusinessTransferShortRef.current = businessTransferSummaryDraft.shortDescription;
    setCore((prev) => ({
      ...prev,
      longDescription: businessTransferSummaryDraft.longDescription,
      shortDescription: businessTransferSummaryDraft.shortDescription,
    }));
  }, [businessTransferSummaryDraft]);

  const isServiceSummaryStep =
    categoryId === CATEGORY_IDS.hizmetler &&
    (currentStep?.id === 'details' || Boolean(currentStep?.coreFields?.includes('longDescription')));
  const lastAutoServiceSummaryRef = useRef<string | null>(null);
  const lastAutoServiceShortRef = useRef<string | null>(null);

  const serviceSummaryDraft = useMemo(() => {
    if (categoryId !== CATEGORY_IDS.hizmetler) return null;
    return buildServiceSummaryDraft({
      serviceCategory: String(mergedCustomFields.serviceCategory || ''),
      craftsmanTitle: String(mergedCustomFields.craftsmanTitle || ''),
      experienceYears: String(mergedCustomFields.experienceYears || ''),
      pricingType: String(mergedCustomFields.pricingType || ''),
      workingHours: String(mergedCustomFields.workingHours || ''),
      emergency247: Boolean(mergedCustomFields.emergency247),
      servicesList: mergedCustomFields.servicesList as string[] | string,
      serviceDistricts: mergedCustomFields.serviceDistricts as string[] | string,
      city: core.city,
      district: core.district,
    });
  }, [
    categoryId,
    core.city,
    core.district,
    mergedCustomFields.craftsmanTitle,
    mergedCustomFields.emergency247,
    mergedCustomFields.experienceYears,
    mergedCustomFields.pricingType,
    mergedCustomFields.serviceCategory,
    mergedCustomFields.serviceDistricts,
    mergedCustomFields.servicesList,
    mergedCustomFields.workingHours,
  ]);

  useEffect(() => {
    if (categoryId !== CATEGORY_IDS.hizmetler || !serviceSummaryDraft) return;
    const currentLong = core.longDescription;
    const currentShort = core.shortDescription;
    const longUntouched =
      !currentLong || currentLong === lastAutoServiceSummaryRef.current;
    const shortUntouched =
      !currentShort || currentShort === lastAutoServiceShortRef.current;
    if (!longUntouched && !shortUntouched) return;
    lastAutoServiceSummaryRef.current = serviceSummaryDraft.longDescription;
    lastAutoServiceShortRef.current = serviceSummaryDraft.shortDescription;
    setCore((prev) => ({
      ...prev,
      longDescription: longUntouched
        ? serviceSummaryDraft.longDescription
        : prev.longDescription,
      shortDescription: shortUntouched
        ? serviceSummaryDraft.shortDescription
        : prev.shortDescription,
    }));
  }, [
    categoryId,
    core.longDescription,
    core.shortDescription,
    serviceSummaryDraft,
  ]);

  const applyServiceSummaryDraft = useCallback(() => {
    if (!serviceSummaryDraft) return;
    lastAutoServiceSummaryRef.current = serviceSummaryDraft.longDescription;
    lastAutoServiceShortRef.current = serviceSummaryDraft.shortDescription;
    setCore((prev) => ({
      ...prev,
      longDescription: serviceSummaryDraft.longDescription,
      shortDescription: serviceSummaryDraft.shortDescription,
    }));
  }, [serviceSummaryDraft]);

  const formValues = useMemo(
    (): ListingFormValues => ({
      core,
      customFields: mergedCustomFields,
      tags,
      images,
      cvUrl,
      kvkkConsents,
      publishConsents,
      contactPhone,
      packageSelection,
    }),
    [
      core,
      mergedCustomFields,
      tags,
      images,
      cvUrl,
      kvkkConsents,
      publishConsents,
      contactPhone,
      packageSelection,
    ],
  );

  const validationSnapshot = useMemo(
    (): ValidationFormSnapshot => ({
      core,
      customFields: mergedCustomFields,
      tags,
      images,
      cvUrl,
      kvkkConsents,
      publishConsents,
      contactPhone,
    }),
    [core, mergedCustomFields, tags, images, cvUrl, kvkkConsents, publishConsents, contactPhone],
  );

  const isCareerCardCategory =
    categoryId === CATEGORY_IDS.isBul || categoryId === CATEGORY_IDS.iseAl;
  const isInvestmentCardCategory = categoryId === CATEGORY_IDS.yatirimBul;
  const isInvestorCardCategory = categoryId === CATEGORY_IDS.yatirimYap;
  const investmentPreviewData = useMemo(
    () =>
      isInvestmentCardCategory
        ? buildInvestmentCardData({
            context: buildInvestmentContext({
              title: core.title,
              city: core.city,
              customFields: mergedCustomFields,
            }),
            longDescription: core.longDescription,
            shortDescription: core.shortDescription,
            storedAnalysis: mergedCustomFields.investmentAiAnalysis,
          })
        : null,
    [
      core.city,
      core.longDescription,
      core.shortDescription,
      core.title,
      isInvestmentCardCategory,
      mergedCustomFields,
    ],
  );
  const investorPreviewData = useMemo(
    () =>
      isInvestorCardCategory
        ? buildInvestorCardData({
            context: buildInvestorCriteriaContext({
              title: core.title,
              customFields: mergedCustomFields,
            }),
            longDescription: core.longDescription,
            shortDescription: core.shortDescription,
            storedAnalysis: mergedCustomFields.investorAiAnalysis,
          })
        : null,
    [
      core.longDescription,
      core.shortDescription,
      core.title,
      isInvestorCardCategory,
      mergedCustomFields,
    ],
  );
  const careerPreviewData = useMemo(() => {
    if (!isCareerCardCategory) return null;
    const nameCandidate =
      typeof mergedCustomFields.fullName === 'string' &&
      mergedCustomFields.fullName.trim()
        ? mergedCustomFields.fullName.trim()
        : user?.displayName;
    return buildCareerCardPreviewData(
      categoryId,
      mergedCustomFields,
      core.longDescription,
      nameCandidate,
    );
  }, [categoryId, core.longDescription, isCareerCardCategory, mergedCustomFields, user?.displayName]);

  const stepCustomKeys = useMemo(
    () => resolveStepCustomFields(currentStep, allFieldKeys),
    [currentStep, allFieldKeys],
  );
  const visibleStepCustomKeys = useMemo(() => {
    let keys = stepCustomKeys;
    if (categoryId === CATEGORY_IDS.yatirimBul) {
      keys = filterVisibleSeekingCustomFields(stepCustomKeys, {
        customFields: mergedCustomFields,
        title: core.title,
        revealProductName: showDistinctProductName,
        revealUseOfFundsDetail: showUseOfFundsDetail,
      });
    }

    // Filter out inactive conditional 'Other' fields so they don't consume empty grid columns
    return keys.filter((key) => {
      if (
        key === 'preferredDistrictOther' &&
        !isManualCareerOption(mergedCustomFields.preferredDistrict)
      ) {
        return false;
      }
      if (
        key === 'desiredRoleOther' &&
        !isManualCareerOption(mergedCustomFields.desiredRole)
      ) {
        return false;
      }
      if (
        key === 'educationFieldOther' &&
        !isManualCareerOption(mergedCustomFields.educationField)
      ) {
        return false;
      }
      return true;
    });
  }, [
    categoryId,
    core.title,
    mergedCustomFields,
    showDistinctProductName,
    showUseOfFundsDetail,
    stepCustomKeys,
  ]);
  const leadCustomKeys = useMemo(() => {
    const lead = currentStep.leadCustomFieldKeys ?? [];
    return lead.filter((key) => visibleStepCustomKeys.includes(key));
  }, [currentStep.leadCustomFieldKeys, visibleStepCustomKeys]);
  const restCustomKeys = useMemo(
    () => visibleStepCustomKeys.filter((key) => !leadCustomKeys.includes(key)),
    [visibleStepCustomKeys, leadCustomKeys],
  );
  const isSeekingIdentityStep =
    categoryId === CATEGORY_IDS.yatirimBul && currentStep.id === 'identity';
  const isCareerConversationalStep =
    (categoryId === CATEGORY_IDS.isBul || categoryId === CATEGORY_IDS.iseAl) &&
    isFormStep &&
    !isPackageStep &&
    !isPublishStep &&
    !isPreviewStep &&
    !isKvkkStep;
  const hasSpecialCareerEditor = Boolean(
    currentStep.cv ||
      currentStep.experienceEditor ||
      currentStep.careerSkillsEditor ||
      currentStep.careerEducationEditor ||
      currentStep.careerPreferenceEditor ||
      currentStep.hireRoleNeedsEditor,
  );
  const isUniversalConversationalStep =
    isFormStep &&
    !isSeekingIdentityStep &&
    !isCareerConversationalStep &&
    !hasSpecialCareerEditor &&
    !isPackageStep &&
    !isPublishStep &&
    !isPreviewStep &&
    !isKvkkStep;
  const isPackageAndPublishCombined = isPackageStep && isPublishStep;
  const isPublishContactComplete = Boolean(
    contactPhone &&
      contactPhone.replace(/\D/g, '').length >= 10 &&
      contactEmail &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim()),
  );
  const isPublishAllReady =
    isPublishContactComplete && validatePublishConsents(publishConsents);
  const isStandalonePackageStep = isPackageStep && !isPublishStep;
  const isStandalonePublishStep = isPublishStep && !isPackageStep;
  const usesConversationalLayout =
    isSeekingIdentityStep ||
    isCareerConversationalStep ||
    isUniversalConversationalStep ||
    isPackageAndPublishCombined ||
    isStandalonePackageStep ||
    isStandalonePublishStep;
  const isSeekingIdentityAllComplete =
    Boolean(core.title?.trim() && core.title.trim().length >= 3) &&
    Boolean(String(mergedCustomFields.productName ?? '').trim().length >= 2) &&
    Boolean(String(mergedCustomFields.sector ?? '').trim()) &&
    Boolean(String(mergedCustomFields.foundedYear ?? '').trim().length >= 4) &&
    Boolean(String(mergedCustomFields.productStatus ?? '').trim()) &&
    Boolean(core.city?.trim()) &&
    Boolean(core.district?.trim()) &&
    Boolean(Array.isArray(mergedCustomFields.businessModel) && mergedCustomFields.businessModel.length > 0) &&
    Boolean(Array.isArray(mergedCustomFields.targetCustomer) && mergedCustomFields.targetCustomer.length > 0) &&
    Boolean(String(mergedCustomFields.problem ?? '').trim()) &&
    Boolean(String(mergedCustomFields.solution ?? '').trim()) &&
    Boolean(String(mergedCustomFields.differentiation ?? '').trim());
  const isSeekingFundingStep =
    categoryId === CATEGORY_IDS.yatirimBul && currentStep.id === 'funding';

  const { clearDraft, restoreDraft, peekDraftMeta } = useListingFormAutosave({
    storageKey,
    values: formValues,
    enabled: autosaveEnabled,
    onSaved: setLastAutoSaved,
  });

  useEffect(() => {
    // For new listings, always start fresh - clear any saved draft
    if (isNewListing) {
      try {
        localStorage.removeItem(storageKey);
        setRestoredDraft(true);
        setCore(defaults.core);
        setCustomFields(defaults.customFields);
      } catch {
        // ignore
      }
      return;
    }

    if (restoredDraft || initialValues) return;

    const meta = peekDraftMeta();
    if (!meta) {
      setRestoredDraft(true);
      return;
    }

    const draft = restoreDraft();
    if (!draft) {
      setRestoredDraft(true);
      return;
    }
    setCore({
      ...defaults.core,
      ...draft.core,
      longDescription:
        categoryId === CATEGORY_IDS.isBul || categoryId === CATEGORY_IDS.iseAl
          ? stripCareerContactFluff(draft.core?.longDescription)
          : (draft.core?.longDescription ?? defaults.core.longDescription),
    });

    // CV IMPORT HAS HIGHER PRIORITY THAN SAVED DRAFT
    if (!isCvApplied) {
      console.log(`[CV-TRACE ${nextCvTraceSeq()}] [CV-SCHEMA-EFFECT]`, {
        effect: 'restoreDraft',
        dependencies: ['listingType.fieldSchema', 'isCvApplied', 'restoredDraft'],
        customFieldsBefore: {
          fullName: customFields.fullName,
          desiredRole: customFields.desiredRole,
          primarySector: customFields.primarySector,
        },
        draftCustomFields: {
          fullName: draft.customFields?.fullName,
          desiredRole: draft.customFields?.desiredRole,
          primarySector: draft.customFields?.primarySector,
        },
      });
      mutateCustomFields(
        mergeCustomFieldDefaults(listingType.fieldSchema, draft.customFields),
        'restoreDraft:useEffect',
      );
    }

    setShowDistinctProductName(
      hasDistinctProductName(draft.core?.title, draft.customFields?.productName),
    );
    setShowUseOfFundsDetail(Boolean(String(draft.customFields?.useOfFundsDetail ?? '').trim()));
    setTags(draft.tags);
    setImages(draft.images);
    setCvUrl(draft.cvUrl ?? null);
    setKvkkConsents(draft.kvkkConsents ?? { ...EMPTY_KVKK_CONSENTS });
    setPublishConsents(draft.publishConsents ?? { ...EMPTY_PUBLISH_CONSENTS });
    if (draft.contactPhone) setContactPhone(draft.contactPhone);
    setPackageSelection(
      draft.packageSelection ?? defaultPackageSelectionFor(categoryId),
    );
    setRestoredDraft(true);
    toast.message('Kaydedilmiş taslak geri yüklendi.');
  }, [
    initialValues,
    listingId,
    listingType.fieldSchema,
    restoreDraft,
    peekDraftMeta,
    restoredDraft,
    defaults.core,
    categoryId,
    isCvApplied,
    mutateCustomFields,
  ]);

  useEffect(() => {
    mutateCustomFields((prev) => {
      const merged = mergeCustomFieldDefaults(listingType.fieldSchema, prev);
      let changed = false;
      const prevKeys = Object.keys(prev);
      const mergedKeys = Object.keys(merged);
      if (prevKeys.length !== mergedKeys.length) {
        changed = true;
      } else {
        for (const k of mergedKeys) {
          if (prev[k] !== merged[k]) {
            changed = true;
            break;
          }
        }
      }
      return changed ? merged : prev;
    }, 'schemaEffect:useEffect');
  }, [listingType.fieldSchema, isCvApplied, restoredDraft, mutateCustomFields]);

  useEffect(() => {
    const demo = new URLSearchParams(window.location.search).get('demo') === '1';
    setShowSampleFill(process.env.NODE_ENV === 'development' || demo);
  }, []);

  /** Load phone from marketplace + account profile (Google users often only have account). */
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void (async () => {
      try {
        const phone = await resolvePublishContactPhone(userId as UserId);
        if (cancelled) return;
        if (phone) {
          setContactPhone((prev) => (prev && prev.trim() ? prev : phone));
          void syncMarketplaceProfilePhone(userId as UserId, phone).catch(() => {
            /* best-effort sync for publish gate */
          });
        }
      } catch {
        /* profile optional during draft */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  /** Load whether this category still has a free listing slot for the user. */
  useEffect(() => {
    if (!userId || isPaidPublishCategory(categoryId)) {
      setCategoryFreeAvailable(true);
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const free = await getListingPackageService().hasCategoryFreeSlot(
          userId as UserId,
          categoryId,
          listingId,
        );
        if (cancelled) return;
        setCategoryFreeAvailable(free);
        if (!free) {
          setPackageSelection((prev) =>
            prev.simulationStatus === 'ready' && !prev.publishFeePaid && prev.placements.length === 0
              ? { ...DEFAULT_PAID_PUBLISH_PACKAGE_SELECTION, placements: prev.placements }
              : prev,
          );
        }
      } catch {
        if (!cancelled) setCategoryFreeAvailable(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, categoryId, listingId]);

  const setCustomField = useCallback((key: string, value: unknown) => {
    const traceId = nextCvTraceSeq();
    const field = fieldByKey.get(key);
    let nextValue = value;
    if (field?.type === 'enum' && field.options?.length && value != null && value !== '') {
      nextValue = resolveEnumOption(value, field.options) ?? value;
    }
    if (field?.type === 'multi-enum') {
      if (Array.isArray(value)) {
        nextValue = value.map(String).filter(Boolean);
      } else if (typeof value === 'string') {
        const trimmed = value.trim();
        nextValue = trimmed ? trimmed.split(',').map((s) => s.trim()).filter(Boolean) : [];
      } else {
        nextValue = [];
      }
    }

    console.log(`[CV-TRACE ${traceId}] [CV-SET-CUSTOM-FIELD]`, {
      sequence: traceId,
      field: key,
      previous: customFields[key],
      next: nextValue,
      source: 'setCustomField',
      timestamp: new Date().toISOString(),
      cvImportCompleted: isCvApplied,
      draftRestored: restoredDraft,
    });

    mutateCustomFields((prev) => ({ ...prev, [key]: nextValue }), `setCustomField:${key}`);
    setFieldErrors((prev) => {
      if (!prev[key] && !prev[`customFields.${key}`]) return prev;
      const next = { ...prev };
      delete next[key];
      delete next[`customFields.${key}`];
      return next;
    });
  }, [fieldByKey, isCvApplied, restoredDraft, customFields, mutateCustomFields]);

  const handleCustomFieldChange = useCallback(
    (key: string, value: unknown) => {
      if (key === 'fullName' || key === 'desiredRole' || key === 'primarySector') {
        console.log(`[CV-STATE-TRACE ${nextCvTraceSeq()}]`, {
          field: key,
          previousValue: customFields[key],
          nextValue: value,
          source: 'handleCustomFieldChange',
          function: 'handleCustomFieldChange',
          reason: 'user_or_cv_change_event',
          timestamp: new Date().toISOString(),
          cvImportCompleted: isCvApplied,
          draftRestored: restoredDraft,
          currentSector: (customFields.primarySector as string) || (customFields.sector as string) || '',
        });
      }
      setCustomField(key, value);
      if (key === 'preferredCity') {
        setCustomField('preferredDistrict', '');
        setCustomField('preferredDistrictOther', '');
      }
      if (key === 'residenceCity') {
        setCustomField('residenceDistrict', '');
      }
      if (key === 'preferredDistrict' && value !== 'Diğer') {
        setCustomField('preferredDistrictOther', '');
      }
      if (key === 'district' && value !== 'Diğer') {
        setCustomField('districtOther', '');
      }
      if (key === 'desiredRole') {
        if (!isManualCareerOption(value)) {
          setCustomField('desiredRoleOther', '');
          const valStr = String(value || '');
          if (valStr && !mergedCustomFields.primarySector) {
            const possibleSectors = getSectorsForPosition(valStr);
            if (possibleSectors && possibleSectors.length > 0) {
              setCustomField('primarySector', possibleSectors[0]);
            }
          }
        }
      }
      if (key === 'desiredRole' || key === 'primarySector') {
        const nextSector = key === 'primarySector' ? String(value || '') : String(mergedCustomFields.primarySector || '');
        const nextRole = key === 'desiredRole' ? String(value || '') : String(mergedCustomFields.desiredRole || '');
        if (nextSector || nextRole) {
          const autoEdu = inferEducationLevel(nextSector, nextRole);
          if (autoEdu) {
            setCustomField('educationLevel', autoEdu);
          }
        }
      }
      if (key === 'primarySector') {
        const newSector = String(value || '');
        const currentRole = String(mergedCustomFields.desiredRole || '');
        if (currentRole && !isManualCareerOption(currentRole)) {
          const allowedRoles = getPositionsForSector(newSector);
          const allTaxonomy = getAllTaxonomyPositions();
          if (!allowedRoles.includes(currentRole) && !allTaxonomy.includes(currentRole)) {
            setCustomField('desiredRole', '');
            setCustomField('desiredRoleOther', '');
          }
        }
      }
      if (key === 'positionTitle' && value !== 'Diğer') {
        setCustomField('positionTitleOther', '');
      }
      if (key === 'preferredSectors' && Array.isArray(value)
        && !value.map(String).some((item) => isManualCareerOption(item))) {
        setCustomField('sectorOther', '');
      }
      if (key === 'preferredRoles' && Array.isArray(value)
        && !value.map(String).some((item) => isManualCareerOption(item))) {
        setCustomField('preferredRolesOther', '');
      }
      if (key === 'preferredBusinessTypes') {
        const nextTypes = Array.isArray(value) ? value.map(String) : [];
        if (!nextTypes.includes('Diğer')) {
          setCustomField('preferredBusinessTypesOther', '');
        }
        const currentSectors = Array.isArray(mergedCustomFields.preferredSectors)
          ? mergedCustomFields.preferredSectors.map(String)
          : [];
        if (currentSectors.length > 0) {
          const { prunedSectors, removedSectors } = pruneUnsupportedSectors(currentSectors, nextTypes);
          if (removedSectors.length > 0) {
            setCustomField('preferredSectors', prunedSectors);
            setSectorsPrunedNotice(true);
          }
        }
      }
      if (key === 'businessType') {
        if (value !== 'Diğer') {
          setCustomField('businessTypeOther', '');
        }
        const suggestedSector = getPrimarySectorForBusinessType(String(value || ''));
        if (suggestedSector) {
          setCustomField('sector', suggestedSector);
        }
      }
      if (key === 'franchiseModel') {
        const suggestedSector = getPrimarySectorForFranchiseModel(String(value || ''));
        if (suggestedSector) {
          setCustomField('sector', suggestedSector);
        }
      }
      if (categoryId === CATEGORY_IDS.yatirimBul) {
        const extras = seekingFieldChangeExtras(key, value, {
          ...customFields,
          [key]: value,
        });
        for (const [extraKey, extraValue] of Object.entries(extras)) {
          setCustomField(extraKey, extraValue);
        }
      } else {
        const reconciled = reconcileCategoryFieldConsistency(categoryId, key, {
          ...customFields,
          [key]: value,
        });
        for (const [extraKey, extraValue] of Object.entries(reconciled)) {
          setCustomField(extraKey, extraValue);
        }
      }
    },
    [categoryId, setCustomField, mergedCustomFields.preferredSectors, mergedCustomFields.primarySector, mergedCustomFields.desiredRole, customFields, isCvApplied, restoredDraft],
  );

  const handleApplyCvDraft = useCallback(
    (draft?: CvProfileDraftResult | null) => {
      const activeDraft = draft || pendingCvDraft;
      if (!activeDraft) return;
      const correlationId = activeCorrelationIdRef.current || 'apply_' + Math.random().toString(36).slice(2, 8);

      console.log(`[CV-STATE-TRACE ${nextCvTraceSeq()}] handleApplyCvDraft INPUT`, {
        correlationId,
        timestamp: new Date().toISOString(),
        fullName: activeDraft?.formValues?.fullName,
        primarySector: activeDraft?.formValues?.primarySector,
        desiredRole: activeDraft?.formValues?.desiredRole,
        experienceCount: activeDraft?.formValues?.experiences?.length,
        currentCustomFields: {
          fullName: customFields.fullName,
          primarySector: customFields.primarySector,
          desiredRole: customFields.desiredRole,
          experiencesLength: (customFields.experiences as any[])?.length,
        },
      });

      const { nextCustomFields, nextCoreFields, appliedKeys } = buildHydratedCustomFieldsFromCvDraft(
        activeDraft,
        customFields,
        listingType.fieldSchema,
      );

      console.log(`[CV-STATE-TRACE ${nextCvTraceSeq()}] nextCustomFields BEFORE SET`, {
        correlationId,
        timestamp: new Date().toISOString(),
        fullName: nextCustomFields.fullName,
        primarySector: nextCustomFields.primarySector,
        desiredRole: nextCustomFields.desiredRole,
        experienceLevel: nextCustomFields.experienceLevel,
        residenceCity: nextCustomFields.residenceCity,
        residenceDistrict: nextCustomFields.residenceDistrict,
        experiencesLength: (nextCustomFields.experiences as any[])?.length,
        educationHistoryLength: (nextCustomFields.educationHistory as any[])?.length,
        cvFileName: nextCustomFields.cvFileName,
        appliedKeys,
      });

      // Log [CV-STATE-TRACE] for each primary hydrated field
      for (const trackKey of ['fullName', 'desiredRole', 'primarySector'] as const) {
        console.log(`[CV-STATE-TRACE ${nextCvTraceSeq()}]`, {
          field: trackKey,
          previousValue: customFields[trackKey],
          nextValue: nextCustomFields[trackKey],
          source: 'handleApplyCvDraft',
          function: 'buildHydratedCustomFieldsFromCvDraft -> handleApplyCvDraft',
          reason: 'cv_hydration_apply',
          timestamp: new Date().toISOString(),
          cvImportCompleted: true,
          draftRestored: restoredDraft,
          currentSector: (nextCustomFields.primarySector as string) || '',
        });
      }

      mutateCustomFields(nextCustomFields, 'handleApplyCvDraft');
      if (Object.keys(nextCoreFields).length > 0) {
        setCore((prev) => ({
          ...prev,
          ...(nextCoreFields as Partial<typeof prev>),
          city: typeof nextCoreFields.city === 'string' ? nextCoreFields.city : prev.city,
          location: typeof nextCoreFields.location === 'string' ? nextCoreFields.location : prev.location,
          longDescription: typeof nextCoreFields.longDescription === 'string' ? nextCoreFields.longDescription : prev.longDescription,
          shortDescription: typeof nextCoreFields.shortDescription === 'string' ? nextCoreFields.shortDescription : prev.shortDescription,
        }));
      }

      setCvFilledKeys(new Set(appliedKeys));
      setIsCvApplied(true);
      setIsManualCvMode(false);
      toast.success('✨ CV bilgileri adımlara başarıyla aktarıldı.');
    },
    [pendingCvDraft, customFields, listingType.fieldSchema, restoredDraft, mutateCustomFields],
  );

  const handleCvDraftAnalyzed = useCallback(
    (draft: CvProfileDraftResult) => {
      const correlationId = activeCorrelationIdRef.current || 'analyzed_' + Math.random().toString(36).slice(2, 8);
      const fv = draft.formValues;
      const expCount = fv.experiences?.length ?? 0;
      const eduCount = (fv.educationHistory?.length ?? 0) || (fv.educationLevel ? 1 : 0);
      const langCount = fv.languages ? fv.languages.split(',').length : 0;
      const skillCount =
        (fv.professionalSkillsList?.length ?? 0) +
        (fv.technicalSkillsList?.length ?? 0) +
        (fv.toolsList?.length ?? 0);
      const loc = fv.residenceCity
        ? `${fv.residenceCity}${fv.residenceDistrict ? ` / ${fv.residenceDistrict}` : ''}`
        : undefined;

      console.log(`[CV-STATE-TRACE ${nextCvTraceSeq()}] handleCvDraftAnalyzed INPUT`, {
        correlationId,
        timestamp: new Date().toISOString(),
        fullName: fv.fullName,
        primarySector: fv.primarySector,
        desiredRole: fv.desiredRole,
        experienceLevel: fv.experienceLevel,
        residenceCity: fv.residenceCity,
        residenceDistrict: fv.residenceDistrict,
        experienceCount: expCount,
        educationCount: eduCount,
        skillCount,
        cvFileName: fv.cvFileName,
      });

      setPendingCvDraft(draft);
      setIsCvApplied(true);
      setIsManualCvMode(false);
      setCvDraftInfo({
        fileName: fv.cvFileName,
        experienceCount: expCount,
        educationCount: eduCount,
        languageCount: langCount,
        skillCount,
        location: loc,
      });

      // Automatically apply draft directly to form state without requiring extra clicks!
      handleApplyCvDraft(draft);
    },
    [handleApplyCvDraft],
  );

  const handleUploadCvFile = useCallback(
    async (file: File) => {
      const validExtensions = ['.pdf', '.docx', '.txt'];
      const hasValidExt = validExtensions.some((ext) => file.name.toLowerCase().endsWith(ext));

      if (!hasValidExt) {
        toast.error('Lütfen geçerli bir PDF veya DOCX dosyası yükleyin.');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error('Dosya boyutu 5 MB sınırını aşıyor.');
        return;
      }

      const correlationId = 'req_' + Math.random().toString(36).slice(2, 9) + '_' + Date.now();
      activeCorrelationIdRef.current = correlationId;

      try {
        console.log('[CV FORENSIC STORAGE BEFORE]', {
          correlationId,
          timestamp: new Date().toISOString(),
          storageValue: typeof window !== 'undefined' ? localStorage.getItem(storageKey) : null,
        });
      } catch {
        // ignore
      }

      console.log('[CV DEBUG] 1. handleUploadCvFile start', {
        correlationId,
        timestamp: new Date().toISOString(),
        fileName: file.name,
        fileSize: file.size,
      });

      setIsUploadingCv(true);

      // Clean old CV transient state on new upload start
      setCvDraftInfo(null);
      setPendingCvDraft(null);
      setIsCvApplied(false);
      setCvFilledKeys(new Set());

      const formData = new FormData();
      formData.append('file', file);

      try {
        const response = await fetch('/api/career/cv/analyze', {
          method: 'POST',
          body: formData,
        });

        const data = await response.json();
        const fv = data.draft?.formValues || data.data?.formValues;

        console.log(`[CV-STATE-TRACE ${nextCvTraceSeq()}] API RESPONSE`, {
          correlationId,
          timestamp: new Date().toISOString(),
          status: response.status,
          success: data.success,
          fullName: fv?.fullName,
          primarySector: fv?.primarySector,
          desiredRole: fv?.desiredRole,
          experienceLevel: fv?.experienceLevel,
          residenceCity: fv?.residenceCity,
          residenceDistrict: fv?.residenceDistrict,
          experienceCount: fv?.experiences?.length,
          skillCount: (fv?.professionalSkillsList?.length ?? 0) + (fv?.technicalSkillsList?.length ?? 0),
          cvFileName: fv?.cvFileName,
        });

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'CV analizi sırasında bir hata oluştu.');
        }

        const draft = (data.draft || data.data) as CvProfileDraftResult;
        handleCvDraftAnalyzed(draft);

        try {
          console.log('[CV FORENSIC STORAGE AFTER]', {
            correlationId,
            timestamp: new Date().toISOString(),
            storageValue: typeof window !== 'undefined' ? localStorage.getItem(storageKey) : null,
          });
        } catch {
          // ignore
        }

        toast.success('✨ CV başarıyla analiz edildi!');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'CV analiz edilemedi.';
        console.error('[CV DEBUG] API ERROR', err);
        toast.error(msg, {
          description: 'Dilerseniz formu manuel doldurarak devam edebilirsiniz.',
        });
      } finally {
        setIsUploadingCv(false);
      }
    },
    [handleCvDraftAnalyzed, storageKey],
  );

  const handleRemoveCv = useCallback(() => {
    setCvDraftInfo(null);
    setPendingCvDraft(null);
    setIsCvApplied(false);
    mutateCustomFields((prev) => {
      const next = { ...prev };
      delete next.cvFileName;
      delete next.cvDocumentId;
      delete next.cvUploadedAt;
      delete next.experiences;
      delete next.educationHistory;
      delete next.languages;
      delete next.professionalSkills;
      delete next.professionalSkillsList;
      delete next.technicalSkills;
      delete next.technicalSkillsList;
      delete next.tools;
      delete next.toolsList;
      delete next.certificates;
      delete next.candidateTraits;
      return next;
    }, 'handleRemoveCv');
    setCvFilledKeys(new Set());
    toast.info('CV kaldırıldı. Formu manuel doldurarak devam edebilirsiniz.');
  }, [mutateCustomFields]);

  const handleCoreChange = useCallback((next: CoreListingFieldsInput) => {
    setCore((prev) => {
      if (next.longDescription !== prev.longDescription) {
        userEditedLongDescRef.current = true;
      }
      return next;
    });
    setFieldErrors((prev) => {
      const nextErrors = { ...prev };
      for (const key of Object.keys(nextErrors)) {
        if (
          key.startsWith('core.')
          || ['title', 'shortDescription', 'longDescription', 'city', 'remotePolicy'].includes(key)
        ) {
          delete nextErrors[key];
        }
      }
      return nextErrors;
    });

    // Smart Intent Auto-matching from Title:
    const newTitle = next.title?.trim() || '';
    if (newTitle.length >= 3) {
      if (categoryId === CATEGORY_IDS.hizmetler) {
        const matchedCategory = detectBestServiceCategory(newTitle);
        if (matchedCategory && (!customFields.serviceCategory || customFields.serviceCategory === '')) {
          setCustomField('serviceCategory', matchedCategory);
        }
      }
    }
  }, [categoryId, customFields.serviceCategory, setCustomField]);

  function goToStep(index: number, reason: string) {
    const currentStepIndex = stepIndex;
    const isNewListing = !listingId;
    
    // For new listings, reset form state when changing steps to keep templates clean
    if (isNewListing && currentStepIndex !== index) {
      setCore(defaults.core);
      setCustomFields(defaults.customFields);
    }
    
    const fromDef = steps[currentStepIndex];
    const clamped = Math.max(0, Math.min(index, steps.length - 1));

    if (fromDef?.preview) {
      const packageIndex = currentStepIndex + 1;
      const allowedForward =
        clamped === packageIndex
        && steps[packageIndex]?.package
        && reason === 'goNext:previewToPackage';
      const allowedBack = clamped === currentStepIndex - 1 && reason === 'goBack';
      const allowedValidationFix = reason.startsWith('validate') && clamped < currentStepIndex;
      if (!allowedForward && !allowedBack && !allowedValidationFix) {
        console.warn('[ListingForm] goToStep blocked from preview — only next package or goBack', {
          from: currentStepIndex,
          to: clamped,
          packageIndex,
          reason,
        });
        return;
      }
    }

    if (fromDef?.package) {
      const publishIndex = currentStepIndex + 1;
      const allowedForward =
        clamped === publishIndex
        && steps[publishIndex]?.publish
        && reason === 'goNext:packageToPublish';
      const allowedBack = clamped === currentStepIndex - 1 && reason === 'goBack';
      const allowedValidationFix = reason.startsWith('validate') && clamped < currentStepIndex;
      if (!allowedForward && !allowedBack && !allowedValidationFix) {
        console.warn('[ListingForm] goToStep blocked from package — only next publish or goBack', {
          from: currentStepIndex,
          to: clamped,
          publishIndex,
          reason,
        });
        return;
      }
    }

    if (fromDef?.publish) {
      if (reason !== 'goBack' && !reason.startsWith('validate')) {
        console.warn('[ListingForm] goToStep blocked from publish step', {
          from: currentStepIndex,
          to: clamped,
          reason,
        });
        return;
      }
    }

    if (clamped === currentStepIndex) {
      console.log('[ListingForm] step unchanged', {
        stepIndex: clamped,
        reason,
        stepId: steps[clamped]?.id,
      });
      return;
    }

    console.log('[ListingForm] step change', {
      from: currentStepIndex,
      to: clamped,
      reason,
      fromStepId: steps[currentStepIndex]?.id,
      toStepId: steps[clamped]?.id,
    });
    setStepIndex(clamped);
  }

  function validateCurrentStep(): boolean {
    if (isPreviewStep || isPublishStep) {
      console.log('[ListingForm] validateCurrentStep: skipped on preview/publish step', {
        stepIndex,
        stepId: currentStep?.id,
      });
      return true;
    }

    if (isPackageStep) {
      const paidPublish = isPaidPublishCategory(categoryId);
      const requiresStandardFee = !paidPublish && !categoryFreeAvailable;
      const publishPaid = Boolean(
        packageSelection.publishFeePaid || packageSelection.franchisePublishPaid,
      );
      if (packageSelection.simulationStatus !== 'ready') {
        setFieldErrors({
          packageSelection: paidPublish || requiresStandardFee
            ? 'Yayın paketi ödemesini tamamlayın.'
            : packageSelection.placements.length > 0
              ? 'Ücretli paket seçtiniz. Devam etmeden önce ödemeyi tamamlayın.'
              : 'Paket seçimini tamamlayın.',
        });
        toast.error(
          paidPublish || requiresStandardFee
            ? 'Devam etmeden önce yayın paketini tamamlayın.'
            : packageSelection.placements.length > 0
              ? 'Devam etmeden önce ödemeyi tamamlayın.'
              : 'Lütfen bir paket seçin.',
        );
        return false;
      }
      if ((paidPublish || requiresStandardFee) && !publishPaid) {
        setFieldErrors({
          packageSelection: requiresStandardFee
            ? `Bu kategoride ücretsiz hakkınız yok. Ek ilan ${STANDARD_REPUBLISH_CONFIG.priceCents / 100} TL.`
            : 'Yayın paketi ödemesini tamamlayın.',
        });
        toast.error(
          requiresStandardFee
            ? `Ek ilan için ${STANDARD_REPUBLISH_CONFIG.priceCents / 100} TL ödeme gerekli.`
            : 'Devam etmeden önce yayın paketi ödemesini tamamlayın.',
        );
        return false;
      }
      setFieldErrors({});
      return true;
    }

    if (isCvStep && categoryId !== CATEGORY_IDS.isBul) {
      if (!cvUrl) {
        setFieldErrors({ cvUrl: 'Özgeçmiş yüklemeniz gerekmektedir.' });
        toast.error('Lütfen özgeçmişinizi yükleyin.');
        return false;
      }
      setFieldErrors({});
      return true;
    }

    if (isExperienceStep) {
      const experiences = parseCareerExperiences(mergedCustomFields.experiences);
      const expError = validateCareerExperiences(experiences);
      if (expError) {
        setFieldErrors({ experiences: expError });
        toast.error(expError);
        return false;
      }
      setCustomField('experiences', experiences);
      setFieldErrors({});
      return true;
    }

    if (isHireRoleNeedsStep || isCareerSkillsStep) {
      const combinedErrors: Record<string, string> = {};
      const materializedPatch: Record<string, unknown> = {};

      if (isHireRoleNeedsStep) {
        const hireErrors = validateHireRoleNeedsStep(mergedCustomFields);
        if (Object.keys(hireErrors).length > 0) {
          Object.assign(combinedErrors, hireErrors);
        } else {
          Object.assign(materializedPatch, materializeHireRoleNeedsFields(mergedCustomFields));
        }
      }

      if (isCareerSkillsStep) {
        const skillErrors = validateCareerSkillsStep(mergedCustomFields);
        if (Object.keys(skillErrors).length > 0) {
          Object.assign(combinedErrors, skillErrors);
        } else {
          Object.assign(materializedPatch, materializeCareerSkillsFields(mergedCustomFields));
        }
      }

      if (Object.keys(combinedErrors).length > 0) {
        setFieldErrors(combinedErrors);
        toast.error(Object.values(combinedErrors)[0] ?? 'Lütfen ilgili alanları kontrol edin.');
        return false;
      }

      if (Object.keys(materializedPatch).length > 0) {
        mutateCustomFields((prev) => ({ ...prev, ...materializedPatch }), 'validateStep:careerRoleAndSkills');
      }
      setFieldErrors({});
      return true;
    }

    if (isCareerEducationStep) {
      const educationErrors = validateCareerEducationStep(mergedCustomFields);
      if (!String(mergedCustomFields.educationLevel ?? '').trim()) {
        educationErrors.educationLevel = 'Eğitim seviyesi seçilmelidir.';
      }
      if (Object.keys(educationErrors).length > 0) {
        setFieldErrors(educationErrors);
        toast.error(Object.values(educationErrors)[0] ?? 'Eğitim / dil alanlarını kontrol edin.');
        return false;
      }
      const materialized = materializeCareerEducationFields(mergedCustomFields);
      mutateCustomFields((prev) => ({ ...prev, ...materialized }), 'validateStep:careerEducation');
      setFieldErrors({});
      return true;
    }

    let stepCustomFieldsForValidation = mergedCustomFields;

    if (isCareerPreferenceStep) {
      const effectiveFields = { ...mergedCustomFields };
      const prefPatch: Record<string, unknown> = {};
      const hasPrefSectors =
        Array.isArray(effectiveFields.preferredSectors) &&
        effectiveFields.preferredSectors.filter((v) => String(v ?? '').trim()).length > 0;
      if (!hasPrefSectors && String(effectiveFields.primarySector ?? '').trim()) {
        const primary = String(effectiveFields.primarySector).trim();
        effectiveFields.preferredSectors = [primary];
        prefPatch.preferredSectors = [primary];
      }
      const hasPrefRoles =
        Array.isArray(effectiveFields.preferredRoles) &&
        effectiveFields.preferredRoles.filter((v) => String(v ?? '').trim()).length > 0;
      if (!hasPrefRoles && String(effectiveFields.desiredRole ?? '').trim()) {
        const role = String(effectiveFields.desiredRole).trim();
        effectiveFields.preferredRoles = [role];
        prefPatch.preferredRoles = [role];
      }
      const hasPrefCity = Boolean(
        Array.isArray(effectiveFields.preferredCity)
          ? effectiveFields.preferredCity.length > 0
          : String(effectiveFields.preferredCity ?? '').trim(),
      );
      if (!hasPrefCity) {
        const isRemotePref = /uzaktan|remote/i.test(String(effectiveFields.workplacePreference ?? ''));
        const fallbackCity = isRemotePref
          ? 'Belirtilmedi'
          : String(effectiveFields.residenceCity ?? '').trim();
        if (fallbackCity) {
          effectiveFields.preferredCity = fallbackCity;
          prefPatch.preferredCity = fallbackCity;
        }
      }
      if (Object.keys(prefPatch).length > 0) {
        mutateCustomFields((prev) => ({ ...prev, ...prefPatch }), 'validateStep:careerPrefAutofill');
      }
      stepCustomFieldsForValidation = effectiveFields;
      const preferenceErrors = validateCareerPreferencesStep(effectiveFields);
      if (Object.keys(preferenceErrors).length > 0) {
        setFieldErrors(preferenceErrors);
        toast.error(Object.values(preferenceErrors)[0] ?? 'Kariyer tercihlerini kontrol edin.');
        return false;
      }
    }

    if (isFounderPartnershipTypeStep) {
      setFieldErrors({});
      return true;
    }

    if (categoryId === CATEGORY_IDS.yatirimBul && currentStep.coreFields?.includes('city')) {
      if (!String(core.city ?? '').trim()) {
        setFieldErrors({ city: 'Girişiminizin şehrini seçin.' });
        toast.error('Girişiminizin şehrini seçin.');
        return false;
      }
    }

    if (categoryId === CATEGORY_IDS.yatirimBul && stepCustomKeys.includes('investmentAmount')) {
      const fundingErrors = validateInvestmentFundingFields(mergedCustomFields);
      if (Object.keys(fundingErrors).length > 0) {
        setFieldErrors(fundingErrors);
        toast.error(Object.values(fundingErrors)[0] ?? 'Yatırım tutarını kontrol edin.');
        return false;
      }
    }

    if (categoryId === CATEGORY_IDS.yatirimYap && stepCustomKeys.includes('investmentAmount')) {
      const ticketErrors = validateInvestorTicketFields(mergedCustomFields);
      if (Object.keys(ticketErrors).length > 0) {
        setFieldErrors(ticketErrors);
        toast.error(Object.values(ticketErrors)[0] ?? 'Yatırım biletini kontrol edin.');
        return false;
      }
    }

    if (isKvkkStep) {
      if (!validatePublishConsents(publishConsents)) {
        setFieldErrors({
          publishConsents: 'Tüm yayın onay kutularını işaretlemeniz gerekmektedir.',
        });
        toast.error('Lütfen tüm yayın onaylarını tamamlayın.');
        return false;
      }
      if (!contactPhone?.trim()) {
        setFieldErrors({
          contactPhone: 'Yayınlamak için telefon numarası gerekli. Aşağıdan ekleyin.',
        });
        toast.error('Telefon ekleyin — Google ile kayıt olsanız bile yayın için zorunlu.');
        return false;
      }
      if (userId && contactPhone.trim()) {
        void syncMarketplaceProfilePhone(userId as UserId, contactPhone.trim()).catch(() => undefined);
      }
      setFieldErrors({});
      return true;
    }

    if (
      (categoryId === CATEGORY_IDS.isBul || categoryId === CATEGORY_IDS.iseAl)
      && currentStep.coreFields?.includes('longDescription')
    ) {
      const summary = String(core.longDescription ?? '');
      const violation = findCareerProfileContentViolation(summary);
      if (violation) {
        setFieldErrors({ longDescription: violation });
        toast.error(violation);
        return false;
      }
    }

    try {
      console.log('[ListingForm:stage] validateCurrentStep', {
        'payload.customFields.stage': mergedCustomFields.stage,
        stepIndex,
        stepId: currentStep.id,
      });

      validateListingFormStep(
        listingType.fieldSchema,
        stepValidationInput(currentStep, visibleStepCustomKeys),
        {
          core: formValues.core,
          customFields: stepCustomFieldsForValidation,
          tags: formValues.tags,
          images: formValues.images,
        },
        'full',
      );

      const otherDetailErrors = collectOtherDetailErrors(stepCustomFieldsForValidation, stepCustomKeys);
      if (Object.keys(otherDetailErrors).length > 0) {
        setFieldErrors(otherDetailErrors);
        scheduleScrollToFirstError(otherDetailErrors);
        toast.error('Lütfen “Diğer” seçimi için açıklama alanını doldurun.');
        return false;
      }

      console.log('[ListingForm] validateCurrentStep: passed', {
        stepIndex,
        stepId: currentStep.id,
      });
      return true;
    } catch (err) {
      if (err instanceof ZodError) {
        const errors = parseZodErrors(err);
        const currentStepOnlyErrors = filterErrorsToCurrentStep(
          errors,
          steps,
          allFieldKeys,
          stepIndex,
        );
        // If step mapping drops everything, still show raw errors on this step.
        const errorsToShow =
          Object.keys(currentStepOnlyErrors).length > 0 ? currentStepOnlyErrors : errors;
        logValidationErrors(
          errors,
          steps,
          allFieldKeys,
          stepIndex,
          listingType.name,
          validationSnapshot,
        );
        console.log('[ListingForm] validateCurrentStep: failed — staying on step', {
          stepIndex,
          stepId: currentStep.id,
          errors,
          currentStepOnlyErrors,
          errorsToShow,
        });
        setFieldErrors(errorsToShow);
        scheduleScrollToFirstError(errorsToShow);
        const firstErrorMsg = Object.values(errorsToShow).find(
          (msg) => typeof msg === 'string' && msg.trim().length > 0,
        );
        toast.error(firstErrorMsg ?? 'Lütfen bu adımdaki zorunlu alanları doldurun.');
      }
      return false;
    }
  }

  function goNext() {
    console.log('[ListingForm] goNext requested', {
      stepIndex,
      stepId: currentStep?.id,
      isPreviewStep,
      isPackageStep,
      isPublishStep,
      isFormStep,
    });

    if (isPreviewStep) {
      const packageIndex = stepIndex + 1;
      if (packageIndex >= steps.length || !steps[packageIndex]?.package) {
        console.error('[ListingForm] goNext: package step must be immediately after preview', {
          stepIndex,
          packageIndex,
        });
        return;
      }
      setFieldErrors({});
      goToStep(packageIndex, 'goNext:previewToPackage');
      return;
    }

    if (isPackageStep && !isPublishStep) {
      if (!validateCurrentStep()) return;
      const publishIndex = stepIndex + 1;
      if (publishIndex >= steps.length || !steps[publishIndex]?.publish) {
        console.error('[ListingForm] goNext: publish step must be immediately after package', {
          stepIndex,
          publishIndex,
        });
        return;
      }
      setFieldErrors({});
      goToStep(publishIndex, 'goNext:packageToPublish');
      return;
    }

    if (isPublishStep) {
      console.log('[ListingForm] goNext ignored — already on final publish step');
      return;
    }

    const nextIndex = stepIndex + 1;
    if (nextIndex >= steps.length) {
      console.log('[ListingForm] goNext ignored — no next step');
      return;
    }

    if (isFormStep) {
      if (isSeekingIdentityStep && !isSeekingIdentityAllComplete) {
        toast.error('Devam etmeden önce tüm zorunlu alanları doldurun.');
        return;
      }
      if (!validateCurrentStep()) return;

      // Smart pre-fill between Step 0 (Basics) and subsequent steps for Job Seekers (isBul)
      if (stepIndex === 0 && categoryId === CATEGORY_IDS.isBul) {
        mutateCustomFields((prev) => {
          const next = { ...prev };
          const exps = parseCareerExperiences(next.experiences);
          // If experiences are empty or single empty row, pre-fill sector and role from basics
          if (
            exps.length === 0 ||
            (exps.length === 1 && !exps[0].company && !exps[0].role)
          ) {
            const firstExp = exps[0] ?? createEmptyCareerExperience();
            next.experiences = [
              {
                ...firstExp,
                sector: firstExp.sector || String(next.primarySector ?? ''),
                role: firstExp.role || String(next.desiredRole ?? ''),
                roleOther: firstExp.roleOther || String(next.desiredRoleOther ?? ''),
                isCurrent: true,
              },
            ];
          }
          // Pre-fill preferredCity ve preferredDistrict from residence if empty
          if (!next.preferredCity && next.residenceCity) {
            next.preferredCity = next.residenceCity;
            if (!next.preferredDistrict && next.residenceDistrict) {
              next.preferredDistrict = next.residenceDistrict;
            }
          }
          // Pre-fill preferredSectors from primarySector if empty
          const hasExistingPrefSectors =
            Array.isArray(next.preferredSectors) && next.preferredSectors.length > 0;
          if (!hasExistingPrefSectors && next.primarySector) {
            next.preferredSectors = [next.primarySector];
          }
          // Pre-fill preferredRoles from desiredRole if empty
          const hasExistingPrefRoles =
            Array.isArray(next.preferredRoles) && next.preferredRoles.length > 0;
          if (!hasExistingPrefRoles && next.desiredRole) {
            next.preferredRoles = [next.desiredRole];
          }
          // Pre-fill educationLevel from sector ve role if empty
          if (!next.educationLevel) {
            next.educationLevel = inferEducationLevel(
              String(next.primarySector ?? next.sector ?? ''),
              String(next.desiredRole ?? next.desiredRoleOther ?? ''),
            );
          }
          return next;
        }, 'goNext:smartPreFill');
      }
    }

    setFieldErrors({});
    goToStep(nextIndex, 'goNext');
  }

  function goBack() {
    setFieldErrors({});
    setPublishErrors([]);
    goToStep(Math.max(stepIndex - 1, 0), 'goBack');
  }

  function buildHandlerValues(): ListingFormValues {
    const role = isManualCareerOption(mergedCustomFields.desiredRole)
      ? String(mergedCustomFields.desiredRoleOther ?? '').trim()
      : String(mergedCustomFields.desiredRole ?? '').trim();
    const level = String(mergedCustomFields.experienceLevel ?? '').trim();
    const preferredCity = String(mergedCustomFields.preferredCity ?? '').trim();

    let customFieldsWithCv = cvUrl
      ? { ...mergedCustomFields, cvUrl, kvkkConsents }
      : { ...mergedCustomFields };

    if (categoryId === CATEGORY_IDS.isBul || categoryId === CATEGORY_IDS.iseAl) {
      customFieldsWithCv = {
        ...customFieldsWithCv,
        ...materializeCareerSkillsFields(customFieldsWithCv),
        ...materializeCareerEducationFields(customFieldsWithCv),
      };
    }
    if (categoryId === CATEGORY_IDS.iseAl) {
      customFieldsWithCv = materializeHireRoleNeedsFields(customFieldsWithCv);
    }
    if (categoryId === CATEGORY_IDS.yatirimBul) {
      customFieldsWithCv = materializeSeekingInvestmentFields({
        customFields: customFieldsWithCv,
        title: core.title,
      });
    }

    const derivedCore =
      categoryId === CATEGORY_IDS.isBul
        ? {
            ...core,
            title: core.title?.trim() || role || 'Kariyer profili',
            shortDescription:
              core.shortDescription?.trim()
              || [role, level].filter(Boolean).join(' · ')
              || 'Anonim kariyer özeti',
            city: core.city || preferredCity || null,
            longDescription: stripCareerContactFluff(core.longDescription),
          }
        : categoryId === CATEGORY_IDS.iseAl
          ? {
              ...core,
              title: core.title?.trim() || role || 'Açık pozisyon',
              shortDescription:
                core.shortDescription?.trim()
                || [role, level].filter(Boolean).join(' · ')
                || 'Açık pozisyon ilanı',
              city: core.city || preferredCity || null,
              longDescription: stripCareerContactFluff(core.longDescription),
            }
          : core;

    const finalCustomFields = {
      ...customFieldsWithCv,
      ...(contactEmail.trim() ? { companyEmail: contactEmail.trim(), contactEmail: contactEmail.trim() } : {}),
    };

    return {
      core: derivedCore,
      customFields: finalCustomFields,
      tags,
      images: [...images]
        .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        .map((img, index) => ({ ...img, sortOrder: index })),
      cvUrl: categoryId === CATEGORY_IDS.isBul ? null : cvUrl,
      kvkkConsents,
      publishConsents,
      contactPhone: contactPhone?.trim() || null,
      packageSelection,
    };
  }

  /** Publish/draft from the final step — validates on publish, never reset wizard step. */
  async function runFinalStepAction(
    mode: 'draft' | 'publish' | 'save',
    handler?: (values: ListingFormValues) => Promise<void>,
  ) {
    if (!handler) return;

    let formData = buildHandlerValues();

    console.log('[ListingForm] runFinalStepAction start', {
      mode,
      stepIndex,
      stepId: currentStep.id,
    });

    if (mode === 'publish') {
      if (packageSelection.simulationStatus !== 'ready') {
        setPublishErrors(['Paket seçimi tamamlanmadı. Lütfen paket adımına dönün.']);
        return;
      }
      if (
        (isPaidPublishCategory(categoryId) || !categoryFreeAvailable) &&
        !(packageSelection.publishFeePaid || packageSelection.franchisePublishPaid)
      ) {
        setPublishErrors([
          !categoryFreeAvailable && !isPaidPublishCategory(categoryId)
            ? `Bu kategoride ücretsiz hakkınız yok. Ek ilan ${STANDARD_REPUBLISH_CONFIG.priceCents / 100} TL — paket adımına dönün.`
            : 'Yayın paketi ödemesi zorunludur. Lütfen paket adımına dönün.',
        ]);
        return;
      }

      const { errors: validationErrors, normalizedCore } = validateListingFormBeforePublish({
        categoryId,
        fieldSchema: listingType.fieldSchema,
        steps,
        allFieldKeys,
        snapshot: validationSnapshot,
        cvUrl,
        kvkkConsents,
        publishConsents,
        contactPhone,
      });

      const phoneClean = (contactPhone || '').trim();
      const emailClean = (contactEmail || '').trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const contactFieldErrors: Record<string, string> = {};
      const contactErrorMsgs: string[] = [];

      if (!phoneClean || phoneClean.replace(/\D/g, '').length < 10) {
        contactFieldErrors.contactPhone = 'Yayınlamak için geçerli bir telefon numarası zorunludur.';
        contactErrorMsgs.push('Yayınlamak için telefon numarası gerekli. Lütfen yukarıdaki alana telefon bilginizi giriniz.');
      }
      if (!emailClean || !emailRegex.test(emailClean)) {
        contactFieldErrors.contactEmail = 'Yayınlamak için geçerli bir şirket / kurumsal e-posta adresi zorunludur.';
        contactErrorMsgs.push('Yayınlamak için şirket / iletişim e-postası gerekli. Lütfen yukarıdaki alana geçerli bir e-posta giriniz.');
      }

      if (contactErrorMsgs.length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...contactFieldErrors }));
        setPublishErrors(contactErrorMsgs);
        toast.error('Lütfen zorunlu iletişim alanlarını (telefon ve şirket e-postası) doldurun.');
        return;
      }

      if (Object.keys(validationErrors).length > 0) {
        const messages = [...new Set(Object.values(validationErrors))];
        console.error('[ListingForm] publish blocked by validation', {
          validationErrors,
          messages,
        });
        setFieldErrors(validationErrors);
        setPublishErrors(messages);
        const targetStep = findStepIndexForErrors(validationErrors, steps, allFieldKeys);
        if (targetStep !== null && targetStep !== stepIndex) {
          setPublishErrors([]);
          goToStep(targetStep, 'validate:publishFix');
          scheduleScrollToFirstError(validationErrors);
          toast.error('Eksik veya hatalı alanlar var. İlgili adıma yönlendirildiniz.');
        } else {
          scheduleScrollToFirstError(validationErrors);
          toast.error('Lütfen zorunlu alanları kontrol edin.');
        }
        return;
      }

      const normalizedFormCore = {
        ...core,
        title: normalizedCore.title || core.title,
        shortDescription: normalizedCore.shortDescription || core.shortDescription,
        longDescription: normalizedCore.longDescription || core.longDescription,
      };
      if (
        normalizedFormCore.title !== core.title
        || normalizedFormCore.shortDescription !== core.shortDescription
        || normalizedFormCore.longDescription !== core.longDescription
      ) {
        setCore(normalizedFormCore);
      }
      formData = { ...formData, core: normalizedFormCore };
    }

    setPublishErrors([]);
    setSubmitting(mode);
    setPreviewOpen(false);

    try {
      await handler(formData);
      console.log('[ListingForm] runFinalStepAction success', { mode });
      // Keep local draft after server "Taslak Kaydet" so the user can resume;
      // clear only when the listing is published or edited via save.
      if (mode !== 'draft') {
        clearDraft();
      }
    } catch (err) {
      console.log(formData);
      console.log(validationSnapshot);
      console.log(currentStep);
      console.log(categoryId);

      const publishErrorMessages = resolvePublishErrorMessages(
        err,
        steps,
        allFieldKeys,
        listingType.name,
        validationSnapshot,
        customFieldLabels,
      );

      console.error('[ListingForm] runFinalStepAction failed — staying on publish step', {
        mode,
        stepIndex,
        stepId: currentStep.id,
        error: err,
        publishErrors,
      });

      setPublishErrors(publishErrorMessages);
    } finally {
      setSubmitting(null);
    }
  }

  const isBusy = submitting !== null;

  return (
    <>
      <div className="gc-listing-form mx-auto w-full max-w-[1320px] space-y-4">
        {/* ÜST YATAY ADIM ÇUBUĞU (Sol panel olmadan sade ve ortalanmış) */}
        <div
          className={cn(
            'rounded-2xl border bg-white/95 dark:bg-zinc-900/95 px-4 sm:px-6 py-3 shadow-2xs flex flex-wrap items-center justify-between gap-3',
            theme.cardBorder,
          )}
        >
          <div className="flex items-center gap-2 min-w-0 shrink-0">
            <span
              className={cn('h-2 w-2 rounded-full shrink-0 animate-pulse', theme.progressActiveDot)}
              aria-hidden
            />
            <p
              className={cn(
                'font-display text-xs font-extrabold uppercase tracking-wider truncate',
                theme.categoryLabelText,
              )}
            >
              {categoryId === CATEGORY_IDS.ortakBul
                ? partnershipIntent === 'joining'
                  ? 'Ortak Olmak İstiyorum'
                  : 'Ortak Arıyorum'
                : listingType.name || theme.name}
            </p>
          </div>

          <nav className="hidden md:flex items-center gap-1.5 flex-wrap justify-center">
            {steps.map((step, idx) => {
              const isCurrent = idx === stepIndex;
              const isPast = idx < stepIndex;
              const isStepBlockedForward =
                isSeekingIdentityStep && !isSeekingIdentityAllComplete && idx > stepIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    if (isStepBlockedForward) {
                      toast.error('Devam etmeden önce tüm zorunlu alanları doldurun.');
                      return;
                    }
                    goToStep(idx, 'sidebar-click');
                  }}
                  disabled={
                    disabled || isBusy || isStepBlockedForward || (idx > stepIndex + 1 && !isPast)
                  }
                  className={cn(
                    'inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all border',
                    isCurrent
                      ? `${theme.stepperActiveBg} ${theme.stepperActiveText} border-current/20 shadow-2xs font-bold`
                      : isPast
                        ? 'bg-emerald-50/70 text-emerald-700 border-emerald-200/70 hover:bg-emerald-50 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/60 cursor-pointer'
                        : 'bg-transparent text-slate-400 border-transparent opacity-70 cursor-not-allowed',
                  )}
                >
                  <span
                    className={cn(
                      'inline-flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold tabular-nums',
                      isCurrent
                        ? 'bg-white dark:bg-zinc-800 shadow-2xs'
                        : isPast
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-100 dark:bg-zinc-800 text-slate-400',
                    )}
                  >
                    0{idx + 1}
                  </span>
                  <span className="whitespace-nowrap">{step.title}</span>
                </button>
              );
            })}
          </nav>

          <span className={cn('rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0 tabular-nums', theme.stepCounterBadge)}>
            {stepIndex + 1} / {steps.length}
          </span>
        </div>

        {/* ANA SAHNE: Tam Ortalanmış Form ve Kart Alanı */}
        <div className="w-full flex flex-col">
          <div className={cn('w-full min-h-[640px] rounded-2xl border bg-white p-6 sm:p-8 dark:bg-zinc-900 transition-all duration-200 shadow-xs flex flex-col justify-between', theme.cardBorder, theme.cardGlow)}>
            {/* Mobil Step Indicator */}
            <div className="border-b border-border/60 pb-3 mb-3 md:hidden shrink-0">
              <FormStepIndicator steps={steps} currentIndex={stepIndex} />
            </div>

            {!usesConversationalLayout && (
              <div className={cn('shrink-0 mb-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between border-b pb-4', theme.headerBorder)}>
                <div className="flex items-center gap-3.5">
                  <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', theme.stepBadgeBg)}>
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-sans text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                      {currentStep.title}
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                      {stepIndex === 0 ? 'İlanınızın temelini oluşturalım.' : currentStep.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {isFormStep && !disabled && showSampleFill && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8.5 px-3 rounded-lg text-xs font-semibold"
                      onClick={() => {
                        const sample = getSampleListingValues(categoryId, { partnershipIntent });
                        if (!sample) {
                          toast.message('Bu kategori için örnek veri yok.');
                          return;
                        }
                        if (sample.core) {
                          setCore((prev) => ({ ...prev, ...sample.core! }));
                        }
                        if (sample.customFields) {
                          mutateCustomFields(
                            (prev) =>
                              mergeCustomFieldDefaults(listingType.fieldSchema, {
                                ...prev,
                                ...sample.customFields,
                              }),
                            'sampleFill',
                          );
                          setShowDistinctProductName(
                            hasDistinctProductName(
                              sample.core?.title ?? core.title,
                              sample.customFields.productName,
                            ),
                          );
                          setShowUseOfFundsDetail(
                            Boolean(String(sample.customFields.useOfFundsDetail ?? '').trim()),
                          );
                        }
                        toast.success('Örnek içerik dolduruldu. Gözden geçirip düzenleyebilirsiniz.');
                      }}
                    >
                      Örnek doldur
                    </Button>
                  )}
                  <span className={cn('rounded-full px-3 py-1 text-xs font-bold', theme.stepCounterBadge)}>
                    {stepIndex + 1} / {steps.length}
                  </span>
                </div>
              </div>
            )}

            {/* Form Body (Alt çizgiye yapışmayan ferah tek sayfa görünüm) */}
            <div className="flex-1 space-y-5 pb-8">


          {isPreviewStep && careerPreviewData && (
            <CareerProfilePreview data={careerPreviewData} />
          )}

          {isPreviewStep && investmentPreviewData && (
            <InvestmentProfilePreview data={investmentPreviewData} />
          )}

          {isPreviewStep && investorPreviewData && (
            <InvestorProfilePreview data={investorPreviewData} />
          )}

          {isPreviewStep && !isCareerCardCategory && !isInvestmentCardCategory && !isInvestorCardCategory && (
            <ListingFormPreviewContent
              values={formValues}
              listingType={listingType}
              readOnly
            />
          )}

          {!isCareerConversationalStep && isHireRoleNeedsStep && (
            <HireRoleNeedsEditor
              value={{
                requiredResponsibilities: String(
                  mergedCustomFields.requiredResponsibilities ?? '',
                ),
                requiredResponsibilitiesOther: String(
                  mergedCustomFields.requiredResponsibilitiesOther ?? '',
                ),
                requiredAchievements: String(mergedCustomFields.requiredAchievements ?? ''),
                requiredAchievementsOther: String(
                  mergedCustomFields.requiredAchievementsOther ?? '',
                ),
              }}
              onChange={(patch) => {
                for (const [key, val] of Object.entries(patch)) {
                  setCustomField(key, val);
                }
              }}
              disabled={disabled || isBusy}
              sector={String(mergedCustomFields.primarySector ?? '')}
              role={
                isManualCareerOption(mergedCustomFields.desiredRole)
                  ? String(mergedCustomFields.desiredRoleOther ?? '')
                  : String(mergedCustomFields.desiredRole ?? '')
              }
              experienceLevel={String(mergedCustomFields.experienceLevel ?? '')}
              errors={{
                requiredResponsibilities: resolveFieldError(
                  fieldErrors,
                  'requiredResponsibilities',
                ),
                requiredResponsibilitiesOther: resolveFieldError(
                  fieldErrors,
                  'requiredResponsibilitiesOther',
                ),
                requiredAchievements: resolveFieldError(fieldErrors, 'requiredAchievements'),
                requiredAchievementsOther: resolveFieldError(
                  fieldErrors,
                  'requiredAchievementsOther',
                ),
              }}
            />
          )}

          {!isCareerConversationalStep && isExperienceStep && (
            <CareerExperienceEditor
              value={parseCareerExperiences(mergedCustomFields.experiences)}
              onChange={(next) => setCustomField('experiences', next)}
              error={resolveFieldError(fieldErrors, 'experiences')}
              disabled={disabled || isBusy}
              experienceLevel={String(mergedCustomFields.experienceLevel ?? '')}
            />
          )}

          {!isCareerConversationalStep && isCareerSkillsStep && (
            <CareerSkillsEditor
              value={{
                professionalSkills: String(mergedCustomFields.professionalSkills ?? ''),
                professionalSkillsOther: String(
                  mergedCustomFields.professionalSkillsOther ?? '',
                ),
                technicalSkills: String(mergedCustomFields.technicalSkills ?? ''),
                technicalSkillsOther: String(mergedCustomFields.technicalSkillsOther ?? ''),
                leadershipExperience: String(mergedCustomFields.leadershipExperience ?? ''),
                tools: String(mergedCustomFields.tools ?? ''),
                toolsOther: String(mergedCustomFields.toolsOther ?? ''),
              }}
              onChange={(patch) => {
                for (const [key, val] of Object.entries(patch)) {
                  setCustomField(key, val);
                }
              }}
              disabled={disabled || isBusy}
              audience={categoryId === CATEGORY_IDS.iseAl ? 'hire' : 'seeker'}
              sector={String(
                mergedCustomFields.primarySector
                  ?? parseCareerExperiences(mergedCustomFields.experiences)[0]?.sector
                  ?? '',
              )}
              role={
                isManualCareerOption(mergedCustomFields.desiredRole)
                  ? String(mergedCustomFields.desiredRoleOther ?? '')
                  : String(mergedCustomFields.desiredRole ?? '')
              }
              roleOther={String(mergedCustomFields.desiredRoleOther ?? '')}
              experienceLevel={String(mergedCustomFields.experienceLevel ?? '')}
              experienceRoles={
                categoryId === CATEGORY_IDS.isBul
                  ? parseCareerExperiences(mergedCustomFields.experiences).map((exp) =>
                      isManualCareerOption(exp.role) ? String(exp.roleOther ?? '') : exp.role,
                    )
                  : undefined
              }
              experiences={
                categoryId === CATEGORY_IDS.isBul
                  ? parseCareerExperiences(mergedCustomFields.experiences)
                  : undefined
              }
              errors={{
                professionalSkills: resolveFieldError(fieldErrors, 'professionalSkills'),
                technicalSkills: resolveFieldError(fieldErrors, 'technicalSkills'),
                leadershipExperience: resolveFieldError(fieldErrors, 'leadershipExperience'),
                tools: resolveFieldError(fieldErrors, 'tools'),
              }}
            />
          )}

          {!isCareerConversationalStep && isCareerEducationStep && (
            <div className="space-y-5">
              <CareerEducationExtras
                educationLevel={String(mergedCustomFields.educationLevel ?? '')}
                educationField={String(mergedCustomFields.educationField ?? '')}
                educationFieldOther={String(mergedCustomFields.educationFieldOther ?? '')}
                certificates={String(mergedCustomFields.certificates ?? '')}
                certificatesOther={String(mergedCustomFields.certificatesOther ?? '')}
                onChange={(patch) => {
                  for (const [key, val] of Object.entries(patch)) {
                    setCustomField(key, val);
                  }
                }}
                disabled={disabled || isBusy}
                audience={categoryId === CATEGORY_IDS.iseAl ? 'hire' : 'seeker'}
                sector={String(
                  mergedCustomFields.primarySector
                    ?? parseCareerExperiences(mergedCustomFields.experiences)[0]?.sector
                    ?? '',
                )}
                role={
                  isManualCareerOption(mergedCustomFields.desiredRole)
                    ? String(mergedCustomFields.desiredRoleOther ?? '')
                    : String(mergedCustomFields.desiredRole ?? '')
                }
                roleOther={String(mergedCustomFields.desiredRoleOther ?? '')}
                experienceLevel={String(mergedCustomFields.experienceLevel ?? '')}
                errors={{
                  educationLevel: resolveFieldError(fieldErrors, 'educationLevel'),
                  educationField: resolveFieldError(fieldErrors, 'educationField'),
                  certificates: resolveFieldError(fieldErrors, 'certificates'),
                }}
              />
              <CareerLanguagesEditor
                value={parseCareerLanguages(
                  mergedCustomFields.languageEntries ?? mergedCustomFields.languages,
                )}
                onChange={(next) => {
                  setCustomField('languageEntries', next);
                  setCustomField('languages', serializeCareerLanguages(next));
                }}
                disabled={disabled || isBusy}
                audience={categoryId === CATEGORY_IDS.iseAl ? 'hire' : 'seeker'}
                themeColor={categoryThemeColor}
                error={resolveFieldError(fieldErrors, 'languages')}
              />
            </div>
          )}

          {!isCareerConversationalStep && isCareerPreferenceStep && (
            <CareerPreferenceEditor
              experiences={parseCareerExperiences(mergedCustomFields.experiences)}
              primarySector={String(mergedCustomFields.primarySector ?? '')}
              desiredRole={
                isManualCareerOption(mergedCustomFields.desiredRole)
                  ? String(mergedCustomFields.desiredRoleOther ?? '')
                  : String(mergedCustomFields.desiredRole ?? '')
              }
              value={{
                preferredSectors: Array.isArray(mergedCustomFields.preferredSectors)
                  ? mergedCustomFields.preferredSectors.map(String)
                  : [],
                sectorOther: String(mergedCustomFields.sectorOther ?? ''),
                preferredRoles: Array.isArray(mergedCustomFields.preferredRoles)
                  ? mergedCustomFields.preferredRoles.map(String)
                  : [],
                preferredRolesOther: String(mergedCustomFields.preferredRolesOther ?? ''),
              }}
              onChange={(patch) => {
                for (const [key, val] of Object.entries(patch)) {
                  setCustomField(key, val);
                }
              }}
              disabled={disabled || isBusy}
              errors={{
                preferredSectors: resolveFieldError(fieldErrors, 'preferredSectors'),
                sectorOther: resolveFieldError(fieldErrors, 'sectorOther'),
                preferredRoles: resolveFieldError(fieldErrors, 'preferredRoles'),
                preferredRolesOther: resolveFieldError(fieldErrors, 'preferredRolesOther'),
              }}
            />
          )}

          {isPackageAndPublishCombined ? (
            <ConversationalStepSlides
              key={`${categoryId}-package-publish`}
              disabled={disabled || isBusy}
              onCompleteStep={() => {}}
              stepTitle={currentStep.title}
              stepDescription={currentStep.description}
              theme={theme}
              slides={[
                {
                  id: 'package-plan',
                  eyebrow: 'Yayın Paketi',
                  question: 'İlanınız için yayın paketini seçin',
                  hint: 'Standart yayın ücretsizdir; dilerseniz Süper İlan dopingi ekleyerek öne çıkabilirsiniz.',
                  isComplete: true,
                  disableAutoAdvance: true,
                  render: () => (
                    <ListingPackageSelectionStep
                      compact
                      value={packageSelection}
                      onChange={setPackageSelection}
                      disabled={disabled || isBusy}
                      error={resolveFieldError(fieldErrors, 'packageSelection')}
                      variant={packageVariantForCategory(categoryId)}
                      categoryFreeAvailable={categoryFreeAvailable}
                      themeColor={categoryThemeColor}
                    />
                  ),
                },
                {
                  id: 'contact-consents',
                  eyebrow: 'İletişim ve Onaylar',
                  question: 'İletişim bilgilerinizi ve yayın onaylarını tamamlayın',
                  hint: 'Telefon, e-posta ve yasal onayları tamamladıktan sonra ilanınızı yayına alabilirsiniz.',
                  isComplete: Boolean(
                    contactPhone?.trim() &&
                      contactEmail?.trim() &&
                      validatePublishConsents(publishConsents),
                  ),
                  disableAutoAdvance: true,
                  hideNextArrow: true,
                  render: () => (
                    <div className="space-y-4">
                      <PublishConsentFields
                        value={publishConsents}
                        onChange={setPublishConsents}
                        disabled={disabled || isBusy}
                        variant={categoryId === CATEGORY_IDS.isBul ? 'career' : categoryId === CATEGORY_IDS.iseAl ? 'employer' : 'default'}
                        themeColor={categoryThemeColor}
                        error={resolveFieldError(fieldErrors, 'publishConsents')}
                        contactPhone={contactPhone}
                        onPhoneChange={(phone) => {
                          setContactPhone(phone);
                          setFieldErrors((prev) => {
                            if (!prev.contactPhone) return prev;
                            const next = { ...prev };
                            delete next.contactPhone;
                            return next;
                          });
                          setPublishErrors((prev) =>
                            prev.filter((m) => !m.toLowerCase().includes('telefon')),
                          );
                        }}
                        contactEmail={contactEmail}
                        onEmailChange={(email) => {
                          setContactEmail(email);
                          setFieldErrors((prev) => {
                            if (!prev.contactEmail) return prev;
                            const next = { ...prev };
                            delete next.contactEmail;
                            return next;
                          });
                          setPublishErrors((prev) =>
                            prev.filter(
                              (m) =>
                                !m.toLowerCase().includes('posta') &&
                                !m.toLowerCase().includes('mail'),
                            ),
                          );
                        }}
                        phoneError={resolveFieldError(fieldErrors, 'contactPhone')}
                        emailError={resolveFieldError(fieldErrors, 'contactEmail')}
                        userId={userId}
                        onPhoneSaved={(phone) => {
                          setContactPhone(phone);
                        }}
                      />
                      {publishErrors.length > 0 && (
                        <div
                          role="alert"
                          className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                        >
                          <ul className="space-y-1">
                            {publishErrors.map((message) => (
                              <li key={message}>{message}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ),
                },
              ]}
            />
          ) : null}

          {isStandalonePackageStep && (
            <ConversationalStepSlides
              key={`${categoryId}-package-only`}
              disabled={disabled || isBusy}
              onCompleteStep={goNext}
              stepTitle={currentStep.title}
              stepDescription={currentStep.description}
              theme={theme}
              slides={[
                {
                  id: 'package-plan',
                  eyebrow: 'Yayın Paketi',
                  question: 'İlanınız için yayın paketini seçin',
                  hint: 'Standart yayın ücretsizdir; dilerseniz Süper İlan dopingi ekleyerek öne çıkabilirsiniz.',
                  isComplete: true,
                  disableAutoAdvance: true,
                  render: () => (
                    <ListingPackageSelectionStep
                      compact
                      value={packageSelection}
                      onChange={setPackageSelection}
                      disabled={disabled || isBusy}
                      error={resolveFieldError(fieldErrors, 'packageSelection')}
                      variant={packageVariantForCategory(categoryId)}
                      categoryFreeAvailable={categoryFreeAvailable}
                      themeColor={categoryThemeColor}
                    />
                  ),
                },
              ]}
            />
          )}

          {isStandalonePublishStep && (
            <ConversationalStepSlides
              key={`${categoryId}-publish-only`}
              disabled={disabled || isBusy}
              onCompleteStep={() => {}}
              stepTitle={currentStep.title}
              stepDescription={currentStep.description}
              theme={theme}
              slides={[
                {
                  id: 'publish-contact',
                  eyebrow: 'İletişim Bilgileri',
                  question: 'İletişim telefonunuz ve e-posta adresiniz nedir?',
                  hint: 'İlgilenen tarafların ve sistemin size ulaşabilmesi için zorunludur.',
                  disableAutoAdvance: true,
                  completionFingerprint: `${contactPhone ?? ''}|${contactEmail ?? ''}`,
                  isComplete: Boolean(
                    contactPhone &&
                      contactPhone.replace(/\D/g, '').length >= 10 &&
                      contactEmail &&
                      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim()),
                  ),
                  render: () => (
                    <PublishConsentFields
                      section="contact"
                      value={publishConsents}
                      onChange={setPublishConsents}
                      disabled={disabled || isBusy}
                      variant={categoryId === CATEGORY_IDS.isBul ? 'career' : categoryId === CATEGORY_IDS.iseAl ? 'employer' : 'default'}
                      themeColor={categoryThemeColor}
                      contactPhone={contactPhone}
                      onPhoneChange={(phone) => {
                        setContactPhone(phone);
                        setFieldErrors((prev) => {
                          if (!prev.contactPhone) return prev;
                          const next = { ...prev };
                          delete next.contactPhone;
                          return next;
                        });
                        setPublishErrors((prev) =>
                          prev.filter((m) => !m.toLowerCase().includes('telefon')),
                        );
                      }}
                      contactEmail={contactEmail}
                      onEmailChange={(email) => {
                        setContactEmail(email);
                        setFieldErrors((prev) => {
                          if (!prev.contactEmail) return prev;
                          const next = { ...prev };
                          delete next.contactEmail;
                          return next;
                        });
                        setPublishErrors((prev) =>
                          prev.filter(
                            (m) =>
                              !m.toLowerCase().includes('posta') &&
                              !m.toLowerCase().includes('mail'),
                          ),
                        );
                      }}
                      phoneError={resolveFieldError(fieldErrors, 'contactPhone')}
                      emailError={resolveFieldError(fieldErrors, 'contactEmail')}
                      userId={userId}
                      onPhoneSaved={(phone) => {
                        setContactPhone(phone);
                      }}
                    />
                  ),
                },
                {
                  id: 'publish-consents',
                  eyebrow: 'Yayın Onayları',
                  question: 'Yasal izinleri ve yayın onaylarını tamamlayın',
                  hint: 'Onayları işaretledikten sonra alttaki Yayınla butonuyla ilanınızı hemen yayına alabilirsiniz.',
                  isComplete: validatePublishConsents(publishConsents),
                  disableAutoAdvance: true,
                  hideNextArrow: true,
                  render: () => (
                    <div className="space-y-4">
                      <PublishConsentFields
                        section="consents"
                        value={publishConsents}
                        onChange={setPublishConsents}
                        disabled={disabled || isBusy}
                        variant={categoryId === CATEGORY_IDS.isBul ? 'career' : categoryId === CATEGORY_IDS.iseAl ? 'employer' : 'default'}
                        themeColor={categoryThemeColor}
                        error={resolveFieldError(fieldErrors, 'publishConsents')}
                        contactPhone={contactPhone}
                        contactEmail={contactEmail}
                        userId={userId}
                      />
                      {publishErrors.length > 0 && (
                        <div
                          role="alert"
                          className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                        >
                          <ul className="space-y-1">
                            {publishErrors.map((message) => (
                              <li key={message}>{message}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ),
                },
              ]}
            />
          )}

          {isFormStep && (
            <>
              {(() => {
                const booleanKeys = leadCustomKeys.filter((key) => fieldByKey.get(key)?.type === 'boolean');
                const otherKeys = leadCustomKeys.filter((key) => fieldByKey.get(key)?.type !== 'boolean');

                return (
                  <>
                    {booleanKeys.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {booleanKeys.map((key) => {
                          const field = fieldByKey.get(key);
                          if (!field) return null;
                          return (
                            <DynamicField
                              key={key}
                              field={field}
                              value={mergedCustomFields[key]}
                              onChange={(val) => handleCustomFieldChange(key, val)}
                              error={resolveFieldError(fieldErrors, key)}
                              disabled={disabled || isBusy}
                              context={dynamicFieldContext}
                            />
                          );
                        })}
                      </div>
                    )}
                    {otherKeys.map((key) => {
                      const field = fieldByKey.get(key);
                      if (!field) return null;
                      return (
                        <DynamicField
                          key={key}
                          field={field}
                          value={mergedCustomFields[key]}
                          onChange={(val) => handleCustomFieldChange(key, val)}
                          error={resolveFieldError(fieldErrors, key)}
                          disabled={disabled || isBusy}
                          context={dynamicFieldContext}
                        />
                      );
                    })}
                  </>
                );
              })()}

              {isCareerSummaryStep || isInvestorSummaryStep || isFounderSummaryStep || isBusinessTransferSummaryStep || isServiceSummaryStep ? (
                <div className="space-y-3">
                <div className="flex flex-col gap-2 rounded-xl border border-primary/20 bg-primary/[0.04] px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-muted-foreground">
                    {categoryId === CATEGORY_IDS.iseAl
                      ? 'Açık pozisyon, yetkinlik ve teklif bilgilerinize göre bir taslak hazırladık. Kullanabilir veya kendiniz yazabilirsiniz.'
                      : categoryId === CATEGORY_IDS.yatirimYap
                        ? 'Yapılandırılmış kriterlerden bir yatırımcı profili hazırladık. Kullanabilir veya kendiniz yazabilirsiniz.'
                      : categoryId === CATEGORY_IDS.ortakBul
                        ? 'Girişim ve aradığınız ortak kriterlerinize göre otomatik bir açıklama taslağı hazırladık. Kullanabilir veya kendiniz düzenleyebilirsiniz.'
                      : categoryId === CATEGORY_IDS.isletmeDevri
                        ? (businessTransferIntent === 'buy'
                            ? 'Devralma hedefleriniz ve bütçenize göre otomatik bir alıcı açıklama taslağı hazırladık. Kullanabilir veya kendiniz düzenleyebilirsiniz.'
                            : 'İşletme, finansal ve devir kapsamı bilgilerinize göre otomatik bir devreden açıklama taslağı hazırladık. Kullanabilir veya kendiniz düzenleyebilirsiniz.')
                      : categoryId === CATEGORY_IDS.hizmetler
                        ? 'Usta unvanı, verilen hizmetler ve çalışma şartlarınıza göre otomatik bir müşteri tanıtım taslağı hazırladık. Kullanabilir veya kendiniz düzenleyebilirsiniz.'
                      : 'Girdiğiniz deneyim, yetkinlik ve tercihlere göre bir taslak hazırladık. Kullanabilir veya tamamen kendiniz yazabilirsiniz.'}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                    disabled={disabled || isBusy}
                    onClick={
                      isInvestorSummaryStep
                        ? applyInvestorSummaryDraft
                        : isFounderSummaryStep
                          ? applyFounderSummaryDraft
                          : isBusinessTransferSummaryStep
                            ? applyBusinessTransferSummaryDraft
                            : isServiceSummaryStep
                              ? applyServiceSummaryDraft
                              : applyCareerSummaryDraft
                    }
                  >
                    Özeti yeniden oluştur
                  </Button>
                </div>

                {categoryId === CATEGORY_IDS.yatirimYap ? (
                  <InvestorAiAnalyzePanel
                    title={core.title ?? ''}
                    customFields={mergedCustomFields}
                    longDescription={core.longDescription ?? ''}
                    disabled={disabled || isBusy}
                    stored={acceptedInvestorAiAnalysisOrNull(
                      mergedCustomFields.investorAiAnalysis,
                    )}
                    onStore={(value) =>
                      setCustomField(
                        'investorAiAnalysis',
                        acceptedInvestorAiAnalysisOrNull(value),
                      )
                    }
                    onAcceptSummary={({ longDescription, shortDescription }) =>
                      setCore((prev) => ({
                        ...prev,
                        longDescription,
                        shortDescription: shortDescription || prev.shortDescription,
                      }))
                    }
                  />
                ) : null}
                </div>
              ) : null}

              {isInvestmentSummaryStep && !isUniversalConversationalStep && !editingInvestmentSummary ? (
                <div className="space-y-3 rounded-xl border border-border/70 bg-muted/20 px-4 py-3">
                  <p className="text-sm font-medium text-foreground">Yatırımcı özeti</p>
                  <p className="text-xs text-muted-foreground">
                    Önceki adımlardan otomatik oluştu. Dilerseniz düzenleyin. AI ayrı bir işlemdir.
                  </p>
                  {core.shortDescription ? (
                    <p className="text-sm text-muted-foreground">{core.shortDescription}</p>
                  ) : null}
                  {core.longDescription ? (
                    <p className="whitespace-pre-wrap text-sm text-foreground">
                      {core.longDescription}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Önceki adımları tamamlayınca özet burada görünür.
                    </p>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled || isBusy}
                    onClick={() => setEditingInvestmentSummary(true)}
                  >
                    Düzenle
                  </Button>
                </div>
              ) : null}

              {currentStep.coreFields
                && currentStep.coreFields.length > 0
                && !usesConversationalLayout
                && !(isInvestmentSummaryStep && !editingInvestmentSummary)
                && !(isFormStep && stepIndex === 0 && (
                  categoryId === CATEGORY_IDS.isBul
                  || categoryId === CATEGORY_IDS.iseAl
                  || categoryId === CATEGORY_IDS.isletmeDevri
                  || categoryId === CATEGORY_IDS.bayilikAl
                  || categoryId === CATEGORY_IDS.ortakBul
                )) && (
                <CoreListingFields
                  values={core}
                  onChange={(next) => {
                    const cityChanged = next.city !== core.city;
                    handleCoreChange(next);
                    if (cityChanged) {
                      setCustomField('district', '');
                      setCustomField('districtOther', '');
                    }
                  }}
                  include={currentStep.coreFields}
                  extendedCities={usesExtendedCities && currentStep.coreFields.includes('city')}
                  labels={coreFieldLabels}
                  fieldUi={coreFieldUi}
                  errors={{
                    title: resolveFieldError(fieldErrors, 'title'),
                    shortDescription: resolveFieldError(fieldErrors, 'shortDescription'),
                    longDescription: resolveFieldError(fieldErrors, 'longDescription'),
                    city: resolveFieldError(fieldErrors, 'city'),
                    remotePolicy: resolveFieldError(fieldErrors, 'remotePolicy'),
                  }}
                  disabled={disabled || isBusy}
                  themeColor={categoryThemeColor}
                />
              )}

              {isInvestmentSummaryStep && !isUniversalConversationalStep && editingInvestmentSummary ? (
                <div className="flex justify-end">
                  <Button
                    type="button"
                    size="sm"
                    disabled={disabled || isBusy}
                    onClick={() => setEditingInvestmentSummary(false)}
                  >
                    Kaydet
                  </Button>
                </div>
              ) : null}

              {isInvestmentSummaryStep && !isUniversalConversationalStep ? (
                <InvestmentAiAnalyzePanel
                  title={core.title ?? ''}
                  city={core.city}
                  customFields={mergedCustomFields}
                  longDescription={core.longDescription ?? ''}
                  disabled={disabled || isBusy}
                  stored={acceptedInvestmentAiAnalysisOrNull(
                    mergedCustomFields.investmentAiAnalysis,
                  )}
                  onStore={(value) =>
                    setCustomField(
                      'investmentAiAnalysis',
                      acceptedInvestmentAiAnalysisOrNull(value),
                    )
                  }
                  onAcceptSummary={({ longDescription, shortDescription }) => {
                    setCore((prev) => ({
                      ...prev,
                      longDescription,
                      shortDescription: shortDescription || prev.shortDescription,
                    }));
                    setEditingInvestmentSummary(false);
                  }}
                />
              ) : null}

              {isSeekingIdentityStep ? (
                <ConversationalStepSlides
                  key={`${categoryId}-${currentStep.id}`}
                  disabled={disabled || isBusy}
                  onCompleteStep={goNext}
                  stepTitle={currentStep.title}
                  stepDescription={stepIndex === 0 ? 'İlanınızın temelini oluşturalım.' : currentStep.description}
                  theme={theme}
                  slides={[
                    {
                      id: 'title',
                      eyebrow: 'İlan Başlığı',
                      question: 'Girişiminizin ilan başlığı ve marka adı nedir?',
                      hint: 'Yatırımcıların ilk göreceği kısa başlığı ve ürün/marka adınızı yazın.',
                      imageUrl: '/images/listing-slides/title-brand.jpg',
                      autoAdvanceTrigger: 'text',
                      completionFingerprint: `${core.title ?? ''}|${String(mergedCustomFields.productName ?? '')}`,
                      isComplete: Boolean(
                        core.title?.trim() &&
                          core.title.trim().length >= 3 &&
                          !getMeaninglessTextError(core.title) &&
                          String(mergedCustomFields.productName ?? '').trim().length >= 2 &&
                          !getMeaninglessTextError(String(mergedCustomFields.productName ?? '')),
                      ),
                      render: () => (
                        <div className="space-y-3.5">
                          <CoreListingFields
                            values={core}
                            onChange={handleCoreChange}
                            include={['title']}
                            labels={coreFieldLabels}
                            fieldUi={coreFieldUi}
                            errors={{
                              title: resolveFieldError(fieldErrors, 'title'),
                            }}
                            disabled={disabled || isBusy}
                            themeColor={categoryThemeColor}
                          />
                          {fieldByKey.get('productName') ? (
                            <DynamicField
                              field={{ ...fieldByKey.get('productName')!, required: true }}
                              value={mergedCustomFields.productName}
                              onChange={(val) => handleCustomFieldChange('productName', val)}
                              error={resolveFieldError(fieldErrors, 'productName')}
                              disabled={disabled || isBusy}
                              context={dynamicFieldContext}
                            />
                          ) : null}
                        </div>
                      ),
                    },
                    {
                      id: 'sector',
                      eyebrow: 'Ana Sektör',
                      question: 'Hangi ana sektörde faaliyet gösteriyorsunuz?',
                      hint: 'Ana sektörünüzü seçin ve kuruluş yılınızı girin.',
                      imageUrl: '/images/listing-slides/sector-industry.jpg',
                      autoAdvanceTrigger: 'text',
                      completionFingerprint: `${String(mergedCustomFields.sector ?? '')}|${String(mergedCustomFields.foundedYear ?? '')}`,
                      isComplete: Boolean(
                        String(mergedCustomFields.sector ?? '').trim() &&
                          String(mergedCustomFields.foundedYear ?? '').trim().length >= 4,
                      ),
                      render: () => (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                          {fieldByKey.get('sector') ? (
                            <div className="min-w-0">
                              <DynamicField
                                field={{ ...fieldByKey.get('sector')!, required: true }}
                                value={mergedCustomFields.sector}
                                onChange={(val) => handleCustomFieldChange('sector', val)}
                                error={resolveFieldError(fieldErrors, 'sector')}
                                disabled={disabled || isBusy}
                                context={dynamicFieldContext}
                              />
                            </div>
                          ) : null}
                          {fieldByKey.get('foundedYear') ? (
                            <div className="min-w-0">
                              <DynamicField
                                field={{ ...fieldByKey.get('foundedYear')!, required: true }}
                                value={mergedCustomFields.foundedYear}
                                onChange={(val) => handleCustomFieldChange('foundedYear', val)}
                                error={resolveFieldError(fieldErrors, 'foundedYear')}
                                disabled={disabled || isBusy}
                                context={dynamicFieldContext}
                              />
                            </div>
                          ) : null}
                        </div>
                      ),
                    },
                    {
                      id: 'product-status',
                      eyebrow: 'Ürün Aşaması',
                      question: 'Ürününüz şu anda hangi durumda?',
                      hint: 'Geliştirme ve canlı kullanım aşamanızı seçin.',
                      imageUrl: '/images/listing-slides/product-stage.jpg',
                      autoAdvanceTrigger: 'select',
                      completionFingerprint: String(mergedCustomFields.productStatus ?? ''),
                      isComplete: Boolean(String(mergedCustomFields.productStatus ?? '').trim()),
                      render: () =>
                        fieldByKey.get('productStatus') ? (
                          <DynamicField
                            field={{ ...fieldByKey.get('productStatus')!, required: true }}
                            value={mergedCustomFields.productStatus}
                            onChange={(val) => handleCustomFieldChange('productStatus', val)}
                            error={resolveFieldError(fieldErrors, 'productStatus')}
                            disabled={disabled || isBusy}
                            context={dynamicFieldContext}
                          />
                        ) : null,
                    },
                    {
                      id: 'location',
                      eyebrow: 'Konum',
                      question: 'Girişiminiz hangi şehir ve ilçede bulunuyor?',
                      hint: 'Merkez lokasyonunuz yatırımcı eşleşmelerinde kullanılır.',
                      imageUrl: '/images/listing-slides/location-city.jpg',
                      autoAdvanceTrigger: 'select',
                      completionFingerprint: `${String(core.city ?? '')}|${String(core.district ?? '')}`,
                      isComplete: Boolean(core.city?.trim() && core.district?.trim()),
                      render: () => (
                        <CoreListingFields
                          values={core}
                          onChange={(next) => {
                            const cityChanged = next.city !== core.city;
                            handleCoreChange(next);
                            if (cityChanged) {
                              setCustomField('district', next.city === 'Belirtilmedi' ? 'Belirtilmedi' : '');
                              setCustomField('districtOther', '');
                            }
                          }}
                          include={['city']}
                          extendedCities={usesExtendedCities}
                          cityRequired
                          districtRequired
                          allowLocationNotSpecified={isNonPhysicalCategoryContext({
                            categoryId,
                            sector: customFields.sector,
                            businessModel: customFields.businessModel,
                            title: core.title,
                            values: customFields,
                          })}
                          labels={coreFieldLabels}
                          fieldUi={coreFieldUi}
                          errors={{
                            city: resolveFieldError(fieldErrors, 'city'),
                          }}
                          disabled={disabled || isBusy}
                          themeColor={categoryThemeColor}
                        />
                      ),
                    },
                    {
                      id: 'model',
                      eyebrow: 'İş Modeli',
                      question: 'Gelir modeliniz ve hedef müşteriniz nedir?',
                      hint: 'Birden fazla iş modeli ve müşteri segmenti seçebilirsiniz.',
                      imageUrl: '/images/listing-slides/business-model.jpg',
                      autoAdvanceTrigger: 'select',
                      completionFingerprint: `${JSON.stringify(mergedCustomFields.businessModel ?? [])}|${JSON.stringify(mergedCustomFields.targetCustomer ?? [])}`,
                      isComplete: Boolean(
                        Array.isArray(mergedCustomFields.businessModel) &&
                          mergedCustomFields.businessModel.length > 0 &&
                          Array.isArray(mergedCustomFields.targetCustomer) &&
                          mergedCustomFields.targetCustomer.length > 0,
                      ),
                      render: () => (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                          {(['businessModel', 'targetCustomer'] as const).map((key) => {
                            const field = fieldByKey.get(key);
                            if (!field) return null;
                            return (
                              <div key={key} className="min-w-0">
                                <DynamicField
                                  field={{ ...field, required: true }}
                                  value={mergedCustomFields[key]}
                                  onChange={(val) => handleCustomFieldChange(key, val)}
                                  error={resolveFieldError(fieldErrors, key)}
                                  disabled={disabled || isBusy}
                                  context={dynamicFieldContext}
                                />
                              </div>
                            );
                          })}
                        </div>
                      ),
                    },
                    {
                      id: 'value',
                      eyebrow: 'Değer Önerisi',
                      question: 'Hangi problemi çözüyorsunuz ve farkınız nedir?',
                      hint: 'Problem, çözüm ve rakiplerden ayrıştığınız noktayı özetleyin.',
                      imageUrl: '/images/listing-slides/value-proposition.jpg',
                      autoAdvanceTrigger: 'text',
                      completionFingerprint: `${String(mergedCustomFields.problem ?? '')}|${String(mergedCustomFields.solution ?? '')}|${String(mergedCustomFields.differentiation ?? '')}`,
                      isComplete: Boolean(
                        String(mergedCustomFields.problem ?? '').trim() &&
                          !getMeaninglessTextError(String(mergedCustomFields.problem ?? '')) &&
                          String(mergedCustomFields.solution ?? '').trim() &&
                          !getMeaninglessTextError(String(mergedCustomFields.solution ?? '')) &&
                          String(mergedCustomFields.differentiation ?? '').trim() &&
                          !getMeaninglessTextError(String(mergedCustomFields.differentiation ?? '')),
                      ),
                      render: () => (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                            {(['problem', 'solution'] as const).map((key) => {
                              const field = fieldByKey.get(key);
                              if (!field) return null;
                              return (
                                <div key={key} className="min-w-0">
                                  <DynamicField
                                    field={{ ...field, required: true }}
                                    value={mergedCustomFields[key]}
                                    onChange={(val) => handleCustomFieldChange(key, val)}
                                    error={resolveFieldError(fieldErrors, key)}
                                    disabled={disabled || isBusy}
                                    context={dynamicFieldContext}
                                  />
                                </div>
                              );
                            })}
                          </div>
                          {fieldByKey.get('differentiation') ? (
                            <DynamicField
                              field={{ ...fieldByKey.get('differentiation')!, required: true }}
                              value={mergedCustomFields.differentiation}
                              onChange={(val) => handleCustomFieldChange('differentiation', val)}
                              error={resolveFieldError(fieldErrors, 'differentiation')}
                              disabled={disabled || isBusy}
                              context={dynamicFieldContext}
                            />
                          ) : null}
                        </div>
                      ),
                    },
                  ]}
                />
              ) : isCareerConversationalStep ? (
                (() => {
                  const isHire = categoryId === CATEGORY_IDS.iseAl;
                  const careerSector = String(
                    mergedCustomFields.primarySector ??
                      parseCareerExperiences(mergedCustomFields.experiences)[0]?.sector ??
                      '',
                  );
                  const careerRole = isManualCareerOption(mergedCustomFields.desiredRole)
                    ? String(mergedCustomFields.desiredRoleOther ?? '')
                    : String(mergedCustomFields.desiredRole ?? '');
                  const careerSlides: ConversationalSlideItem[] = [];

                  if (currentStep.id === 'basics') {
                    if (isHire) {
                      careerSlides.push(
                        {
                          id: 'hire-company-sector',
                          eyebrow: 'Şirket ve Sektör',
                          question: 'Şirketinizin adı ve faaliyet gösterdiği sektör nedir?',
                          hint: 'Sektör seçiminiz bir sonraki adımdaki pozisyon listesini otomatik önceliklendirir.',
                          incompleteMessage: 'Devam etmek için Firma / Şirket Adı ve Faaliyet Sektörü alanlarını doldurun.',
                          imageUrl: '/images/listing-slides/title-brand.jpg',
                          autoAdvanceTrigger: 'text',
                          completionFingerprint: `${String(mergedCustomFields.companyName ?? '')}|${String(mergedCustomFields.primarySector ?? '')}`,
                          isComplete: Boolean(
                            String(mergedCustomFields.companyName ?? '').trim().length >= 2 &&
                              !getMeaninglessTextError(String(mergedCustomFields.companyName ?? '')) &&
                              String(mergedCustomFields.primarySector ?? '').trim(),
                          ),
                          render: () => (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                              {(['companyName', 'primarySector', 'sectorOther'] as const).map((k) => {
                                const f = fieldByKey.get(k);
                                if (!f) return null;
                                return (
                                  <div key={k} className="min-w-0">
                                    <DynamicField
                                      field={f}
                                      value={mergedCustomFields[k]}
                                      onChange={(val) => handleCustomFieldChange(k, val)}
                                      error={resolveFieldError(fieldErrors, k)}
                                      disabled={disabled || isBusy}
                                      context={dynamicFieldContext}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          ),
                        },
                        {
                          id: 'hire-role-level',
                          eyebrow: 'Pozisyon ve Seviye',
                          question: 'Hangi pozisyon ve deneyim seviyesinde aday arıyorsunuz?',
                          hint: 'Seçtiğiniz sektöre uygun pozisyonlar üst sırada listelenir.',
                          incompleteMessage: 'Devam etmek için Açık Pozisyon ve Aranan Seviye alanlarını seçin.',
                          imageUrl: '/images/listing-slides/career-talent.jpg',
                          autoAdvanceTrigger: 'select',
                          completionFingerprint: `${String(mergedCustomFields.desiredRole ?? '')}|${String(mergedCustomFields.experienceLevel ?? '')}`,
                          isComplete: Boolean(
                            String(mergedCustomFields.desiredRole ?? '').trim() &&
                              String(mergedCustomFields.experienceLevel ?? '').trim(),
                          ),
                          render: () => (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                              {(['desiredRole', 'experienceLevel', 'desiredRoleOther'] as const).map((k) => {
                                const f = fieldByKey.get(k);
                                if (!f) return null;
                                return (
                                  <div key={k} className="min-w-0">
                                    <DynamicField
                                      field={f}
                                      value={mergedCustomFields[k]}
                                      onChange={(val) => handleCustomFieldChange(k, val)}
                                      error={resolveFieldError(fieldErrors, k)}
                                      disabled={disabled || isBusy}
                                      context={dynamicFieldContext}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          ),
                        },
                      );
                    } else {
                      careerSlides.push(
                        {
                          id: 'seeker-name-sector',
                          eyebrow: 'Kimlik ve Sektör',
                          question: 'Adınız soyadınız ve uzmanlık sektörünüz nedir?',
                          hint: 'Sektör seçiminiz pozisyon, eğitim ve yetkinlik listelerini otomatik akıllandırır.',
                          incompleteMessage: 'Devam etmek için Ad Soyad (en az 3 karakter) ve Uzmanlık Sektörü alanlarını doldurun.',
                          imageUrl: '/images/listing-slides/career-talent.jpg',
                          autoAdvanceTrigger: 'text',
                          completionFingerprint: `${String(mergedCustomFields.fullName ?? '')}|${String(mergedCustomFields.primarySector ?? '')}`,
                          isComplete: Boolean(
                            String(mergedCustomFields.fullName ?? '').trim().length >= 3 &&
                              !getMeaninglessTextError(String(mergedCustomFields.fullName ?? '')) &&
                              String(mergedCustomFields.primarySector ?? '').trim(),
                          ),
                          render: () => (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                              {(['fullName', 'primarySector', 'sectorOther'] as const).map((k) => {
                                const f = fieldByKey.get(k);
                                if (!f) return null;
                                return (
                                  <div key={k} className="min-w-0">
                                    <DynamicField
                                      field={f}
                                      value={mergedCustomFields[k]}
                                      onChange={(val) => handleCustomFieldChange(k, val)}
                                      error={resolveFieldError(fieldErrors, k)}
                                      disabled={disabled || isBusy}
                                      context={dynamicFieldContext}
                                      isCvFilled={isCvApplied}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          ),
                        },
                        {
                          id: 'seeker-role-level',
                          eyebrow: 'Pozisyon ve Seviye',
                          question: 'Hangi pozisyonda ve kariyer seviyesinde iş arıyorsunuz?',
                          hint: 'Sektörünüze en uygun pozisyonlar listenin en üstünde sıralanır.',
                          incompleteMessage: 'Devam etmek için Aranan Pozisyon ve Kariyer Seviyesi seçin.',
                          imageUrl: '/images/listing-slides/sector-industry.jpg',
                          autoAdvanceTrigger: 'select',
                          completionFingerprint: `${String(mergedCustomFields.desiredRole ?? '')}|${String(mergedCustomFields.experienceLevel ?? '')}`,
                          isComplete: Boolean(
                            String(mergedCustomFields.desiredRole ?? '').trim() &&
                              String(mergedCustomFields.experienceLevel ?? '').trim(),
                          ),
                          render: () => (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                              {(['desiredRole', 'experienceLevel', 'desiredRoleOther'] as const).map((k) => {
                                const f = fieldByKey.get(k);
                                if (!f) return null;
                                return (
                                  <div key={k} className="min-w-0">
                                    <DynamicField
                                      field={f}
                                      value={mergedCustomFields[k]}
                                      onChange={(val) => handleCustomFieldChange(k, val)}
                                      error={resolveFieldError(fieldErrors, k)}
                                      disabled={disabled || isBusy}
                                      context={dynamicFieldContext}
                                      isCvFilled={isCvApplied}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          ),
                        },
                        {
                          id: 'seeker-location',
                          eyebrow: 'Konum',
                          question: 'Hangi il ve ilçede yaşıyorsunuz?',
                          hint: 'Bölgenizdeki işverenlerle doğru eşleşmeniz için kullanılır.',
                          incompleteMessage: 'Devam etmek için Yaşadığınız İl ve İlçe bilgisini seçin.',
                          imageUrl: '/images/listing-slides/location-city.jpg',
                          autoAdvanceTrigger: 'select',
                          completionFingerprint: `${String(mergedCustomFields.residenceCity ?? '')}|${String(mergedCustomFields.residenceDistrict ?? '')}`,
                          isComplete: Boolean(
                            String(mergedCustomFields.residenceCity ?? '').trim() &&
                              String(mergedCustomFields.residenceDistrict ?? '').trim(),
                          ),
                          render: () => (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                              {(['residenceCity', 'residenceDistrict'] as const).map((k) => {
                                const f = fieldByKey.get(k);
                                if (!f) return null;
                                return (
                                  <div key={k} className="min-w-0">
                                    <DynamicField
                                      field={f}
                                      value={mergedCustomFields[k]}
                                      onChange={(val) => handleCustomFieldChange(k, val)}
                                      error={resolveFieldError(fieldErrors, k)}
                                      disabled={disabled || isBusy}
                                      context={dynamicFieldContext}
                                      isCvFilled={isCvApplied}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          ),
                        },
                        {
                          id: 'seeker-demographics',
                          eyebrow: 'Kişisel Bilgiler',
                          question: 'Cinsiyet ve doğum tarihi bilginiz nedir?',
                          hint: 'Bilgiler tamamlandığında bir sonraki adıma otomatik geçilir.',
                          incompleteMessage: 'Devam etmek için Cinsiyet ve Doğum Tarihi alanlarını doldurun.',
                          imageUrl: '/images/listing-slides/product-stage.jpg',
                          autoAdvanceTrigger: 'select',
                          completionFingerprint: `${String(mergedCustomFields.profileGender ?? '')}|${String(mergedCustomFields.birthDate ?? '')}`,
                          isComplete: Boolean(
                            String(mergedCustomFields.profileGender ?? '').trim() &&
                              String(mergedCustomFields.birthDate ?? '').trim().length >= 8,
                          ),
                          render: () => (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                              {(['profileGender', 'birthDate'] as const).map((k) => {
                                const f = fieldByKey.get(k);
                                if (!f) return null;
                                return (
                                  <div key={k} className="min-w-0">
                                    <DynamicField
                                      field={f}
                                      value={mergedCustomFields[k]}
                                      onChange={(val) => handleCustomFieldChange(k, val)}
                                      error={resolveFieldError(fieldErrors, k)}
                                      disabled={disabled || isBusy}
                                      context={dynamicFieldContext}
                                      isCvFilled={isCvApplied}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          ),
                        },
                      );
                    }
                  } else if (currentStep.id === 'experiences') {
                    careerSlides.push({
                      id: 'seeker-experiences',
                      eyebrow: 'Deneyimlerin',
                      question: 'İş deneyimlerinizi ekleyin veya düzenleyin',
                      hint: 'Birden fazla deneyim ekleyebilirsiniz; hazır olduğunuzda Devam Et ile ilerleyin.',
                      disableAutoAdvance: true,
                      isComplete: true,
                      render: () => (
                        <CareerExperienceEditor
                          value={parseCareerExperiences(mergedCustomFields.experiences)}
                          onChange={(next) => setCustomField('experiences', next)}
                          error={resolveFieldError(fieldErrors, 'experiences')}
                          disabled={disabled || isBusy}
                          experienceLevel={String(mergedCustomFields.experienceLevel ?? '')}
                          themeColor={categoryThemeColor}
                        />
                      ),
                    });
                  } else if (currentStep.id === 'education' || currentStep.id === 'profile') {
                    if (isHire) {
                      careerSlides.push({
                        id: 'hire-role-needs-slide',
                        eyebrow: 'Görev ve Beklentiler',
                        question: 'Pozisyonun temel sorumlulukları ve başarı beklentisi nelerdir?',
                        hint: 'Seçtiğiniz açık pozisyona ve seviyeye en uygun sorumluluklar otomatik önceliklendirilir.',
                        incompleteMessage: 'Devam etmek için en az bir Aranan Temel Sorumluluk seçin.',
                        imageUrl: '/images/listing-slides/value-proposition.jpg',
                        autoAdvanceTrigger: 'select',
                        completionFingerprint: `${String(mergedCustomFields.requiredResponsibilities ?? '')}|${String(mergedCustomFields.requiredAchievements ?? '')}`,
                        isComplete: Boolean(
                          String(mergedCustomFields.requiredResponsibilities ?? '').trim() ||
                            String(mergedCustomFields.requiredResponsibilitiesOther ?? '').trim(),
                        ),
                        render: () => (
                          <HireRoleNeedsEditor
                            value={{
                              requiredResponsibilities: String(mergedCustomFields.requiredResponsibilities ?? ''),
                              requiredResponsibilitiesOther: String(mergedCustomFields.requiredResponsibilitiesOther ?? ''),
                              requiredAchievements: String(mergedCustomFields.requiredAchievements ?? ''),
                              requiredAchievementsOther: String(mergedCustomFields.requiredAchievementsOther ?? ''),
                            }}
                            onChange={(patch) => {
                              for (const [k, v] of Object.entries(patch)) {
                                setCustomField(k, v);
                              }
                            }}
                            disabled={disabled || isBusy}
                            sector={careerSector}
                            role={careerRole}
                            experienceLevel={String(mergedCustomFields.experienceLevel ?? '')}
                            themeColor="teal"
                            errors={{
                              requiredResponsibilities: resolveFieldError(fieldErrors, 'requiredResponsibilities'),
                              requiredAchievements: resolveFieldError(fieldErrors, 'requiredAchievements'),
                            }}
                          />
                        ),
                      });
                    }
                    careerSlides.push(
                      {
                        id: 'career-education-slide',
                        eyebrow: 'Eğitim ve Sertifikalar',
                        question: isHire
                          ? 'Aranan eğitim seviyesi ve sertifikalar nelerdir?'
                          : 'Eğitim bilgileriniz ve sertifikalarınız nelerdir?',
                        hint: 'Sektör ve pozisyonunuza göre en ilgili bölüm ve sertifikalar üste çıkar.',
                        incompleteMessage: 'Devam etmek için Eğitim Seviyesi seçin.',
                        imageUrl: '/images/listing-slides/sector-industry.jpg',
                        autoAdvanceTrigger: 'select',
                        completionFingerprint: `${String(mergedCustomFields.educationLevel ?? '')}|${String(mergedCustomFields.educationField ?? '')}|${String(mergedCustomFields.certificates ?? '')}`,
                        isComplete: Boolean(String(mergedCustomFields.educationLevel ?? '').trim()),
                        render: () => (
                          <CareerEducationExtras
                            educationLevel={String(mergedCustomFields.educationLevel ?? '')}
                            educationField={String(mergedCustomFields.educationField ?? '')}
                            educationFieldOther={String(mergedCustomFields.educationFieldOther ?? '')}
                            certificates={String(mergedCustomFields.certificates ?? '')}
                            certificatesOther={String(mergedCustomFields.certificatesOther ?? '')}
                            onChange={(patch) => {
                              for (const [k, v] of Object.entries(patch)) {
                                setCustomField(k, v);
                              }
                            }}
                            disabled={disabled || isBusy}
                            audience={isHire ? 'hire' : 'seeker'}
                            sector={careerSector}
                            role={careerRole}
                            roleOther={String(mergedCustomFields.desiredRoleOther ?? '')}
                            experienceLevel={String(mergedCustomFields.experienceLevel ?? '')}
                            errors={{
                              educationLevel: resolveFieldError(fieldErrors, 'educationLevel'),
                              educationField: resolveFieldError(fieldErrors, 'educationField'),
                              certificates: resolveFieldError(fieldErrors, 'certificates'),
                            }}
                          />
                        ),
                      },
                      {
                        id: 'career-skills-slide',
                        eyebrow: 'Mesleki ve Teknik Yetkinlikler',
                        question: isHire
                          ? 'Adayda aradığınız mesleki ve teknik yetkinlikler neler?'
                          : 'Mesleki ve teknik yetkinliklerinizi seçin',
                        hint: 'İlk listede yaptığınız seçimler teknik yetkinlik listesini anlık olarak önceliklendirir.',
                        incompleteMessage: 'Devam etmek için en az bir Mesleki Yetkinlik ve bir Teknik Yetkinlik seçin.',
                        imageUrl: '/images/listing-slides/services-digital.jpg',
                        autoAdvanceTrigger: 'select',
                        completionFingerprint: `${String(mergedCustomFields.professionalSkills ?? '')}|${String(mergedCustomFields.technicalSkills ?? '')}`,
                        isComplete: Boolean(
                          String(mergedCustomFields.professionalSkills ?? '').trim() &&
                            String(mergedCustomFields.technicalSkills ?? '').trim(),
                        ),
                        render: () => (
                          <CareerSkillsEditor
                            section="skills"
                            value={{
                              professionalSkills: String(mergedCustomFields.professionalSkills ?? ''),
                              professionalSkillsOther: String(mergedCustomFields.professionalSkillsOther ?? ''),
                              technicalSkills: String(mergedCustomFields.technicalSkills ?? ''),
                              technicalSkillsOther: String(mergedCustomFields.technicalSkillsOther ?? ''),
                              leadershipExperience: String(mergedCustomFields.leadershipExperience ?? ''),
                              tools: String(mergedCustomFields.tools ?? ''),
                              toolsOther: String(mergedCustomFields.toolsOther ?? ''),
                            }}
                            onChange={(patch) => {
                              for (const [k, v] of Object.entries(patch)) {
                                setCustomField(k, v);
                              }
                            }}
                            disabled={disabled || isBusy}
                            audience={isHire ? 'hire' : 'seeker'}
                            sector={careerSector}
                            role={careerRole}
                            roleOther={String(mergedCustomFields.desiredRoleOther ?? '')}
                            experienceLevel={String(mergedCustomFields.experienceLevel ?? '')}
                            experiences={
                              !isHire ? parseCareerExperiences(mergedCustomFields.experiences) : undefined
                            }
                            errors={{
                              professionalSkills: resolveFieldError(fieldErrors, 'professionalSkills'),
                              technicalSkills: resolveFieldError(fieldErrors, 'technicalSkills'),
                            }}
                          />
                        ),
                      },
                      {
                        id: 'career-tools-languages-slide',
                        eyebrow: 'Araçlar ve Yabancı Diller',
                        question: isHire
                          ? 'Kullanılacak araçlar ve yabancı dil beklentisi nedir?'
                          : 'Kullandığınız araçlar ve bildiğiniz yabancı diller nelerdir?',
                        hint: 'Seçtiğiniz yetkinliklere uygun programlar listenin başında yer alır.',
                        imageUrl: '/images/listing-slides/business-model.jpg',
                        disableAutoAdvance: true,
                        isComplete: true,
                        render: () => (
                          <div className="space-y-4">
                            {resolveFieldError(fieldErrors, 'professionalSkills') ? (
                              <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-xs font-medium text-destructive">
                                Önceki slaytta en az bir <strong>Mesleki Yetkinlik</strong> seçmeniz gerekiyor. Sol menüden &quot;Mesleki ve Teknik Yetkinlikler&quot; adımına dönüp seçim yapabilirsiniz.
                              </div>
                            ) : null}
                            <CareerSkillsEditor
                              section="tools"
                              value={{
                                professionalSkills: String(mergedCustomFields.professionalSkills ?? ''),
                                professionalSkillsOther: String(mergedCustomFields.professionalSkillsOther ?? ''),
                                technicalSkills: String(mergedCustomFields.technicalSkills ?? ''),
                                technicalSkillsOther: String(mergedCustomFields.technicalSkillsOther ?? ''),
                                leadershipExperience: String(mergedCustomFields.leadershipExperience ?? ''),
                                tools: String(mergedCustomFields.tools ?? ''),
                                toolsOther: String(mergedCustomFields.toolsOther ?? ''),
                              }}
                              onChange={(patch) => {
                                for (const [k, v] of Object.entries(patch)) {
                                  setCustomField(k, v);
                                }
                              }}
                              disabled={disabled || isBusy}
                              audience={isHire ? 'hire' : 'seeker'}
                              sector={careerSector}
                              role={careerRole}
                              roleOther={String(mergedCustomFields.desiredRoleOther ?? '')}
                              experienceLevel={String(mergedCustomFields.experienceLevel ?? '')}
                              experiences={
                                !isHire ? parseCareerExperiences(mergedCustomFields.experiences) : undefined
                              }
                              errors={{
                                tools: resolveFieldError(fieldErrors, 'tools'),
                              }}
                            />
                            <CareerLanguagesEditor
                              value={parseCareerLanguages(
                                mergedCustomFields.languageEntries ?? mergedCustomFields.languages,
                              )}
                              onChange={(next) => {
                                setCustomField('languageEntries', next);
                                setCustomField('languages', serializeCareerLanguages(next));
                              }}
                              disabled={disabled || isBusy}
                              audience={isHire ? 'hire' : 'seeker'}
                              themeColor={categoryThemeColor}
                              error={resolveFieldError(fieldErrors, 'languages')}
                            />
                          </div>
                        ),
                      },
                    );
                  } else if (currentStep.id === 'preferences' || currentStep.id === 'offer') {
                    const salaryKey = isHire ? 'salaryRange' : 'salaryExpectation';
                    careerSlides.push(
                      {
                        id: 'career-work-location',
                        eyebrow: 'Çalışma Tercihleri',
                        question: isHire
                          ? 'Çalışma şekli ve pozisyon lokasyonu nedir?'
                          : 'Tercih ettiğiniz çalışma şekli ve şehir neresi?',
                        hint: 'Pozisyonunuza göre uzaktan, hibrit veya iş yeri seçenekleri önceliklendirilir.',
                        incompleteMessage: 'Devam etmek için Çalışma Tercihi, Çalışma Modeli ve Tercih Edilen İl alanlarını seçin.',
                        imageUrl: '/images/listing-slides/location-city.jpg',
                        autoAdvanceTrigger: 'select',
                        completionFingerprint: `${String(mergedCustomFields.workType ?? '')}|${String(mergedCustomFields.workplacePreference ?? '')}|${String(mergedCustomFields.preferredCity ?? '')}`,
                        isComplete: Boolean(
                          String(mergedCustomFields.workType ?? '').trim() &&
                            String(mergedCustomFields.workplacePreference ?? '').trim() &&
                            (/uzaktan|remote/i.test(String(mergedCustomFields.workplacePreference ?? '')) ||
                              String(mergedCustomFields.preferredCity ?? '').trim()),
                        ),
                        render: () => (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                            {(['workType', 'workplacePreference', 'preferredCity', 'preferredDistrict'] as const).map(
                              (k) => {
                                const f = fieldByKey.get(k);
                                if (!f) return null;
                                return (
                                  <div key={k} className="min-w-0">
                                    <DynamicField
                                      field={f}
                                      value={mergedCustomFields[k]}
                                      onChange={(val) => handleCustomFieldChange(k, val)}
                                      error={resolveFieldError(fieldErrors, k)}
                                      disabled={disabled || isBusy}
                                      context={dynamicFieldContext}
                                    />
                                  </div>
                                );
                              },
                            )}
                          </div>
                        ),
                      },
                      {
                        id: 'career-salary-availability',
                        eyebrow: 'Ücret ve Başlangıç',
                        question: isHire
                          ? 'Sunulan maaş aralığı ve başlangıç zamanı nedir?'
                          : 'Maaş beklentiniz ve işe başlangıç durumunuz nedir?',
                        hint: 'İsterseniz maaş alanı için Görüşmede belirlenecek / Belirtmek istemiyorum seçeneğini kullanabilirsiniz.',
                        incompleteMessage: isHire
                          ? 'Devam etmek için Maaş Aralığı ve İşe Başlama alanlarını seçin.'
                          : 'Devam etmek için İşe Başlama Uygunluğu alanını seçin.',
                        imageUrl: '/images/listing-slides/funding-capital.jpg',
                        autoAdvanceTrigger: 'select',
                        completionFingerprint: `${String(mergedCustomFields[salaryKey] ?? '')}|${String(mergedCustomFields.availability ?? '')}`,
                        isComplete: Boolean(
                          String(mergedCustomFields.availability ?? '').trim() &&
                            (!isHire || String(mergedCustomFields[salaryKey] ?? '').trim()),
                        ),
                        render: () => (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                            {([salaryKey, 'availability'] as const).map((k) => {
                              const f = fieldByKey.get(k);
                              if (!f) return null;
                              return (
                                <div key={k} className="min-w-0">
                                  <DynamicField
                                    field={f}
                                    value={mergedCustomFields[k]}
                                    onChange={(val) => handleCustomFieldChange(k, val)}
                                    error={resolveFieldError(fieldErrors, k)}
                                    disabled={disabled || isBusy}
                                    context={dynamicFieldContext}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        ),
                      },
                      {
                        id: 'career-summary-slide',
                        eyebrow: isHire ? 'Pozisyon Özeti' : 'Kariyer Özeti',
                        question: isHire
                          ? 'Pozisyon ve şirket beklentilerini özetleyin'
                          : 'Kendinizi ve kariyer hedefinizi kısaca özetleyin',
                        hint: 'Bu adımdan sonra manuel olarak Devam Et ile ilerleyebilirsiniz.',
                        imageUrl: '/images/listing-slides/summary-media.jpg',
                        disableAutoAdvance: true,
                        isComplete: Boolean(
                          core.longDescription?.trim() &&
                            core.longDescription.trim().length >= 20 &&
                            !getMeaninglessTextError(core.longDescription),
                        ),
                        render: () => (
                          <CoreListingFields
                            values={core}
                            onChange={handleCoreChange}
                            include={['longDescription']}
                            labels={coreFieldLabels}
                            fieldUi={coreFieldUi}
                            errors={{
                              longDescription: resolveFieldError(fieldErrors, 'longDescription'),
                            }}
                            disabled={disabled || isBusy}
                            themeColor={categoryThemeColor}
                          />
                        ),
                      },
                    );
                  }

                  return (
                    <ConversationalStepSlides
                      key={`${categoryId}-${currentStep.id}`}
                      stepTitle={currentStep.title}
                      stepDescription={currentStep.description}
                      theme={theme}
                      slides={careerSlides}
                      onCompleteStep={() => void goNext()}
                      disabled={disabled || isBusy}
                    />
                  );
                })()
              ) : isUniversalConversationalStep ? (
                (() => {
                  const OPTIONAL_KEYS = new Set([
                    'pitchDeckUrl',
                    'demoUrl',
                    'website',
                    'useOfFundsDetail',
                    'investmentAmountCustom',
                    'financialProjectionsSummary',
                    'exitStrategy',
                    'competitiveAdvantage',
                    'sectorOther',
                    'businessTypeOther',
                    'preferredBusinessTypesOther',
                    'preferredDistrictOther',
                    'desiredRoleOther',
                  ]);

                  const blueprints: SlideGroupBlueprint[] = isSeekingFundingStep
                    ? buildSeekingFundingSlides(visibleStepCustomKeys, fieldByKey)
                    : isInvestmentSummaryStep
                      ? buildSeekingSummarySlides(
                          visibleStepCustomKeys,
                          fieldByKey,
                          Boolean(currentStep.meta?.includes('images')),
                        )
                      : isFounderPartnershipTypeStep
                        ? buildFounderPartnershipSlides({
                            visibleCustomKeys: visibleStepCustomKeys,
                            fieldByKey,
                            intent: partnershipIntent,
                          })
                        : buildGenericStepSlides({
                            stepId: currentStep.id,
                            stepTitle: currentStep.title,
                            coreFields: currentStep.coreFields ?? [],
                            customKeys: visibleStepCustomKeys,
                            fieldByKey,
                            hasImages: Boolean(currentStep.meta?.includes('images')),
                          });

                  const isValFilled = (v: unknown, key?: string) => {
                    if (Array.isArray(v)) return v.length > 0;
                    if (typeof v === 'boolean') return true;
                    const str = String(v ?? '').trim();
                    if (!str) return false;
                    if (key && /(url|website|email|mail|phone|tel|link)/i.test(key)) return true;
                    return !getMeaninglessTextError(str, { fieldKey: key, allowNumeric: true });
                  };

                  const slides: ConversationalSlideItem[] = blueprints.map((bp) => {
                    const requiredCustomKeys = bp.customKeys.filter(
                      (k) => Boolean(fieldByKey.get(k)?.required) && !OPTIONAL_KEYS.has(k),
                    );
                    const coreComplete = bp.coreKeys.every((ck) => {
                      if (ck === 'title')
                        return Boolean(
                          core.title?.trim() &&
                            core.title.trim().length >= 3 &&
                            !getMeaninglessTextError(core.title),
                        );
                      if (ck === 'shortDescription')
                        return Boolean(
                          core.shortDescription?.trim() &&
                            core.shortDescription.trim().length >= 3 &&
                            !getMeaninglessTextError(core.shortDescription),
                        );
                      if (ck === 'longDescription')
                        return Boolean(
                          core.longDescription?.trim() &&
                            core.longDescription.trim().length >= 30 &&
                            !getMeaninglessTextError(core.longDescription),
                        );
                      if (ck === 'city') {
                        return Boolean(
                          core.city?.trim() &&
                            (core.city === 'Belirtilmedi' || core.district?.trim()),
                        );
                      }
                      if (ck === 'remotePolicy') return Boolean(core.remotePolicy);
                      return true;
                    });
                    const customComplete = requiredCustomKeys.every((k) =>
                      isValFilled(mergedCustomFields[k], k),
                    );
                    const optionalTextValid = bp.customKeys.every((k) => {
                      if (requiredCustomKeys.includes(k)) return true;
                      const v = mergedCustomFields[k];
                      if (typeof v !== 'string' || v.trim().length < 3) return true;
                      if (/(url|website|email|mail|phone|tel|link)/i.test(k)) return true;
                      return !getMeaninglessTextError(v, { fieldKey: k, allowNumeric: true });
                    });
                    const onlyOptional =
                      bp.includeImages ||
                      (bp.coreKeys.length === 0 && requiredCustomKeys.length === 0);

                    const missingLabels: string[] = [];
                    for (const ck of bp.coreKeys) {
                      if (ck === 'title' && !(core.title?.trim() && core.title.trim().length >= 3 && !getMeaninglessTextError(core.title))) {
                        missingLabels.push('Başlık');
                      } else if (ck === 'shortDescription' && !(core.shortDescription?.trim() && core.shortDescription.trim().length >= 3 && !getMeaninglessTextError(core.shortDescription))) {
                        missingLabels.push('Kısa Özet');
                      } else if (ck === 'longDescription' && !(core.longDescription?.trim() && core.longDescription.trim().length >= 30 && !getMeaninglessTextError(core.longDescription))) {
                        missingLabels.push('Detaylı Açıklama (en az 30 karakter)');
                      } else if (ck === 'city' && !(core.city?.trim() && (core.city === 'Belirtilmedi' || core.district?.trim()))) {
                        missingLabels.push('İl ve İlçe');
                      }
                    }
                    for (const rk of requiredCustomKeys) {
                      if (!isValFilled(mergedCustomFields[rk], rk)) {
                        missingLabels.push(fieldByKey.get(rk)?.label ?? rk);
                      }
                    }
                    const slideIncompleteMessage =
                      missingLabels.length > 0
                        ? `Devam etmek için şu alanları eksiksiz ve anlaşılır doldurun: ${missingLabels.join(', ')}.`
                        : 'Devam etmek için bu sayfadaki hatalı veya anlamsız metinleri düzeltin.';

                    const fingerprint = [
                      ...bp.coreKeys.map((ck) =>
                        ck === 'city'
                          ? `${core.city ?? ''}|${core.district ?? ''}`
                          : String((core as Record<string, unknown>)[ck] ?? ''),
                      ),
                      ...bp.customKeys.map((k) => {
                        const v = mergedCustomFields[k];
                        return Array.isArray(v) ? JSON.stringify(v) : String(v ?? '');
                      }),
                    ].join('||');

                    return {
                      id: bp.id,
                      eyebrow: bp.eyebrow,
                      question: bp.question,
                      hint: bp.hint,
                      incompleteMessage: slideIncompleteMessage,
                      imageUrl: bp.imageUrl,
                      autoAdvanceTrigger: bp.autoAdvanceTrigger,
                      disableAutoAdvance: Boolean(
                        isInvestmentSummaryStep ||
                          bp.includeImages ||
                          bp.includeAiSummary ||
                          bp.coreKeys.includes('longDescription') ||
                          onlyOptional,
                      ),
                      completionFingerprint: fingerprint,
                      isComplete: bp.includeImages ? true : coreComplete && customComplete && optionalTextValid,
                      render: () => (
                        <div className="space-y-3.5">
                          {bp.coreKeys.length > 0 && (
                            <CoreListingFields
                              values={core}
                              onChange={(next) => {
                                const cityChanged = next.city !== core.city;
                                handleCoreChange(next);
                                if (cityChanged) {
                                  setCustomField('district', next.city === 'Belirtilmedi' ? 'Belirtilmedi' : '');
                                  setCustomField('districtOther', '');
                                }
                              }}
                              include={bp.coreKeys}
                              extendedCities={usesExtendedCities && bp.coreKeys.includes('city')}
                              cityRequired={bp.coreKeys.includes('city')}
                              districtRequired={bp.coreKeys.includes('city')}
                              allowLocationNotSpecified={isNonPhysicalCategoryContext({
                                categoryId,
                                sector: customFields.sector,
                                businessModel: customFields.businessModel,
                                title: core.title,
                                values: mergedCustomFields,
                              })}
                              labels={coreFieldLabels}
                              fieldUi={coreFieldUi}
                              errors={{
                                title: resolveFieldError(fieldErrors, 'title'),
                                shortDescription: resolveFieldError(fieldErrors, 'shortDescription'),
                                longDescription: resolveFieldError(fieldErrors, 'longDescription'),
                                city: resolveFieldError(fieldErrors, 'city'),
                                remotePolicy: resolveFieldError(fieldErrors, 'remotePolicy'),
                              }}
                              disabled={disabled || isBusy}
                              themeColor={categoryThemeColor}
                            />
                          )}

                          {bp.customKeys.length > 0 && (
                            <div
                              className={cn(
                                'gap-3.5 items-start',
                                bp.customKeys.length >= 2 &&
                                  !bp.customKeys.some((k) => fieldByKey.get(k)?.type === 'textarea')
                                  ? 'grid grid-cols-1 sm:grid-cols-2'
                                  : 'space-y-3.5',
                              )}
                            >
                              {bp.customKeys.map((key) => {
                                const field = fieldByKey.get(key);
                                if (!field) return null;
                                const isOtherKey = key.endsWith('Other');
                                const baseKey = isOtherKey ? key.replace(/Other$/, '') : null;
                                if (isOtherKey && baseKey && fieldByKey.has(baseKey)) {
                                  const baseVal = mergedCustomFields[baseKey];
                                  const isOtherSelected = Array.isArray(baseVal)
                                    ? baseVal.some((v) => typeof v === 'string' && (v.includes('Diğer') || v.includes('Kendim')))
                                    : typeof baseVal === 'string' && (baseVal.includes('Diğer') || baseVal.includes('Kendim'));
                                  if (!isOtherSelected) return null;
                                }
                                const isReq = Boolean(
                                  field.required &&
                                    !OPTIONAL_KEYS.has(key) &&
                                    !key.endsWith('Other') &&
                                    !key.endsWith('Custom'),
                                );
                                return (
                                  <div key={key} className="min-w-0">
                                    <DynamicField
                                      field={isReq ? { ...field, required: true } : { ...field, required: false }}
                                      value={mergedCustomFields[key]}
                                      onChange={(val) => handleCustomFieldChange(key, val)}
                                      error={resolveFieldError(fieldErrors, key)}
                                      disabled={disabled || isBusy}
                                      context={dynamicFieldContext}
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {bp.includeAiSummary && (
                            <InvestmentAiAnalyzePanel
                              title={core.title ?? ''}
                              city={core.city}
                              customFields={mergedCustomFields}
                              longDescription={core.longDescription ?? ''}
                              disabled={disabled || isBusy}
                              stored={acceptedInvestmentAiAnalysisOrNull(
                                mergedCustomFields.investmentAiAnalysis,
                              )}
                              onStore={(value) =>
                                setCustomField(
                                  'investmentAiAnalysis',
                                  acceptedInvestmentAiAnalysisOrNull(value),
                                )
                              }
                              onAcceptSummary={({ longDescription, shortDescription }) => {
                                setCore((prev) => ({
                                  ...prev,
                                  longDescription,
                                  shortDescription: shortDescription || prev.shortDescription,
                                }));
                              }}
                            />
                          )}

                          {bp.includeImages && (
                            <ImagesInput
                              value={images}
                              onChange={setImages}
                              disabled={disabled || isBusy}
                              userId={userId}
                              aiImageContext={{
                                title: core.title,
                                description: core.longDescription || core.shortDescription,
                                sector: String(mergedCustomFields.sector || mergedCustomFields.primarySector || ''),
                                categorySlug: categoryId,
                                customFields: mergedCustomFields,
                              }}
                              label={categoryId === CATEGORY_IDS.iseAl ? 'Firma Görseli' : undefined}
                              helperText={
                                categoryId === CATEGORY_IDS.iseAl
                                  ? 'Firma logosu veya ofis görseli ekleyebilirsiniz. İlk görsel kapak olarak kullanılır.'
                                  : undefined
                              }
                            />
                          )}
                        </div>
                      ),
                    };
                  });

                  return (
                    <ConversationalStepSlides
                      key={`${categoryId}-${currentStep.id}`}
                      disabled={disabled || isBusy}
                      onCompleteStep={goNext}
                      stepTitle={currentStep.title}
                      stepDescription={currentStep.description}
                      theme={theme}
                      slides={slides}
                    />
                  );
                })()
              ) : isFormStep && stepIndex === 0 && (categoryId === CATEGORY_IDS.isletmeDevri || categoryId === CATEGORY_IDS.bayilikAl || categoryId === CATEGORY_IDS.ortakBul) ? (
                <div className="space-y-4">
                  {userCompanies.length > 0 && (fieldByKey.get('businessName') || fieldByKey.get('companyName')) && (
                    <div className="flex items-center justify-between text-xs px-3 py-2 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 rounded-lg">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>İşletme: {activeCompany?.name || userCompanies[0].name}</span>
                      </span>
                      {userCompanies.length > 1 && (
                        <select
                          value={activeCompany?.id || ''}
                          onChange={(e) => {
                            const comp = userCompanies.find((c) => c.id === e.target.value);
                            if (comp) {
                              switchToCompany(comp.id);
                              if (fieldByKey.get('businessName')) {
                                handleCustomFieldChange('businessName', comp.name);
                              }
                              if (fieldByKey.get('companyName')) {
                                handleCustomFieldChange('companyName', comp.name);
                              }
                            }
                          }}
                          className="text-[11px] bg-white dark:bg-zinc-800 rounded px-2 py-0.5 border border-slate-200 dark:border-zinc-700 font-medium text-slate-700 dark:text-slate-200"
                        >
                          {userCompanies.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}

                  <div className="relative grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3.5 items-start">
                    {/* Middle Vertical Divider */}
                    <div
                      aria-hidden="true"
                      className={cn('hidden md:block absolute left-1/2 top-0 bottom-0 -ml-px w-px pointer-events-none', theme.dividerColor)}
                    />

                    {/* Left Column: Başlık, Kısa Açıklama, Varsa Tabela/Marka Adı */}
                    <div className="space-y-4 w-full min-w-0">
                      <CoreListingFields
                        values={core}
                        onChange={(next) => {
                          const cityChanged = next.city !== core.city;
                          handleCoreChange(next);
                          if (cityChanged) {
                            setCustomField('district', '');
                            setCustomField('districtOther', '');
                          }
                        }}
                        include={['title', 'shortDescription']}
                        labels={coreFieldLabels}
                        fieldUi={coreFieldUi}
                        errors={{
                          title: resolveFieldError(fieldErrors, 'title'),
                          shortDescription: resolveFieldError(fieldErrors, 'shortDescription'),
                        }}
                        disabled={disabled || isBusy}
                        themeColor={categoryThemeColor}
                      />

                      {fieldByKey.get('businessName') ? (
                        <div className="space-y-2">
                          <DynamicField
                            field={fieldByKey.get('businessName')!}
                            value={mergedCustomFields.businessName}
                            onChange={(val) => handleCustomFieldChange('businessName', val)}
                            error={resolveFieldError(fieldErrors, 'businessName')}
                            disabled={disabled || isBusy}
                            context={dynamicFieldContext}
                          />
                        </div>
                      ) : null}

                      {fieldByKey.get('brandName') ? (
                        <div className="space-y-2">
                          <DynamicField
                            field={fieldByKey.get('brandName')!}
                            value={mergedCustomFields.brandName}
                            onChange={(val) => handleCustomFieldChange('brandName', val)}
                            error={resolveFieldError(fieldErrors, 'brandName')}
                            disabled={disabled || isBusy}
                            context={dynamicFieldContext}
                          />
                        </div>
                      ) : null}
                    </div>

                    {/* Right Column: İşletme Türleri, Sektörler, Ortaklık Türleri */}
                    <div className="space-y-4 w-full min-w-0">
                      {restCustomKeys
                        .filter((key) => key !== 'businessName' && key !== 'brandName')
                        .map((key) => {
                          const field = fieldByKey.get(key);
                          if (!field) return null;
                          return (
                            <div key={key} className="space-y-2">
                              <DynamicField
                                field={field}
                                value={mergedCustomFields[key]}
                                onChange={(val) => handleCustomFieldChange(key, val)}
                                error={resolveFieldError(fieldErrors, key)}
                                disabled={disabled || isBusy}
                                context={dynamicFieldContext}
                              />
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              ) : isFormStep && stepIndex === 0 && (categoryId === CATEGORY_IDS.isBul || categoryId === CATEGORY_IDS.iseAl) ? (
                <div className="space-y-4">
                  {userCompanies.length > 0 && fieldByKey.get('companyName') && (
                    <div className="flex items-center justify-between text-xs px-3 py-2 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 rounded-lg">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>İşletme: {activeCompany?.name || userCompanies[0].name}</span>
                      </span>
                      {userCompanies.length > 1 && (
                        <select
                          value={activeCompany?.id || ''}
                          onChange={(e) => {
                            const comp = userCompanies.find((c) => c.id === e.target.value);
                            if (comp) {
                              switchToCompany(comp.id);
                              handleCustomFieldChange('companyName', comp.name);
                              if (comp.industry && !mergedCustomFields.primarySector) {
                                handleCustomFieldChange('primarySector', comp.industry);
                              }
                            }
                          }}
                          className="text-[11px] bg-white dark:bg-zinc-800 rounded px-2 py-0.5 border border-slate-200 dark:border-zinc-700 font-medium text-slate-700 dark:text-slate-200"
                        >
                          {userCompanies.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}

                  <div className="relative grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3.5 items-start">
                    {/* Middle Vertical Divider */}
                    <div
                      aria-hidden="true"
                      className={cn('hidden md:block absolute left-1/2 top-0 bottom-0 -ml-px w-px pointer-events-none', theme.dividerColor)}
                    />

                    {/* Row 1, Col 1: İsim Soyisim (isBul) veya Firma Adı (iseAl) */}
                    <div className="w-full min-w-0">
                      {fieldByKey.get('fullName') ? (
                        <DynamicField
                          field={fieldByKey.get('fullName')!}
                          value={mergedCustomFields.fullName ?? ''}
                          onChange={(val) => {
                            handleCustomFieldChange('fullName', val);
                            if (cvFilledKeys.has('fullName')) {
                              setCvFilledKeys((prev) => {
                                const next = new Set(prev);
                                next.delete('fullName');
                                return next;
                              });
                            }
                          }}
                          isCvFilled={cvFilledKeys.has('fullName')}
                          error={resolveFieldError(fieldErrors, 'fullName')}
                          disabled={disabled || isBusy}
                          context={dynamicFieldContext}
                        />
                      ) : fieldByKey.get('companyName') ? (
                        <DynamicField
                          field={fieldByKey.get('companyName')!}
                          value={mergedCustomFields.companyName}
                          onChange={(val) => handleCustomFieldChange('companyName', val)}
                          error={resolveFieldError(fieldErrors, 'companyName')}
                          disabled={disabled || isBusy}
                          context={dynamicFieldContext}
                        />
                      ) : null}
                    </div>

                  {/* Row 1, Col 2: Pozisyon / Açık Pozisyon */}
                  <div className="w-full min-w-0 space-y-2">
                    {fieldByKey.get('desiredRole') ? (
                      <>
                        <DynamicField
                          field={fieldByKey.get('desiredRole')!}
                          value={mergedCustomFields.desiredRole}
                          onChange={(val) => {
                            handleCustomFieldChange('desiredRole', val);
                            if (cvFilledKeys.has('desiredRole')) {
                              setCvFilledKeys((prev) => {
                                const next = new Set(prev);
                                next.delete('desiredRole');
                                return next;
                              });
                            }
                          }}
                          isCvFilled={cvFilledKeys.has('desiredRole')}
                          error={resolveFieldError(fieldErrors, 'desiredRole')}
                          disabled={disabled || isBusy}
                          context={dynamicFieldContext}
                        />
                        {isManualCareerOption(mergedCustomFields.desiredRole) && (
                          <div className="pt-1">
                            <DynamicField
                              field={
                                fieldByKey.get('desiredRoleOther') ?? {
                                  key: 'desiredRoleOther',
                                  label: 'Özel Pozisyon / Unvan Belirtin',
                                  type: 'string',
                                  required: true,
                                }
                              }
                              value={mergedCustomFields.desiredRoleOther ?? ''}
                              onChange={(val) => handleCustomFieldChange('desiredRoleOther', val)}
                              error={resolveFieldError(fieldErrors, 'desiredRoleOther')}
                              disabled={disabled || isBusy}
                              context={dynamicFieldContext}
                            />
                          </div>
                        )}
                      </>
                    ) : null}
                  </div>

                  {/* Row 2, Col 1: Sektör */}
                  <div className="w-full min-w-0 space-y-2">
                    {fieldByKey.get('primarySector') ? (
                      <>
                        <DynamicField
                          field={fieldByKey.get('primarySector')!}
                          value={mergedCustomFields.primarySector}
                          onChange={(val) => {
                            handleCustomFieldChange('primarySector', val);
                            if (cvFilledKeys.has('primarySector')) {
                              setCvFilledKeys((prev) => {
                                const next = new Set(prev);
                                next.delete('primarySector');
                                return next;
                              });
                            }
                          }}
                          isCvFilled={cvFilledKeys.has('primarySector')}
                          error={resolveFieldError(fieldErrors, 'primarySector')}
                          disabled={disabled || isBusy}
                          context={dynamicFieldContext}
                        />
                        {isManualCareerOption(mergedCustomFields.primarySector) && (
                          <div className="pt-1">
                            <DynamicField
                              field={
                                fieldByKey.get('sectorOther') ?? {
                                  key: 'sectorOther',
                                  label: 'Özel Sektör Belirtin',
                                  type: 'string',
                                  required: true,
                                }
                              }
                              value={mergedCustomFields.sectorOther ?? ''}
                              onChange={(val) => handleCustomFieldChange('sectorOther', val)}
                              error={resolveFieldError(fieldErrors, 'sectorOther')}
                              disabled={disabled || isBusy}
                              context={dynamicFieldContext}
                            />
                          </div>
                        )}
                      </>
                    ) : null}
                  </div>

                  {/* Row 2, Col 2: Deneyim Seviyesi / Aranan Seviye */}
                  <div className="w-full min-w-0">
                    {fieldByKey.get('experienceLevel') ? (
                      <DynamicField
                        field={fieldByKey.get('experienceLevel')!}
                        value={mergedCustomFields.experienceLevel}
                        onChange={(val) => {
                          handleCustomFieldChange('experienceLevel', val);
                          if (cvFilledKeys.has('experienceLevel')) {
                            setCvFilledKeys((prev) => {
                              const next = new Set(prev);
                              next.delete('experienceLevel');
                              return next;
                            });
                          }
                        }}
                        isCvFilled={cvFilledKeys.has('experienceLevel')}
                        error={resolveFieldError(fieldErrors, 'experienceLevel')}
                        disabled={disabled || isBusy}
                        context={dynamicFieldContext}
                      />
                    ) : null}
                  </div>

                  {/* Row 3, Col 1: Şehir (İl) */}
                  <div className="w-full min-w-0">
                    {fieldByKey.get('residenceCity') ? (
                      <DynamicField
                        field={fieldByKey.get('residenceCity')!}
                        value={mergedCustomFields.residenceCity}
                        onChange={(val) => {
                          handleCustomFieldChange('residenceCity', val);
                          if (cvFilledKeys.has('residenceCity')) {
                            setCvFilledKeys((prev) => {
                              const next = new Set(prev);
                              next.delete('residenceCity');
                              return next;
                            });
                          }
                        }}
                        isCvFilled={cvFilledKeys.has('residenceCity')}
                        error={resolveFieldError(fieldErrors, 'residenceCity')}
                        disabled={disabled || isBusy}
                        context={dynamicFieldContext}
                      />
                    ) : null}
                  </div>

                  {/* Row 3, Col 2: İlçe */}
                  <div className="w-full min-w-0 space-y-2">
                    {fieldByKey.get('residenceDistrict') ? (
                      <>
                        <DynamicField
                          field={fieldByKey.get('residenceDistrict')!}
                          value={mergedCustomFields.residenceDistrict}
                          onChange={(val) => {
                            handleCustomFieldChange('residenceDistrict', val);
                            if (cvFilledKeys.has('residenceDistrict')) {
                              setCvFilledKeys((prev) => {
                                const next = new Set(prev);
                                next.delete('residenceDistrict');
                                return next;
                              });
                            }
                          }}
                          isCvFilled={cvFilledKeys.has('residenceDistrict')}
                          error={resolveFieldError(fieldErrors, 'residenceDistrict')}
                          disabled={disabled || isBusy}
                          context={dynamicFieldContext}
                        />
                        {isManualCareerOption(mergedCustomFields.residenceDistrict) && (
                          <div className="pt-1">
                            <DynamicField
                              field={
                                fieldByKey.get('districtOther') ?? {
                                  key: 'districtOther',
                                  label: 'Özel İlçe Belirtin',
                                  type: 'string',
                                  required: true,
                                }
                              }
                              value={mergedCustomFields.districtOther ?? ''}
                              onChange={(val) => handleCustomFieldChange('districtOther', val)}
                              error={resolveFieldError(fieldErrors, 'districtOther')}
                              disabled={disabled || isBusy}
                              context={dynamicFieldContext}
                            />
                          </div>
                        )}
                      </>
                    ) : null}
                  </div>

                  {/* Row 4 (varsa): Cinsiyet & Doğum Tarihi (isBul) */}
                  {fieldByKey.get('profileGender') ? (
                    <div className="w-full min-w-0">
                      <DynamicField
                        field={fieldByKey.get('profileGender')!}
                        value={mergedCustomFields.profileGender}
                        onChange={(val) => {
                          handleCustomFieldChange('profileGender', val);
                          if (cvFilledKeys.has('profileGender')) {
                            setCvFilledKeys((prev) => {
                              const next = new Set(prev);
                              next.delete('profileGender');
                              return next;
                            });
                          }
                        }}
                        isCvFilled={cvFilledKeys.has('profileGender')}
                        error={resolveFieldError(fieldErrors, 'profileGender')}
                        disabled={disabled || isBusy}
                        context={dynamicFieldContext}
                      />
                    </div>
                  ) : null}

                  {fieldByKey.get('birthDate') ? (
                    <div className="w-full min-w-0">
                      <DynamicField
                        field={fieldByKey.get('birthDate')!}
                        value={mergedCustomFields.birthDate}
                        onChange={(val) => {
                          handleCustomFieldChange('birthDate', val);
                          if (cvFilledKeys.has('birthDate')) {
                            setCvFilledKeys((prev) => {
                              const next = new Set(prev);
                              next.delete('birthDate');
                              return next;
                            });
                          }
                        }}
                        isCvFilled={cvFilledKeys.has('birthDate')}
                        error={resolveFieldError(fieldErrors, 'birthDate')}
                        disabled={disabled || isBusy}
                        context={dynamicFieldContext}
                      />
                    </div>
                  ) : null}
                  </div>
                </div>
              ) : isFormStep && (currentStep.id === 'offer' || currentStep.id === 'preferences') && (categoryId === CATEGORY_IDS.iseAl || categoryId === CATEGORY_IDS.isBul) ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3.5 items-start">
                  {/* Row 1, Col 1: Çalışma Tipi */}
                  <div className="w-full min-w-0">
                    {fieldByKey.get('workType') ? (
                      <DynamicField
                        field={fieldByKey.get('workType')!}
                        value={mergedCustomFields.workType}
                        onChange={(val) => handleCustomFieldChange('workType', val)}
                        error={resolveFieldError(fieldErrors, 'workType')}
                        disabled={disabled || isBusy}
                        context={dynamicFieldContext}
                      />
                    ) : null}
                  </div>

                  {/* Row 1, Col 2: Çalışma Modeli */}
                  <div className="w-full min-w-0">
                    {fieldByKey.get('workplacePreference') ? (
                      <DynamicField
                        field={fieldByKey.get('workplacePreference')!}
                        value={mergedCustomFields.workplacePreference}
                        onChange={(val) => handleCustomFieldChange('workplacePreference', val)}
                        error={resolveFieldError(fieldErrors, 'workplacePreference')}
                        disabled={disabled || isBusy}
                        context={dynamicFieldContext}
                      />
                    ) : null}
                  </div>

                  {/* Row 2, Col 1: Çalışma İli */}
                  <div className="w-full min-w-0">
                    {fieldByKey.get('preferredCity') ? (
                      <DynamicField
                        field={fieldByKey.get('preferredCity')!}
                        value={mergedCustomFields.preferredCity}
                        onChange={(val) => handleCustomFieldChange('preferredCity', val)}
                        error={resolveFieldError(fieldErrors, 'preferredCity')}
                        disabled={disabled || isBusy}
                        context={dynamicFieldContext}
                      />
                    ) : null}
                  </div>

                  {/* Row 2, Col 2: Çalışma İlçesi */}
                  <div className="w-full min-w-0 space-y-2">
                    {fieldByKey.get('preferredDistrict') ? (
                      <DynamicField
                        field={fieldByKey.get('preferredDistrict')!}
                        value={mergedCustomFields.preferredDistrict}
                        onChange={(val) => handleCustomFieldChange('preferredDistrict', val)}
                        error={resolveFieldError(fieldErrors, 'preferredDistrict')}
                        disabled={disabled || isBusy}
                        context={dynamicFieldContext}
                      />
                    ) : null}
                    {isManualCareerOption(mergedCustomFields.preferredDistrict) && fieldByKey.get('preferredDistrictOther') ? (
                      <DynamicField
                        field={fieldByKey.get('preferredDistrictOther')!}
                        value={mergedCustomFields.preferredDistrictOther}
                        onChange={(val) => handleCustomFieldChange('preferredDistrictOther', val)}
                        error={resolveFieldError(fieldErrors, 'preferredDistrictOther')}
                        disabled={disabled || isBusy}
                        context={dynamicFieldContext}
                      />
                    ) : null}
                  </div>

                  {/* Row 3, Col 1: Maaş Aralığı / Ücret Beklentisi */}
                  <div className="w-full min-w-0">
                    {fieldByKey.get('salaryRange') ? (
                      <DynamicField
                        field={fieldByKey.get('salaryRange')!}
                        value={mergedCustomFields.salaryRange}
                        onChange={(val) => handleCustomFieldChange('salaryRange', val)}
                        error={resolveFieldError(fieldErrors, 'salaryRange')}
                        disabled={disabled || isBusy}
                        context={dynamicFieldContext}
                      />
                    ) : fieldByKey.get('salaryExpectation') ? (
                      <DynamicField
                        field={fieldByKey.get('salaryExpectation')!}
                        value={mergedCustomFields.salaryExpectation}
                        onChange={(val) => handleCustomFieldChange('salaryExpectation', val)}
                        error={resolveFieldError(fieldErrors, 'salaryExpectation')}
                        disabled={disabled || isBusy}
                        context={dynamicFieldContext}
                      />
                    ) : null}
                  </div>

                  {/* Row 3, Col 2: İşe Başlama */}
                  <div className="w-full min-w-0">
                    {fieldByKey.get('availability') ? (
                      <DynamicField
                        field={fieldByKey.get('availability')!}
                        value={mergedCustomFields.availability}
                        onChange={(val) => handleCustomFieldChange('availability', val)}
                        error={resolveFieldError(fieldErrors, 'availability')}
                        disabled={disabled || isBusy}
                        context={dynamicFieldContext}
                      />
                    ) : null}
                  </div>
                </div>
              ) : (
                (() => {
                  const orderedKeys = restCustomKeys.filter((key) => fieldByKey.has(key));
                  if (orderedKeys.length === 0) return null;

                  // Yalnızca gerçek uzun/yüksek özel bileşenler tam genişlikte altta yer alır
                  const isTallFullWidthWidget = (key: string): boolean => {
                    const f = fieldByKey.get(key);
                    if (!f) return false;
                    return (
                      f.type === 'textarea' ||
                      key === 'servicesList' ||
                      key === 'serviceDistricts' ||
                      key === 'capabilities' ||
                      key === 'availableCities' ||
                      key === 'relevantExperience' ||
                      key === 'requiredResponsibilities'
                    );
                  };

                  const standardKeys = orderedKeys.filter((k) => !isTallFullWidthWidget(k));
                  const tallKeys = orderedKeys.filter((k) => isTallFullWidthWidget(k));

                  // Sol ve sağ sütunları her zaman birebir 50/50 satır sayısında eşitle
                  const mid = Math.ceil(standardKeys.length / 2);
                  const leftKeys = standardKeys.slice(0, mid);
                  const rightKeys = standardKeys.slice(mid);

                  const renderCustomKey = (key: string) => {
                    const field = fieldByKey.get(key);
                    if (!field) return null;
                    return (
                      <div key={key} className="space-y-1 w-full min-w-0">
                        <DynamicField
                          field={field}
                          value={
                            categoryId === CATEGORY_IDS.yatirimBul
                              ? displaySeekingMetricValue(key, mergedCustomFields)
                              : mergedCustomFields[key]
                          }
                          onChange={(val) => {
                            handleCustomFieldChange(key, val);
                            if (cvFilledKeys.has(key)) {
                              setCvFilledKeys((prev) => {
                                const next = new Set(prev);
                                next.delete(key);
                                return next;
                              });
                            }
                          }}
                          isCvFilled={cvFilledKeys.has(key)}
                          error={resolveFieldError(fieldErrors, key)}
                          disabled={disabled || isBusy}
                          context={dynamicFieldContext}
                        />
                        {(key === 'desiredRoleOther' || key === 'roleOther') && String(mergedCustomFields[key] ?? '').trim() ? (
                          <CareerManualAssist
                            kind="role"
                            text={String(mergedCustomFields[key] ?? '')}
                            catalog={getPositionsForSector(
                              String(mergedCustomFields.primarySector ?? ''),
                            )}
                            sector={String(mergedCustomFields.primarySector ?? '')}
                            experienceLevel={String(mergedCustomFields.experienceLevel ?? '')}
                            disabled={disabled || isBusy}
                            onAcceptCatalog={(items) => {
                              const first = items[0];
                              if (!first) return;
                              const targetKey = key === 'desiredRoleOther' ? 'desiredRole' : 'role';
                              setCustomField(targetKey, first);
                              setCustomField(key, '');
                            }}
                          />
                        ) : null}
                      </div>
                    );
                  };

                  return (
                    <div className="space-y-5">
                      {standardKeys.length > 0 && (
                        rightKeys.length === 0 ? (
                          <div className="space-y-5">{leftKeys.map(renderCustomKey)}</div>
                        ) : (
                          <div className="relative grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 items-start">
                            <div
                              aria-hidden="true"
                              className={cn(
                                'hidden md:block absolute left-1/2 top-0 bottom-0 -ml-px w-px pointer-events-none',
                                theme.dividerColor,
                              )}
                            />
                            <div className="space-y-5 w-full min-w-0">{leftKeys.map(renderCustomKey)}</div>
                            <div className="space-y-5 w-full min-w-0">{rightKeys.map(renderCustomKey)}</div>
                          </div>
                        )
                      )}
                      {tallKeys.length > 0 && (
                        <div className="space-y-5">
                          {tallKeys.map(renderCustomKey)}
                        </div>
                      )}
                    </div>
                  );
                })()
              )}

              {isSeekingFundingStep && !isUniversalConversationalStep && !visibleStepCustomKeys.includes('useOfFundsDetail') ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={disabled || isBusy}
                  onClick={() => setShowUseOfFundsDetail(true)}
                >
                  Kullanım detayı ekle
                </Button>
              ) : null}

              {currentStep.meta?.includes('tags') && (
                <StructuredTagsSelect
                  categoryId={categoryId}
                  value={tags}
                  onChange={setTags}
                  disabled={disabled || isBusy}
                />
              )}
              {currentStep.meta?.includes('images') && !isUniversalConversationalStep && (
                <ImagesInput
                  value={images}
                  onChange={setImages}
                  disabled={disabled || isBusy}
                  userId={userId}
                  label={categoryId === CATEGORY_IDS.iseAl ? 'Firma Görseli' : undefined}
                  helperText={
                    categoryId === CATEGORY_IDS.iseAl
                      ? 'Firma logosu veya ofis görseli ekleyebilirsiniz. İlk görsel kapak olarak kullanılır.'
                      : undefined
                  }
                />
              )}

              {isCvStep && categoryId !== CATEGORY_IDS.isBul && (
                <CvUploadField
                  value={cvUrl}
                  onChange={setCvUrl}
                  disabled={disabled || isBusy}
                  error={resolveFieldError(fieldErrors, 'cvUrl')}
                  userId={userId}
                />
              )}

              {isKvkkStep && (
                <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs dark:border-border dark:bg-card">
                  <PublishConsentFields
                    value={publishConsents}
                    onChange={setPublishConsents}
                    disabled={disabled || isBusy}
                    variant={categoryId === CATEGORY_IDS.isBul ? 'career' : categoryId === CATEGORY_IDS.iseAl ? 'employer' : 'default'}
                    themeColor={categoryThemeColor}
                    error={resolveFieldError(fieldErrors, 'publishConsents')}
                    contactPhone={contactPhone}
                    onPhoneChange={(phone) => {
                      setContactPhone(phone);
                      setFieldErrors((prev) => {
                        if (!prev.contactPhone) return prev;
                        const next = { ...prev };
                        delete next.contactPhone;
                        return next;
                      });
                      setPublishErrors((prev) => prev.filter((m) => !m.toLowerCase().includes('telefon')));
                    }}
                    contactEmail={contactEmail}
                    onEmailChange={(email) => {
                      setContactEmail(email);
                      setFieldErrors((prev) => {
                        if (!prev.contactEmail) return prev;
                        const next = { ...prev };
                        delete next.contactEmail;
                        return next;
                      });
                      setPublishErrors((prev) => prev.filter((m) => !m.toLowerCase().includes('posta') && !m.toLowerCase().includes('mail')));
                    }}
                    phoneError={resolveFieldError(fieldErrors, 'contactPhone')}
                    emailError={resolveFieldError(fieldErrors, 'contactEmail')}
                    userId={userId}
                    onPhoneSaved={(phone) => {
                      setContactPhone(phone);
                    }}
                  />
                </div>
              )}
            </>
          )}
        </div>

            {/* Middle Card Footer */}
            <div
              className={cn(
                'shrink-0 mt-auto flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end',
                usesConversationalLayout ? 'pt-2' : cn('pt-5 border-t', theme.footerBorder),
              )}
            >
              <div className="flex items-center gap-2.5">
                {!isFirstStep && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={goBack}
                    disabled={disabled || isBusy}
                    className="h-10 px-5 rounded-xl text-xs sm:text-sm font-semibold"
                  >
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Geri
                  </Button>
                )}
                {!isLastStep && (
                  <Button
                    type="button"
                    onClick={goNext}
                    disabled={disabled || isBusy || (isSeekingIdentityStep && !isSeekingIdentityAllComplete)}
                    className={cn('h-10 px-6 rounded-xl text-xs sm:text-sm font-bold shadow-xs flex items-center gap-1.5 transition-all', theme.ctaButtonBg)}
                  >
                    <span>Devam Et</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}

                {isPreviewStep && showPreviewButton && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={disabled || isBusy}
                    onClick={() => setPreviewOpen(true)}
                    className="h-10 px-5 rounded-xl text-xs sm:text-sm font-semibold"
                  >
                    Tam Ekran Önizle
                  </Button>
                )}

                {isPublishStep && (
                  <div className="flex items-center gap-2">
                    {showDraftButton && onSaveDraft && (
                      <Button
                        type="button"
                        variant="outline"
                        disabled={disabled || isBusy}
                        onClick={() => void runFinalStepAction('draft', onSaveDraft)}
                        className="h-10 px-5 rounded-xl text-xs sm:text-sm font-semibold"
                      >
                        {submitting === 'draft' ? 'Kaydediliyor…' : 'Taslak Kaydet'}
                      </Button>
                    )}
                    {showPublishButton && onPublish && (
                      <Button
                        type="button"
                        disabled={disabled || isBusy || !isPublishAllReady}
                        onClick={() => void runFinalStepAction('publish', onPublish)}
                        className="h-10 px-6 rounded-xl text-xs sm:text-sm font-bold bg-orange-600 hover:bg-orange-700 text-white shadow-xs flex items-center gap-1.5"
                      >
                        {submitting === 'publish' ? 'Gönderiliyor…' : 'Yayınla'}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ListingPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        values={formValues}
        listingType={listingType}
        overrideContent={
          careerPreviewData ? <CareerProfilePreview data={careerPreviewData} /> : undefined
        }
      />
    </>
  );
}

/** @deprecated Use CategoryListingForm */
export const DynamicListingForm = CategoryListingForm;
export type DynamicListingFormProps = CategoryListingFormProps;
