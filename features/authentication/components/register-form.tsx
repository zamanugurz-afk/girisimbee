'use client';

import { useState, useEffect, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm, type Control } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  Building2,
  User,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  registerSchema,
  corporateRegisterSchema,
  type RegisterSchema,
  type CorporateRegisterSchema,
} from '@/features/authentication/validation/auth.schema';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { AUTH_ROUTES } from '@/features/authentication/constants/routes';
import { LEGAL_ROUTES } from '@/features/authentication/constants/legal-routes';
import { LegalDocLink } from '@/features/authentication/components/legal-doc-link';
import {
  AuthSocialDivider,
  GoogleOAuthButton,
} from '@/features/authentication/components/google-oauth-button';
import { BrandWordmark } from '@/components/girisimco/brand-wordmark';
import { JOB_SECTOR_OPTIONS } from '@/features/listings/config/listing-field-options';
import { TURKISH_CITIES } from '@/features/shared/constants/turkish-cities';
import { cn } from '@/lib/utils';

const COMPANY_TYPES = [
  { value: 'ltd', label: 'Limited Şirket (Ltd. Şti.)' },
  { value: 'as', label: 'Anonim Şirket (A.Ş.)' },
  { value: 'sahis', label: 'Şahıs Şirketi / İşletmesi' },
  { value: 'startup', label: 'Girişim / Startup' },
  { value: 'kooperatif', label: 'Kooperatif / Dernek / Vakıf' },
  { value: 'diger', label: 'Diğer Tüzel Kişilik' },
];

const CORPORATE_SECTORS = JOB_SECTOR_OPTIONS;

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signUp } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  // URL'de type parametresi varsa doğrudan form adımına git, yoksa kart seçim adımıyla başla
  const explicitTypeParam = searchParams.get('type');
  const isCorporateExplicit =
    explicitTypeParam === 'company' ||
    explicitTypeParam === 'corporate' ||
    explicitTypeParam === 'kurumsal';
  const isIndividualExplicit =
    explicitTypeParam === 'individual' ||
    explicitTypeParam === 'bireysel';
  const initialType = isCorporateExplicit ? 'company' : 'individual';
  const [accountType, setAccountType] = useState<'individual' | 'company'>(initialType);
  const [selectedStep, setSelectedStep] = useState<'gate' | 'form'>(
    (isCorporateExplicit || isIndividualExplicit) ? 'form' : 'gate'
  );

  const nextDestination = searchParams.get('next') || AUTH_ROUTES.home;
  const loginHref = `${AUTH_ROUTES.login}?next=${encodeURIComponent(nextDestination)}`;

  // Bireysel Form
  const individualForm = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      phone: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
      acceptKvkk: false,
      acceptPrivacy: false,
      acceptCookies: false,
      consentCommercial: false,
      consentSms: false,
      consentEmail: false,
    },
  });

  // Kurumsal Form
  const corporateForm = useForm<CorporateRegisterSchema>({
    resolver: zodResolver(corporateRegisterSchema),
    defaultValues: {
      companyName: '',
      companyType: 'ltd',
      taxNumber: '',
      taxOffice: '',
      industry: '',
      city: 'İstanbul',
      firstName: '',
      lastName: '',
      username: '',
      phone: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
      acceptKvkk: false,
      acceptPrivacy: false,
      acceptCookies: false,
      consentCommercial: false,
      consentSms: false,
      consentEmail: false,
    },
  });

  // Bireysel form: Ticari ileti işaretlendiğinde E-posta ve SMS kanallarını otomatik aktif et
  const indivCommercial = individualForm.watch('consentCommercial');
  useEffect(() => {
    if (indivCommercial) {
      if (!individualForm.getValues('consentEmail') && !individualForm.getValues('consentSms')) {
        individualForm.setValue('consentEmail', true);
        individualForm.setValue('consentSms', true);
      }
    } else {
      individualForm.setValue('consentEmail', false);
      individualForm.setValue('consentSms', false);
    }
  }, [indivCommercial, individualForm]);

  // Kurumsal form: Ticari ileti işaretlendiğinde E-posta ve SMS kanallarını otomatik aktif et
  const corpCommercial = corporateForm.watch('consentCommercial');
  useEffect(() => {
    if (corpCommercial) {
      if (!corporateForm.getValues('consentEmail') && !corporateForm.getValues('consentSms')) {
        corporateForm.setValue('consentEmail', true);
        corporateForm.setValue('consentSms', true);
      }
    } else {
      corporateForm.setValue('consentEmail', false);
      corporateForm.setValue('consentSms', false);
    }
  }, [corpCommercial, corporateForm]);

  async function checkRegistrationAvailability(payload: {
    email: string;
    username: string;
    phone: string;
    taxNumber?: string;
  }): Promise<{
    available: boolean;
    conflicts: {
      email?: string;
      username?: string;
      phone?: string;
      taxNumber?: string;
    };
    error?: string;
  }> {
    try {
      const res = await fetch('/api/auth/check-availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: {
          available?: boolean;
          conflicts?: {
            email?: string;
            username?: string;
            phone?: string;
            taxNumber?: string;
          };
        };
        error?: { message?: string };
      };
      if (!res.ok) {
        return {
          available: false,
          conflicts: {},
          error: json.error?.message || 'Kayıt bilgileri kontrol edilemedi. Lütfen tekrar deneyin.',
        };
      }
      return {
        available: Boolean(json.data?.available),
        conflicts: json.data?.conflicts ?? {},
      };
    } catch {
      return {
        available: false,
        conflicts: {},
        error: 'Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edip tekrar deneyin.',
      };
    }
  }

  async function onIndividualSubmit(values: RegisterSchema) {
    setSubmitting(true);

    const availability = await checkRegistrationAvailability({
      email: values.email,
      username: values.username,
      phone: values.phone,
    });
    if (!availability.available) {
      setSubmitting(false);
      if (availability.error) {
        toast.error(availability.error);
        return;
      }
      const { conflicts } = availability;
      if (conflicts.email) individualForm.setError('email', { message: conflicts.email });
      if (conflicts.username) individualForm.setError('username', { message: conflicts.username });
      if (conflicts.phone) individualForm.setError('phone', { message: conflicts.phone });
      toast.error(
        conflicts.email || conflicts.phone || conflicts.username || 'Bu bilgilerle zaten bir üyelik mevcut.',
      );
      return;
    }

    const displayName = `${values.firstName} ${values.lastName}`.trim();
    const { error, needsVerification } = await signUp({
      email: values.email,
      password: values.password,
      firstName: values.firstName,
      lastName: values.lastName,
      username: values.username,
      phone: values.phone,
      displayName,
      accountType: 'individual',
      consents: {
        acceptTerms: values.acceptTerms,
        acceptKvkk: true,
        acceptPrivacy: values.acceptTerms,
        acceptCookies: true,
        consentCommercial: values.consentCommercial,
        consentSms: values.consentCommercial ? (values.consentSms || (!values.consentEmail && !values.consentSms)) : false,
        consentEmail: values.consentCommercial ? (values.consentEmail || (!values.consentEmail && !values.consentSms)) : false,
      },
    });
    setSubmitting(false);

    if (error) {
      toast.error(error);
      return;
    }

    if (needsVerification) {
      toast.info('Doğrulama bağlantısı e-posta adresinize gönderildi.');
      router.push(`${AUTH_ROUTES.verifyEmail}?email=${encodeURIComponent(values.email.trim())}`);
      return;
    }

    toast.success('Bireysel hesabınız oluşturuldu, hoş geldiniz!');
    router.push(nextDestination);
  }

  async function onCorporateSubmit(values: CorporateRegisterSchema) {
    setSubmitting(true);

    const availability = await checkRegistrationAvailability({
      email: values.email,
      username: values.username,
      phone: values.phone,
      taxNumber: values.taxNumber,
    });
    if (!availability.available) {
      setSubmitting(false);
      if (availability.error) {
        toast.error(availability.error);
        return;
      }
      const { conflicts } = availability;
      if (conflicts.email) corporateForm.setError('email', { message: conflicts.email });
      if (conflicts.username) corporateForm.setError('username', { message: conflicts.username });
      if (conflicts.phone) corporateForm.setError('phone', { message: conflicts.phone });
      if (conflicts.taxNumber) corporateForm.setError('taxNumber', { message: conflicts.taxNumber });
      toast.error(
        conflicts.email
          || conflicts.phone
          || conflicts.username
          || conflicts.taxNumber
          || 'Bu bilgilerle zaten bir üyelik mevcut.',
      );
      return;
    }

    const displayName = `${values.firstName} ${values.lastName}`.trim();
    const { error, needsVerification } = await signUp({
      email: values.email,
      password: values.password,
      firstName: values.firstName,
      lastName: values.lastName,
      username: values.username,
      phone: values.phone,
      displayName,
      accountType: 'company',
      companyData: {
        name: values.companyName,
        companyType: values.companyType,
        taxNumber: values.taxNumber,
        taxOffice: values.taxOffice,
        industry: values.industry,
        city: values.city,
      },
      consents: {
        acceptTerms: values.acceptTerms,
        acceptKvkk: true,
        acceptPrivacy: values.acceptTerms,
        acceptCookies: true,
        consentCommercial: values.consentCommercial,
        consentSms: values.consentCommercial ? (values.consentSms || (!values.consentEmail && !values.consentSms)) : false,
        consentEmail: values.consentCommercial ? (values.consentEmail || (!values.consentEmail && !values.consentSms)) : false,
      },
    });
    setSubmitting(false);

    if (error) {
      toast.error(error);
      return;
    }

    if (needsVerification) {
      toast.info('Kurumsal doğrulama bağlantısı e-posta adresinize gönderildi.');
      router.push(`${AUTH_ROUTES.verifyEmail}?email=${encodeURIComponent(values.email.trim())}`);
      return;
    }

    toast.success('Kurumsal hesabınız ve şirket profiliniz oluşturuldu, hoş geldiniz!');
    router.push(nextDestination);
  }

  // =========================================================================
  // 1. ADIM: HESAP TÜRÜ SEÇİM KAPISI (Image 2 - Ultra Kompakt, %100 Tek Sayfa)
  // =========================================================================
  if (selectedStep === 'gate') {
    return (
      <div className="mx-auto max-w-[42rem] px-3 sm:px-4 py-1 sm:py-2">
        {/* Üst Başlık ve Bilgilendirme */}
        <header className="mx-auto max-w-xl text-center mb-3 sm:mb-4">
          <span className="inline-flex items-center rounded-full border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-800/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:text-zinc-300">
            Hesap Oluşturma
          </span>
          <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0B1220] dark:text-foreground">
            Hesap Türünüzü Seçin
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
            Girişimbee ekosisteminde size en uygun hesap tipini belirleyerek hemen başlayın.
          </p>
        </header>

        {/* İkili Kart Izgarası */}
        <div className="grid auto-rows-fr grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4">
          
          {/* =========================================================================
              KART 1: BİREYSEL HESAP (#6366F1 / Indigo)
              ========================================================================= */}
          <div
            className={cn(
              'group relative flex flex-col justify-between text-left rounded-2xl p-4 sm:p-4.5',
              'border border-border/70 bg-gradient-to-b from-card to-card/70 backdrop-blur-sm',
              'transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:hover:shadow-[0_15px_30px_rgba(0,0,0,0.5)]',
              'dark:border-border dark:bg-card'
            )}
            style={{ borderColor: 'rgba(99, 102, 241, 0.25)' }}
          >
            <div>
              {/* Üst İkon Konteyneri */}
              <div
                className="flex items-center justify-center rounded-xl w-fit p-1 mb-2.5"
                style={{ backgroundColor: 'rgba(99, 102, 241, 0.08)' }}
              >
                <span
                  className="flex items-center justify-center rounded-xl text-white shadow-xs h-9 w-9"
                  style={{ backgroundColor: '#6366F1' }}
                >
                  <User className="h-4.5 w-4.5" strokeWidth={2} />
                </span>
              </div>

              {/* Başlık */}
              <h2 className="font-display font-bold tracking-tight text-[#0B1220] dark:text-foreground text-base sm:text-[17px]">
                Bireysel Hesap
              </h2>

              {/* Açıklama */}
              <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                Kişisel adınıza ortak arayın, dükkan/işletme devredin veya kariyer fırsatlarını yakalayın.
              </p>

              {/* 3 Adet Fayda Maddesi */}
              <ul className="mt-3 space-y-2">
                <li className="flex gap-2 items-start">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6366F1]" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-tight text-[#0B1220] dark:text-foreground text-xs">
                      Dükkan ve İşletme Devri
                    </p>
                    <p className="mt-0.5 leading-snug text-[#64748B] text-[11px]">
                      Kafe, restoran veya atölyenizi kolayca devredin.
                    </p>
                  </div>
                </li>

                <li className="flex gap-2 items-start">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6366F1]" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-tight text-[#0B1220] dark:text-foreground text-xs">
                      Girişim Ortaklığı
                    </p>
                    <p className="mt-0.5 leading-snug text-[#64748B] text-[11px]">
                      Sermaye veya teknik eş-kurucu ortak arayın.
                    </p>
                  </div>
                </li>

                <li className="flex gap-2 items-start">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6366F1]" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-tight text-[#0B1220] dark:text-foreground text-xs">
                      Usta ve Kariyer Profili
                    </p>
                    <p className="mt-0.5 leading-snug text-[#64748B] text-[11px]">
                      Hizmet veren veya iş arayan profilinizi oluşturun.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Alt Buton Bölümü */}
            <div className="mt-4 pt-1 space-y-1">
              <Button
                onClick={() => {
                  setAccountType('individual');
                  setSelectedStep('form');
                }}
                className="w-full font-semibold shadow-xs h-9 rounded-xl text-xs sm:text-sm flex items-center justify-center text-white transition-all hover:opacity-95 cursor-pointer"
                style={{ backgroundColor: '#6366F1' }}
              >
                <span>Bireysel Olarak Kayıt Ol</span>
                <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="w-full h-7 text-xs text-[#64748B] hover:text-[#0B1220] dark:hover:text-white"
                asChild
              >
                <Link href={loginHref}>
                  <span>Zaten hesabım var — Giriş Yap</span>
                </Link>
              </Button>
            </div>
          </div>

          {/* =========================================================================
              KART 2: KURUMSAL HESAP (#10B981 / Emerald)
              ========================================================================= */}
          <div
            className={cn(
              'group relative flex flex-col justify-between text-left rounded-2xl p-4 sm:p-4.5',
              'border border-border/70 bg-gradient-to-b from-card to-card/70 backdrop-blur-sm',
              'transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg dark:hover:shadow-[0_15px_30px_rgba(0,0,0,0.5)]',
              'dark:border-border dark:bg-card'
            )}
            style={{ borderColor: 'rgba(16, 185, 129, 0.25)' }}
          >
            <div>
              {/* Üst İkon Konteyneri */}
              <div
                className="flex items-center justify-center rounded-xl w-fit p-1 mb-2.5"
                style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)' }}
              >
                <span
                  className="flex items-center justify-center rounded-xl text-white shadow-xs h-9 w-9"
                  style={{ backgroundColor: '#10B981' }}
                >
                  <Building2 className="h-4.5 w-4.5" strokeWidth={2} />
                </span>
              </div>

              {/* Başlık */}
              <h2 className="font-display font-bold tracking-tight text-[#0B1220] dark:text-foreground text-base sm:text-[17px]">
                Kurumsal Hesap
              </h2>

              {/* Açıklama */}
              <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                Franchise bayilik ağı yönetin, resmi kurumsal iş ilanları verin veya şirket hissesi devredin.
              </p>

              {/* 3 Adet Fayda Maddesi */}
              <ul className="mt-3 space-y-2">
                <li className="flex gap-2 items-start">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-tight text-[#0B1220] dark:text-foreground text-xs">
                      Franchise ve Bayilik Verme
                    </p>
                    <p className="mt-0.5 leading-snug text-[#64748B] text-[11px]">
                      Yeni şubeler açın, bayilik şartı ve konseptinizi duyurun.
                    </p>
                  </div>
                </li>

                <li className="flex gap-2 items-start">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-tight text-[#0B1220] dark:text-foreground text-xs">
                      Resmi İşe Alım ve İstihdam
                    </p>
                    <p className="mt-0.5 leading-snug text-[#64748B] text-[11px]">
                      Şirketiniz adına resmi kariyer ilanları yayınlayın.
                    </p>
                  </div>
                </li>

                <li className="flex gap-2 items-start">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-tight text-[#0B1220] dark:text-foreground text-xs">
                      Şirket Hissesi ve Şube Yönetimi
                    </p>
                    <p className="mt-0.5 leading-snug text-[#64748B] text-[11px]">
                      Kurumsal şirket devirleri ve vitrin yönetin.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Alt Buton Bölümü */}
            <div className="mt-4 pt-1 space-y-1">
              <Button
                onClick={() => {
                  setAccountType('company');
                  setSelectedStep('form');
                }}
                className="w-full font-semibold shadow-xs h-9 rounded-xl text-xs sm:text-sm flex items-center justify-center text-white transition-all hover:opacity-95 cursor-pointer"
                style={{ backgroundColor: '#10B981' }}
              >
                <span>Kurumsal Olarak Kayıt Ol</span>
                <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="w-full h-7 text-xs text-[#64748B] hover:text-[#0B1220] dark:hover:text-white"
                asChild
              >
                <Link href={`${AUTH_ROUTES.login}?type=company&next=${encodeURIComponent(nextDestination)}`}>
                  <span>Kurumsal Giriş Yap</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Alt Güvenlik ve Gizlilik Notu */}
        <p className="mt-3 text-center text-[11px] text-[#94A3B8]">
          İletişim bilgileriniz 6698 sayılı KVKK kapsamında gizli kalır. İlgilendiğiniz tarafla güvenli iletişim protokolüyle bağlantı kurarsınız.
        </p>
      </div>
    );
  }

  // =========================================================================
  // 2. ADIM: KAYIT FORMU (BİREYSEL VEYA KURUMSAL)
  // =========================================================================
  return (
    <div className={cn("mx-auto w-full px-3 sm:px-4 py-0 sm:py-0.5", accountType === 'company' ? "max-w-[48rem] lg:max-w-[50rem]" : "max-w-[28.5rem] sm:max-w-[29.5rem]")}>
      {/* Üst Başlık Alanı - Ultra Kompakt ve Ortalanmış */}
      <div className="mb-2 text-center space-y-0.5">
        <button
          type="button"
          onClick={() => setSelectedStep('gate')}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3 h-3" />
          <span>Hesap türünü değiştir</span>
        </button>

        <h1 className="font-display font-black text-lg sm:text-xl text-slate-950 dark:text-white tracking-tight">
          {accountType === 'individual' ? 'Bireysel Hesap Oluştur' : 'Kurumsal Hesap Oluştur'}
        </h1>

        <p className="text-[11px] text-slate-500 dark:text-zinc-400 max-w-sm mx-auto">
          <BrandWordmark /> ekosistemine katılın ve yeni fırsatları keşfedin.
        </p>
      </div>

      {/* Form Kartı - %100 Tek Sayfada Kusursuz Görünüm */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 sm:p-4 shadow-xs">
        <div className="space-y-2">
          {/* İşe Alım / Franchise Yönlendirme Hatırlatması */}
          {nextDestination.includes('ise-al') || nextDestination.includes('franchise') ? (
            accountType === 'company' ? (
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-2 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <Building2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                <span className="text-[11px]">İşe alım ve franchise ilanları yetkisi kurumsal şirket profilinizle birlikte onaylanacaktır.</span>
              </div>
            ) : (
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-2 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                <span className="font-bold text-[11px]">⚠️ Dikkat:</span>
                <span className="text-[11px]">İşe alım (işveren) ve franchise ilanları yalnızca Kurumsal Hesap ile yayınlanabilir.</span>
              </div>
            )
          ) : null}

          {/* SOSYAL KAYIT BUTONU (Sadece Bireysel için) */}
          {accountType === 'individual' && (
            <div className="space-y-1.5">
              <GoogleOAuthButton label="Google ile kayıt ol" next={nextDestination} />
              <div className="relative flex items-center justify-center my-0.5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200/70 dark:border-zinc-800" />
                </div>
                <span className="relative bg-white dark:bg-zinc-900 px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                  veya e-posta ile
                </span>
              </div>
            </div>
          )}

          {/* 2. BİREYSEL KAYIT FORMU */}
          {accountType === 'individual' && (
            <Form {...individualForm}>
              <form onSubmit={individualForm.handleSubmit(onIndividualSubmit)} className="space-y-2">
                {/* 1. Satır: Ad & Soyad */}
                <div className="grid gap-2 sm:grid-cols-2">
                  <FormField
                    control={individualForm.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem className="space-y-0.5">
                        <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Ad</FormLabel>
                        <FormControl>
                          <Input autoComplete="given-name" placeholder="Adınız" className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5" {...field} />
                        </FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={individualForm.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem className="space-y-0.5">
                        <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Soyad</FormLabel>
                        <FormControl>
                          <Input autoComplete="family-name" placeholder="Soyadınız" className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5" {...field} />
                        </FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )}
                  />
                </div>

                {/* 2. Satır: E-posta Adresi (Birincil İletişim - Tam Genişlik) */}
                <FormField
                  control={individualForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="space-y-0.5">
                      <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">E-posta adresi</FormLabel>
                      <FormControl>
                        <Input type="email" autoComplete="email" placeholder="ornek@email.com" className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5" {...field} />
                      </FormControl>
                      <FormMessage className="text-[10px]" />
                    </FormItem>
                  )}
                />

                {/* 3. Satır: Telefon Numarası & Kullanıcı Adı (Simetrik 2 Sütun) */}
                <div className="grid gap-2 sm:grid-cols-2">
                  <FormField
                    control={individualForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem className="space-y-0.5">
                        <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Telefon numarası</FormLabel>
                        <FormControl>
                          <Input
                            type="tel"
                            autoComplete="tel"
                            placeholder="05xx xxx xx xx"
                            className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={individualForm.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem className="space-y-0.5">
                        <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Kullanıcı adı</FormLabel>
                        <FormControl>
                          <Input
                            autoComplete="username"
                            placeholder="kullaniciadi"
                            className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5"
                            {...field}
                            onChange={(event) => field.onChange(event.target.value.toLowerCase())}
                          />
                        </FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )}
                  />
                </div>

                {/* 4. Satır: Şifre & Şifre Tekrarı */}
                <div className="grid gap-2 sm:grid-cols-2">
                  <FormField
                    control={individualForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem className="space-y-0.5">
                        <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Şifre</FormLabel>
                        <FormControl>
                          <Input type="password" autoComplete="new-password" placeholder="••••••••" className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5" {...field} />
                        </FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={individualForm.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem className="space-y-0.5">
                        <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Şifre tekrarı</FormLabel>
                        <FormControl>
                          <Input type="password" autoComplete="new-password" placeholder="••••••••" className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5" {...field} />
                        </FormControl>
                        <FormMessage className="text-[10px]" />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Onaylar ve Sözleşmeler - Ultra Kompakt ve Sade */}
                <div className="pt-0.5 space-y-1">
                  {/* Yasal Koşullar (Zorunlu) */}
                  <FormField
                    control={individualForm.control}
                    name="acceptTerms"
                    render={({ field }) => (
                      <div>
                        <label
                          htmlFor="indiv-acceptTerms"
                          className="flex items-start gap-2 cursor-pointer select-none group"
                        >
                          <Checkbox
                            id="indiv-acceptTerms"
                            checked={field.value}
                            onCheckedChange={(checked) => field.onChange(checked === true)}
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-[3px] border-slate-300 dark:border-zinc-700 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600 transition-colors"
                          />
                          <span className="text-[11px] leading-tight text-slate-600 dark:text-zinc-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                            <LegalDocLink href={LEGAL_ROUTES.terms} className="font-semibold text-slate-900 dark:text-white underline underline-offset-2">Kullanıcı Sözleşmesi</LegalDocLink>’ni ve{' '}
                            <LegalDocLink href={LEGAL_ROUTES.privacy} className="font-semibold text-slate-900 dark:text-white underline underline-offset-2">Gizlilik Politikası</LegalDocLink>’nı okudum, kabul ediyorum.{' '}
                            <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">*</span>
                          </span>
                        </label>
                        <FormMessage className="pl-5 text-[10px]" />
                      </div>
                    )}
                  />

                  {/* İsteğe Bağlı İzinli Pazarlama (İYS) */}
                  <FormField
                    control={individualForm.control}
                    name="consentCommercial"
                    render={({ field }) => (
                      <label
                        htmlFor="indiv-consentCommercial"
                        className="flex items-start gap-2 cursor-pointer select-none group"
                      >
                        <Checkbox
                          id="indiv-consentCommercial"
                          checked={field.value}
                          onCheckedChange={(checked) => {
                            const isChecked = checked === true;
                            field.onChange(isChecked);
                            individualForm.setValue('consentEmail', isChecked);
                            individualForm.setValue('consentSms', isChecked);
                          }}
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-[3px] border-slate-300 dark:border-zinc-700 data-[state=checked]:bg-indigo-600 data-[state=checked]:border-indigo-600 transition-colors"
                        />
                        <span className="text-[11px] leading-tight text-slate-500 dark:text-zinc-400 group-hover:text-slate-700 dark:group-hover:text-zinc-300 transition-colors">
                          Yeni iş fırsatları ve bültenler için ticari elektronik ileti (e-posta ve SMS) kabul ediyorum.{' '}
                          <span className="text-[10px] text-slate-400 font-normal">(İsteğe bağlı)</span>
                        </span>
                      </label>
                    )}
                  />

                  {/* KVKK ve Çerez Bilgilendirmesi - Tek Satır */}
                  <p className="text-[10px] leading-tight text-slate-400 dark:text-zinc-500 pl-5">
                    Kişisel verileriniz{' '}
                    <LegalDocLink href={LEGAL_ROUTES.kvkk} className="underline hover:text-slate-700 dark:hover:text-zinc-300">KVKK Aydınlatma Metni</LegalDocLink> ve{' '}
                    <LegalDocLink href={LEGAL_ROUTES.cookies} className="underline hover:text-slate-700 dark:hover:text-zinc-300">Çerez Politikası</LegalDocLink> uyarınca korunmaktadır.
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer active:scale-[0.99]"
                  disabled={submitting}
                >
                  {submitting ? 'Hesap Oluşturuluyor…' : 'Bireysel Hesap Oluştur'}
                </Button>
              </form>
            </Form>
          )}

          {/* 3. KURUMSAL (ŞİRKET) KAYIT FORMU - SİMETRİK 2 SÜTUN, ULTRA KOMPAKT */}
          {accountType === 'company' && (
            <Form {...corporateForm}>
              <form onSubmit={corporateForm.handleSubmit(onCorporateSubmit)} className="space-y-2.5">
                {/* Kurumsal Üyelik Avantajı - Kompakt Bildirim */}
                <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <p className="text-[11px] text-emerald-900 dark:text-emerald-200 leading-tight font-medium">
                    <strong>Kurumsal Üyelik Avantajı:</strong> Şirketiniz adına franchise verebilir, kurumsal iş ilanları açabilir ve doğrulanmış firma rozeti kazanırsınız.
                  </p>
                </div>

                {/* 2 Sütunlu Grid: Sol = Firma Bilgileri, Sağ = Yetkili & Güvenlik */}
                <div className="grid gap-x-4 gap-y-2 md:grid-cols-2">
                  {/* SOL SÜTUN: FİRMA BİLGİLERİ */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100 dark:border-zinc-800">
                      <Building2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                        Firma Bilgileri
                      </span>
                    </div>

                    <FormField
                      control={corporateForm.control}
                      name="companyName"
                      render={({ field }) => (
                        <FormItem className="space-y-0.5">
                          <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Şirket / Ticari Unvanı</FormLabel>
                          <FormControl>
                            <Input placeholder="Örn: Nova Gıda ve Ticaret A.Ş." className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5" {...field} />
                          </FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )}
                    />

                    <div className="grid gap-2 grid-cols-2">
                      <FormField
                        control={corporateForm.control}
                        name="companyType"
                        render={({ field }) => (
                          <FormItem className="space-y-0.5">
                            <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Şirket Türü</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5">
                                  <SelectValue placeholder="Tür seçin" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {COMPANY_TYPES.map((t) => (
                                  <SelectItem key={t.value} value={t.value} className="text-xs">
                                    {t.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage className="text-[10px]" />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={corporateForm.control}
                        name="industry"
                        render={({ field }) => (
                          <FormItem className="space-y-0.5">
                            <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Faaliyet Sektörü</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5">
                                  <SelectValue placeholder="Sektör seçin (61 sektör)" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="max-h-64">
                                {CORPORATE_SECTORS.map((ind) => (
                                  <SelectItem key={ind} value={ind} className="text-xs">
                                    {ind}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage className="text-[10px]" />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid gap-2 grid-cols-3">
                      <FormField
                        control={corporateForm.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem className="space-y-0.5">
                            <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Merkez İl</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5">
                                  <SelectValue placeholder="İl seçin" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="max-h-64">
                                {TURKISH_CITIES.map((cityName) => (
                                  <SelectItem key={cityName} value={cityName} className="text-xs">
                                    {cityName}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage className="text-[10px]" />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={corporateForm.control}
                        name="taxOffice"
                        render={({ field }) => (
                          <FormItem className="space-y-0.5">
                            <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Vergi Dairesi</FormLabel>
                            <FormControl>
                              <Input placeholder="Beşiktaş" className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5" {...field} />
                            </FormControl>
                            <FormMessage className="text-[10px]" />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={corporateForm.control}
                        name="taxNumber"
                        render={({ field }) => (
                          <FormItem className="space-y-0.5">
                            <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">VKN (Vergi No)</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="10 hane"
                                inputMode="numeric"
                                maxLength={11}
                                className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5"
                                {...field}
                                onChange={(e) => field.onChange(e.target.value.replace(/\D/g, ''))}
                              />
                            </FormControl>
                            <FormMessage className="text-[10px]" />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  {/* SAĞ SÜTUN: ŞİRKET YETKİLİSİ & GÜVENLİK */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100 dark:border-zinc-800">
                      <User className="w-3.5 h-3.5 text-slate-700 dark:text-zinc-300" />
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                        Şirket Yetkilisi ve Giriş
                      </span>
                    </div>

                    <div className="grid gap-2 grid-cols-2">
                      <FormField
                        control={corporateForm.control}
                        name="firstName"
                        render={({ field }) => (
                          <FormItem className="space-y-0.5">
                            <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Yetkili Adı</FormLabel>
                            <FormControl>
                              <Input placeholder="Adınız" className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5" {...field} />
                            </FormControl>
                            <FormMessage className="text-[10px]" />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={corporateForm.control}
                        name="lastName"
                        render={({ field }) => (
                          <FormItem className="space-y-0.5">
                            <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Yetkili Soyadı</FormLabel>
                            <FormControl>
                              <Input placeholder="Soyadınız" className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5" {...field} />
                            </FormControl>
                            <FormMessage className="text-[10px]" />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={corporateForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem className="space-y-0.5">
                          <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Kurumsal E-posta</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="yetkili@sirket.com" className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5" {...field} />
                          </FormControl>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )}
                    />

                    <div className="grid gap-2 grid-cols-2">
                      <FormField
                        control={corporateForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem className="space-y-0.5">
                            <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Yetkili Telefonu</FormLabel>
                            <FormControl>
                              <Input placeholder="05xx xxx xx xx" className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5" {...field} />
                            </FormControl>
                            <FormMessage className="text-[10px]" />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={corporateForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem className="space-y-0.5">
                            <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Kullanıcı adı</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="sirketyetkilisi"
                                className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5"
                                {...field}
                                onChange={(event) => field.onChange(event.target.value.toLowerCase())}
                              />
                            </FormControl>
                            <FormMessage className="text-[10px]" />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid gap-2 grid-cols-2">
                      <FormField
                        control={corporateForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem className="space-y-0.5">
                            <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Şifre</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••••" className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5" {...field} />
                            </FormControl>
                            <FormMessage className="text-[10px]" />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={corporateForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem className="space-y-0.5">
                            <FormLabel className="text-[11px] font-semibold text-slate-700 dark:text-zinc-300">Şifre tekrarı</FormLabel>
                            <FormControl>
                              <Input type="password" placeholder="••••••••" className="h-8.5 rounded-lg border-slate-200 dark:border-zinc-800 text-xs px-2.5" {...field} />
                            </FormControl>
                            <FormMessage className="text-[10px]" />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>

                {/* Kurumsal Onaylar ve Sözleşmeler - Ultra Kompakt */}
                <div className="pt-1 space-y-1 border-t border-slate-100 dark:border-zinc-800">
                  {/* Yasal Koşullar (Zorunlu) */}
                  <FormField
                    control={corporateForm.control}
                    name="acceptTerms"
                    render={({ field }) => (
                      <div>
                        <label
                          htmlFor="corp-acceptTerms"
                          className="flex items-start gap-2 cursor-pointer select-none group"
                        >
                          <Checkbox
                            id="corp-acceptTerms"
                            checked={field.value}
                            onCheckedChange={(checked) => field.onChange(checked === true)}
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-[3px] border-slate-300 dark:border-zinc-700 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600 transition-colors"
                          />
                          <span className="text-[11px] leading-tight text-slate-600 dark:text-zinc-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                            <LegalDocLink href={LEGAL_ROUTES.terms} className="font-semibold text-slate-900 dark:text-white underline underline-offset-2">Kullanıcı Sözleşmesi</LegalDocLink>’ni ve{' '}
                            <LegalDocLink href={LEGAL_ROUTES.privacy} className="font-semibold text-slate-900 dark:text-white underline underline-offset-2">Gizlilik Politikası</LegalDocLink>’nı okudum, tüzel kişilik adına kabul ediyorum.{' '}
                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">*</span>
                          </span>
                        </label>
                        <FormMessage className="pl-5 text-[10px]" />
                      </div>
                    )}
                  />

                  {/* İsteğe Bağlı İzinli Pazarlama (İYS) */}
                  <FormField
                    control={corporateForm.control}
                    name="consentCommercial"
                    render={({ field }) => (
                      <label
                        htmlFor="corp-consentCommercial"
                        className="flex items-start gap-2 cursor-pointer select-none group"
                      >
                        <Checkbox
                          id="corp-consentCommercial"
                          checked={field.value}
                          onCheckedChange={(checked) => {
                            const isChecked = checked === true;
                            field.onChange(isChecked);
                            corporateForm.setValue('consentEmail', isChecked);
                            corporateForm.setValue('consentSms', isChecked);
                          }}
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-[3px] border-slate-300 dark:border-zinc-700 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600 transition-colors"
                        />
                        <span className="text-[11px] leading-tight text-slate-500 dark:text-zinc-400 group-hover:text-slate-700 dark:group-hover:text-zinc-300 transition-colors">
                          Şirketimiz adına yeni iş fırsatları, franchise talepleri ve duyurular için ticari elektronik ileti (e-posta ve SMS) kabul ediyorum.{' '}
                          <span className="text-[10px] text-slate-400 font-normal">(İsteğe bağlı)</span>
                        </span>
                      </label>
                    )}
                  />

                  {/* KVKK Bilgilendirmesi */}
                  <p className="text-[10px] leading-tight text-slate-400 dark:text-zinc-500 pl-5">
                    Kişisel ve kurumsal verileriniz{' '}
                    <LegalDocLink href={LEGAL_ROUTES.kvkk} className="underline hover:text-slate-700 dark:hover:text-zinc-300">KVKK Aydınlatma Metni</LegalDocLink> ve{' '}
                    <LegalDocLink href={LEGAL_ROUTES.cookies} className="underline hover:text-slate-700 dark:hover:text-zinc-300">Çerez Politikası</LegalDocLink> kapsamında işlenmektedir.
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer active:scale-[0.99]"
                  disabled={submitting}
                >
                  {submitting ? 'Kurumsal Hesap Oluşturuluyor…' : 'Kurumsal Hesap Oluştur'}
                </Button>
              </form>
            </Form>
          )}
        </div>
      </div>

      {/* Alt Giriş Linki */}
      <div className="mt-2 text-center text-xs text-muted-foreground">
        Zaten hesabınız var mı?{' '}
        <Link href={loginHref} className="font-bold text-primary hover:underline">
          Giriş yapın
        </Link>
      </div>
    </div>
  );
}

function GenericConsentField<TFormValues extends Record<string, any>>({
  control,
  name,
  label,
  align = 'start',
  id,
  checkboxClass,
}: {
  control: Control<TFormValues>;
  name: any;
  label: ReactNode;
  align?: 'start' | 'center';
  id?: string;
  checkboxClass?: string;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem
          className={cn(
            'flex flex-row gap-2.5 space-y-0',
            align === 'center' ? 'items-center' : 'items-start'
          )}
        >
          <FormControl>
            <Checkbox
              id={id}
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked === true)}
              className={cn(
                'shrink-0',
                align === 'start' && 'mt-0.5',
                checkboxClass
              )}
            />
          </FormControl>
          <div className="space-y-1 leading-none">
            <FormLabel
              htmlFor={id}
              className="text-xs font-normal leading-snug text-foreground cursor-pointer select-none"
            >
              {label}
            </FormLabel>
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  );
}
