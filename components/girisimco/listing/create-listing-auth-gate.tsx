'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Building2,
  CheckCircle2,
  User,
  ArrowRight,
  ArrowLeft,
  Briefcase,
  Store,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AUTH_ROUTES } from '@/features/authentication/constants/routes';
import { CATEGORY_IDS } from '@/features/listings/config/listing-type-config';
import { cn } from '@/lib/utils';

interface CreateListingAuthGateProps {
  categorySlug?: string | null;
  categoryTitle?: string | null;
  onResetCategory?: () => void;
  onBrowseCategories?: () => void;
}

export function CreateListingAuthGate({
  categorySlug,
  categoryTitle,
  onResetCategory,
  onBrowseCategories,
}: CreateListingAuthGateProps) {
  const searchParams = useSearchParams();
  const currentQs = searchParams.toString();
  const returnUrl = currentQs ? `/ilan/olustur?${currentQs}` : '/ilan/olustur';

  const catParam = categorySlug || searchParams.get('category');
  const typeParam = searchParams.get('type');
  const flowParam = searchParams.get('flow') || searchParams.get('jobFlow');

  // Kurumsal zorunlu senaryolar: İşe Alıyorum (ise-al, job, hire) veya Franchise (bayilik-al, franchise)
  const isHireIntent =
    catParam === CATEGORY_IDS.iseAl ||
    catParam === 'ise-al' ||
    typeParam === 'job' ||
    flowParam === 'hire';

  const isFranchiseIntent =
    catParam === CATEGORY_IDS.bayilikAl ||
    catParam === 'bayilik-al' ||
    catParam === 'franchise';

  // Bireysel zorunlu senaryolar: İş Arıyorum (is-bul, is-ariyorum, seek) veya Hizmetler / Usta (hizmetler, service)
  const isSeekIntent =
    catParam === CATEGORY_IDS.isBul ||
    catParam === 'is-bul' ||
    catParam === 'is-ariyorum' ||
    flowParam === 'seek';

  const isServiceIntent =
    catParam === CATEGORY_IDS.hizmetler ||
    catParam === 'hizmetler' ||
    typeParam === 'service';

  // Kesin kurumsal veya kesin bireysel kontrolü
  const isCorporateOnly =
    isHireIntent ||
    isFranchiseIntent ||
    typeParam === 'company' ||
    typeParam === 'corporate' ||
    typeParam === 'kurumsal';

  const isIndividualOnly =
    isSeekIntent ||
    isServiceIntent ||
    typeParam === 'individual' ||
    typeParam === 'bireysel';

  // Eğer URL'den zorunlu bir ayrım gelmemişse filtre sekmesi durumu
  const [activeTab, setActiveTab] = useState<'all' | 'individual' | 'company'>('all');

  const loginHref = `${AUTH_ROUTES.login}?next=${encodeURIComponent(returnUrl)}`;
  const corporateLoginHref = `${AUTH_ROUTES.login}?type=company&next=${encodeURIComponent(returnUrl)}`;
  const individualRegisterHref = `${AUTH_ROUTES.register}?type=individual&next=${encodeURIComponent(returnUrl)}`;
  const companyRegisterHref = `${AUTH_ROUTES.register}?type=company&next=${encodeURIComponent(returnUrl)}`;

  // =========================================================================
  // SENARYO 1: KURUMSAL İLAN KAPISI (SADECE KURUMSAL ÜYELİK EKRANI)
  // "eğer işe alıyorum seçilirse kurumsal üyelik ekranı sadece açılacak"
  // =========================================================================
  if (isCorporateOnly) {
    return (
      <div className="mx-auto max-w-[26rem] px-4 py-8 sm:py-12 animate-in fade-in duration-300">
        {/* Üst Başlık ve Kurumsal Zorunluluk Bilgilendirmesi */}
        <header className="text-center mb-6 sm:mb-8">
          <Badge
            variant="outline"
            className="rounded-full px-3 py-1 text-[13px] font-semibold border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1.5"
          >
            {isHireIntent ? (
              <>
                <Briefcase className="h-3.5 w-3.5" />
                <span>İşe Alım ve İşveren Kapısı</span>
              </>
            ) : isFranchiseIntent ? (
              <>
                <Store className="h-3.5 w-3.5" />
                <span>Franchise ve Bayilik Kapısı</span>
              </>
            ) : (
              <>
                <Building2 className="h-3.5 w-3.5" />
                <span>Kurumsal İlan Kapısı</span>
              </>
            )}
          </Badge>

          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] dark:text-foreground">
            Kurumsal Üyelik Gereklidir
          </h1>

          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#64748B]">
            {isHireIntent
              ? 'İşe alım ve personel istihdam ilanları, 6698 sayılı KVKK ve istihdam mevzuatı uyarınca yalnızca doğrulanmış şirket ve kurumsal işveren hesapları tarafından verilebilir.'
              : isFranchiseIntent
              ? 'Franchise ve bayilik verme ilanları yalnızca doğrulanmış şirket ve marka tüzel kişilikleri tarafından verilebilir.'
              : 'Bu ilan türü yalnızca doğrulanmış kurumsal şirket ve marka hesapları tarafından yayınlanabilir.'}
          </p>

          <div className="mt-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              Seçilen İlan Türü:{' '}
              <strong className="text-emerald-700 dark:text-emerald-200">
                {categoryTitle || (isHireIntent ? 'İşe Alım ve İstihdam (İşveren)' : 'Franchise ve Bayilik Verme')}
              </strong>
            </span>
          </div>
        </header>

        {/* Tek Kurumsal Kart (Image 2 - OpportunityCard Oranlarında) */}
        <div
          className={cn(
            'group relative flex flex-col justify-between text-left rounded-2xl p-5 sm:p-6',
            'border border-border/70 bg-gradient-to-b from-card to-card/70 backdrop-blur-sm shadow-lg',
            'transition-all duration-300 hover:shadow-xl dark:border-border dark:bg-card'
          )}
          style={{ borderColor: 'rgba(16, 185, 129, 0.35)' }}
        >
          <div>
            {/* Üst İkon Konteyneri */}
            <div
              className="flex items-center justify-center rounded-2xl w-fit p-1.5 mb-4"
              style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)' }}
            >
              <span
                className="flex items-center justify-center rounded-2xl text-white shadow-sm h-12 w-12"
                style={{ backgroundColor: '#10B981' }}
              >
                <Building2 className="h-6 w-6" strokeWidth={2} />
              </span>
            </div>

            {/* Başlık */}
            <h2 className="font-display font-bold tracking-tight text-[#0B1220] dark:text-foreground text-lg sm:text-[19px]">
              Kurumsal İlan Veren
            </h2>

            {/* Açıklama */}
            <p className="mt-1 leading-relaxed text-[#64748B] text-xs sm:text-[13.5px]">
              Şirketiniz adına resmi işe alım ilanları yayınlayın, franchise ağı yönetin veya şirket hissesi devredin.
            </p>

            {/* Yetki ve Kapsam Maddeleri */}
            <ul className="mt-5 space-y-3">
              <li className="flex gap-2.5 items-start">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <div className="min-w-0">
                  <p className="font-semibold leading-snug text-[#0B1220] dark:text-foreground text-[13px]">
                    Resmi İşe Alım ve İstihdam
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                    Şirketiniz adına resmi kariyer ilanları yayınlayın ve yetenek havuzuna ulaşın.
                  </p>
                </div>
              </li>

              <li className="flex gap-2.5 items-start">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <div className="min-w-0">
                  <p className="font-semibold leading-snug text-[#0B1220] dark:text-foreground text-[13px]">
                    Franchise ve Bayilik Verme
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                    Yeni şubeler açın, bayilik şartı ve konseptinizi Türkiye genelinde duyurun.
                  </p>
                </div>
              </li>

              <li className="flex gap-2.5 items-start">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <div className="min-w-0">
                  <p className="font-semibold leading-snug text-[#0B1220] dark:text-foreground text-[13px]">
                    Doğrulanmış İş Yeri Vitrini
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                    Şirket logonuz, vergi dairesi ve şube rozetinizle güvenli profil oluşturun.
                  </p>
                </div>
              </li>
            </ul>
          </div>

          {/* Alt Butonlar */}
          <div className="mt-6 pt-2 space-y-2">
            <Button
              className="w-full font-semibold shadow-xs h-11 rounded-xl text-sm flex items-center justify-center text-white transition-all hover:opacity-95"
              style={{ backgroundColor: '#10B981' }}
              asChild
            >
              <Link href={companyRegisterHref}>
                <span>Kurumsal Ücretsiz Kayıt Ol</span>
                <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs text-[#64748B] hover:text-[#0B1220] dark:hover:text-white"
              asChild
            >
              <Link href={corporateLoginHref}>
                <span>Kurumsal Giriş Yap</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* Geri Dönüş ve Kategori Değiştirme */}
        <div className="mt-6 text-center space-y-3">
          {onResetCategory ? (
            <button
              type="button"
              onClick={onResetCategory}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>← İlan adımlarına dön (Kategori Değiştir)</span>
            </button>
          ) : (
            <Link
              href="/ilan/olustur"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>← İlan adımlarına dön (Kategori Değiştir)</span>
            </Link>
          )}

          <p className="text-center text-[12px] text-[#94A3B8] leading-relaxed">
            Kurumsal bilgileriniz 6698 sayılı KVKK ve 7499 sayılı Kanun kapsamında korunur. Vergi levhası ve yetkili teyidi yapılmadan şirket bilgileri kamuya açılmaz.
          </p>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SENARYO 2: BİREYSEL İLAN KAPISI (SADECE BİREYSEL İLAN EKRANI)
  // "eğer bireysel[den] açılmışsa sadece bireysel ilan"
  // =========================================================================
  if (isIndividualOnly) {
    return (
      <div className="mx-auto max-w-[26rem] px-4 py-8 sm:py-12 animate-in fade-in duration-300">
        {/* Üst Başlık ve Bireysel Bilgilendirme */}
        <header className="text-center mb-6 sm:mb-8">
          <Badge
            variant="outline"
            className="rounded-full px-3 py-1 text-[13px] font-semibold border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1.5"
          >
            {isSeekIntent ? (
              <>
                <User className="h-3.5 w-3.5" />
                <span>İş Arayan ve Kariyer Kapısı</span>
              </>
            ) : isServiceIntent ? (
              <>
                <Store className="h-3.5 w-3.5" />
                <span>Usta ve Hizmet Veren Kapısı</span>
              </>
            ) : (
              <>
                <User className="h-3.5 w-3.5" />
                <span>Bireysel İlan Kapısı</span>
              </>
            )}
          </Badge>

          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] dark:text-foreground">
            Bireysel Üyelik Gereklidir
          </h1>

          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#64748B]">
            {isSeekIntent
              ? 'İş arayan kariyer profili ve aday ilanı oluşturmak için bireysel hesabınızla devam edin.'
              : isServiceIntent
              ? 'Usta ve yerel hizmet vitrini oluşturmak için bireysel hesabınızla devam edin.'
              : 'Kişisel ilanlar, ortak arayışı ve işletme devri için bireysel hesabınızla devam edin.'}
          </p>

          <div className="mt-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-800 dark:text-indigo-300">
              Seçilen İlan Türü:{' '}
              <strong className="text-indigo-700 dark:text-indigo-200">
                {categoryTitle || (isSeekIntent ? 'İş Arıyorum (Kariyer / CV Profili)' : 'Usta ve Hizmet Profili')}
              </strong>
            </span>
          </div>
        </header>

        {/* Tek Bireysel Kart (Image 2 - OpportunityCard Oranlarında) */}
        <div
          className={cn(
            'group relative flex flex-col justify-between text-left rounded-2xl p-5 sm:p-6',
            'border border-border/70 bg-gradient-to-b from-card to-card/70 backdrop-blur-sm shadow-lg',
            'transition-all duration-300 hover:shadow-xl dark:border-border dark:bg-card'
          )}
          style={{ borderColor: 'rgba(99, 102, 241, 0.35)' }}
        >
          <div>
            {/* Üst İkon Konteyneri */}
            <div
              className="flex items-center justify-center rounded-2xl w-fit p-1.5 mb-4"
              style={{ backgroundColor: 'rgba(99, 102, 241, 0.08)' }}
            >
              <span
                className="flex items-center justify-center rounded-2xl text-white shadow-sm h-12 w-12"
                style={{ backgroundColor: '#6366F1' }}
              >
                <User className="h-6 w-6" strokeWidth={2} />
              </span>
            </div>

            {/* Başlık */}
            <h2 className="font-display font-bold tracking-tight text-[#0B1220] dark:text-foreground text-lg sm:text-[19px]">
              Bireysel İlan Veren
            </h2>

            {/* Açıklama */}
            <p className="mt-1 leading-relaxed text-[#64748B] text-xs sm:text-[13.5px]">
              Kişisel adınıza ortak arayın, dükkan ve işletmenizi devredin veya kariyer profilinizi oluşturun.
            </p>

            {/* Yetki ve Kapsam Maddeleri */}
            <ul className="mt-5 space-y-3">
              <li className="flex gap-2.5 items-start">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6366F1]" />
                <div className="min-w-0">
                  <p className="font-semibold leading-snug text-[#0B1220] dark:text-foreground text-[13px]">
                    İş Arayan ve CV Profili
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                    Kariyer beklentilerinizi, yeteneklerinizi ve CV dosyanızı doğrudan ekleyin.
                  </p>
                </div>
              </li>

              <li className="flex gap-2.5 items-start">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6366F1]" />
                <div className="min-w-0">
                  <p className="font-semibold leading-snug text-[#0B1220] dark:text-foreground text-[13px]">
                    Dükkan ve İşletme Devri
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                    Kafe, restoran veya atölyenizi şahsi olarak devredin veya devralın.
                  </p>
                </div>
              </li>

              <li className="flex gap-2.5 items-start">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6366F1]" />
                <div className="min-w-0">
                  <p className="font-semibold leading-snug text-[#0B1220] dark:text-foreground text-[13px]">
                    Girişim Ortaklığı ve Hizmet
                  </p>
                  <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                    Sermaye, eş-kurucu arayın veya uzmanlık/usta hizmetlerinizi sunun.
                  </p>
                </div>
              </li>
            </ul>
          </div>

          {/* Alt Butonlar */}
          <div className="mt-6 pt-2 space-y-2">
            <Button
              className="w-full font-semibold shadow-xs h-11 rounded-xl text-sm flex items-center justify-center text-white transition-all hover:opacity-95"
              style={{ backgroundColor: '#6366F1' }}
              asChild
            >
              <Link href={individualRegisterHref}>
                <span>Bireysel Ücretsiz Üye Ol</span>
                <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs text-[#64748B] hover:text-[#0B1220] dark:hover:text-white"
              asChild
            >
              <Link href={loginHref}>
                <span>Zaten hesabım var — Giriş Yap</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* Geri Dönüş ve Kategori Değiştirme */}
        <div className="mt-6 text-center space-y-3">
          {onResetCategory ? (
            <button
              type="button"
              onClick={onResetCategory}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>← İlan adımlarına dön (Kategori Değiştir)</span>
            </button>
          ) : (
            <Link
              href="/ilan/olustur"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>← İlan adımlarına dön (Kategori Değiştir)</span>
            </Link>
          )}

          <p className="text-center text-[12px] text-[#94A3B8] leading-relaxed">
            İletişim bilgileriniz 6698 sayılı KVKK kapsamında gizli kalır. İlgilendiğiniz tarafla güvenli iletişim protokolüyle bağlantı kurarsınız.
          </p>
        </div>
      </div>
    );
  }

  // =========================================================================
  // SENARYO 3: GENEL İLAN VERME KAPISI (HER İKİ SEÇENEK DE MEVCUT)
  // Kullanıcı kategoriyi henüz belirlememişse veya Ortaklık/Devir gibi her iki türe açık alandaysa
  // =========================================================================
  return (
    <div className="mx-auto max-w-[46rem] px-4 py-8 sm:py-12 animate-in fade-in duration-300">
      {/* 1. Üst Başlık ve Bilgilendirme */}
      <header className="mx-auto max-w-xl text-center mb-6 sm:mb-8">
        <Badge
          variant="outline"
          className="rounded-full px-3 py-1 text-[13px] font-semibold border-slate-200 dark:border-zinc-800"
        >
          İlan Verme Kapısı
        </Badge>
        <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1220] dark:text-foreground">
          Hesap Türünüzü Seçin
        </h1>
        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#64748B]">
          İlan yayınlamak ve doğrulanmış iletişim yürütebilmek için hesap tipinizi belirleyin.
        </p>

        {categoryTitle && (
          <div className="mt-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-zinc-300">
              Seçilen Kategori: <strong className="text-primary">{categoryTitle}</strong>
            </span>
          </div>
        )}

        {/* Hızlı Filtre Sekmesi (İkili veya Tekil İnceleme) */}
        <div className="mt-5 inline-flex p-1 bg-slate-100 dark:bg-zinc-800/80 rounded-xl border border-slate-200/60 dark:border-zinc-700/60">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
              activeTab === 'all'
                ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400'
            )}
          >
            İki Türü Gör
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('individual')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1',
              activeTab === 'individual'
                ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400'
            )}
          >
            <User className="w-3.5 h-3.5" />
            <span>Bireysel İlan</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('company')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1',
              activeTab === 'company'
                ? 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-slate-500 hover:text-slate-800 dark:text-zinc-400'
            )}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Kurumsal (İşveren ve Franchise)</span>
          </button>
        </div>
      </header>

      {/* 2. Kart Izgarası */}
      <div
        className={cn(
          'grid gap-4 lg:gap-5 auto-rows-fr',
          activeTab === 'all'
            ? 'grid-cols-1 md:grid-cols-2'
            : 'max-w-[26rem] mx-auto grid-cols-1'
        )}
      >
        {/* =========================================================================
            KART 1: BİREYSEL İLAN VEREN (#6366F1 / Indigo)
            ========================================================================= */}
        {(activeTab === 'all' || activeTab === 'individual') && (
          <div
            className={cn(
              'group relative flex flex-col justify-between text-left rounded-2xl p-5 sm:p-6',
              'border border-border/70 bg-gradient-to-b from-card to-card/70 backdrop-blur-sm',
              'transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-border dark:bg-card'
            )}
            style={{ borderColor: 'rgba(99, 102, 241, 0.25)' }}
          >
            <div>
              {/* Üst İkon Konteyneri */}
              <div
                className="flex items-center justify-center rounded-2xl w-fit p-1.5 mb-4"
                style={{ backgroundColor: 'rgba(99, 102, 241, 0.08)' }}
              >
                <span
                  className="flex items-center justify-center rounded-2xl text-white shadow-sm h-12 w-12"
                  style={{ backgroundColor: '#6366F1' }}
                >
                  <User className="h-6 w-6" strokeWidth={2} />
                </span>
              </div>

              {/* Başlık */}
              <h2 className="font-display font-bold tracking-tight text-[#0B1220] dark:text-foreground text-lg sm:text-[19px]">
                Bireysel İlan Veren
              </h2>

              {/* Açıklama */}
              <p className="mt-1 leading-relaxed text-[#64748B] text-xs sm:text-[13.5px]">
                Kişisel adınıza ortak arayın, dükkan ve işletmenizi devredin veya uzmanlık hizmeti sunun.
              </p>

              {/* 3 Adet Fayda / Yetki Maddesi */}
              <ul className="mt-5 space-y-3">
                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6366F1]" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug text-[#0B1220] dark:text-foreground text-[13px]">
                      Dükkan ve İşletme Devri
                    </p>
                    <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                      Kafe, restoran veya atölyenizi şahsi olarak devredin.
                    </p>
                  </div>
                </li>

                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6366F1]" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug text-[#0B1220] dark:text-foreground text-[13px]">
                      Girişim Ortaklığı
                    </p>
                    <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                      Sermaye veya teknik eş-kurucu ortak arayın.
                    </p>
                  </div>
                </li>

                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6366F1]" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug text-[#0B1220] dark:text-foreground text-[13px]">
                      Usta ve Kariyer Profili
                    </p>
                    <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                      Hizmet veren veya iş arayan profilinizi oluşturun.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Alt Buton Bölümü */}
            <div className="mt-6 pt-2 space-y-2">
              <Button
                className="w-full font-semibold shadow-xs h-11 rounded-xl text-sm flex items-center justify-center text-white transition-all hover:opacity-95"
                style={{ backgroundColor: '#6366F1' }}
                asChild
              >
                <Link href={individualRegisterHref}>
                  <span>Bireysel Ücretsiz Üye Ol</span>
                  <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs text-[#64748B] hover:text-[#0B1220] dark:hover:text-white"
                asChild
              >
                <Link href={loginHref}>
                  <span>Zaten hesabım var — Giriş Yap</span>
                </Link>
              </Button>
            </div>
          </div>
        )}

        {/* =========================================================================
            KART 2: KURUMSAL İLAN VEREN (#10B981 / Emerald Green)
            ========================================================================= */}
        {(activeTab === 'all' || activeTab === 'company') && (
          <div
            className={cn(
              'group relative flex flex-col justify-between text-left rounded-2xl p-5 sm:p-6',
              'border border-border/70 bg-gradient-to-b from-card to-card/70 backdrop-blur-sm',
              'transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-border dark:bg-card'
            )}
            style={{ borderColor: 'rgba(16, 185, 129, 0.25)' }}
          >
            <div>
              {/* Üst İkon Konteyneri */}
              <div
                className="flex items-center justify-center rounded-2xl w-fit p-1.5 mb-4"
                style={{ backgroundColor: 'rgba(16, 185, 129, 0.08)' }}
              >
                <span
                  className="flex items-center justify-center rounded-2xl text-white shadow-sm h-12 w-12"
                  style={{ backgroundColor: '#10B981' }}
                >
                  <Building2 className="h-6 w-6" strokeWidth={2} />
                </span>
              </div>

              {/* Başlık */}
              <h2 className="font-display font-bold tracking-tight text-[#0B1220] dark:text-foreground text-lg sm:text-[19px]">
                Kurumsal İlan Veren
              </h2>

              {/* Açıklama */}
              <p className="mt-1 leading-relaxed text-[#64748B] text-xs sm:text-[13.5px]">
                Franchise bayilik ağı yönetin, resmi kurumsal iş ilanları verin veya şirket hissesi devredin.
              </p>

              {/* 3 Adet Fayda / Yetki Maddesi */}
              <ul className="mt-5 space-y-3">
                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug text-[#0B1220] dark:text-foreground text-[13px]">
                      Franchise ve Bayilik Verme
                    </p>
                    <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                      Yeni şubeler açın, bayilik şartı ve konseptinizi duyurun.
                    </p>
                  </div>
                </li>

                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug text-[#0B1220] dark:text-foreground text-[13px]">
                      Resmi İşe Alım ve İstihdam
                    </p>
                    <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                      Şirketiniz adına resmi kariyer ilanları yayınlayın.
                    </p>
                  </div>
                </li>

                <li className="flex gap-2.5 items-start">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug text-[#0B1220] dark:text-foreground text-[13px]">
                      Şirket Hissesi ve Şube Yönetimi
                    </p>
                    <p className="mt-0.5 leading-relaxed text-[#64748B] text-xs">
                      Kurumsal şirket devirleri ve vitrin yönetin.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Alt Buton Bölümü */}
            <div className="mt-6 pt-2 space-y-2">
              <Button
                className="w-full font-semibold shadow-xs h-11 rounded-xl text-sm flex items-center justify-center text-white transition-all hover:opacity-95"
                style={{ backgroundColor: '#10B981' }}
                asChild
              >
                <Link href={companyRegisterHref}>
                  <span>Kurumsal Ücretsiz Kayıt Ol</span>
                  <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="w-full text-xs text-[#64748B] hover:text-[#0B1220] dark:hover:text-white"
                asChild
              >
                <Link href={corporateLoginHref}>
                  <span>Kurumsal Giriş Yap</span>
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* 3. İlan Kategorilerini İnceleme Seçeneği */}
      {onBrowseCategories && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onBrowseCategories}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Önce ilan kategorilerini ve adımlarını incelemek istiyorum →</span>
          </button>
        </div>
      )}

      {/* Alt Güvenlik ve Gizlilik Notu */}
      <p className="mt-8 text-center text-[13px] text-[#94A3B8]">
        İletişim bilgileriniz 6698 sayılı KVKK kapsamında gizli kalır. İlgilendiğiniz tarafla güvenli iletişim protokolüyle bağlantı kurarsınız.
      </p>
    </div>
  );
}
