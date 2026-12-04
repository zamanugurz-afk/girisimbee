'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  FileText,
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
  if (v.name.trim().length < 3) e.name = 'Ticari unvan en az 3 karakter olmalı.';
  if (!v.legalType) e.legalType = 'Şirket türünü seçin.';
  const tax = digitsOnly(v.taxNumber);
  const expectedLen = v.legalType === 'Şahıs Şirketi' ? 11 : 10;
  if (tax.length !== expectedLen) {
    e.taxNumber = expectedLen === 11 ? 'TC Kimlik No 11 haneli olmalı.' : 'Vergi Kimlik No 10 haneli olmalı.';
  }
  if (v.taxOffice.trim().length < 2) e.taxOffice = 'Vergi dairesini yazın.';
  if (v.mersisNumber && digitsOnly(v.mersisNumber).length !== 16) e.mersisNumber = 'MERSİS No 16 haneli olmalı.';
  if (!v.industry) e.industry = 'Faaliyet sektörünü seçin.';
  if (v.foundedYear) {
    const y = Number(v.foundedYear);
    if (!Number.isInteger(y) || y < 1900 || y > currentYear) e.foundedYear = `1900–${currentYear} arası bir yıl girin.`;
  }
  if (!v.city) e.city = 'İl seçin.';
  if (!v.district) e.district = 'İlçe seçin.';
  if (v.address.trim().length < 10) e.address = 'Açık adresi yazın (en az 10 karakter).';
  const phone = digitsOnly(v.phone);
  if (phone.length < 10 || phone.length > 12) e.phone = 'Geçerli bir telefon numarası girin.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Geçerli bir e-posta girin.';
  if (v.website && !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+/i.test(v.website.trim())) e.website = 'Geçerli bir web adresi girin.';
  if (v.authorizedName.trim().split(/\s+/).length < 2) e.authorizedName = 'Yetkilinin adını ve soyadını yazın.';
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

/* ── UI primitives (stepper ile birebir: 12px metin, h-9 kontrol) ── */
const controlClass =
  'w-full h-9 rounded-lg border border-slate-200/90 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/15 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 disabled:opacity-50';

function Field({
  label,
  required,
  error,
  hint,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('space-y-1.5 min-w-0', className)}>
      <label className="block text-xs font-semibold text-slate-800 dark:text-zinc-200">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-[11px] font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-slate-500 dark:text-zinc-400">{hint}</p>
      ) : null}
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="py-5 first:pt-0 last:pb-0">
      <div className="mb-3.5 flex items-center gap-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <Icon className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white">{title}</h3>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">{description}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

const SIDE_STEPS = [
  { title: 'Şirket Kimliği', desc: 'Unvan, tür ve sektör' },
  { title: 'Vergi ve Resmi Bilgiler', desc: 'VKN, vergi dairesi, MERSİS' },
  { title: 'Adres ve İletişim', desc: 'İl, ilçe, telefon, e-posta' },
  { title: 'Tanıtım ve Yetkili', desc: 'Kurumsal özet ve yetkili kişi' },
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

  const completed = [
    values.name && values.legalType && values.industry,
    values.taxNumber && values.taxOffice,
    values.city && values.district && values.address && values.phone && values.email,
    values.authorizedName && values.consent,
  ].filter(Boolean).length;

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
      className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:h-full lg:min-h-0 lg:flex-1"
    >
      {/* SOL: Bilgi ve ilerleme rayı (ilan adımları ile aynı dil) */}
      <aside className="hidden lg:flex lg:col-span-3 lg:min-h-0">
        <div className="flex h-full w-full flex-col justify-between rounded-2xl border border-emerald-200/70 bg-white p-5 shadow-xs dark:border-emerald-900/40 dark:bg-zinc-900">
          <div className="min-h-0">
            <div className="mb-4 flex items-center justify-between px-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Şirket Profili</p>
              <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
                {completed} / {SIDE_STEPS.length}
              </span>
            </div>
            <ol className="space-y-2">
              {SIDE_STEPS.map((s, idx) => {
                const done = idx < completed;
                return (
                  <li
                    key={s.title}
                    className={cn(
                      'flex items-center gap-3.5 rounded-xl px-3.5 py-2.5',
                      done ? 'bg-emerald-50/70 dark:bg-emerald-950/20' : '',
                    )}
                  >
                    <span
                      className={cn(
                        'font-display flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                        done
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500',
                      )}
                    >
                      {done ? <BadgeCheck className="h-3.5 w-3.5" /> : `0${idx + 1}`}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800 dark:text-zinc-200">{s.title}</p>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-zinc-400">{s.desc}</p>
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-zinc-800 dark:bg-zinc-800/40">
              <p className="text-xs font-semibold text-slate-800 dark:text-zinc-200">Neden gerekli?</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-zinc-400">
                {categoryLabel} ilanları yalnızca kayıtlı bir şirket adına yayınlanır. Profiliniz ilanlarınızda
                doğrulanmış iş yeri rozetiyle görünür ve aday/yatırımcı iletişim taleplerini almanızı sağlar.
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2.5 border-t border-slate-100 px-1 pt-4 dark:border-zinc-800">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900 dark:text-zinc-100">KVKK Uyumlu ve Güvenli</p>
              <p className="truncate text-[11px] text-slate-500 dark:text-zinc-400">Vergi ve iletişim bilgileri herkese açık gösterilmez.</p>
            </div>
          </div>
        </div>
      </aside>

      {/* SAĞ: Form kartı */}
      <div className="col-span-1 flex min-h-0 flex-col lg:col-span-9">
        <div className="flex h-full min-h-0 flex-col rounded-2xl border border-emerald-200/70 bg-white p-5 shadow-xs dark:border-emerald-900/40 dark:bg-zinc-900 sm:p-7">
          {/* Başlık */}
          <div className="mb-4 flex shrink-0 flex-col gap-2.5 border-b border-slate-100 pb-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">Kurumsal Şirket Profili Oluştur</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {categoryLabel} ilanı vermek için şirket bilgilerinizi bir kez tanımlayın.
                </p>
              </div>
            </div>
            <span className="self-start rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 sm:self-center">
              {completed} / {SIDE_STEPS.length}
            </span>
          </div>

          {/* Gövde */}
          <div className="min-h-0 flex-1 divide-y divide-slate-100 pr-1 dark:divide-zinc-800 lg:overflow-y-auto">
            <Section icon={Building2} title="Şirket Kimliği" description="Resmi unvan, marka ve faaliyet alanı">
              <Field label="Ticari Unvan" required error={errors.name} className="sm:col-span-2">
                <input className={controlClass} value={values.name} onChange={(e) => set('name', e.target.value)} placeholder="Örn: Nova Gıda Sanayi ve Ticaret A.Ş." />
              </Field>
              <Field label="Marka / Tabela Adı" hint="İlanlarda görünen ad (isteğe bağlı)">
                <input className={controlClass} value={values.brandName} onChange={(e) => set('brandName', e.target.value)} placeholder="Örn: Nova Kafe" />
              </Field>
              <Field label="Şirket Türü" required error={errors.legalType}>
                <select className={controlClass} value={values.legalType} onChange={(e) => set('legalType', e.target.value)}>
                  <option value="">Şirket türü seçin</option>
                  {COMPANY_LEGAL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Faaliyet Sektörü" required error={errors.industry}>
                <select className={controlClass} value={values.industry} onChange={(e) => set('industry', e.target.value)}>
                  <option value="">Sektör seçin</option>
                  {COMPANY_INDUSTRIES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Kuruluş Yılı" error={errors.foundedYear}>
                  <input className={controlClass} inputMode="numeric" maxLength={4} value={values.foundedYear} onChange={(e) => set('foundedYear', digitsOnly(e.target.value))} placeholder="2018" />
                </Field>
                <Field label="Çalışan Sayısı">
                  <select className={controlClass} value={values.employeeCount} onChange={(e) => set('employeeCount', e.target.value)}>
                    <option value="">Seçin</option>
                    {EMPLOYEE_SIZES.map((s) => <option key={s} value={s}>{s} kişi</option>)}
                  </select>
                </Field>
              </div>
            </Section>

            <Section icon={FileText} title="Vergi ve Resmi Bilgiler" description="Doğrulama için kullanılır, herkese açık gösterilmez">
              <Field label={isSahis ? 'TC Kimlik No' : 'Vergi Kimlik No'} required error={errors.taxNumber} hint={isSahis ? '11 haneli' : '10 haneli'}>
                <input className={controlClass} inputMode="numeric" maxLength={isSahis ? 11 : 10} value={values.taxNumber} onChange={(e) => set('taxNumber', digitsOnly(e.target.value))} placeholder={isSahis ? '11 haneli TCKN' : '10 haneli VKN'} />
              </Field>
              <Field label="Vergi Dairesi" required error={errors.taxOffice}>
                <input className={controlClass} value={values.taxOffice} onChange={(e) => set('taxOffice', e.target.value)} placeholder="Örn: Kadıköy Vergi Dairesi" />
              </Field>
              <Field label="MERSİS No" error={errors.mersisNumber} hint="16 haneli (isteğe bağlı)">
                <input className={controlClass} inputMode="numeric" maxLength={16} value={values.mersisNumber} onChange={(e) => set('mersisNumber', digitsOnly(e.target.value))} placeholder="0000000000000000" />
              </Field>
            </Section>

            <Section icon={MapPin} title="Adres ve İletişim" description="Merkez adres ve kurumsal iletişim kanalları">
              <Field label="İl" required error={errors.city}>
                <select className={controlClass} value={values.city} onChange={(e) => set('city', e.target.value)}>
                  <option value="">İl seçin</option>
                  {TURKEY_ALL_81_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="İlçe" required error={errors.district}>
                <select className={controlClass} value={values.district} onChange={(e) => set('district', e.target.value)} disabled={!values.city}>
                  <option value="">{values.city ? 'İlçe seçin' : 'Önce il seçin'}</option>
                  {districts.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Kurumsal Telefon" required error={errors.phone}>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input className={cn(controlClass, 'pl-8')} inputMode="tel" value={values.phone} onChange={(e) => set('phone', e.target.value)} placeholder="0212 000 00 00" />
                </div>
              </Field>
              <Field label="Açık Adres" required error={errors.address} className="sm:col-span-2">
                <input className={controlClass} value={values.address} onChange={(e) => set('address', e.target.value)} placeholder="Mahalle, cadde/sokak, bina ve kapı no" />
              </Field>
              <Field label="Kurumsal E-posta" required error={errors.email}>
                <input className={controlClass} type="email" value={values.email} onChange={(e) => set('email', e.target.value)} placeholder="info@sirketiniz.com" />
              </Field>
              <Field label="Web Sitesi" error={errors.website}>
                <div className="relative">
                  <Globe className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input className={cn(controlClass, 'pl-8')} value={values.website} onChange={(e) => set('website', e.target.value)} placeholder="www.sirketiniz.com" />
                </div>
              </Field>
              <Field label="LinkedIn Sayfası">
                <input className={controlClass} value={values.linkedInUrl} onChange={(e) => set('linkedInUrl', e.target.value)} placeholder="linkedin.com/company/..." />
              </Field>
            </Section>

            <Section icon={UserRound} title="Tanıtım ve Yetkili Kişi" description="Profil sayfanızda görünen özet ve başvuru yetkilisi">
              <Field label="Şirket Tanıtımı" hint={`${values.description.length}/600 — İlan ve şirket sayfanızda gösterilir`} className="sm:col-span-2 lg:col-span-3">
                <textarea
                  className={cn(controlClass, 'h-auto min-h-[76px] py-2 leading-relaxed')}
                  maxLength={600}
                  value={values.description}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder="Şirketinizin faaliyet alanını, şube/marka yapısını ve öne çıkan özelliklerini kısaca anlatın."
                />
              </Field>
              <Field label="Yetkili Ad Soyad" required error={errors.authorizedName}>
                <input className={controlClass} value={values.authorizedName} onChange={(e) => set('authorizedName', e.target.value)} placeholder="Örn: Ayşe Yılmaz" />
              </Field>
              <Field label="Yetkili Unvanı">
                <input className={controlClass} value={values.authorizedTitle} onChange={(e) => set('authorizedTitle', e.target.value)} placeholder="Örn: Genel Müdür" />
              </Field>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 dark:border-zinc-800 dark:bg-zinc-800/40">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 accent-emerald-600"
                    checked={values.consent}
                    onChange={(e) => set('consent', e.target.checked)}
                  />
                  <span className="text-[11px] leading-relaxed text-slate-600 dark:text-zinc-300">
                    Girdiğim bilgilerin doğru olduğunu ve bu şirket adına ilan vermeye yetkili olduğumu beyan ederim.
                    Bilgilerim KVKK kapsamında doğrulama amacıyla işlenir.
                  </span>
                </label>
                {errors.consent && <p className="mt-1 text-[11px] font-medium text-rose-600">{errors.consent}</p>}
              </div>
            </Section>
          </div>

          {/* Alt eylem çubuğu */}
          <div className="mt-4 flex shrink-0 flex-col-reverse gap-3 border-t border-slate-100 pt-4 dark:border-zinc-800 sm:flex-row sm:items-center sm:justify-between">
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
