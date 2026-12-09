'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Loader2,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  TURKEY_ALL_81_CITIES,
  getAllDistrictsForCity,
} from '@/features/shared/constants/turkey-geo-centers';
import { JOB_SECTOR_OPTIONS } from '@/features/listings/config/listing-field-options';
import { SingleComboboxField } from '@/features/listings/form/fields/single-combobox-field';
import {
  formatLiveTitleCaseTr,
  getMeaninglessTextError,
} from '@/features/listings/lib/listing-content-quality';
import type { CreateCompanyInput } from '@/features/companies/types/company.types';

export const COMPANY_LEGAL_TYPES = [
  'Şahıs Şirketi',
  'Limited Şirketi (Ltd. Şti.)',
  'Anonim Şirketi (A.Ş.)',
  'Kollektif Şirket',
  'Komandit Şirket',
  'Kooperatif',
  'Dernek / Vakıf İktisadi İşletmesi',
] as const;

/** Canonical sector list matching HIRING_FIELD_SCHEMA & FRANCHISE_GIVE_FIELD_SCHEMA 100%. */
export const COMPANY_INDUSTRIES = JOB_SECTOR_OPTIONS;

export interface CorporateCompanyProfileValues {
  name: string;
  legalType: string;
  industry: string;
  taxNumber: string;
  taxOffice: string;
  city: string;
  district: string;
  authorizedName: string;
  phone: string;
  consent: boolean;
}

type Errors = Partial<Record<keyof CorporateCompanyProfileValues, string>>;

const digitsOnly = (v: string) => v.replace(/\D/g, '');

function detectLegalTypeFromCompanyName(name: string): string | null {
  const n = name.toLocaleLowerCase('tr-TR');
  if (/\ba\.?\s*ş\.?\b|anonim\s+şirket/i.test(n)) return 'Anonim Şirketi (A.Ş.)';
  if (/\bltd\.?\s*(şti\.?)?\b|limited\s+şirket/i.test(n)) return 'Limited Şirketi (Ltd. Şti.)';
  if (/\bkoop\.?\b|kooperatif/i.test(n)) return 'Kooperatif';
  if (/\bdernek\b|\bvakıf\b|vakfi|iktisadi\s+işletme/i.test(n)) return 'Dernek / Vakıf İktisadi İşletmesi';
  if (/\bkollektif\b/i.test(n)) return 'Kollektif Şirket';
  if (/\bkomandit\b/i.test(n)) return 'Komandit Şirket';
  return null;
}

const SECTOR_NAME_KEYWORDS: Array<{ keywords: RegExp; sectors: string[] }> = [
  { keywords: /yazılım|teknoloji|bilişim|tech|soft|dijital|ai\b|yapay zeka/i, sectors: ['Bilişim / Yazılım', 'E-Ticaret'] },
  { keywords: /gıda|restoran|kafe|cafe|yemek|mutfak|fırın|pastane|et\b|kasap|kahve/i, sectors: ['Yeme-İçme / Restoran', 'Gıda / Tarım'] },
  { keywords: /inşaat|yapı|gayrimenkul|emlak|mimarlık|mühendislik|proje/i, sectors: ['İnşaat / Gayrimenkul', 'Mühendislik / Üretim'] },
  { keywords: /lojistik|nakliyat|kargo|taşımacılık|depo|antrepo|filo/i, sectors: ['Lojistik / Taşımacılık', 'E-Ticaret'] },
  { keywords: /sağlık|medikal|klinik|hastane|eczane|diş|estetik|pharma/i, sectors: ['Sağlık / Medikal', 'Güzellik / Kişisel Bakım'] },
  { keywords: /finans|banka|sigorta|yatırım|faktoring|mali|muhasebe|denetim/i, sectors: ['Finans / Bankacılık', 'Muhasebe / Mali Müşavirlik'] },
  { keywords: /tekstil|giyim|moda|konfeksiyon|ayakkabı|mağaza|perakende|market/i, sectors: ['Perakende / Mağazacılık', 'Tekstil / Moda'] },
  { keywords: /otel|turizm|seyahat|tatil|resort|pansiyon|acente/i, sectors: ['Turizm / Otelcilik', 'Yeme-İçme / Restoran'] },
  { keywords: /eğitim|akademi|okul|kolej|kurs|danışmanlık|kreş/i, sectors: ['Eğitim', 'Danışmanlık'] },
  { keywords: /enerji|güneş|elektrik|solar|petrol|akaryakıt/i, sectors: ['Enerji', 'Mühendislik / Üretim'] },
  { keywords: /otomotiv|oto\b|servis|galeri|yedek parça|lastik/i, sectors: ['Otomotiv', 'Lojistik / Taşımacılık'] },
  { keywords: /tarım|çiftlik|hayvancılık|sera|zirai|tohum/i, sectors: ['Gıda / Tarım', 'Üretim / Sanayi'] },
  { keywords: /çağrı|call\s*center|iletişim|telekom|bpo/i, sectors: ['Çağrı merkezi', 'Bilişim / Yazılım'] },
  { keywords: /medya|reklam|ajans|tasarım|prodüksiyon|pazarlama/i, sectors: ['Medya / Reklam / Tasarım', 'Pazarlama / Dijital'] },
  { keywords: /hukuk|avukat/i, sectors: ['Hukuk', 'Danışmanlık'] },
  { keywords: /üretim|sanayi|fabrika|makine|metal|plastik|kimya/i, sectors: ['Üretim / Sanayi', 'Mühendislik / Üretim'] },
];

function rankCompanySectorsByName(companyName: string): string[] {
  const all = [...COMPANY_INDUSTRIES];
  if (!companyName.trim()) return all;
  const prioritized: string[] = [];
  for (const rule of SECTOR_NAME_KEYWORDS) {
    if (rule.keywords.test(companyName)) {
      for (const s of rule.sectors) {
        if (all.includes(s as (typeof COMPANY_INDUSTRIES)[number]) && !prioritized.includes(s)) {
          prioritized.push(s);
        }
      }
    }
  }
  if (prioritized.length === 0) return all;
  return [...prioritized, ...all.filter((s) => !prioritized.includes(s))];
}

function formatCompanyTitleCase(raw: string): string {
  return formatLiveTitleCaseTr(raw)
    .replace(/\bA\.ş\.?/gi, 'A.Ş.')
    .replace(/\bLtd\.?\s*Şti\.?/gi, 'Ltd. Şti.')
    .replace(/\bSan\.?\s*Ve\s*Tic\.?/gi, 'San. ve Tic.')
    .replace(/\bTic\.?\s*A\.Ş\./gi, 'Tic. A.Ş.');
}

/** Minimum hayati kurumsal doğrulama: Şahıs şirketi → 11 haneli TCKN, diğerleri → 10 haneli VKN. */
export function validateCorporateCompanyProfile(v: CorporateCompanyProfileValues): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 3) {
    e.name = 'Ticari unvan en az 3 karakter olmalı.';
  } else {
    const gibberish = getMeaninglessTextError(v.name);
    if (gibberish) e.name = gibberish;
  }
  if (!v.legalType) e.legalType = 'Şirket türünü seçin.';
  if (!v.industry) e.industry = 'Faaliyet sektörünü seçin.';
  const tax = digitsOnly(v.taxNumber);
  const expectedLen = v.legalType === 'Şahıs Şirketi' ? 11 : 10;
  if (tax.length !== expectedLen) {
    e.taxNumber = expectedLen === 11 ? '11 haneli TC Kimlik No girin.' : '10 haneli Vergi Kimlik No girin.';
  }
  if (v.taxOffice.trim().length < 2) {
    e.taxOffice = 'Vergi dairesini yazın.';
  } else {
    const gibberish = getMeaninglessTextError(v.taxOffice);
    if (gibberish) e.taxOffice = gibberish;
  }
  if (!v.city) e.city = 'İl seçin.';
  if (!v.district) e.district = 'İlçe seçin.';
  if (v.authorizedName.trim().split(/\s+/).length < 2) {
    e.authorizedName = 'Yetkili ad ve soyadını yazın.';
  } else {
    const gibberish = getMeaninglessTextError(v.authorizedName);
    if (gibberish) e.authorizedName = gibberish;
  }
  const phone = digitsOnly(v.phone);
  if (phone.length < 10 || phone.length > 12) e.phone = 'Geçerli bir telefon numarası girin.';
  if (!v.consent) e.consent = 'Devam etmek için yetki beyanını onaylayın.';
  return e;
}

export function toCreateCompanyPayload(
  v: CorporateCompanyProfileValues,
  defaultEmail?: string | null,
): Omit<CreateCompanyInput, 'ownerId' | 'slug'> {
  return {
    name: v.name.trim(),
    industry: v.industry,
    city: v.city,
    location: [v.district, v.city].filter(Boolean).join(', '),
    country: 'TR',
    contactEmail: defaultEmail?.trim() || null,
    description: `${v.name.trim()} kurumsal iş yeri profili.`,
    metadata: {
      legalType: v.legalType,
      taxNumber: digitsOnly(v.taxNumber),
      taxOffice: v.taxOffice.trim(),
      district: v.district,
      phone: digitsOnly(v.phone),
      authorizedName: v.authorizedName.trim(),
      profileSource: 'create-listing-gate',
      consentAt: new Date().toISOString(),
    },
  };
}

type CorporateThemeColor = 'teal' | 'rose' | 'emerald';

const THEME_STYLES: Record<
  CorporateThemeColor,
  {
    cardBorder: string;
    iconBg: string;
    focus: string;
    consentHover: string;
    checkboxAccent: string;
    submitBtn: string;
    shieldText: string;
  }
> = {
  teal: {
    cardBorder: 'border-teal-300/70 dark:border-teal-800/70',
    iconBg: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    focus: 'focus:border-teal-500/70 focus:ring-teal-500/15',
    consentHover: 'hover:border-teal-300/80',
    checkboxAccent: 'accent-teal-600',
    submitBtn: 'bg-teal-600 hover:bg-teal-700 text-white',
    shieldText: 'text-teal-600/80',
  },
  rose: {
    cardBorder: 'border-rose-300/70 dark:border-rose-800/70',
    iconBg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    focus: 'focus:border-rose-500/70 focus:ring-rose-500/15',
    consentHover: 'hover:border-rose-300/80',
    checkboxAccent: 'accent-rose-600',
    submitBtn: 'bg-rose-600 hover:bg-rose-700 text-white',
    shieldText: 'text-rose-600/80',
  },
  emerald: {
    cardBorder: 'border-emerald-300/70 dark:border-emerald-800/70',
    iconBg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    focus: 'focus:border-emerald-500/70 focus:ring-emerald-500/15',
    consentHover: 'hover:border-emerald-300/80',
    checkboxAccent: 'accent-emerald-600',
    submitBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    shieldText: 'text-emerald-600/80',
  },
};

function Field({
  label,
  required,
  error,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('min-w-0 space-y-1.5', className)}>
      <label className="block truncate text-xs font-semibold text-slate-700 dark:text-zinc-300">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </label>
      {children}
      {error && <p className="text-[11px] font-medium leading-tight text-rose-600">{error}</p>}
    </div>
  );
}

export function CorporateCompanyProfileForm({
  categoryLabel,
  defaultEmail,
  defaultName,
  defaultPhone,
  themeColor = 'teal',
  onSubmit,
  onBack,
}: {
  categoryLabel: string;
  defaultEmail?: string | null;
  defaultName?: string | null;
  defaultPhone?: string | null;
  themeColor?: CorporateThemeColor;
  onSubmit: (payload: Omit<CreateCompanyInput, 'ownerId' | 'slug'>) => Promise<void>;
  onBack: () => void;
}) {
  const styles = THEME_STYLES[themeColor];
  const inputBase = cn(
    'w-full h-10 rounded-xl border border-slate-200/90 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400/90 transition-all hover:border-slate-300 focus:outline-none focus:ring-2 dark:border-zinc-700/80 dark:bg-zinc-900 dark:text-zinc-100 disabled:bg-slate-100/70 disabled:text-slate-400 disabled:cursor-not-allowed dark:disabled:bg-zinc-900/40',
    styles.focus,
  );

  const [values, setValues] = useState<CorporateCompanyProfileValues>({
    name: '',
    legalType: '',
    industry: '',
    taxNumber: '',
    taxOffice: '',
    city: '',
    district: '',
    authorizedName: defaultName ? formatLiveTitleCaseTr(defaultName) : '',
    phone: defaultPhone ?? '',
    consent: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  // Üyelikten gelen ad soyad ve telefon sonradan yüklenirse boş alanları otomatik doldur
  useEffect(() => {
    setValues((prev) => ({
      ...prev,
      authorizedName: prev.authorizedName || (defaultName ? formatLiveTitleCaseTr(defaultName) : ''),
      phone: prev.phone || (defaultPhone ?? ''),
    }));
  }, [defaultName, defaultPhone]);

  const districts = useMemo(() => getAllDistrictsForCity(values.city), [values.city]);
  const rankedSectors = useMemo(() => rankCompanySectorsByName(values.name), [values.name]);
  const isSahis = values.legalType === 'Şahıs Şirketi';

  const set = <K extends keyof CorporateCompanyProfileValues>(key: K, val: CorporateCompanyProfileValues[K]) => {
    setValues((prev) => {
      const next = { ...prev, [key]: val, ...(key === 'city' ? { district: '' } : {}) };
      if (key === 'name' && typeof val === 'string') {
        const inferredLegal = detectLegalTypeFromCompanyName(val);
        if (inferredLegal && !prev.legalType) {
          next.legalType = inferredLegal;
        }
      }
      return next;
    });
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validateCorporateCompanyProfile(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error(Object.values(nextErrors)[0] ?? 'Lütfen eksik veya hatalı alanları kontrol edin.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(toCreateCompanyPayload(values, defaultEmail));
    } finally {
      setSubmitting(false);
    }
  }

  const liveNameError = errors.name ?? (values.name.trim().length >= 3 ? getMeaninglessTextError(values.name) ?? undefined : undefined);
  const liveTaxOfficeError =
    errors.taxOffice ?? (values.taxOffice.trim().length >= 3 ? getMeaninglessTextError(values.taxOffice) ?? undefined : undefined);
  const liveAuthNameError =
    errors.authorizedName ??
    (values.authorizedName.trim().length >= 3 ? getMeaninglessTextError(values.authorizedName) ?? undefined : undefined);

  return (
    <div className="gc-listing-form flex w-full flex-1 flex-col items-center justify-center py-2">
      <form
        onSubmit={handleSubmit}
        noValidate
        className={cn(
          'w-full max-w-[780px] rounded-2xl border bg-white px-6 py-5 shadow-sm dark:bg-zinc-900 sm:px-7 sm:py-6',
          styles.cardBorder,
        )}
      >
        {/* Başlık */}
        <div className="mb-5 flex items-center gap-3.5 border-b border-slate-100 pb-4 dark:border-zinc-800">
          <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', styles.iconBg)}>
            <Building2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold leading-snug text-slate-900 dark:text-white">
              Kurumsal Kimlik Tanımla
            </h2>
            <p className="mt-0.5 text-xs leading-normal text-slate-500 dark:text-zinc-400">
              {categoryLabel} ilanı vermek için temel şirket bilgilerinizi bir kez girmeniz yeterlidir; bir sonraki adıma otomatik aktarılır.
            </p>
          </div>
        </div>

        {/* 5 Satır · 2 Sütunlu Sade Izgara */}
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
          {/* Satır 1: Ticari Unvan (Tam Genişlik) */}
          <Field label="Şirket / Ticari Unvanı" required error={liveNameError} className="sm:col-span-2">
            <input
              className={cn(inputBase, liveNameError && 'border-rose-400')}
              value={values.name}
              onChange={(e) => set('name', formatCompanyTitleCase(e.target.value))}
              placeholder="Örn: Nova Gıda Sanayi ve Ticaret A.Ş."
            />
          </Field>

          {/* Satır 2: Şirket Türü + Faaliyet Sektörü (Arama Destekli Combobox) */}
          <Field label="Şirket Türü" required error={errors.legalType}>
            <SingleComboboxField
              id="corp-legal-type"
              value={values.legalType}
              onChange={(val) => set('legalType', val)}
              options={[...COMPANY_LEGAL_TYPES]}
              placeholder="Şirket türü seçin"
              searchPlaceholder="Şirket türü ara…"
              error={errors.legalType}
              themeColor={themeColor}
            />
          </Field>
          <Field label="Faaliyet Sektörü" required error={errors.industry}>
            <SingleComboboxField
              id="corp-industry"
              value={values.industry}
              onChange={(val) => set('industry', val)}
              options={rankedSectors}
              placeholder="Sektör seçin"
              searchPlaceholder="Sektör ara…"
              error={errors.industry}
              themeColor={themeColor}
            />
          </Field>

          {/* Satır 3: Vergi Kimlik No (veya TCKN) + Vergi Dairesi */}
          <Field label={isSahis ? 'TC Kimlik No' : 'Vergi Kimlik No'} required error={errors.taxNumber}>
            <input
              className={cn(inputBase, errors.taxNumber && 'border-rose-400')}
              inputMode="numeric"
              maxLength={isSahis ? 11 : 10}
              value={values.taxNumber}
              onChange={(e) => set('taxNumber', digitsOnly(e.target.value))}
              placeholder={isSahis ? '11 haneli TCKN' : '10 haneli VKN'}
            />
          </Field>
          <Field label="Vergi Dairesi" required error={liveTaxOfficeError}>
            <input
              className={cn(inputBase, liveTaxOfficeError && 'border-rose-400')}
              value={values.taxOffice}
              onChange={(e) => set('taxOffice', formatLiveTitleCaseTr(e.target.value))}
              placeholder={values.district ? `Örn: ${values.district} Vergi Dairesi` : 'Örn: Kadıköy Vergi Dairesi'}
            />
          </Field>

          {/* Satır 4: Merkez İl + İlçe (Arama Destekli Combobox) */}
          <Field label="Merkez İl" required error={errors.city}>
            <SingleComboboxField
              id="corp-city"
              value={values.city}
              onChange={(val) => set('city', val)}
              options={[...TURKEY_ALL_81_CITIES]}
              placeholder="İl seçin"
              searchPlaceholder="İl ara…"
              error={errors.city}
              themeColor={themeColor}
            />
          </Field>
          <Field label="İlçe" required error={errors.district}>
            <SingleComboboxField
              id="corp-district"
              value={values.district}
              onChange={(val) => set('district', val)}
              options={districts}
              disabled={!values.city}
              placeholder={values.city ? 'İlçe seçin' : 'Önce il seçin'}
              searchPlaceholder="İlçe ara…"
              error={errors.district}
              themeColor={themeColor}
            />
          </Field>

          {/* Satır 5: Yetkili Ad Soyad + Kurumsal Telefon */}
          <Field label="Yetkili Ad Soyad" required error={liveAuthNameError}>
            <input
              className={cn(inputBase, liveAuthNameError && 'border-rose-400')}
              value={values.authorizedName}
              onChange={(e) => set('authorizedName', formatLiveTitleCaseTr(e.target.value))}
              placeholder="Örn: Ayşe Yılmaz"
            />
          </Field>
          <Field label="Kurumsal Telefon" required error={errors.phone}>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className={cn(inputBase, 'pl-9', errors.phone && 'border-rose-400')}
                inputMode="tel"
                value={values.phone}
                onChange={(e) => set('phone', e.target.value)}
                placeholder="0212 000 00 00"
              />
            </div>
          </Field>

          {/* Tek Satırlık Yetki ve KVKK Beyanı */}
          <div className="sm:col-span-2 pt-1">
            <label
              className={cn(
                'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 transition-colors',
                errors.consent
                  ? 'border-rose-300 bg-rose-50/40 dark:border-rose-900/60 dark:bg-rose-950/20'
                  : cn('border-slate-200/80 bg-slate-50/60 dark:border-zinc-800 dark:bg-zinc-800/40', styles.consentHover),
              )}
            >
              <input
                type="checkbox"
                className={cn('h-4 w-4 shrink-0', styles.checkboxAccent)}
                checked={values.consent}
                onChange={(e) => set('consent', e.target.checked)}
              />
              <span className="text-xs font-normal leading-snug text-slate-600 dark:text-zinc-300">
                Bu şirket adına ilan vermeye yetkili olduğumu ve bilgilerin doğruluğunu beyan ederim.
              </span>
            </label>
            {errors.consent && <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.consent}</p>}
          </div>
        </div>

        {/* Alt Eylem Çubuğu */}
        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Farklı Kategori Seç
          </button>
          <button
            type="submit"
            disabled={submitting}
            className={cn(
              'inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-5 text-sm font-semibold shadow-2xs transition-colors disabled:opacity-60',
              styles.submitBtn,
            )}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Oluşturuluyor...
              </>
            ) : (
              <>
                Şirketi Tanımla ve İlana Devam Et <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Kart altı sakin güven notu */}
      <p className="mt-3.5 flex items-center gap-1.5 text-xs text-slate-400 dark:text-zinc-500">
        <ShieldCheck className={cn('h-4 w-4 shrink-0', styles.shieldText)} />
        <span>
          Vergi bilgileriniz herkese açık gösterilmez; logo, web sitesi ve diğer detayları dilediğiniz zaman Şirket
          Profilim sayfasından ekleyebilirsiniz.
        </span>
      </p>
    </div>
  );
}
