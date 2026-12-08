'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  ChevronDown,
  Globe,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  TURKEY_ALL_81_CITIES,
  getAllDistrictsForCity,
} from '@/features/shared/constants/turkey-geo-centers';
import type { CompanySize, CreateCompanyInput } from '@/features/companies/types/company.types';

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

const EMPLOYEE_SIZES: CompanySize[] = ['1-10', '11-50', '51-200', '201-500', '500+'];

export interface CorporateCompanyProfileValues {
  name: string;
  brandName: string;
  legalType: string;
  taxNumber: string;
  taxOffice: string;
  mersisNumber: string;
  industry: string;
  foundedYear: string;
  employeeCount: string;
  city: string;
  district: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  linkedInUrl: string;
  description: string;
  authorizedName: string;
  authorizedTitle: string;
  consent: boolean;
}

type Errors = Partial<Record<keyof CorporateCompanyProfileValues, string>>;

const digitsOnly = (v: string) => v.replace(/\D/g, '');

/** Validation shared by UI and tests. Şahıs şirketi → 11 haneli TCKN, diğerleri → 10 haneli VKN. */
export function validateCorporateCompanyProfile(v: CorporateCompanyProfileValues): Errors {
  const e: Errors = {};
  const currentYear = new Date().getFullYear();
  if (v.name.trim().length < 3) e.name = 'En az 3 karakter olmalı.';
  if (!v.legalType) e.legalType = 'Şirket türünü seçin.';
  const tax = digitsOnly(v.taxNumber);
  const expectedLen = v.legalType === 'Şahıs Şirketi' ? 11 : 10;
  if (tax.length !== expectedLen) {
    e.taxNumber = expectedLen === 11 ? '11 haneli TCKN girin.' : '10 haneli VKN girin.';
  }
  if (v.taxOffice.trim().length < 2) e.taxOffice = 'Vergi dairesini yazın.';
  if (v.mersisNumber && digitsOnly(v.mersisNumber).length !== 16) e.mersisNumber = '16 haneli olmalı.';
  if (!v.industry) e.industry = 'Faaliyet sektörünü seçin.';
  if (v.foundedYear) {
    const y = Number(v.foundedYear);
    if (!Number.isInteger(y) || y < 1900 || y > currentYear) e.foundedYear = `1900–${currentYear} arası.`;
  }
  if (!v.city) e.city = 'İl seçin.';
  if (!v.district) e.district = 'İlçe seçin.';
  if (v.address.trim().length < 10) e.address = 'En az 10 karakter açık adres yazın.';
  const phone = digitsOnly(v.phone);
  if (phone.length < 10 || phone.length > 12) e.phone = 'Geçerli telefon girin.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Geçerli e-posta girin.';
  if (v.website && !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+/i.test(v.website.trim())) e.website = 'Geçerli web adresi girin.';
  if (v.authorizedName.trim().split(/\s+/).length < 2) e.authorizedName = 'Ad ve soyad yazın.';
  if (!v.consent) e.consent = 'Devam etmek için beyanı onaylayın.';
  return e;
}

function normalizeUrl(url: string): string | null {
  const t = url.trim();
  if (!t) return null;
  return /^https?:\/\//i.test(t) ? t : `https://${t}`;
}

export function toCreateCompanyPayload(
  v: CorporateCompanyProfileValues,
): Omit<CreateCompanyInput, 'ownerId' | 'slug'> {
  return {
    name: v.name.trim(),
    industry: v.industry,
    city: v.city,
    location: [v.address.trim(), v.district, v.city].filter(Boolean).join(', '),
    country: 'TR',
    contactEmail: v.email.trim(),
    website: normalizeUrl(v.website),
    linkedInUrl: normalizeUrl(v.linkedInUrl),
    foundedYear: v.foundedYear ? Number(v.foundedYear) : null,
    employeeCount: (v.employeeCount as CompanySize) || null,
    description: v.description.trim() || `${v.name.trim()} kurumsal iş yeri profili.`,
    metadata: {
      brandName: v.brandName.trim() || null,
      legalType: v.legalType,
      taxNumber: digitsOnly(v.taxNumber),
      taxOffice: v.taxOffice.trim(),
      mersisNumber: digitsOnly(v.mersisNumber) || null,
      district: v.district,
      address: v.address.trim(),
      phone: digitsOnly(v.phone),
      authorizedName: v.authorizedName.trim(),
      authorizedTitle: v.authorizedTitle.trim() || null,
      profileSource: 'create-listing-gate',
      consentAt: new Date().toISOString(),
    },
  };
}

/* ── Tek tip porselen giriş kontrolü (12px / h-9, birebir hizalı) ── */
const inputBase =
  'w-full h-9 rounded-lg border border-slate-200/90 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/15 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 disabled:bg-slate-50/80 disabled:text-slate-400 disabled:cursor-not-allowed dark:disabled:bg-zinc-900/50';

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
          'pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400',
          disabled && 'opacity-40',
        )}
      />
    </div>
  );
}

function Field({
  label,
  required,
  meta,
  error,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  meta?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('min-w-0 space-y-1', className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label className="truncate text-[11.5px] font-semibold text-slate-700 dark:text-zinc-200">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
        {meta && (
          <span className="shrink-0 text-[10.5px] font-normal text-slate-400 dark:text-zinc-500">
            {meta}
          </span>
        )}
      </div>
      {children}
      {error && <p className="text-[10.5px] font-medium leading-tight text-rose-600">{error}</p>}
    </div>
  );
}

function SectionBand({
  icon: Icon,
  title,
  note,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  note?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="py-3.5 first:pt-0 last:pb-0">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Icon className="h-3 w-3" />
          </span>
          <h3 className="font-display text-[11px] font-extrabold uppercase tracking-[0.08em] text-slate-800 dark:text-zinc-100">
            {title}
          </h3>
        </div>
        {note && (
          <span className="hidden sm:inline text-[11px] text-slate-400 dark:text-zinc-500 truncate">
            {note}
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 gap-x-3.5 gap-y-2.5 sm:grid-cols-12">{children}</div>
    </section>
  );
}

const SIDE_STEPS = [
  { title: 'Şirket Kimliği ve Vergi', desc: 'Unvan, tür, sektör, VKN' },
  { title: 'Merkez Adres ve İletişim', desc: 'İl, ilçe, telefon, e-posta' },
  { title: 'Yetkili ve Tanıtım', desc: 'Yetkili kişi, özet ve onay' },
];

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
    brandName: '',
    legalType: '',
    taxNumber: '',
    taxOffice: '',
    mersisNumber: '',
    industry: '',
    foundedYear: '',
    employeeCount: '',
    city: '',
    district: '',
    address: '',
    phone: '',
    email: defaultEmail ?? '',
    website: '',
    linkedInUrl: '',
    description: '',
    authorizedName: '',
    authorizedTitle: '',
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

  const stepDone = [
    Boolean(values.name.trim() && values.legalType && values.industry && values.taxNumber && values.taxOffice.trim()),
    Boolean(values.city && values.district && values.address.trim() && values.phone.trim() && values.email.trim()),
    Boolean(values.authorizedName.trim() && values.consent),
  ];
  const completed = stepDone.filter(Boolean).length;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors = validateCorporateCompanyProfile(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Lütfen işaretli alanları kontrol edin.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(toCreateCompanyPayload(values));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid w-full grid-cols-1 gap-5 lg:grid-cols-12 lg:h-full lg:min-h-0 lg:flex-1"
    >
      {/* SOL: İlerleme ve bilgilendirme rayı */}
      <aside className="hidden lg:flex lg:col-span-3 lg:min-h-0">
        <div className="flex h-full w-full flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="min-h-0">
            <div className="mb-3.5 flex items-center justify-between px-1">
              <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.1em] text-slate-500 dark:text-zinc-400">
                Şirket Profili
              </p>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                {completed} / {SIDE_STEPS.length}
              </span>
            </div>

            <ol className="space-y-1.5">
              {SIDE_STEPS.map((s, idx) => {
                const done = stepDone[idx];
                const isNext = !done && (idx === 0 || stepDone[idx - 1]);
                return (
                  <li
                    key={s.title}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors',
                      done
                        ? 'bg-emerald-50/70 dark:bg-emerald-950/25'
                        : isNext
                          ? 'border-l-2 border-emerald-500 bg-slate-50/80 dark:bg-zinc-800/60'
                          : '',
                    )}
                  >
                    <span
                      className={cn(
                        'font-display flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold',
                        done
                          ? 'bg-emerald-500 text-white'
                          : isNext
                            ? 'bg-white text-emerald-700 shadow-2xs ring-1 ring-emerald-200 dark:bg-zinc-900 dark:text-emerald-400 dark:ring-emerald-900'
                            : 'bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500',
                      )}
                    >
                      {done ? <BadgeCheck className="h-3.5 w-3.5" /> : `0${idx + 1}`}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800 dark:text-zinc-200">{s.title}</p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-zinc-400">{s.desc}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-800/40">
              <p className="text-xs font-semibold text-slate-800 dark:text-zinc-200">Neden gerekli?</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-zinc-400">
                {categoryLabel} ilanları yalnızca kayıtlı bir şirket adına yayınlanır. Bir kez tanımladığınızda tüm
                ilanlarınızda doğrulanmış iş yeri rozetiyle kullanılır.
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2.5 border-t border-slate-100 px-1 pt-3.5 dark:border-zinc-800">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-zinc-100">KVKK Uyumlu ve Güvenli</p>
              <p className="truncate text-[11px] text-slate-500 dark:text-zinc-400">
                VKN ve MERSİS herkese açık gösterilmez.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* SAĞ: Tek sayfa derli toplu profesyonel form kartı */}
      <div className="col-span-1 flex min-h-0 flex-col lg:col-span-9">
        <div className="flex h-full min-h-0 flex-col justify-between rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 sm:px-6 sm:py-5">
          {/* Üst Başlık */}
          <div className="mb-3.5 flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-zinc-800">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Building2 className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                  Kurumsal Şirket Profili Oluştur
                </h2>
                <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 truncate">
                  {categoryLabel} ilanı vermek için şirket bilgilerinizi tek ekranda tanımlayın.
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              {completed} / {SIDE_STEPS.length} Tamamlandı
            </span>
          </div>

          {/* Gövde — Tek ekranda hizalı 3 kompakt bölüm */}
          <div className="min-h-0 flex-1 divide-y divide-slate-100 dark:divide-zinc-800 lg:overflow-y-auto pr-0.5">
            {/* BÖLÜM 1: ŞİRKET KİMLİĞİ VE VERGİ */}
            <SectionBand
              icon={Building2}
              title="Şirket Kimliği ve Vergi Bilgileri"
              note="Vergi ve MERSİS bilgileri yalnızca doğrulama amaçlıdır"
            >
              <Field label="Ticari Unvan" required error={errors.name} className="sm:col-span-5">
                <input
                  className={cn(inputBase, errors.name && 'border-rose-400')}
                  value={values.name}
                  onChange={(e) => set('name', e.target.value)}
                  placeholder="Örn: Nova Gıda Sanayi ve Ticaret A.Ş."
                />
              </Field>
              <Field label="Marka / Tabela Adı" meta="İsteğe bağlı" className="sm:col-span-3">
                <input
                  className={inputBase}
                  value={values.brandName}
                  onChange={(e) => set('brandName', e.target.value)}
                  placeholder="Örn: Nova Kafe"
                />
              </Field>
              <Field label="Şirket Türü" required error={errors.legalType} className="sm:col-span-4">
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

              <Field label="Faaliyet Sektörü" required error={errors.industry} className="sm:col-span-4">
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
              <Field
                label={isSahis ? 'TC Kimlik No' : 'Vergi Kimlik No'}
                required
                meta={isSahis ? '11 hane' : '10 hane'}
                error={errors.taxNumber}
                className="sm:col-span-3"
              >
                <input
                  className={cn(inputBase, errors.taxNumber && 'border-rose-400')}
                  inputMode="numeric"
                  maxLength={isSahis ? 11 : 10}
                  value={values.taxNumber}
                  onChange={(e) => set('taxNumber', digitsOnly(e.target.value))}
                  placeholder={isSahis ? '11 haneli TCKN' : '10 haneli VKN'}
                />
              </Field>
              <Field label="Vergi Dairesi" required error={errors.taxOffice} className="sm:col-span-3">
                <input
                  className={cn(inputBase, errors.taxOffice && 'border-rose-400')}
                  value={values.taxOffice}
                  onChange={(e) => set('taxOffice', e.target.value)}
                  placeholder="Örn: Kadıköy V.D."
                />
              </Field>
              <Field label="Kuruluş Yılı" error={errors.foundedYear} className="sm:col-span-2">
                <input
                  className={cn(inputBase, errors.foundedYear && 'border-rose-400')}
                  inputMode="numeric"
                  maxLength={4}
                  value={values.foundedYear}
                  onChange={(e) => set('foundedYear', digitsOnly(e.target.value))}
                  placeholder="2018"
                />
              </Field>

              <Field label="MERSİS No" meta="16 hane · İsteğe bağlı" error={errors.mersisNumber} className="sm:col-span-4">
                <input
                  className={cn(inputBase, errors.mersisNumber && 'border-rose-400')}
                  inputMode="numeric"
                  maxLength={16}
                  value={values.mersisNumber}
                  onChange={(e) => set('mersisNumber', digitsOnly(e.target.value))}
                  placeholder="0000000000000000"
                />
              </Field>
              <Field label="Çalışan Sayısı" className="sm:col-span-3">
                <SelectWrap>
                  <select
                    className={selectBase}
                    value={values.employeeCount}
                    onChange={(e) => set('employeeCount', e.target.value)}
                  >
                    <option value="">Seçin</option>
                    {EMPLOYEE_SIZES.map((s) => (
                      <option key={s} value={s}>
                        {s} kişi
                      </option>
                    ))}
                  </select>
                </SelectWrap>
              </Field>
              <Field label="Web Sitesi" error={errors.website} className="sm:col-span-5">
                <div className="relative">
                  <Globe className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    className={cn(inputBase, 'pl-8', errors.website && 'border-rose-400')}
                    value={values.website}
                    onChange={(e) => set('website', e.target.value)}
                    placeholder="www.sirketiniz.com"
                  />
                </div>
              </Field>
            </SectionBand>

            {/* BÖLÜM 2: MERKEZ ADRES VE İLETİŞİM */}
            <SectionBand
              icon={MapPin}
              title="Merkez Adres ve İletişim"
              note="81 il ve tüm ilçeler senkronize"
            >
              <Field label="İl" required error={errors.city} className="sm:col-span-3">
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
              <Field label="İlçe" required error={errors.district} className="sm:col-span-3">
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
              <Field label="Kurumsal Telefon" required error={errors.phone} className="sm:col-span-3">
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    className={cn(inputBase, 'pl-8', errors.phone && 'border-rose-400')}
                    inputMode="tel"
                    value={values.phone}
                    onChange={(e) => set('phone', e.target.value)}
                    placeholder="0212 000 00 00"
                  />
                </div>
              </Field>
              <Field label="Kurumsal E-posta" required error={errors.email} className="sm:col-span-3">
                <input
                  className={cn(inputBase, errors.email && 'border-rose-400')}
                  type="email"
                  value={values.email}
                  onChange={(e) => set('email', e.target.value)}
                  placeholder="info@sirketiniz.com"
                />
              </Field>

              <Field label="Açık Adres" required error={errors.address} className="sm:col-span-8">
                <input
                  className={cn(inputBase, errors.address && 'border-rose-400')}
                  value={values.address}
                  onChange={(e) => set('address', e.target.value)}
                  placeholder="Mahalle, cadde/sokak, bina ve kapı no"
                />
              </Field>
              <Field label="LinkedIn" meta="İsteğe bağlı" className="sm:col-span-4">
                <input
                  className={inputBase}
                  value={values.linkedInUrl}
                  onChange={(e) => set('linkedInUrl', e.target.value)}
                  placeholder="linkedin.com/company/..."
                />
              </Field>
            </SectionBand>

            {/* BÖLÜM 3: YETKİLİ VE TANITIM */}
            <SectionBand
              icon={UserRound}
              title="Yetkili Kişi ve Şirket Özeti"
              note="Profil sayfanızda görünen özet ve yetki beyanı"
            >
              <Field label="Yetkili Ad Soyad" required error={errors.authorizedName} className="sm:col-span-3">
                <input
                  className={cn(inputBase, errors.authorizedName && 'border-rose-400')}
                  value={values.authorizedName}
                  onChange={(e) => set('authorizedName', e.target.value)}
                  placeholder="Örn: Ayşe Yılmaz"
                />
              </Field>
              <Field label="Yetkili Unvanı" className="sm:col-span-3">
                <input
                  className={inputBase}
                  value={values.authorizedTitle}
                  onChange={(e) => set('authorizedTitle', e.target.value)}
                  placeholder="Örn: Genel Müdür"
                />
              </Field>
              <Field
                label="Şirket Tanıtımı"
                meta={`${values.description.length}/600`}
                className="sm:col-span-6"
              >
                <input
                  className={inputBase}
                  maxLength={600}
                  value={values.description}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder="Faaliyet alanınız, şube veya marka yapınız hakkında kısa özet..."
                />
              </Field>

              <div className="sm:col-span-12 pt-0.5">
                <label
                  className={cn(
                    'flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 transition-colors',
                    errors.consent
                      ? 'border-rose-300 bg-rose-50/40 dark:border-rose-900/60 dark:bg-rose-950/20'
                      : 'border-slate-200/80 bg-slate-50/70 hover:border-emerald-300/70 dark:border-zinc-800 dark:bg-zinc-800/40',
                  )}
                >
                  <input
                    type="checkbox"
                    className="h-3.5 w-3.5 shrink-0 accent-emerald-600"
                    checked={values.consent}
                    onChange={(e) => set('consent', e.target.checked)}
                  />
                  <span className="text-[11px] leading-snug text-slate-600 dark:text-zinc-300">
                    Girdiğim bilgilerin doğruluğunu ve bu şirket adına ilan vermeye yetkili olduğumu beyan ederim;
                    bilgilerim KVKK kapsamında doğrulama amacıyla işlenir.
                  </span>
                </label>
                {errors.consent && <p className="mt-1 text-[10.5px] font-medium text-rose-600">{errors.consent}</p>}
              </div>
            </SectionBand>
          </div>

          {/* Alt Eylem Çubuğu */}
          <div className="mt-3.5 flex shrink-0 flex-col-reverse gap-2.5 border-t border-slate-100 pt-3.5 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Farklı Kategori Seç
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Oluşturuluyor...
                </>
              ) : (
                <>
                  Şirketi Kaydet ve İlana Devam Et <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
