'use client';

import type { ListingFieldDefinition } from '@/features/listings/types/listing-type.types';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { CurrencyInput } from '@/features/listings/form/fields/currency-input';
import { CitySelect } from '@/features/listings/form/fields/city-select';
import { DistrictSelect } from '@/features/listings/form/fields/district-select';
import { DigitalAiCapabilityPicker } from '@/features/listings/form/fields/digital-ai-capability-picker';
import {
  ServiceItemsSmartPicker,
  ServiceDistrictsSmartPicker,
} from '@/features/listings/form/fields/service-smart-fields';
import { formControlErrorClass } from '@/features/listings/form/field-error-styles';
import { FormFieldFooter } from '@/features/listings/form/form-field-footer';
import { getCustomFieldUi } from '@/features/listings/form/listing-field-metadata';
import {
  rankWorkplaceOptions,
  PARTNER_EXPERTISE_OPTIONS,
  CAREER_WORK_TYPE_OPTIONS,
  CAREER_WORKPLACE_OPTIONS,
  CAREER_AVAILABILITY_OPTIONS,
} from '@/features/listings/config/listing-field-options';
import { sortSectorsPopularThenAz, sortCitiesForPicker } from '@/features/listings/lib/picker-sort';
import { LISTING_CITY_OPTIONS } from '@/features/shared/constants/turkish-cities';
import { MultiComboboxField } from '@/features/listings/form/fields/multi-combobox-field';
import { SingleComboboxField } from '@/features/listings/form/fields/single-combobox-field';
import {
  formatLiveSentenceCaseTr,
  formatLiveTitleCaseTr,
  getMeaninglessTextError,
  normalizeListingTitle,
  normalizeListingDescription,
} from '@/features/listings/lib/listing-content-quality';
import { ConditionalSectorPicker } from '@/features/listings/form/fields/conditional-sector-picker';
import { cn } from '@/lib/utils';
import {
  getExperienceLevelLabel,
  getPositionsForSector,
  MANUAL_OPTION,
} from '@/features/candidates/taxonomy/career-taxonomy';
import { SmartCustomSelector } from '@/features/shared/components/smart-custom-selector';
import { getDistrictsForCity, getDistrictsForCities } from '@/features/shared/constants/turkish-districts';
import { rankOptionsBySmartIntent } from '@/features/listings/lib/smart-field-matcher';
import {
  estimateValuationFromOffer,
} from '@/features/investments/lib/seeking-smart-intelligence';
import {
  estimateBusinessPaybackHint,
  isNonPhysicalCategoryContext,
  rankCategoryFieldOptions,
} from '@/features/listings/lib/category-smart-intelligence';

/** Free-text name fields — Title Case on blur (İlk Harf Büyük). */
const TITLE_CASE_FIELD_KEYS = new Set([
  'fullName',
  'companyName',
  'brandName',
  'displayName',
  'productName',
  'startupName',
  'franchiseName',
  'storeName',
  'businessName',
  'craftsmanTitle',
  'ownerName',
  'businessTypeOther',
  'preferredBusinessTypesOther',
  'positionTitle',
  'positionTitleOther',
  'desiredRole',
  'desiredRoleOther',
  'roleOther',
  'sectorOther',
  'preferredSectorsOther',
  'expertiseOther',
  'offeredSkillsOther',
  'technicalSkillsOther',
  'professionalSkillsOther',
  'toolsOther',
  'partnershipTypesOther',
]);

const CITY_FIELD_KEYS = new Set(['residenceCity']);
const DISTRICT_FIELD_KEYS = new Set(['district', 'residenceDistrict']);
const DATE_FIELD_KEYS = new Set(['birthDate']);

function isManualOtherSelection(value: unknown): boolean {
  const v = String(value ?? '');
  return v === 'Diğer' || v === MANUAL_OPTION || v === 'Diğer / Kendim gireceğim';
}

/** Shown only when the related parent selection is "Diğer". */
const OTHER_DETAIL_GATES: Record<string, { parentKey: string; match: (v: unknown) => boolean }> = {
  desiredRoleOther: {
    parentKey: 'desiredRole',
    match: isManualOtherSelection,
  },
  positionTitleOther: {
    parentKey: 'positionTitle',
    match: isManualOtherSelection,
  },
  roleOther: {
    parentKey: 'role',
    match: isManualOtherSelection,
  },
  businessTypeOther: {
    parentKey: 'businessType',
    match: isManualOtherSelection,
  },
  preferredBusinessTypesOther: {
    parentKey: 'preferredBusinessTypes',
    match: (v) =>
      Array.isArray(v) && v.map(String).some((item) => isManualOtherSelection(item)),
  },
  sectorOther: {
    parentKey: 'primarySector',
    match: (v) =>
      Array.isArray(v)
        ? v.map(String).some((item) => isManualOtherSelection(item))
        : isManualOtherSelection(v),
  },
  preferredSectorsOther: {
    parentKey: 'preferredSectors',
    match: (v) =>
      Array.isArray(v) && v.map(String).some((item) => isManualOtherSelection(item)),
  },
  preferredRolesOther: {
    parentKey: 'preferredRoles',
    match: (v) =>
      Array.isArray(v) && v.map(String).some((item) => isManualOtherSelection(item)),
  },
  preferredDistrictOther: {
    parentKey: 'preferredDistrict',
    match: isManualOtherSelection,
  },
  districtOther: {
    parentKey: 'district',
    match: isManualOtherSelection,
  },
  residenceDistrictOther: {
    parentKey: 'residenceDistrict',
    match: isManualOtherSelection,
  },
  educationFieldOther: {
    parentKey: 'educationField',
    match: isManualOtherSelection,
  },
  expertiseOther: {
    parentKey: 'expertise',
    match: (v) =>
      Array.isArray(v) && v.map(String).some((item) => isManualOtherSelection(item)),
  },
  offeredSkillsOther: {
    parentKey: 'offeredSkills',
    match: (v) =>
      Array.isArray(v) && v.map(String).some((item) => isManualOtherSelection(item)),
  },
};

export interface DynamicFieldContext {
  /** Sibling custom + core values for dependent fields (city → district). */
  values?: Record<string, unknown>;
  coreTitle?: string | null;
  coreCity?: string | null;
  coreValues?: any;
  categoryId?: string | null;
  themeColor?: 'emerald' | 'sky' | 'amber' | 'blue' | 'purple' | 'teal' | 'rose' | 'slate' | 'default' | string;
  onDismissPrunedNotice?: () => void;
  onCoreChange?: (key: string, value: any) => void;
}

export interface DynamicFieldProps {
  field: ListingFieldDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
  error?: string;
  disabled?: boolean;
  context?: DynamicFieldContext;
  isCvFilled?: boolean;
}

export function DynamicField({
  field,
  value,
  onChange,
  error,
  disabled = false,
  context,
  isCvFilled,
}: DynamicFieldProps) {
  const id = `field-${field.key}`;
  const ui = getCustomFieldUi(field.key);

  const otherGate = OTHER_DETAIL_GATES[field.key];
  if (otherGate) {
    let parentValue = context?.values?.[otherGate.parentKey];
    if (field.key === 'sectorOther' && parentValue === undefined) {
      parentValue = context?.values?.['sectors'] ?? context?.values?.['sector'] ?? context?.values?.['primarySector'];
    }
    if (!otherGate.match(parentValue)) return null;
  }

  if (field.key === 'preferredSectors') {
    const rawTypes = context?.values?.preferredBusinessTypes;
    const selectedBusinessTypes = Array.isArray(rawTypes) ? rawTypes.map(String) : [];

    return (
      <ConditionalSectorPicker
        id={id}
        label={field.label}
        required={field.required}
        selectedBusinessTypes={selectedBusinessTypes}
        value={value}
        onChange={onChange}
        disabled={disabled}
        error={error}
        helperText={ui.helperText}
        prunedNotice={Boolean(context?.values?.sectorsPrunedNotice)}
        onDismissPrunedNotice={context?.onDismissPrunedNotice}
      />
    );
  }

  const hasValue =
    value !== null &&
    value !== undefined &&
    value !== '' &&
    !(Array.isArray(value) && value.length === 0);
  const showCvBadge = Boolean(isCvFilled && hasValue);

  if (field.key === 'fullName' || field.key === 'primarySector' || field.key === 'desiredRole') {
    console.log('[CV-STATE-TRACE]', {
      field: field.key,
      previousValue: undefined,
      nextValue: value,
      source: 'DynamicField',
      function: 'DynamicField:render',
      reason: 'controlled_prop_render',
      timestamp: new Date().toISOString(),
      cvImportCompleted: Boolean(isCvFilled),
      draftRestored: false,
      currentSector: (context?.values?.primarySector as string) || '',
    });
  }

  if (field.key === 'capabilities') {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium">
            {field.label}
            {field.required && <span className="ml-1 text-destructive">*</span>}
          </Label>
          {showCvBadge && (
            <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:bg-sky-950/40 dark:text-sky-300">
              ✨ CV&apos;den aktarıldı
            </span>
          )}
        </div>
        <DigitalAiCapabilityPicker
          value={value}
          onChange={onChange}
          disabled={disabled}
          error={error}
        />
      </div>
    );
  }

  if (field.type === 'boolean') {
    return (
      <div className="flex items-center justify-between gap-3 min-h-[44px] rounded-xl border border-slate-200/90 bg-card px-3.5 py-2.5 dark:border-zinc-800">
        <div className="space-y-0.5">
          <Label htmlFor={id} className="text-xs sm:text-[13px] font-semibold text-foreground leading-snug cursor-pointer">
            {field.label}
            {field.required && <span className="text-destructive whitespace-nowrap">{'\u00A0'}*</span>}
          </Label>
          {ui.helperText ? (
            <p className="text-[11px] text-muted-foreground">{ui.helperText}</p>
          ) : null}
        </div>
        <Switch
          id={id}
          checked={Boolean(value)}
          onCheckedChange={onChange}
          disabled={disabled}
        />
      </div>
    );
  }

  return (
    <div className="space-y-1.5 sm:space-y-2">
      <div className="flex items-center justify-between gap-2 min-h-[22px] sm:min-h-[24px]">
        <div className="flex items-center gap-2 min-w-0">
          <Label htmlFor={id} className="text-xs sm:text-[13px] font-semibold text-foreground leading-snug">
            {field.label}
            {field.required && <span className="text-destructive whitespace-nowrap">{'\u00A0'}*</span>}
          </Label>
        </div>
        {showCvBadge && (
          <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700 dark:bg-sky-950/40 dark:text-sky-300">
            ✨ CV&apos;den aktarıldı
          </span>
        )}
      </div>

      <FieldControl
        id={id}
        field={field}
        value={value}
        onChange={onChange}
        disabled={disabled}
        error={error}
        ui={ui}
        context={context}
      />
    </div>
  );
}

function getMultiEnumAccent(themeColor?: string): {
  badge: string;
  chip: string;
  checkbox: string;
} {
  switch (themeColor) {
    case 'blue':
    case 'sky':
      return {
        badge: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20',
        chip: 'border-blue-500/60 bg-blue-500/8 font-medium text-foreground dark:border-blue-500/50 dark:bg-blue-500/15',
        checkbox: 'data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 dark:data-[state=checked]:bg-blue-500',
      };
    case 'indigo':
    case 'violet':
    case 'purple':
      return {
        badge: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20',
        chip: 'border-indigo-500/60 bg-indigo-500/8 font-medium text-foreground dark:border-indigo-500/50 dark:bg-indigo-500/15',
        checkbox: 'data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600 dark:data-[state=checked]:bg-indigo-500',
      };
    case 'emerald':
    case 'teal':
    case 'green':
      return {
        badge: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20',
        chip: 'border-emerald-500/60 bg-emerald-500/8 font-medium text-foreground dark:border-emerald-500/50 dark:bg-emerald-500/15',
        checkbox: 'data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600 dark:data-[state=checked]:bg-emerald-500',
      };
    case 'rose':
    case 'pink':
      return {
        badge: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20',
        chip: 'border-rose-500/60 bg-rose-500/8 font-medium text-foreground dark:border-rose-500/50 dark:bg-rose-500/15',
        checkbox: 'data-[state=checked]:bg-rose-600 data-[state=checked]:border-rose-600 dark:data-[state=checked]:bg-rose-500',
      };
    default:
      return {
        badge: 'bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/20',
        chip: 'border-amber-500/60 bg-amber-500/8 font-medium text-foreground dark:border-amber-500/50 dark:bg-amber-500/10',
        checkbox: 'data-[state=checked]:bg-amber-600 data-[state=checked]:border-amber-600 dark:data-[state=checked]:bg-amber-500',
      };
  }
}

function FieldControl({
  id,
  field,
  value,
  onChange,
  disabled,
  error,
  ui,
  context,
}: {
  id: string;
  field: ListingFieldDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
  disabled?: boolean;
  error?: string;
  ui: ReturnType<typeof getCustomFieldUi>;
  context?: DynamicFieldContext;
}) {
  const stringValue = String(value ?? '');
  const displayValue = stringValue;
  const stringLength = displayValue.length;

  if (field.key === 'fullName') {
    console.log('[CV-DYNAMIC-FIELD-TRACE]', {
      field: 'fullName',
      value,
      stringValue,
      displayValue,
      timestamp: new Date().toISOString(),
    });
  }

  function applyTurkishAutocorrectOnBlur() {
    if (!stringValue.trim() || stringValue === 'Belirtilmedi') return;
    const isUrlOrEmail = /(url|website|email|mail|phone|tel|link)/i.test(field.key);
    if (isUrlOrEmail) return;

    const next = TITLE_CASE_FIELD_KEYS.has(field.key)
      ? normalizeListingTitle(stringValue)
      : normalizeListingDescription(stringValue);
    if (next && next !== stringValue) onChange(next);
  }

  if (field.key === 'servicesList') {
    return (
      <>
        <ServiceItemsSmartPicker
          serviceCategory={String(context?.values?.serviceCategory ?? '')}
          value={value as string[] | string}
          onChange={(items) => onChange(items)}
          disabled={disabled}
        />
        <FormFieldFooter helperText={ui.helperText} error={error} />
      </>
    );
  }

  if (field.key === 'serviceDistricts') {
    return (
      <>
        <ServiceDistrictsSmartPicker
          city={String(context?.values?.city || context?.coreCity || 'İstanbul (Anadolu)')}
          value={value as string[] | string}
          onChange={(districts) => onChange(districts)}
          onCityChange={(newCity) => context?.onCoreChange?.('city', newCity)}
          disabled={disabled}
        />
        <FormFieldFooter helperText={ui.helperText} error={error} />
      </>
    );
  }

  if (field.key === 'preferredCity') {
    const cityOptions = sortCitiesForPicker(LISTING_CITY_OPTIONS);
    return (
      <>
        <MultiComboboxField
          id={id}
          label={field.label}
          value={value}
          onChange={(next) => onChange(Array.isArray(next) ? next.join(', ') : next)}
          options={cityOptions}
          disabled={disabled}
          error={error}
          placeholder={ui.placeholder ?? 'Tercih edilen şehir(ler)i seçin'}
          searchPlaceholder="Şehir ara…"
          themeColor={context?.themeColor}
        />
        <FormFieldFooter helperText={ui.helperText} error={error} />
      </>
    );
  }

  if (field.key === 'preferredDistrict') {
    const preferredCities = String(
      context?.values?.preferredCity ??
      context?.values?.residenceCity ??
      context?.coreCity ??
      context?.values?.city ??
      '',
    );
    const districtOptions = getDistrictsForCities(preferredCities);
    return (
      <>
        <MultiComboboxField
          id={id}
          label={field.label}
          value={value}
          onChange={(next) => onChange(Array.isArray(next) ? next.join(', ') : next)}
          options={districtOptions}
          disabled={disabled || !preferredCities || districtOptions.length === 0}
          error={error}
          placeholder={!preferredCities ? 'Önce tercih edilen il(ler)i seçin' : (ui.placeholder ?? 'Tercih edilen ilçe(ler)i seçin')}
          searchPlaceholder="İlçe ara…"
          themeColor={context?.themeColor}
        />
        <FormFieldFooter helperText={ui.helperText} error={error} />
      </>
    );
  }

  if (CITY_FIELD_KEYS.has(field.key)) {
    return (
      <>
        <CitySelect
          id={id}
          value={stringValue || null}
          onChange={(city) => onChange(city ?? '')}
          disabled={disabled}
          error={error}
          placeholder={ui.placeholder ?? 'İl seçin'}
          extended
          themeColor={context?.themeColor}
        />
        <FormFieldFooter helperText={ui.helperText} error={error} />
      </>
    );
  }

  if (DATE_FIELD_KEYS.has(field.key)) {
    return (
      <>
        <Input
          id={id}
          type="date"
          lang="tr"
          value={stringValue}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          max={new Date().toISOString().slice(0, 10)}
          className={formControlErrorClass(error)}
        />
        <FormFieldFooter helperText={ui.helperText} error={error} />
      </>
    );
  }

  if (DISTRICT_FIELD_KEYS.has(field.key)) {
    const city =
      field.key === 'residenceDistrict'
        ? String(context?.values?.residenceCity ?? '')
        : (context?.coreCity ?? String(context?.values?.city ?? ''));
    return (
      <>
        <DistrictSelect
          id={id}
          city={city || null}
          value={stringValue || null}
          onChange={(district) => onChange(district ?? '')}
          disabled={disabled}
          error={error}
          placeholder={ui.placeholder ?? 'İlçe seçin'}
          themeColor={context?.themeColor}
        />
        <FormFieldFooter helperText={ui.helperText} error={error} />
      </>
    );
  }

  switch (field.type) {
    case 'string': {
      const isOtherField = field.key.endsWith('Other') || field.key.includes('Other');
      if (isOtherField) {
        let domain: any = undefined;
        let catalog: string[] | undefined = undefined;

        if (field.key === 'sectorOther' || field.key === 'preferredSectorsOther') {
          domain = 'sectors';
        } else if (
          field.key === 'desiredRoleOther' ||
          field.key === 'positionTitleOther' ||
          field.key === 'preferredRolesOther' ||
          field.key === 'roleOther'
        ) {
          const currentSector = String(context?.values?.primarySector ?? context?.values?.sector ?? '');
          catalog = currentSector ? getPositionsForSector(currentSector) : undefined;
          if (!catalog || catalog.length === 0) domain = 'positions';
        } else if (field.key === 'districtOther' || field.key === 'preferredDistrictOther') {
          const currentCity = context?.coreCity ?? String(context?.values?.city ?? context?.values?.residenceCity ?? '');
          catalog = currentCity ? getDistrictsForCity(currentCity) : undefined;
        } else if (field.key === 'professionalSkillsOther' || field.key === 'skillsOther') {
          domain = 'professional-skills';
        } else if (field.key === 'technicalSkillsOther') {
          domain = 'technical-skills';
        } else if (field.key === 'toolsOther') {
          domain = 'tools';
        } else if (field.key === 'certificatesOther') {
          domain = 'certificates';
        } else if (field.key === 'expertiseOther' || field.key === 'offeredSkillsOther') {
          catalog = PARTNER_EXPERTISE_OPTIONS.filter((o) => o !== 'Diğer');
        }

        const activeThemeKey = (
          context?.themeColor ||
          (context?.categoryId === '44444444-4444-4000-8000-000000000004' || context?.categoryId === 'ise-al'
            ? 'emerald'
            : context?.categoryId === '33333333-3333-4000-8000-000000000003' || context?.categoryId === 'is-ariyorum'
              ? 'sky'
              : 'default')
        ).toLowerCase();

        const themeStyles: Record<string, { box: string; header: string; dot: string }> = {
          emerald: {
            box: 'border-emerald-300/90 bg-emerald-50/60 dark:border-emerald-700/60 dark:bg-emerald-950/20',
            header: 'text-emerald-800 dark:text-emerald-300',
            dot: 'bg-emerald-500',
          },
          sky: {
            box: 'border-sky-300/90 bg-sky-50/60 dark:border-sky-700/60 dark:bg-sky-950/20',
            header: 'text-sky-800 dark:text-sky-300',
            dot: 'bg-sky-500',
          },
          amber: {
            box: 'border-amber-300/90 bg-amber-50/60 dark:border-amber-700/60 dark:bg-amber-950/20',
            header: 'text-amber-800 dark:text-amber-300',
            dot: 'bg-amber-500',
          },
          blue: {
            box: 'border-blue-300/90 bg-blue-50/60 dark:border-blue-700/60 dark:bg-blue-950/20',
            header: 'text-blue-800 dark:text-blue-300',
            dot: 'bg-blue-500',
          },
          purple: {
            box: 'border-purple-300/90 bg-purple-50/60 dark:border-purple-700/60 dark:bg-purple-950/20',
            header: 'text-purple-800 dark:text-purple-300',
            dot: 'bg-purple-500',
          },
          teal: {
            box: 'border-teal-300/90 bg-teal-50/60 dark:border-teal-700/60 dark:bg-teal-950/20',
            header: 'text-teal-800 dark:text-teal-300',
            dot: 'bg-teal-500',
          },
          rose: {
            box: 'border-rose-300/90 bg-rose-50/60 dark:border-rose-700/60 dark:bg-rose-950/20',
            header: 'text-rose-800 dark:text-rose-300',
            dot: 'bg-rose-500',
          },
          default: {
            box: 'border-primary/40 bg-primary/[0.04] dark:border-primary/40 dark:bg-primary/[0.08]',
            header: 'text-primary',
            dot: 'bg-primary',
          },
        };

        const activeBoxStyle = themeStyles[activeThemeKey] ?? themeStyles.default;

        return (
          <div className={cn('rounded-xl border p-3.5 shadow-2xs space-y-2', activeBoxStyle.box)}>
            <div className={cn('flex items-center gap-1.5 text-xs font-semibold', activeBoxStyle.header)}>
              <span className={cn('flex h-2 w-2 rounded-full animate-pulse', activeBoxStyle.dot)} />
              <span>Özel / Manuel Giriş Alanı:</span>
            </div>
            <SmartCustomSelector
              id={id}
              mode="single"
              domain={domain}
              catalog={catalog}
              value={displayValue}
              onChange={(val) => onChange(val)}
              disabled={disabled}
              themeColor={activeThemeKey}
              badgeColor={activeThemeKey}
              placeholder={ui.placeholder ?? `${field.label} girin veya sistemden seçin...`}
              helperText={ui.helperText}
              error={error}
              allowCustom
            />
          </div>
        );
      }

      const isTraditionalBusinessForValueProp =
        (field.key === 'problem' || field.key === 'solution' || field.key === 'differentiation') &&
        !isNonPhysicalCategoryContext({
          categoryId: context?.categoryId,
          sector: context?.values?.sector,
          businessModel: context?.values?.businessModel,
          title: context?.coreTitle ?? context?.values?.title,
          values: context?.values,
        });

      const supportsStringNotSpecified =
        !disabled &&
        (isTraditionalBusinessForValueProp ||
          new Set([
          'productName',
          'brandName',
          'valuation',
          'pitchDeckUrl',
          'demoUrl',
          'website',
          'websiteUrl',
          'valuationApproach',
          'equityPreference',
          'royaltyFee',
          'advertisingFee',
          'returnPeriod',
          'averageSetupDuration',
          'salaryExpectation',
          'salaryRange',
          'monthlyRevenue',
          'monthlyRent',
          'profitMargin',
          'growthRate',
          'activeCustomers',
          'users',
          'mrr',
          'gmv',
          'exitStrategy',
          'competitiveAdvantage',
          'financialProjectionsSummary',
          'workingHours',
          'guaranteeRequirement',
          'introductionVideoUrl',
          'presentationPdfUrl',
          'sampleContractUrl',
          'businessAddress',
          'neighborOffer',
        ]).has(field.key) ||
          /\((varsa|opsiyonel)\)/i.test(field.label));
      const isStringNotSpecified = supportsStringNotSpecified && displayValue === 'Belirtilmedi';
      const isUrlOrEmailField = /(url|website|email|mail|phone|tel|link)/i.test(field.key);
      const effectiveStringError =
        error ??
        (!isUrlOrEmailField && !isStringNotSpecified && displayValue.trim().length >= 3
          ? (getMeaninglessTextError(displayValue, { fieldKey: field.key, allowNumeric: true }) ?? undefined)
          : undefined);

      return (
        <div>
          <div className="relative">
            <Input
              id={id}
              lang="tr"
              spellCheck
              readOnly={isStringNotSpecified}
              value={displayValue}
              onClick={() => {
                if (isStringNotSpecified && !disabled) onChange('');
              }}
              onChange={(e) => {
                const rawVal = e.target.value;
                if (TITLE_CASE_FIELD_KEYS.has(field.key)) {
                  onChange(formatLiveTitleCaseTr(rawVal));
                } else if (!isUrlOrEmailField) {
                  onChange(formatLiveSentenceCaseTr(rawVal));
                } else {
                  onChange(rawVal);
                }
              }}
              onBlur={applyTurkishAutocorrectOnBlur}
              disabled={disabled}
              placeholder={ui.placeholder ?? `${field.label} girin`}
              maxLength={ui.maxLength}
              className={cn(
                supportsStringNotSpecified && 'pr-28',
                isStringNotSpecified &&
                  'cursor-pointer bg-slate-50/80 text-slate-500 dark:bg-zinc-900/60 dark:text-zinc-400',
                formControlErrorClass(effectiveStringError),
              )}
            />
            {supportsStringNotSpecified && (
              <button
                type="button"
                onClick={() => onChange(isStringNotSpecified ? '' : 'Belirtilmedi')}
                className={cn(
                  'absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer',
                  isStringNotSpecified
                    ? 'border-blue-300/90 bg-blue-500/10 text-blue-700 dark:border-blue-700/70 dark:bg-blue-500/20 dark:text-blue-300'
                    : 'border-slate-200/90 bg-slate-50/90 text-slate-500 hover:border-slate-300 hover:text-slate-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400',
                )}
              >
                {isStringNotSpecified ? '✓ Belirtilmedi' : 'Belirtilmedi'}
              </button>
            )}
          </div>
          <FormFieldFooter
            helperText={ui.helperText}
            error={effectiveStringError}
            currentLength={ui.maxLength ? stringLength : undefined}
            maxLength={ui.maxLength}
          />
          {field.key === 'valuation' && !disabled ? (() => {
            const suggestedVal = estimateValuationFromOffer(
              context?.values?.investmentAmount,
              context?.values?.investmentAmountCustom,
              context?.values?.equityOffered,
            );
            if (!suggestedVal || stringValue === suggestedVal) return null;
            return (
              <div className="pt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChange(suggestedVal)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200/80 bg-blue-50/80 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100/80 dark:border-blue-800/60 dark:bg-blue-950/40 dark:text-blue-300 transition-colors cursor-pointer"
                >
                  <span>✨ Tahmini Değerleme: {suggestedVal}</span>
                  <span className="underline">Uygula</span>
                </button>
              </div>
            );
          })() : null}
          {field.key === 'returnPeriod' && !disabled ? (() => {
            const payback = estimateBusinessPaybackHint(
              context?.values?.totalInvestment ?? context?.values?.transferPrice,
              context?.values?.monthlyRevenue,
              context?.values?.profitMargin,
            );
            if (!payback || stringValue === payback) return null;
            return (
              <div className="pt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChange(payback)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200/80 bg-blue-50/80 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100/80 dark:border-blue-800/60 dark:bg-blue-950/40 dark:text-blue-300 transition-colors cursor-pointer"
                >
                  <span>Tahmini Geri Dönüş: {payback}</span>
                  <span className="underline">Uygula</span>
                </button>
              </div>
            );
          })() : null}
        </div>
      );
    }

    case 'number':
    case 'percentage': {
      const canToggleNotSpecified =
        !disabled && field.key !== 'foundedYear' && field.key !== 'establishmentYear';
      const isMarkedNotSpecified = value === 'Belirtilmedi';
      return (
        <>
          <div className="relative">
            {isMarkedNotSpecified ? (
              <Input
                id={id}
                type="text"
                readOnly
                value="Belirtilmedi"
                onClick={() => {
                  if (!disabled) onChange(undefined);
                }}
                disabled={disabled}
                className={cn(
                  'cursor-pointer bg-slate-50/80 text-slate-500 dark:bg-zinc-900/60 dark:text-zinc-400',
                  canToggleNotSpecified && 'pr-28',
                  formControlErrorClass(error),
                )}
              />
            ) : (
              <Input
                id={id}
                type="number"
                value={value === undefined || value === null ? '' : String(value)}
                onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
                disabled={disabled}
                min={field.min}
                max={field.max}
                step={field.type === 'percentage' ? 0.1 : 'any'}
                placeholder={
                  ui.placeholder
                  ?? (field.type === 'percentage' ? 'Örn: 15 (%)' : 'Manuel değer girin')
                }
                className={cn(canToggleNotSpecified && 'pr-28', formControlErrorClass(error))}
              />
            )}
            {canToggleNotSpecified && (
              <button
                type="button"
                onClick={() => onChange(isMarkedNotSpecified ? undefined : 'Belirtilmedi')}
                className={cn(
                  'absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer',
                  isMarkedNotSpecified
                    ? 'border-blue-300/90 bg-blue-500/10 text-blue-700 dark:border-blue-700/70 dark:bg-blue-500/20 dark:text-blue-300'
                    : 'border-slate-200/90 bg-slate-50/90 text-slate-500 hover:border-slate-300 hover:text-slate-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400',
                )}
              >
                {isMarkedNotSpecified ? '✓ Belirtilmedi' : 'Belirtilmedi'}
              </button>
            )}
          </div>
          <FormFieldFooter helperText={ui.helperText} error={error} />
        </>
      );
    }

    case 'currency': {
      const isMarkedNotSpecified = value === 'Belirtilmedi';
      return (
        <div className="relative">
          {isMarkedNotSpecified ? (
            <>
              <Input
                id={id}
                type="text"
                readOnly
                value="Belirtilmedi"
                onClick={() => {
                  if (!disabled) onChange(undefined);
                }}
                disabled={disabled}
                className={cn(
                  'cursor-pointer bg-slate-50/80 text-slate-500 pr-28 dark:bg-zinc-900/60 dark:text-zinc-400',
                  formControlErrorClass(error),
                )}
              />
              <FormFieldFooter helperText={ui.helperText} error={error} />
            </>
          ) : (
            <div className="[&_input]:pr-28">
              <CurrencyInput
                id={id}
                value={value}
                onChange={onChange}
                disabled={disabled}
                error={error}
                placeholder={ui.placeholder ?? 'Manuel tutar girin (₺)'}
                min={field.min}
                max={field.max}
              />
            </div>
          )}
          {!disabled && (
            <button
              type="button"
              onClick={() => onChange(isMarkedNotSpecified ? undefined : 'Belirtilmedi')}
              className={cn(
                'absolute right-2 top-[22px] -translate-y-1/2 inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer z-10',
                isMarkedNotSpecified
                  ? 'border-blue-300/90 bg-blue-500/10 text-blue-700 dark:border-blue-700/70 dark:bg-blue-500/20 dark:text-blue-300'
                  : 'border-slate-200/90 bg-slate-50/90 text-slate-500 hover:border-slate-300 hover:text-slate-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400',
              )}
            >
              {isMarkedNotSpecified ? '✓ Belirtilmedi' : 'Belirtilmedi'}
            </button>
          )}
        </div>
      );
    }

    case 'boolean':
      return (
        <>
          <Switch
            id={id}
            checked={Boolean(value)}
            onCheckedChange={onChange}
            disabled={disabled}
          />
          <FormFieldFooter helperText={ui.helperText} error={error} />
        </>
      );

    case 'date':
      return (
        <>
          <Input
            id={id}
            type="date"
            value={stringValue}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            placeholder={ui.placeholder}
            className={formControlErrorClass(error)}
          />
          <FormFieldFooter helperText={ui.helperText} error={error} />
        </>
      );

    case 'enum': {
      let options = field.options ?? [];
      const titleContext = String(context?.coreTitle ?? context?.values?.title ?? '');
      const categoryRank = rankCategoryFieldOptions(field.key, options, {
        categoryId: context?.categoryId,
        title: titleContext,
        values: context?.values,
      });
      const smartRank = rankOptionsBySmartIntent(options, titleContext, field.key);
      const recommendedSet = new Set<string>();

      if (categoryRank.recommendedSet.size > 0 || categoryRank.rankedOptions.length !== options.length) {
        options = categoryRank.rankedOptions;
        categoryRank.recommendedSet.forEach((opt) => recommendedSet.add(opt));
      } else if (smartRank.bestMatch) {
        options = smartRank.rankedOptions;
        options.forEach((opt) => {
          if (smartRank.isMatch(opt)) recommendedSet.add(opt);
        });
      }
      if (field.key === 'primarySector' && recommendedSet.size === 0) {
        options = sortSectorsPopularThenAz(options);
      }
      if (field.key === 'desiredRole') {
        const sector = String(context?.values?.primarySector ?? '');
        const filtered = getPositionsForSector(sector || undefined);
        const current = value ? String(value) : '';
        const baseOptions = current && !filtered.includes(current)
          ? [...filtered, current]
          : filtered;
        const roleRank = rankOptionsBySmartIntent(baseOptions, titleContext, field.key);
        options = roleRank.bestMatch ? roleRank.rankedOptions : baseOptions;
      }
      if (field.key === 'workplacePreference' && recommendedSet.size === 0) {
        const rawRole = String(context?.values?.desiredRole ?? '');
        const role = isManualOtherSelection(rawRole)
          ? String(context?.values?.desiredRoleOther ?? '')
          : rawRole;
        options = rankWorkplaceOptions(String(context?.values?.primarySector ?? ''), role);
      }
      const currentValue = value ? String(value) : '';
      if (currentValue && !options.includes(currentValue)) {
        options = [...options, currentValue];
      }
      return (
        <>
          <SingleComboboxField
            id={id}
            value={value ? String(value) : ''}
            onChange={onChange}
            options={options}
            formatLabel={field.key === 'experienceLevel' ? getExperienceLevelLabel : undefined}
            disabled={disabled}
            error={error}
            placeholder={
              ui.placeholder ??
              (field.label.length > 22 ? 'Seçim yapın' : `${field.label} seçin`)
            }
            searchPlaceholder={`${field.label} ara veya yazın…`}
            themeColor={context?.themeColor}
          />
          <FormFieldFooter helperText={ui.helperText} error={error} />
        </>
      );
    }

    case 'multi-enum': {
      let options = field.options ?? [];
      const titleContext = String(context?.coreTitle ?? context?.values?.title ?? '');
      const categoryRank = rankCategoryFieldOptions(field.key, options, {
        categoryId: context?.categoryId,
        title: titleContext,
        values: context?.values,
      });
      if (categoryRank.recommendedSet.size > 0) {
        options = categoryRank.rankedOptions;
      } else if (field.key === 'sectors' || field.key === 'preferredSectors') {
        options = sortSectorsPopularThenAz(options);
      }

      return (
        <>
          <MultiComboboxField
            id={id}
            label={field.label}
            value={value}
            onChange={onChange}
            options={options}
            recommendedOptions={categoryRank.recommendedSet}
            disabled={disabled}
            error={error}
            placeholder={
              ui.placeholder ??
              (field.label.length > 22 ? 'Seçim yapın' : `${field.label} seçin`)
            }
            searchPlaceholder={
              field.key === 'sectors' || field.key === 'preferredSectors'
                ? 'Sektör ara…'
                : `${field.label} ara…`
            }
            themeColor={context?.themeColor}
          />
          <FormFieldFooter helperText={ui.helperText} error={error} />
        </>
      );
    }

    default: {
      const effectiveTextareaError =
        error ??
        (stringValue.trim().length >= 3 && stringValue !== 'Belirtilmedi'
          ? (getMeaninglessTextError(stringValue, { fieldKey: field.key, allowNumeric: true }) ?? undefined)
          : undefined);
      return (
        <>
          <Textarea
            id={id}
            lang="tr"
            spellCheck
            value={stringValue}
            onChange={(e) => onChange(formatLiveSentenceCaseTr(e.target.value))}
            onBlur={() => {
              if (stringValue.trim()) {
                const next = normalizeListingDescription(stringValue);
                if (next !== stringValue) onChange(next);
              }
            }}
            disabled={disabled}
            placeholder={ui.placeholder ?? `${field.label} girin`}
            maxLength={ui.maxLength}
            className={formControlErrorClass(effectiveTextareaError)}
          />
          <FormFieldFooter
            helperText={ui.helperText}
            error={effectiveTextareaError}
            currentLength={ui.maxLength ? stringLength : undefined}
            maxLength={ui.maxLength}
          />
        </>
      );
    }
  }
}
