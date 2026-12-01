'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthLink } from '@/features/authentication/components/auth-layout';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { AUTH_ROUTES } from '@/features/authentication/constants/routes';

const REASON_COPY: Record<string, string> = {
  missing_code: 'Doğrulama bağlantısı eksik veya geçersiz görünüyor.',
  exchange_failed:
    'Doğrulama bağlantısı daha önce kullanılmış veya süresi dolmuş olabilir. Hesabınız doğrulandıysa giriş yapabilir, değilse aşağıdan yeni bağlantı isteyebilirsiniz.',
  pkce_different_device:
    'Doğrulama bağlantısı kayıt olduğunuzdan farklı bir tarayıcı veya cihazda açıldı. Aşağıya e-posta adresinizi yazarak yeni doğrulama bağlantısı isteyebilirsiniz.',
  provider_error: 'Doğrulama sağlayıcısından bir hata döndü.',
  config_missing: 'Sunucu yapılandırması eksik. Lütfen daha sonra tekrar deneyin.',
  bootstrap_failed: 'Hesap doğrulandı ancak profil hazırlığı tamamlanamadı.',
};

export function VerifyErrorPanel() {
  const searchParams = useSearchParams();
  const reason = searchParams.get('reason') ?? 'exchange_failed';
  const initialEmail = searchParams.get('email') ?? '';
  const [email, setEmail] = useState(initialEmail);
  const { resendVerification } = useAuth();
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const detail = useMemo(
    () => REASON_COPY[reason] ?? REASON_COPY.exchange_failed,
    [reason],
  );

  async function handleResend() {
    const targetEmail = email.trim().toLowerCase();
    if (!targetEmail || !targetEmail.includes('@')) {
      toast.error('Tekrar göndermek için geçerli bir e-posta adresi girin.');
      return;
    }
    setSending(true);
    const { error } = await resendVerification(targetEmail);
    setSending(false);
    if (error) {
      toast.error(error);
      return;
    }
    setCooldown(60);
    toast.success('Yeni doğrulama bağlantısı e-posta adresinize gönderildi.');
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="h-9 w-9" aria-hidden />
        </div>
      </div>

      <div className="rounded-xl border border-border/80 bg-[#F8FAFC] px-4 py-4 text-sm dark:border-white/10 dark:bg-white/5">
        <p className="leading-relaxed text-muted-foreground">{detail}</p>
      </div>

      <div className="space-y-3">
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Kayıtlı e-posta adresiniz"
          autoComplete="email"
          className="h-11 rounded-lg"
        />
        <Button
          type="button"
          className="w-full rounded-lg"
          size="lg"
          onClick={handleResend}
          disabled={sending || cooldown > 0}
        >
          {sending
            ? 'Gönderiliyor…'
            : cooldown > 0
              ? `Tekrar göndermek için bekleyin (${cooldown} sn)`
              : 'Yeni Doğrulama Bağlantısı Gönder'}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          <AuthLink href={AUTH_ROUTES.home}>Ana sayfaya dön</AuthLink>
          {' · '}
          <AuthLink href={AUTH_ROUTES.login}>Giriş Yap</AuthLink>
        </p>
      </div>
    </div>
  );
}
