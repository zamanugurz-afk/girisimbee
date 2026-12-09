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
import { CATEGORY_IDS } from '@/features/listings/config/listing-type-config';
import { getListingCategoryTheme } from '@/features/listings/config/listing-form-theme.config';
import { SingleComboboxField } from '@/features/listings/form/fields/single-combobox-field';
import {
  ConversationalStepSlides,
  type ConversationalSlideItem,
} from '@/features/listings/form/components/ConversationalStepSlides';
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
  const wizardTheme = useMemo(
    () =>
      getListingCategoryTheme(
        themeColor === 'rose'
          ? CATEGORY_IDS.bayilikAl
          : themeColor === 'emerald'
            ? CATEGORY_IDS.yatirimBul
            : CATEGORY_IDS.iseAl,
      ),
    [themeColor],
  );

  const focusClass =
    themeColor === 'rose'
      ? 'focus:border-rose-500/70 focus:ring-rose-500/15'
      : themeColor === 'emerald'
        ? 'focus:border-emerald-500/70 focus:ring-emerald-500/15'
        : 'focus:border-teal-500/70 focus:ring-teal-500/15';

  const inputBase = cn(
    'w-full h-10 rounded-xl border border-slate-200/90 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400/90 transition-all hover:border-slate-300 focus:outline-none focus:ring-2 dark:border-zinc-700/80 dark:bg-zinc-900 dark:text-zinc-100 disabled:bg-slate-100/70 disabled:text-slate-400 disabled:cursor-not-allowed dark:disabled:bg-zinc-900/40',
    focusClass,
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
    phone: defaultPhone ? digitsOnly(defaultPhone).slice(0, 11) : '',
    consent: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setValues((prev) => ({
      ...prev,
      authorizedName: prev.authorizedName || (defaultName ? formatLiveTitleCaseTr(defaultName) : ''),
      phone: prev.phone || (defaultPhone ? digitsOnly(defaultPhone).slice(0, 11) : ''),
    }));
  }, [defaultName, defaultPhone]);

  const districts = useMemo(() => getAllDistrictsForCity(values.city), [values.city]);
  const rankedSectors = useMemo(() => rankCompanySectorsByName(values.name), [values.name]);
  const isSahis = values.legalType === 'Şahıs Şirketi';
  const expectedTaxLen = isSahis ? 11 : 10;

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

  async function submitCompanyProfile() {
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

  const liveNameError =
    errors.name ?? (values.name.trim().length >= 3 ? getMeaninglessTextError(values.name) ?? undefined : undefined);
  const liveTaxOfficeError =
    errors.taxOffice ??
    (values.taxOffice.trim().length >= 3 ? getMeaninglessTextError(values.taxOffice) ?? undefined : undefined);
  const liveAuthNameError =
    errors.authorizedName ??
    (values.authorizedName.trim().length >= 3 ? getMeaninglessTextError(values.authorizedName) ?? undefined : undefined);

  const isSlide1Complete = Boolean(
    values.name.trim().length >= 3 &&
      !getMeaninglessTextError(values.name) &&
      values.legalType &&
      values.industry,
  );
  const isSlide2Complete = Boolean(
    digitsOnly(values.taxNumber).length === expectedTaxLen &&
      values.taxOffice.trim().length >= 2 &&
      !getMeaninglessTextError(values.taxOffice),
  );
  const isSlide3Complete = Boolean(values.city && values.district);
  const isSlide4Complete = Boolean(
    values.authorizedName.trim().split(/\s+/).length >= 2 &&
      !getMeaninglessTextError(values.authorizedName) &&
      digitsOnly(values.phone).length >= 10 &&
      digitsOnly(values.phone).length <= 12 &&
      values.consent,
  );
  const allComplete = isSlide1Complete && isSlide2Complete && isSlide3Complete && isSlide4Complete;

  const slides: ConversationalSlideItem[] = [
    {
      id: 'corp-identity',
      eyebrow: 'Şirket ve Sektör',
      question: 'Şirketinizin ticari unvanı, türü ve faaliyet sektörü nedir?',
      hint: 'Unvanınıza göre şirket türü otomatik algılanır, ilgili sektörler listenin üstüne çıkar.',
      incompleteMessage: 'Devam etmek için Ticari Unvan (en az 3 karakter), Şirket Türü ve Faaliyet Sektörü alanlarını doldurun.',
      imageUrl: '/images/listing-slides/title-brand.jpg',
      autoAdvanceTrigger: 'text',
      completionFingerprint: `${values.name}|${values.legalType}|${values.industry}`,
      isComplete: isSlide1Complete,
      render: () => (
        <div className="space-y-3.5">
          <Field label="Şirket / Ticari Unvanı" required error={liveNameError}>
            <input
              className={cn(inputBase, liveNameError && 'border-rose-400')}
              value={values.name}
              onChange={(e) => set('name', formatCompanyTitleCase(e.target.value))}
              placeholder="Örn: Nova Gıda Sanayi ve Ticaret A.Ş."
            />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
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
          </div>
        </div>
      ),
    },
    {
      id: 'corp-tax',
      eyebrow: 'Vergi Bilgileri',
      question: isSahis
        ? 'TC Kimlik numaranız ve bağlı olduğunuz vergi dairesi nedir?'
        : 'Şirketinizin vergi kimlik numarası ve vergi dairesi nedir?',
      hint: 'Vergi bilgileriniz yalnızca kurumsal doğrulama içindir; herkese açık gösterilmez.',
      incompleteMessage: isSahis
        ? 'Devam etmek için 11 haneli TC Kimlik No ve Vergi Dairesi alanlarını doldurun.'
        : 'Devam etmek için 10 haneli Vergi Kimlik No ve Vergi Dairesi alanlarını doldurun.',
      imageUrl: '/images/listing-slides/funding-capital.jpg',
      autoAdvanceTrigger: 'text',
      completionFingerprint: `${values.taxNumber}|${values.taxOffice}`,
      isComplete: isSlide2Complete,
      render: () => (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
          <Field label={isSahis ? 'TC Kimlik No' : 'Vergi Kimlik No'} required error={errors.taxNumber}>
            <input
              className={cn(inputBase, errors.taxNumber && 'border-rose-400')}
              inputMode="numeric"
              maxLength={expectedTaxLen}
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
        </div>
      ),
    },
    {
      id: 'corp-location',
      eyebrow: 'Merkez Konum',
      question: 'Şirketinizin merkezi hangi il ve ilçede bulunuyor?',
      hint: 'Seçtiğiniz konum bir sonraki ilan adımına otomatik olarak aktarılır.',
      incompleteMessage: 'Devam etmek için Merkez İl ve İlçe seçin.',
      imageUrl: '/images/listing-slides/location-city.jpg',
      autoAdvanceTrigger: 'select',
      completionFingerprint: `${values.city}|${values.district}`,
      isComplete: isSlide3Complete,
      render: () => (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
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
        </div>
      ),
    },
    {
      id: 'corp-authorized',
      eyebrow: 'Yetkili ve Onay',
      question: 'Yetkili kişi bilgilerini ve beyan onayını tamamlayın',
      hint: 'Bilgileriniz kaydedildikten sonra doğrudan iş ilanı oluşturma adımına geçeceksiniz.',
      incompleteMessage: 'Devam etmek için Yetkili Ad Soyad, Kurumsal Telefon ve yetki beyanı onayını tamamlayın.',
      imageUrl: '/images/listing-slides/summary-media.jpg',
      disableAutoAdvance: true,
      hideNextArrow: true,
      isComplete: isSlide4Complete,
      render: () => (
        <div className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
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
                  inputMode="numeric"
                  maxLength={11}
                  value={values.phone}
                  onChange={(e) => set('phone', digitsOnly(e.target.value).slice(0, 11))}
                  placeholder="02120000000"
                />
              </div>
            </Field>
          </div>
          <div>
            <label
              className={cn(
                'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 transition-colors',
                errors.consent
                  ? 'border-rose-300 bg-rose-50/40 dark:border-rose-900/60 dark:bg-rose-950/20'
                  : 'border-slate-200/80 bg-slate-50/60 hover:border-teal-300/80 dark:border-zinc-800 dark:bg-zinc-800/40',
              )}
            >
              <input
                type="checkbox"
                className="h-4 w-4 shrink-0 accent-teal-600"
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
      ),
    },
  ];

  return (
    <div className="gc-listing-form mx-auto w-full max-w-[1320px] space-y-4">
      {/* Üst Kategori ve Adım Şeridi (Girişim Yatırımı, İş Arıyorum ve Ortak Arıyorum ile Birebir Aynı Yapı) */}
      <div
        className={cn(
          'rounded-2xl border bg-white/95 dark:bg-zinc-900/95 px-4 sm:px-6 py-3 shadow-2xs flex flex-wrap items-center justify-between gap-3',
          wizardTheme.cardBorder,
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className={cn('inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider', wizardTheme.categoryLabelText)}>
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: wizardTheme.colorHex }} />
            {wizardTheme.name}
          </span>
          <span
            className={cn(
              'inline-flex items-center gap-2 rounded-xl border px-3 py-1 text-xs font-semibold',
              wizardTheme.stepperActiveBorder,
              wizardTheme.stepperActiveBg,
              wizardTheme.stepperActiveText,
            )}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>00 Kurumsal Kimlik</span>
          </span>
          <span className="hidden sm:inline text-xs text-slate-400">
            → {categoryLabel} İlan Adımları
          </span>
        </div>
        <span className={cn('rounded-full px-2.5 py-0.5 text-[11px] font-bold', wizardTheme.stepCounterBadge)}>
          Ön Adım
        </span>
      </div>

      {/* Ana Slaytlı Sihirbaz Kartı (CategoryListingForm ile Birebir Aynı Ölçü ve Hizalama) */}
      <div
        className={cn(
          'w-full min-h-[640px] rounded-2xl border bg-white p-6 sm:p-8 dark:bg-zinc-900 transition-all duration-200 shadow-xs flex flex-col justify-between',
          wizardTheme.cardBorder,
          wizardTheme.cardGlow,
        )}
      >
        <ConversationalStepSlides
          slides={slides}
          onCompleteStep={() => void submitCompanyProfile()}
          stepTitle="Kurumsal Kimlik"
          stepDescription="Temel şirket bilgilerinizi bir kez tanımlayın."
          theme={wizardTheme}
          disabled={submitting}
        />

        {/* Alt Eylem Çubuğu */}
        <div className="mt-4 flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Farklı Kategori Seç
          </button>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: wizardTheme.colorHex }} />
              Vergi bilgileriniz herkese açık gösterilmez.
            </span>
            <button
              type="button"
              onClick={() => void submitCompanyProfile()}
              disabled={submitting || !allComplete}
              className={cn(
                'inline-flex h-10 items-center justify-center gap-1.5 rounded-xl px-5 text-sm font-semibold shadow-2xs transition-colors disabled:opacity-45 disabled:cursor-not-allowed',
                wizardTheme.ctaButtonBg,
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
        </div>
      </div>
    </div>
  );
}
