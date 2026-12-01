'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Building2, ShieldCheck, Sparkles, ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { useActiveCompany } from '@/features/companies/context/active-company-context';
import { loginUrl } from '@/features/authentication/constants/routes';

interface CompanyRequiredDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  candidateName?: string | null;
}

const POPULAR_SECTORS = [
  'Bilişim / Yazılım',
  'E-Ticaret ve Perakende',
  'Finans ve Bankacılık',
  'Pazarlama ve Reklam',
  'Sağlık ve Medikal',
  'Üretim ve Sanayi',
  'Hizmet ve Danışmanlık',
  'Turizm ve Otelcilik',
  'Lojistik ve Taşımacılık',
];

export function CompanyRequiredDialog({
  open,
  onOpenChange,
  onSuccess,
  candidateName,
}: CompanyRequiredDialogProps) {
  const { user } = useAuth();
  const { refreshCompanies, switchToCompany } = useActiveCompany();
  const router = useRouter();
  const pathname = usePathname();

  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('Bilişim / Yazılım');
  const [city, setCity] = useState('İstanbul');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTarget = pathname || '/is?flow=seek';

  const handleGuestRedirect = (url: string) => {
    if (typeof window !== 'undefined' && candidateName) {
      try {
        sessionStorage.setItem(
          'gb_pending_candidate_contact',
          JSON.stringify({
            candidateName,
            targetUrl: redirectTarget,
            savedAt: Date.now(),
          }),
        );
      } catch {}
    }
    router.push(url);
  };

  async function handleQuickCreate(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = companyName.trim();
    if (!trimmed) {
      toast.error('Lütfen şirket veya firma adınızı yazın.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/companies/mine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmed,
          industry: industry || 'Hizmet ve Danışmanlık',
          city: city || 'İstanbul',
          description: description.trim() || `${trimmed} kurumsal iş yeri profili.`,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Şirket profili oluşturulamadı.');
      }

      await refreshCompanies();
      if (data.company?.id) {
        switchToCompany(data.company.id);
      }

      toast.success(`🏢 "${trimmed}" şirket profili başarıyla oluşturuldu!`, {
        description: 'Artık adaylara doğrudan iletişim talebi gönderebilirsiniz.',
      });

      onOpenChange(false);
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Şirket profili oluşturulamadı.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-3xl p-6 sm:p-7 border border-slate-200/90 dark:border-zinc-800 shadow-2xl">
        <DialogHeader className="space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25">
              <Building2 className="h-6 w-6 stroke-[2.2]" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>İş / Şirket Profili Gereklidir</span>
              </DialogTitle>
              <div className="flex items-center gap-1.5 mt-0.5">
                <ShieldCheck className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                  Aday Gizliliği ve Güvenlik Kuralı
                </span>
              </div>
            </div>
          </div>
          <DialogDescription className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed pt-1">
            {candidateName ? (
              <>
                <strong className="text-slate-800 dark:text-slate-200">{candidateName}</strong> aday profiline iletişim
                talebi göndermek için kurumsal bir şirket profili oluşturmanız gerekmektedir.{' '}
              </>
            ) : (
              <>
                Aday gizliliği ve güvenliği politikamız gereğince yetenek havuzundaki adaylara iletişim talepleri{' '}
                <strong>yalnızca kayıtlı kurumsal şirket profilleri</strong> tarafından gönderilebilir.{' '}
              </>
            )}
            Böylece adaylar teklifin hangi kurumsal yapıdan geldiğini bilerek güvenle değerlendirir.
          </DialogDescription>
        </DialogHeader>

        {/* MİSAFİR KULLANICI (GİRİŞ YAPILMAMIŞ) */}
        {!user ? (
          <div className="space-y-4 pt-2">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 dark:border-amber-900/40 dark:bg-amber-950/20 p-4 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold">
                <Lock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>Giriş Yapılması Gerekiyor</span>
              </div>
              <p className="text-[11px] text-amber-800 dark:text-amber-300">
                Adaylarla iletişim kurmak için kurumsal şirket hesabınızla giriş yapın veya 1 dakikada kurumsal hesap
                oluşturun.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <Button
                type="button"
                onClick={() => handleGuestRedirect(loginUrl(redirectTarget))}
                variant="outline"
                className="w-full h-10 rounded-xl text-xs font-bold"
              >
                Giriş Yap
              </Button>
              <Button
                type="button"
                onClick={() => handleGuestRedirect(`/kayit?type=company&redirect=${encodeURIComponent(redirectTarget)}`)}
                className="w-full h-10 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
              >
                Kurumsal Hesap Aç
              </Button>
            </div>
          </div>
        ) : (
          /* GİRİŞ YAPMIŞ ANCAK ŞİRKET PROFİLİ OLMAYAN KULLANICI */
          <div className="space-y-4 pt-1">
            {/* AVANTAJLAR ŞERİDİ */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 dark:bg-zinc-900/60 p-3 border border-slate-100 dark:border-zinc-800/80 text-[11px]">
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-zinc-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Kurumsal İtibar</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-zinc-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Doğrudan Mesajlaşma</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-zinc-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Aday İletişim Kanalları</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-zinc-300">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Ücretsiz Profil</span>
              </div>
            </div>

            {/* HIZLI ŞİRKET OLUŞTURMA FORMU */}
            <form onSubmit={handleQuickCreate} className="space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="company-name" className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                  Şirket veya İş Yeri Adınız <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="company-name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Örn: Arıcı Lojistik ve Teknoloji A.Ş."
                  className="h-9 rounded-xl text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="company-industry" className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                    Sektör
                  </Label>
                  <select
                    id="company-industry"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="flex h-9 w-full rounded-xl border border-input bg-background px-3 py-1 text-xs shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    {POPULAR_SECTORS.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="company-city" className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                    Şehir
                  </Label>
                  <Input
                    id="company-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Örn: İstanbul"
                    className="h-9 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="company-desc" className="text-xs font-bold text-slate-800 dark:text-zinc-200">
                  Kısa Şirket Tanıtımı <span className="text-[10px] text-muted-foreground">(İsteğe Bağlı)</span>
                </Label>
                <Input
                  id="company-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Faaliyet alanınız veya kurumsal özet..."
                  className="h-9 rounded-xl text-xs"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center gap-2">
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:flex-1 h-10 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center justify-center gap-2"
                >
                  <Building2 className="h-4 w-4" />
                  <span>{submitting ? 'Oluşturuluyor...' : 'Şirket Profilini Kaydet ve Devam Et'}</span>
                </Button>
              </div>
            </form>

            <div className="text-center pt-1 border-t border-slate-100 dark:border-zinc-800/80">
              <Link
                href="/company/create"
                onClick={() => onOpenChange(false)}
                className="text-[11px] font-semibold text-slate-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 transition-colors inline-flex items-center gap-1"
              >
                <span>Daha detaylı şirket profili sayfası için tıklayın</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
