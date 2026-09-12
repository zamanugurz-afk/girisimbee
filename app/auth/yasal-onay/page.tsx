'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { LEGAL_ROUTES } from '@/features/authentication/constants/legal-routes';
import { LegalDocLink } from '@/features/authentication/components/legal-doc-link';
import { AUTH_ROUTES } from '@/features/authentication/constants/routes';
import { GirisimbeeLogo } from '@/components/girisimco/logo';

/**
 * Post-OAuth legal gate — Google login authenticates identity only.
 * Terms acceptance and KVKK acknowledgment happen here in the UI.
 */
function OAuthLegalAcceptanceForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') || '/';

  // Only when this gate was opened with an explicit reset destination.
  useEffect(() => {
    const nextIsReset =
      next === AUTH_ROUTES.resetPassword || next === AUTH_ROUTES.resetPasswordLegacy;
    if (nextIsReset || params.get('type') === 'recovery') {
      router.replace(AUTH_ROUTES.resetPassword);
    }
  }, [next, params, router]);

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [consentCommercial, setConsentCommercial] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!acceptedTerms) {
      toast.error('Lütfen Kullanıcı Sözleşmesi ve Gizlilik Politikası’nı onaylayın.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/account/legal-acceptance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          acceptTerms: true,
          acknowledgeKvkk: true,
          acceptPrivacy: true,
          acknowledgeCookies: true,
          source: 'oauth_gate',
        }),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error ?? 'Kayıt başarısız');
      toast.success('Yasal bilgilendirme tamamlandı');
      router.replace(next.startsWith('/') ? next : '/');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'İşlem başarısız');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col justify-center px-4 py-12">
      <div className="mb-6">
        <GirisimbeeLogo />
      </div>
      <h1 className="font-display text-2xl font-bold tracking-tight">Yasal Bilgilendirme ve Onay</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Google ile giriş kimliğinizi doğrular. Hizmetlerimizden yararlanabilmek için lütfen aşağıdaki yasal koşulları inceleyip onaylayın.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Yasal Koşullar
            </span>
            <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400 border border-amber-500/20">
              Zorunlu
            </span>
          </div>

          <label className="flex items-start gap-3 text-sm cursor-pointer">
            <Checkbox
              checked={acceptedTerms}
              onCheckedChange={(v) => setAcceptedTerms(v === true)}
              className="mt-0.5"
            />
            <span className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              <LegalDocLink href={LEGAL_ROUTES.terms}>Kullanıcı Sözleşmesi</LegalDocLink>’ni ve{' '}
              <LegalDocLink href={LEGAL_ROUTES.privacy}>Gizlilik Politikası</LegalDocLink>’nı okudum, kabul ediyorum.
            </span>
          </label>

          <p className="text-[11px] leading-normal text-muted-foreground pl-7">
            Kişisel verilerinizin işlenmesine ilişkin detaylı aydınlatmaya{' '}
            <LegalDocLink href={LEGAL_ROUTES.kvkk}>KVKK Aydınlatma Metni</LegalDocLink> ve{' '}
            <LegalDocLink href={LEGAL_ROUTES.cookies}>Çerez Politikası</LegalDocLink> üzerinden dilediğiniz an ulaşabilirsiniz. (KVKK md. 10 uyarınca aydınlatma bilgilendirme amaçlıdır).
          </p>
        </div>

        <div className="space-y-2.5 rounded-xl border border-emerald-500/30 bg-emerald-50/30 p-4 dark:border-emerald-800/40 dark:bg-emerald-950/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              İzinli Pazarlama (İYS)
            </span>
            <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              İsteğe Bağlı
            </span>
          </div>

          <label className="flex items-start gap-3 text-sm cursor-pointer">
            <Checkbox
              checked={consentCommercial}
              onCheckedChange={(v) => setConsentCommercial(v === true)}
              className="mt-0.5"
            />
            <span className="text-xs leading-relaxed text-slate-800 dark:text-slate-100">
              Girişimbee kampanya, bülten, avantaj ve yeni iş fırsatlarından haberdar olmak amacıyla ticari elektronik ileti (E-posta ve SMS) almayı kabul ediyorum.
            </span>
          </label>
          <p className="text-[11px] leading-normal text-slate-500 dark:text-zinc-400 pl-7">
            Tercihlerinizi Kullanıcı Paneli &gt; Ayarlar ekranından dilediğiniz zaman değiştirebilirsiniz.
          </p>
        </div>

        <Button type="submit" className="w-full rounded-xl" disabled={submitting}>
          {submitting ? 'Kaydediliyor…' : 'Onayla ve Devam Et'}
        </Button>
      </form>
    </main>
  );
}

export default function OAuthLegalAcceptancePage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-lg px-4 py-12 text-sm text-muted-foreground">Yükleniyor…</main>}>
      <OAuthLegalAcceptanceForm />
    </Suspense>
  );
}
