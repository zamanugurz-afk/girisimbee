import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { AuthLayout } from '@/features/authentication/components/auth-layout';
import { AUTH_ROUTES } from '@/features/authentication/constants/routes';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'E-posta Doğrulamasını Tamamla — Girişimbee',
};

/**
 * Anti-prefetch email confirmation landing page.
 * Email clients (Gmail / iOS / Outlook) prefetch GET links and burn one-time tokens;
 * requiring an explicit button POST ensures the token is ONLY consumed by the real user.
 */
export default function ConfirmEmailPage({
  searchParams,
}: {
  searchParams: { token_hash?: string; type?: string };
}) {
  const tokenHash = (searchParams.token_hash ?? '').trim();
  const type = (searchParams.type ?? 'signup').trim();

  if (!tokenHash) {
    return (
      <AuthLayout
        title="Doğrulama bağlantısı eksik"
        subtitle="Bağlantı geçersiz veya eksik görünüyor."
      >
        <div className="space-y-4">
          <p className="rounded-lg border border-border/80 bg-[#F8FAFC] p-4 text-sm text-muted-foreground dark:border-white/10 dark:bg-white/5">
            Lütfen e-postanızdaki doğrulama bağlantısına tekrar tıklayın veya yeni bir doğrulama e-postası isteyin.
          </p>
          <Button asChild className="w-full rounded-lg" size="lg">
            <Link href={AUTH_ROUTES.verifyEmail}>Yeni Doğrulama E-postası İste</Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Üyeliğinizi Onaylayın"
      subtitle="E-posta doğrulamasını tamamlamak için aşağıdaki butona tıklayın."
    >
      <div className="space-y-6">
        <div className="flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <ShieldCheck className="h-9 w-9" aria-hidden />
          </div>
        </div>

        <p className="rounded-xl border border-border/80 bg-[#F8FAFC] px-4 py-3.5 text-center text-sm leading-relaxed text-muted-foreground dark:border-white/10 dark:bg-white/5">
          Güvenliğiniz için e-posta doğrulama işlemini onaylamak üzere tek bir tıklama yeterlidir.
        </p>

        <form method="POST" action="/api/auth/verify-email" className="space-y-3">
          <input type="hidden" name="token_hash" value={tokenHash} />
          <input type="hidden" name="type" value={type} />
          <Button
            type="submit"
            size="lg"
            className="w-full rounded-xl bg-amber-500 font-bold text-slate-950 hover:bg-amber-400"
          >
            Üyeliğimi Doğrula ve Devam Et
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
}
