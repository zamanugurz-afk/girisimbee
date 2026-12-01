'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { AuthLink } from '@/features/authentication/components/auth-layout';
import { AUTH_ROUTES } from '@/features/authentication/constants/routes';

export function VerifyEmailPanel() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get('email') ?? '';
  const [email, setEmail] = useState(initialEmail);
  const { resendVerification } = useAuth();
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (initialEmail && !email) {
      setEmail(initialEmail);
    }
  }, [initialEmail, email]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleResend() {
    const targetEmail = email.trim().toLowerCase();
    if (!targetEmail || !targetEmail.includes('@')) {
      toast.error('Lütfen geçerli bir e-posta adresi girin.');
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
    toast.success('Yeni doğrulama bağlantısı e-posta adresinize gönderildi. Gelen kutusu ve spam klasörünü kontrol edin.');
  }

  return (
    <div className="space-y-4">
      <p className="rounded-lg border border-border/80 bg-[#F8FAFC] p-4 text-sm text-muted-foreground dark:border-white/10 dark:bg-white/5">
        {initialEmail ? (
          <>
            <strong className="text-foreground">{initialEmail}</strong> adresine doğrulama
            bağlantısı gönderdik. E-postanızdaki bağlantıya tıklayarak hesabınızı aktifleştirin.
          </>
        ) : (
          'E-posta adresinize gönderilen doğrulama bağlantısına tıklayarak hesabınızı aktifleştirin. E-posta ulaşmadıysa aşağıdan yeniden gönderebilirsiniz.'
        )}
      </p>

      <div className="space-y-2.5">
        {!initialEmail && (
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Kayıtlı e-posta adresiniz (örn. ad@ornek.com)"
            autoComplete="email"
            className="h-11 rounded-lg"
          />
        )}
        <Button
          type="button"
          variant="outline"
          className="w-full rounded-lg"
          onClick={handleResend}
          disabled={sending || cooldown > 0}
        >
          {sending
            ? 'Gönderiliyor…'
            : cooldown > 0
              ? `Tekrar göndermek için bekleyin (${cooldown} sn)`
              : 'Doğrulama E-postasını Tekrar Gönder'}
        </Button>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        E-postadaki bağlantıya tıkladığınızda hesabınız doğrulanır ve{' '}
        <AuthLink href={AUTH_ROUTES.dashboard}>kullanıcı paneline</AuthLink> yönlendirilirsiniz.
        Doğruladıysanız doğrudan{' '}
        <AuthLink href={AUTH_ROUTES.login}>giriş</AuthLink> yapabilirsiniz.
      </p>
    </div>
  );
}
