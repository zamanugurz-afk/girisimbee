'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  ChevronDown,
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

export const COMPANY_INDUSTRIES = [
  'Gıda ve Yeme-İçme',
  'Perakende ve Mağazacılık',
  'Franchise ve Bayilik Yönetimi',
  'Hizmet ve Danışmanlık',
  'Yazılım ve Teknoloji',
  'E-Ticaret',
  'Sağlık ve Medikal',
  'Eğitim',
  'İnşaat ve Gayrimenkul',
  'Üretim ve Sanayi',
  'Lojistik ve Taşımacılık',
  'Turizm ve Otelcilik',
  'Güzellik ve Kişisel Bakım',
  'Otomotiv',
  'Tarım ve Hayvancılık',
  'Finans ve Sigorta',
  'Medya, Reklam ve Tasarım',
  'Enerji',
  'Diğer',
] as const;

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

/** Minimum hayati kurumsal doğrulama: Şahıs şirketi → 11 haneli TCKN, diğerleri → 10 haneli VKN. */
export function validateCorporateCompanyProfile(v: CorporateCompanyProfileValues): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 3) e.name = 'Ticari unvan en az 3 karakter olmalı.';
  if (!v.legalType) e.legalType = 'Şirket türünü seçin.';
  if (!v.industry) e.industry = 'Faaliyet sektörünü seçin.';
  const tax = digitsOnly(v.taxNumber);
  const expectedLen = v.legalType === 'Şahıs Şirketi' ? 11 : 10;
  if (tax.length !== expectedLen) {
    e.taxNumber = expectedLen === 11 ? '11 haneli TC Kimlik No girin.' : '10 haneli Vergi Kimlik No girin.';
  }
  if (v.taxOffice.trim().length < 2) e.taxOffice = 'Vergi dairesini yazın.';
  if (!v.city) e.city = 'İl seçin.';
  if (!v.district) e.district = 'İlçe seçin.';
  if (v.authorizedName.trim().split(/\s+/).length < 2) e.authorizedName = 'Yetkili ad ve soyadını yazın.';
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

const inputBase =
  'w-full h-9.5 rounded-xl border border-slate-200/85 bg-slate-50/60 px-3.5 text-xs text-slate-800 placeholder:text-slate-400/90 transition-all hover:border-slate-300 hover:bg-white focus:bg-white focus:outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/12 dark:border-zinc-700/80 dark:bg-zinc-900/70 dark:text-zinc-100 dark:focus:bg-zinc-900 disabled:bg-slate-100/70 disabled:text-slate-400 disabled:cursor-not-allowed dark:disabled:bg-zinc-900/40';

const selectBase = cn(inputBase, 'appearance-none pr-8 cursor-pointer');

function SelectWrap({
  children,
  disabled,
}: {
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <div className="relative">
      {children}
      <ChevronDown
        className={cn(
          'pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400',
          disabled && 'opacity-40',
        )}
      />
    </div>
  );
}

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
      <label className="block truncate text-xs font-medium text-slate-700 dark:text-zinc-300">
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
  onSubmit,
  onBack,
}: {
  categoryLabel: string;
  defaultEmail?: string | null;
  onSubmit: (payload: Omit<CreateCompanyInput, 'ownerId' | 'slug'>) => Promise<void>;
  onBack: () => void;
}) {
  const [values, setValues] = useState<CorporateCompanyProfileValues>({
    name: '',
    legalType: '',
    industry: '',
    taxNumber: '',
    taxOffice: '',
    city: '',
    district: '',
    authorizedName: '',
    phone: '',
    consent: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const districts = useMemo(() => getAllDistrictsForCity(values.city), [values.city]);
  const isSahis = values.legalType === 'Şahıs Şirketi';

  const set = <K extends keyof CorporateCompanyProfileValues>(key: K, val: CorporateCompanyProfileValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: val, ...(key === 'city' ? { district: '' } : {}) }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validateCorporateCompanyProfile(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Lütfen eksik veya hatalı alanları kontrol edin.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(toCreateCompanyPayload(values, defaultEmail));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="gc-listing-form flex w-full flex-1 flex-col items-center justify-center py-2">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full max-w-[740px] rounded-2xl border border-slate-200/85 bg-white px-6 py-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:px-7 sm:py-6"
      >
        {/* Başlık */}
        <div className="mb-5 flex items-center gap-3.5 border-b border-slate-100 pb-4 dark:border-zinc-800">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Building2 className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-sans text-[13px] font-bold leading-snug text-slate-900 dark:text-white">
              Kurumsal Kimlik Tanımla
            </h2>
            <p className="mt-0.5 text-[11px] leading-normal text-slate-500 dark:text-zinc-400">
              {categoryLabel} ilanı vermek için yalnızca temel şirket bilgilerinizi bir kez girmeniz yeterlidir.
            </p>
          </div>
        </div>

        {/* 5 Satır · Sıkı 2 Sütunlu Sade Izgara (Yalnızca 9 Hayati Bilgi) */}
        <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
          {/* Satır 1: Ticari Unvan (Tam Genişlik) */}
          <Field label="Şirket / Ticari Unvanı" required error={errors.name} className="sm:col-span-2">
            <input
              className={cn(inputBase, errors.name && 'border-rose-400')}
              value={values.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="Örn: Nova Gıda Sanayi ve Ticaret A.Ş."
            />
          </Field>

          {/* Satır 2: Şirket Türü + Faaliyet Sektörü */}
          <Field label="Şirket Türü" required error={errors.legalType}>
            <SelectWrap>
              <select
                className={cn(selectBase, errors.legalType && 'border-rose-400')}
                value={values.legalType}
                onChange={(e) => set('legalType', e.target.value)}
              >
                <option value="">Şirket türü seçin</option>
                {COMPANY_LEGAL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </SelectWrap>
          </Field>
          <Field label="Faaliyet Sektörü" required error={errors.industry}>
            <SelectWrap>
              <select
                className={cn(selectBase, errors.industry && 'border-rose-400')}
                value={values.industry}
                onChange={(e) => set('industry', e.target.value)}
              >
                <option value="">Sektör seçin</option>
                {COMPANY_INDUSTRIES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </SelectWrap>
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
          <Field label="Vergi Dairesi" required error={errors.taxOffice}>
            <input
              className={cn(inputBase, errors.taxOffice && 'border-rose-400')}
              value={values.taxOffice}
              onChange={(e) => set('taxOffice', e.target.value)}
              placeholder="Örn: Kadıköy Vergi Dairesi"
            />
          </Field>

          {/* Satır 4: Merkez İl + İlçe */}
          <Field label="Merkez İl" required error={errors.city}>
            <SelectWrap>
              <select
                className={cn(selectBase, errors.city && 'border-rose-400')}
                value={values.city}
                onChange={(e) => set('city', e.target.value)}
              >
                <option value="">İl seçin</option>
                {TURKEY_ALL_81_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </SelectWrap>
          </Field>
          <Field label="İlçe" required error={errors.district}>
            <SelectWrap disabled={!values.city}>
              <select
                className={cn(selectBase, errors.district && 'border-rose-400')}
                value={values.district}
                onChange={(e) => set('district', e.target.value)}
                disabled={!values.city}
              >
                <option value="">{values.city ? 'İlçe seçin' : 'Önce il seçin'}</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </SelectWrap>
          </Field>

          {/* Satır 5: Yetkili Ad Soyad + Kurumsal Telefon */}
          <Field label="Yetkili Ad Soyad" required error={errors.authorizedName}>
            <input
              className={cn(inputBase, errors.authorizedName && 'border-rose-400')}
              value={values.authorizedName}
              onChange={(e) => set('authorizedName', e.target.value)}
              placeholder="Örn: Ayşe Yılmaz"
            />
          </Field>
          <Field label="Kurumsal Telefon" required error={errors.phone}>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                className={cn(inputBase, 'pl-8.5', errors.phone && 'border-rose-400')}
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
                  : 'border-slate-200/75 bg-slate-50/60 hover:border-emerald-300/70 dark:border-zinc-800 dark:bg-zinc-800/40',
              )}
            >
              <input
                type="checkbox"
                className="h-3.5 w-3.5 shrink-0 accent-emerald-600"
                checked={values.consent}
                onChange={(e) => set('consent', e.target.checked)}
              />
              <span className="text-[11px] font-normal leading-snug text-slate-600 dark:text-zinc-300">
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
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Oluşturuluyor...
              </>
            ) : (
              <>
                Şirketi Tanımla ve İlana Devam Et <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Kart altı sakin güven notu */}
      <p className="mt-3.5 flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-zinc-500">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600/80 shrink-0" />
        <span>
          Vergi bilgileriniz herkese açık gösterilmez; logo, web sitesi ve diğer detayları dilediğiniz zaman Şirket
          Profilim sayfasından ekleyebilirsiniz.
        </span>
      </p>
    </div>
  );
}
