'use client';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { CoreListingFieldsInput } from '@/features/listings/form/build-dynamic-schema';
import { CitySelect } from '@/features/listings/form/fields/city-select';
import { DistrictSelect } from '@/features/listings/form/fields/district-select';
import { formControlErrorClass } from '@/features/listings/form/field-error-styles';
import { FormFieldFooter } from '@/features/listings/form/form-field-footer';
import { FieldLabelWithTooltip } from '@/features/listings/form/field-label-with-tooltip';
import { getCoreFieldUi } from '@/features/listings/form/listing-field-metadata';
import {
  formatLiveSentenceCaseTr,
  formatLiveTitleCaseTr,
  getMeaninglessTextError,
  normalizeListingDescription,
  normalizeListingTitle,
} from '@/features/listings/lib/listing-content-quality';

const REMOTE_OPTIONS = ['onsite', 'hybrid', 'remote'] as const;

export interface CoreFieldsProps {
  values: CoreListingFieldsInput;
  onChange: (values: CoreListingFieldsInput) => void;
  errors?: Partial<Record<keyof CoreListingFieldsInput | string, string>>;
  disabled?: boolean;
  /** Show only these core fields — for step-based forms */
  include?: (keyof CoreListingFieldsInput)[];
  /** Use extended city list with Istanbul sub-regions */
  extendedCities?: boolean;
  /** Override labels for core fields (e.g. job seeker long description). */
  labels?: Partial<Record<keyof CoreListingFieldsInput, string>>;
  /** Override helper / placeholder text for core fields. */
  fieldUi?: Partial<Record<keyof CoreListingFieldsInput, { helperText?: string; placeholder?: string }>>;
  /** Show a required asterisk on city when the category validates it. */
  cityRequired?: boolean;
  /** Show a required asterisk on district when the category validates it. */
  districtRequired?: boolean;
  /** Allow marking city & district as "Belirtilmedi" for non-physical / digital products. */
  allowLocationNotSpecified?: boolean;
  /** Category theme color for select highlights */
  themeColor?: 'emerald' | 'sky' | 'amber' | 'blue' | 'purple' | 'teal' | 'rose' | 'slate' | 'default' | string;
}

const ALL_CORE_FIELDS: (keyof CoreListingFieldsInput)[] = [
  'title',
  'shortDescription',
  'longDescription',
  'city',
  'district',
  'remotePolicy',
  'location',
  'country',
  'companyId',
];

export function CoreListingFields({
  values,
  onChange,
  errors,
  disabled,
  include,
  extendedCities,
  labels,
  fieldUi,
  cityRequired,
  districtRequired,
  allowLocationNotSpecified,
  themeColor,
}: CoreFieldsProps) {
  const fields = include ?? ALL_CORE_FIELDS;
  const show = (key: keyof CoreListingFieldsInput) => {
    if (key === 'district') {
      return fields.includes('district') || fields.includes('city');
    }
    return fields.includes(key);
  };
  const labelFor = (key: keyof CoreListingFieldsInput, fallback: string) =>
    labels?.[key] ?? fallback;
  const uiFor = (key: keyof CoreListingFieldsInput) => {
    const base = getCoreFieldUi(key);
    const override = fieldUi?.[key];
    return {
      ...base,
      ...(override?.placeholder !== undefined && { placeholder: override.placeholder }),
      ...(override?.helperText !== undefined && { helperText: override.helperText }),
    };
  };

  function set<K extends keyof CoreListingFieldsInput>(key: K, val: CoreListingFieldsInput[K]) {
    onChange({ ...values, [key]: val });
  }

  return (
    <div className="space-y-4">
      {show('title') && (() => {
        const ui = uiFor('title');
        const effectiveTitleError = errors?.title ?? getMeaninglessTextError(values.title ?? '') ?? undefined;
        return (
          <div className="space-y-1.5 sm:space-y-2">
            <div className="flex items-center justify-between gap-2">
              <FieldLabelWithTooltip htmlFor="core-title" label={labelFor('title', 'Başlık')} required />
              {typeof ui.maxLength === 'number' && (
                <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                  {values.title.length}/{ui.maxLength}
                </span>
              )}
            </div>
            <Input
              id="core-title"
              lang="tr"
              spellCheck
              value={values.title}
              onChange={(e) => {
                set('title', formatLiveTitleCaseTr(e.target.value));
              }}
              onBlur={() => {
                if (values.title?.trim()) {
                  const normalized = normalizeListingTitle(values.title);
                  if (normalized && normalized !== values.title) {
                    set('title', normalized);
                  }
                }
              }}
              disabled={disabled}
              placeholder={ui.placeholder ?? 'Örn: İlan başlığınızı yazın'}
              maxLength={ui.maxLength}
              className={formControlErrorClass(effectiveTitleError)}
            />
            {(ui.helperText || effectiveTitleError) && (
              <FormFieldFooter
                helperText={ui.helperText}
                error={effectiveTitleError}
              />
            )}
          </div>
        );
      })()}

      {show('shortDescription') && (() => {
        const ui = uiFor('shortDescription');
        const effectiveShortError =
          errors?.shortDescription ?? getMeaninglessTextError(values.shortDescription ?? '') ?? undefined;
        return (
          <div className="space-y-2">
            <FieldLabelWithTooltip
              htmlFor="core-short-desc"
              label={labelFor('shortDescription', 'Kısa Açıklama')}
              required
            />
            <Textarea
              id="core-short-desc"
              lang="tr"
              spellCheck
              value={values.shortDescription}
              onChange={(e) => {
                set('shortDescription', formatLiveSentenceCaseTr(e.target.value));
              }}
              onBlur={() => {
                if (values.shortDescription?.trim()) {
                  const normalized = normalizeListingDescription(values.shortDescription);
                  if (normalized && normalized !== values.shortDescription) {
                    set('shortDescription', normalized);
                  }
                }
              }}
              disabled={disabled}
              placeholder={ui.placeholder ?? 'Örn: İlanınızı özetleyen kısa bir açıklama yazın'}
              rows={3}
              maxLength={ui.maxLength}
              className={formControlErrorClass(effectiveShortError)}
            />
            <FormFieldFooter
              helperText={ui.helperText}
              error={effectiveShortError}
              currentLength={values.shortDescription.length}
              maxLength={ui.maxLength}
            />
          </div>
        );
      })()}

      {show('longDescription') && (() => {
        const ui = uiFor('longDescription');
        const length = (values.longDescription ?? '').length;
        const effectiveLongError =
          errors?.longDescription ?? getMeaninglessTextError(values.longDescription ?? '') ?? undefined;
        return (
          <div className="space-y-2">
            <FieldLabelWithTooltip
              htmlFor="core-long-desc"
              label={labelFor('longDescription', 'Detaylı Açıklama')}
              required
            />
            <Textarea
              id="core-long-desc"
              lang="tr"
              spellCheck
              value={values.longDescription ?? ''}
              onChange={(e) => {
                set('longDescription', formatLiveSentenceCaseTr(e.target.value));
              }}
              onBlur={() => {
                if (values.longDescription?.trim()) {
                  const normalized = normalizeListingDescription(values.longDescription);
                  if (normalized && normalized !== values.longDescription) {
                    set('longDescription', normalized);
                  }
                }
              }}
              disabled={disabled}
              placeholder={ui.placeholder ?? 'Örn: İlanınızla ilgili tüm detayları buraya yazın'}
              rows={6}
              maxLength={ui.maxLength}
              className={formControlErrorClass(effectiveLongError)}
            />
            <FormFieldFooter
              helperText={ui.helperText}
              error={effectiveLongError}
              currentLength={length}
              maxLength={ui.maxLength}
            />
          </div>
        );
      })()}

      {(show('city') || show('district') || show('remotePolicy')) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 items-start">
          {show('city') && (() => {
            const ui = uiFor('city');
            const isLocNotSpecified = values.city === 'Belirtilmedi';
            return (
              <div className="space-y-2 w-full min-w-0">
                <div className="min-h-[26px] flex items-center justify-between gap-2">
                  <FieldLabelWithTooltip htmlFor="core-city" label="İl" required={cityRequired && !isLocNotSpecified} />
                  {allowLocationNotSpecified && !disabled ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (isLocNotSpecified) {
                          onChange({ ...values, city: null, district: null });
                        } else {
                          onChange({ ...values, city: 'Belirtilmedi', district: 'Belirtilmedi' });
                        }
                      }}
                      className={
                        isLocNotSpecified
                          ? 'inline-flex items-center gap-1 rounded-lg border border-blue-300/90 bg-blue-500/10 px-2 py-0.5 text-[11px] font-semibold leading-tight text-blue-700 dark:border-blue-700/70 dark:bg-blue-500/20 dark:text-blue-300 transition-colors cursor-pointer'
                          : 'inline-flex items-center gap-1 rounded-lg border border-slate-200/90 bg-slate-50/90 px-2 py-0.5 text-[11px] font-semibold leading-tight text-slate-500 hover:border-slate-300 hover:text-slate-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 transition-colors cursor-pointer'
                      }
                    >
                      {isLocNotSpecified ? '✓ Belirtilmedi' : 'Belirtilmedi'}
                    </button>
                  ) : null}
                </div>
                {isLocNotSpecified ? (
                  <Input
                    id="core-city"
                    readOnly
                    value="Belirtilmedi"
                    onClick={() => {
                      if (!disabled) onChange({ ...values, city: null, district: null });
                    }}
                    className="cursor-pointer bg-slate-50/80 text-slate-500 dark:bg-zinc-900/60 dark:text-zinc-400"
                  />
                ) : (
                  <CitySelect
                    id="core-city"
                    value={values.city ?? null}
                    onChange={(city) => {
                      onChange({ ...values, city, district: null });
                    }}
                    disabled={disabled}
                    error={errors?.city}
                    placeholder={ui.placeholder ?? 'İl seçin'}
                    extended={extendedCities}
                    themeColor={themeColor}
                  />
                )}
                <FormFieldFooter helperText={ui.helperText} error={errors?.city} />
              </div>
            );
          })()}
          {show('district') && (() => {
            const isLocNotSpecified = values.city === 'Belirtilmedi';
            return (
              <div className="space-y-2 w-full min-w-0">
                <div className="min-h-[26px] flex items-center justify-between gap-2">
                  <FieldLabelWithTooltip htmlFor="core-district" label="İlçe" required={districtRequired && !isLocNotSpecified} />
                </div>
                {isLocNotSpecified ? (
                  <Input
                    id="core-district"
                    readOnly
                    value="Belirtilmedi"
                    onClick={() => {
                      if (!disabled) onChange({ ...values, city: null, district: null });
                    }}
                    className="cursor-pointer bg-slate-50/80 text-slate-500 dark:bg-zinc-900/60 dark:text-zinc-400"
                  />
                ) : (
                  <DistrictSelect
                    id="core-district"
                    city={values.city ?? ''}
                    value={values.district ?? null}
                    onChange={(district) => set('district', district)}
                    disabled={disabled || !values.city}
                    error={errors?.district}
                    placeholder="İlçe seçin"
                    themeColor={themeColor}
                  />
                )}
                <FormFieldFooter error={errors?.district} />
              </div>
            );
          })()}
          {show('remotePolicy') && (() => {
            const ui = uiFor('remotePolicy');
            return (
              <div className="space-y-2 w-full min-w-0">
                <div className="min-h-[26px] flex items-center justify-between gap-2">
                  <FieldLabelWithTooltip htmlFor="core-remote" label="Çalışma Modeli" />
                </div>
                <Select
                  value={values.remotePolicy ?? ''}
                  onValueChange={(v) =>
                    set('remotePolicy', v as CoreListingFieldsInput['remotePolicy'])
                  }
                  disabled={disabled}
                >
                  <SelectTrigger
                    id="core-remote"
                    className={formControlErrorClass(errors?.remotePolicy)}
                  >
                    <SelectValue placeholder={ui.placeholder} />
                  </SelectTrigger>
                  <SelectContent themeColor={themeColor}>
                    {REMOTE_OPTIONS.map((opt) => (
                      <SelectItem key={opt} value={opt}>
                        {opt === 'onsite' ? 'Ofis' : opt === 'hybrid' ? 'Hibrit' : 'Uzaktan'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormFieldFooter helperText={ui.helperText} error={errors?.remotePolicy} />
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
