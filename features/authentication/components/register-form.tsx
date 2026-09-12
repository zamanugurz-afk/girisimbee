'use client';

import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, type Control } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { registerSchema, type RegisterSchema } from '@/features/authentication/validation/auth.schema';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { AUTH_ROUTES } from '@/features/authentication/constants/routes';
import { LEGAL_ROUTES } from '@/features/authentication/constants/legal-routes';
import { LegalDocLink } from '@/features/authentication/components/legal-doc-link';
import {
  AuthSocialDivider,
  GoogleOAuthButton,
} from '@/features/authentication/components/google-oauth-button';

export function RegisterForm() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<RegisterSchema>({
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

  async function onSubmit(values: RegisterSchema) {
    setSubmitting(true);
    const displayName = `${values.firstName} ${values.lastName}`.trim();
    const { error, needsVerification } = await signUp({
      email: values.email,
      password: values.password,
      firstName: values.firstName,
      lastName: values.lastName,
      username: values.username,
      phone: values.phone,
      displayName,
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
      toast.success('Doğrulama e-postası gönderildi');
      router.push(`${AUTH_ROUTES.verifyEmail}?email=${encodeURIComponent(values.email)}`);
      return;
    }

    toast.success('Hesap oluşturuldu');
    router.push(AUTH_ROUTES.home);
  }

  return (
    <Form {...form}>
      <GoogleOAuthButton label="Google ile kayıt ol" next={AUTH_ROUTES.home} />
      <AuthSocialDivider />
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ad</FormLabel>
                <FormControl>
                  <Input autoComplete="given-name" placeholder="Adınız" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Soyad</FormLabel>
                <FormControl>
                  <Input autoComplete="family-name" placeholder="Soyadınız" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Kullanıcı adı</FormLabel>
              <FormControl>
                <Input
                  autoComplete="username"
                  placeholder="ornek-kullanici"
                  {...field}
                  onChange={(event) => field.onChange(event.target.value.toLowerCase())}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Telefon numarası</FormLabel>
              <FormControl>
                <Input
                  type="tel"
                  autoComplete="tel"
                  placeholder="05xxxxxxxxx"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-posta adresi</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" placeholder="ornek@email.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Şifre</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="new-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="confirmPassword"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Şifre tekrarı</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="new-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* 1. Zorunlu Yasal Koşullar (Kullanıcı Sözleşmesi & Gizlilik) */}
        <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Yasal Koşullar ve Sözleşmeler
            </p>
            <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Zorunlu
            </span>
          </div>

          <ConsentField
            control={form.control}
            name="acceptTerms"
            label={
              <span className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                <LegalDocLink href={LEGAL_ROUTES.terms}>Kullanıcı Sözleşmesi</LegalDocLink>’ni ve{' '}
                <LegalDocLink href={LEGAL_ROUTES.privacy}>Gizlilik Politikası</LegalDocLink>’nı okudum, kabul ediyorum.
              </span>
            }
          />

          <p className="text-[11px] leading-normal text-muted-foreground pl-7">
            Kişisel verilerinizin işlenmesine ilişkin detaylı bilgilere{' '}
            <LegalDocLink href={LEGAL_ROUTES.kvkk}>KVKK Aydınlatma Metni</LegalDocLink> ve{' '}
            <LegalDocLink href={LEGAL_ROUTES.cookies}>Çerez Politikası</LegalDocLink> üzerinden dilediğiniz an ulaşabilirsiniz. (KVKK md. 10 uyarınca aydınlatma bilgilendirme amaçlıdır; açık rıza yerine geçmez).
          </p>
        </div>

        {/* 2. İsteğe Bağlı İzinli Pazarlama & Ticari Elektronik İleti (ETK & İYS Uyumlu) */}
        <div className="space-y-3 rounded-xl border border-emerald-500/30 bg-emerald-50/30 p-4 dark:border-emerald-800/40 dark:bg-emerald-950/20">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              İzinli Pazarlama & Ticari İleti (İYS)
            </p>
            <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              İsteğe Bağlı
            </span>
          </div>

          <ConsentField
            control={form.control}
            name="consentCommercial"
            label={
              <span className="text-xs font-medium leading-relaxed text-slate-800 dark:text-slate-100">
                Girişimbee tarafından yeni iş fırsatları, yatırım duyuruları, bülten ve kampanyalardan haberdar olmak amacıyla tarafıma ticari elektronik ileti gönderilmesini kabul ediyorum.
              </span>
            }
          />

          {/* İletişim Kanalları */}
          <div className="grid grid-cols-2 gap-2 pl-7 pt-1">
            <ConsentField
              control={form.control}
              name="consentEmail"
              label={<span className="text-xs text-slate-700 dark:text-slate-300">E-posta ile Bilgilendirme</span>}
            />
            <ConsentField
              control={form.control}
              name="consentSms"
              label={<span className="text-xs text-slate-700 dark:text-slate-300">SMS ile Bilgilendirme</span>}
            />
          </div>

          <p className="text-[11px] leading-normal text-slate-500 dark:text-zinc-400 pl-7">
            6563 sayılı ETK ve İleti Yönetim Sistemi (İYS) mevzuatı uyarınca verdiğiniz izni dilediğiniz zaman Kullanıcı Paneli &gt; Ayarlar ekranından veya iletilerdeki ret bağlantısından ücretsiz olarak geri alabilirsiniz.
          </p>
        </div>

        <Button
          type="submit"
          className="w-full rounded-lg bg-primary dark:bg-white dark:text-primary-foreground"
          disabled={submitting}
        >
          {submitting ? 'Kayıt olunuyor…' : 'Hesap Oluştur'}
        </Button>
      </form>
    </Form>
  );
}

type ConsentName =
  | 'acceptTerms'
  | 'acceptKvkk'
  | 'acceptPrivacy'
  | 'acceptCookies'
  | 'consentCommercial'
  | 'consentSms'
  | 'consentEmail';

function ConsentField({
  control,
  name,
  label,
}: {
  control: Control<RegisterSchema>;
  name: ConsentName;
  label: ReactNode;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-row items-start gap-3 space-y-0">
          <FormControl>
            <Checkbox
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked === true)}
            />
          </FormControl>
          <div className="space-y-1 leading-none">
            <FormLabel className="text-sm font-normal leading-snug text-foreground">
              {label}
            </FormLabel>
            <FormMessage />
          </div>
        </FormItem>
      )}
    />
  );
}
