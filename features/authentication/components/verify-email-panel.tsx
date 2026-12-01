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
  const [otpCode, setOtpCode] = useState('');
  const { resendVerification } = useAuth();
  const [verifying, setVerifying] = useState(false);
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

  async function handleVerifyCode(e: React.FormEvent) {
    e.preventDefault();
    const targetEmail = email.trim().toLowerCase();
    const cleanCode = otpCode.replace(/\s+/g, '').trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      toast.error('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    if (!/^\d{6,8}$/.test(cleanCode)) {
      toast.error('E-postanızdaki 6 haneli doğrulama kodunu girin.');
      return;
    }

    setVerifying(true);
    try {
      const res = await fetch('/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail, token: cleanCode }),
        credentials: 'same-origin',
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: { verified?: boolean; redirectTo?: string };
        error?: { message?: string };
      };
      if (!res.ok) {
        toast.error(json.error?.message || 'Kod doğrulanamadı. Lütfen kontrol edip tekrar deneyin.');
        return;
      }
      toast.success('E-posta adresiniz başarıyla doğrulandı!');
      window.location.assign(json.data?.redirectTo || AUTH_ROUTES.verifySuccess);
    } catch {
      toast.error('Sunucuya bağlanılamadı. Lütfen tekrar deneyin.');
    } finally {
      setVerifying(false);
    }
  }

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
    toast.success('Yeni doğrulama e-postası gönderildi. Gelen kutusu ve spam klasörünü kontrol edin.');
  }

  return (
    <div className="space-y-4">
      <p className="rounded-lg border border-border/80 bg-[#F8FAFC] p-4 text-sm text-muted-foreground dark:border-white/10 dark:bg-white/5">
        {initialEmail ? (
          <>
            <strong className="text-foreground">{initialEmail}</strong> adresine doğrulama
            e-postası gönderdik. E-postadaki butona tıklayabilir veya içerideki{' '}
            <strong className="text-foreground">6 haneli kodu</strong> aşağıya girerek hesabınızı hemen onaylayabilirsiniz.
          </>
        ) : (
          'E-postanızdaki doğrulama butonuna tıklayabilir veya 6 haneli doğrulama kodunu aşağıya girerek hesabınızı onaylayabilirsiniz.'
        )}
      </p>

      <form onSubmit={handleVerifyCode} className="space-y-3">
        {!initialEmail && (
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Kayıtlı e-posta adresiniz"
            autoComplete="email"
            className="h-11 rounded-lg"
          />
        )}
        <Input
          type="text"
          inputMode="numeric"
          maxLength={8}
          value={otpCode}
          onChange={(e) => setOtpCode(e.target.value.replace(/[^\d]/g, ''))}
          placeholder="6 haneli doğrulama kodu (örn. 482913)"
          className="h-11 rounded-lg text-center text-lg font-semibold tracking-[0.35em]"
        />
        <Button
          type="submit"
          className="w-full rounded-lg bg-amber-500 font-bold text-slate-950 hover:bg-amber-400"
          disabled={verifying || otpCode.length < 6}
        >
          {verifying ? 'Doğrulanıyor…' : 'Kodu Doğrula ve Hesabı Onayla'}
        </Button>
      </form>

      <div className="pt-1">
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
        Hesabınız doğrulandıysa doğrudan{' '}
        <AuthLink href={AUTH_ROUTES.login}>giriş yapabilirsiniz</AuthLink>.
      </p>
    </div>
  );
}
