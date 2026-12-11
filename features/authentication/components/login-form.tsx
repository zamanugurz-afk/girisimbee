'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { loginSchema, type LoginSchema } from '@/features/authentication/validation/user.schema';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { AUTH_ROUTES } from '@/features/authentication/constants/routes';
import { getSafeRedirectUrl } from '@/features/authentication/lib/safe-redirect';
import { AuthLink } from '@/features/authentication/components/auth-layout';
import {
  AuthSocialDivider,
  GoogleOAuthButton,
} from '@/features/authentication/components/google-oauth-button';
import { clearPasswordRecoveryCookie } from '@/features/authentication/lib/password-recovery-cookie';
import { createClient } from '@/lib/supabase/client';

export function LoginForm() {
  const searchParams = useSearchParams();
  const { login, resendVerification } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [loginStage, setLoginStage] = useState<string | null>(null);
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const authError = searchParams.get('error');
  const authMessage = searchParams.get('message');

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  useEffect(() => {
    // Never let a leftover forgot-password flag affect Google / email login.
    clearPasswordRecoveryCookie();
  }, []);

  useEffect(() => {
    if (searchParams.get('password_updated') === '1') {
      toast.success('Şifreniz güncellendi. Yeni şifrenizle giriş yapabilirsiniz.');
    }
    if (authError === 'auth_callback_failed') {
      const msg = authMessage || 'Giriş bağlantısı geçersiz veya süresi dolmuş. Tekrar deneyin.';
      if (/pkce code verifier not found/i.test(msg)) {
        toast.error(
          'Google oturumu bu tarayıcıda tamamlanamadı. Çerezleri temizleyip Google ile girişi yeniden deneyin.',
        );
      } else if (/exchange external code/i.test(msg)) {
        toast.error(
          'Google bağlantısı başarısız. Supabase Client ID/Secret ve Google Redirect URI ayarlarını kontrol edin.',
        );
      } else {
        toast.error(msg);
      }
    } else if (authError === 'oauth_bootstrap') {
      toast.error(authMessage || 'Google hesabı bağlandı fakat profil oluşturulamadı.');
    } else if (authError === 'oauth_provider') {
      toast.error(authMessage || 'Google girişi iptal edildi veya başarısız oldu.');
    }
  }, [authError, authMessage, searchParams]);

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function handleResendUnconfirmed() {
    if (!unconfirmedEmail) return;
    setResending(true);
    const { error } = await resendVerification(unconfirmedEmail);
    setResending(false);
    if (error) {
      toast.error(error);
      return;
    }
    setResendCooldown(60);
    toast.success('Doğrulama bağlantısı tekrar gönderildi. Gelen kutusu ve spam klasörünü kontrol edin.');
  }

  async function onSubmit(values: LoginSchema) {
    setSubmitting(true);
    setUnconfirmedEmail(null);
    setLoginStage(null);
    try {
      clearPasswordRecoveryCookie();

      // 1) Browser client writes sb-* via document.cookie (primary persistence).
      // Bozuk oturum deposu auth kuyruğunu tıkayıp girişi sonsuza asabilir — 12 sn sonra depoyu sıfırla.
      setLoginStage('1/3 — Supabase giriş çağrısı gönderildi, yanıt bekleniyor…');
      const TIMEOUT = Symbol('login-timeout');
      const result = await Promise.race([
        login(values),
        new Promise<typeof TIMEOUT>((resolve) => setTimeout(() => resolve(TIMEOUT), 12000)),
      ]);
      if (result === TIMEOUT) {
        setLoginStage('TAKILDI: Supabase giriş çağrısı 12 saniyede yanıt vermedi (ağ/eklenti/oturum deposu)');
        try {
          Object.keys(localStorage)
            .filter((k) => k.startsWith('sb-'))
            .forEach((k) => localStorage.removeItem(k));
        } catch {
          // storage erişilemezse yoksay
        }
        toast.error(
          'Bağlantı zaman aşımına uğradı. Tarayıcıdaki eski oturum verileri temizlendi — şimdi tekrar giriş yapın.',
        );
        return;
      }
      const { error } = result;
      setLoginStage(error ? null : '2/3 — Giriş onaylandı, oturum doğrulanıyor…');
      if (error) {
        if (/doğrulanmamış|not confirmed/i.test(error)) {
          setUnconfirmedEmail(values.email.trim().toLowerCase());
        }
        toast.error(error);
        return;
      }

      const supabase = createClient();
      // Kilitli oturum deposu getSession'u askıda bırakabilir — 4 sn sonra kontrolü atla, giriş zaten başarılı.
      const sessionResult = await Promise.race([
        supabase.auth.getSession(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000)),
      ]);
      const sessionData = sessionResult?.data ?? null;
      if (sessionResult && sessionData && !sessionData.session) {
        toast.error(
          'Giriş doğrulandı ama oturum çerezi yazılamadı. Tarayıcı çerezlerini açıp tekrar deneyin.',
        );
        return;
      }

      // 2) Best-effort server Set-Cookie mirror (http response path).
      void fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: values.email,
          password: values.password,
        }),
        credentials: 'same-origin',
      }).catch(() => undefined);

      setLoginStage('3/3 — Oturum yazıldı, yönlendiriliyor…');
      toast.success('Giriş başarılı');
      const rawNext = searchParams.get('next') || searchParams.get('redirect');
      const targetUrl = getSafeRedirectUrl(rawNext, AUTH_ROUTES.home);
      window.location.assign(targetUrl);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      {(authError === 'auth_callback_failed'
        || authError === 'oauth_bootstrap'
        || authError === 'oauth_provider') && (
        <div className="mb-4 space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          <p>
            {authMessage && /pkce code verifier not found/i.test(authMessage)
              ? 'Google oturumu bu tarayıcıda tamamlanamadı. Çerezleri temizleyip Google ile girişi yeniden deneyin.'
              : authMessage
                || (authError === 'oauth_bootstrap'
                  ? 'Google oturumu açıldı ancak profil oluşturulamadı. Tekrar deneyin veya e-posta ile giriş yapın.'
                  : 'Giriş tamamlanamadı. Tekrar deneyin veya e-posta ile giriş yapın.')}
          </p>
          <p className="text-xs text-muted-foreground">
            Daha önce e-posta ile kayıt olduysan Google ayrı hesap açmaz — şifrenle giriş yap
            veya “Şifremi unuttum” kullan. Google ayarı:{' '}
            <AuthLink href="/auth/google-setup">kurulum kontrolü</AuthLink>
          </p>
        </div>
      )}
      {unconfirmedEmail && (
        <div className="mb-4 space-y-2.5 rounded-lg border border-amber-500/40 bg-amber-50/80 px-3.5 py-3 text-sm text-amber-950 dark:border-amber-400/30 dark:bg-amber-950/30 dark:text-amber-100">
          <p className="font-medium">
            <strong>{unconfirmedEmail}</strong> adresi henüz doğrulanmamış.
          </p>
          <p className="text-xs opacity-90">
            E-postanızdaki doğrulama bağlantısına tıklayarak hesabınızı aktifleştirebilirsiniz.
            E-posta ulaşmadıysa aşağıdan yeni bir bağlantı gönderin.
          </p>
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full border-amber-500/50 bg-white hover:bg-amber-50 dark:bg-zinc-900"
              onClick={handleResendUnconfirmed}
              disabled={resending || resendCooldown > 0}
            >
              {resending
                ? 'Gönderiliyor…'
                : resendCooldown > 0
                  ? `Tekrar göndermek için bekleyin (${resendCooldown} sn)`
                  : 'Doğrulama E-postasını Tekrar Gönder'}
            </Button>
            <AuthLink
              href={`${AUTH_ROUTES.verifyEmail}?email=${encodeURIComponent(unconfirmedEmail)}`}
              className="text-center text-xs font-semibold underline"
            >
              6 haneli doğrulama kodunu girmek için tıklayın
            </AuthLink>
          </div>
        </div>
      )}
      <GoogleOAuthButton
        label="Google ile giriş yap"
        next={searchParams.get('next') ?? AUTH_ROUTES.home}
      />
      <AuthSocialDivider />
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>E-posta</FormLabel>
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
                <Input type="password" autoComplete="current-password" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end">
          <AuthLink href={AUTH_ROUTES.forgotPassword}>Şifremi unuttum</AuthLink>
        </div>
        <Button
          type="submit"
          className="w-full rounded-lg bg-primary dark:bg-white dark:text-primary-foreground"
          disabled={submitting}
        >
          {submitting ? 'Giriş yapılıyor…' : 'Giriş Yap'}
        </Button>
        {loginStage ? (
          <p className="text-center text-[11px] text-muted-foreground" data-testid="login-stage">{loginStage}</p>
        ) : null}
      </form>
    </Form>
  );
}
