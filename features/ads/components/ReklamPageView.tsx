'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Handshake,
  ImagePlus,
  Loader2,
  Mail,
  ShieldCheck,
  Store,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ADS_ROUTES,
  MARKET_AD_PRICE_LABEL,
  PARTNERSHIP_TYPE_LABELS,
} from '@/features/ads/constants/ad-inquiry.constants';
import { adsPublicApi } from '@/features/ads/lib/ad-inquiry-api';
import { uploadMarketAdMedia } from '@/features/ads/lib/upload-market-ad-media';
import { assertUploadImageSafe } from '@/features/listings/lib/image-safety';
import { PARTNERSHIP_TYPES, type PartnershipType } from '@/features/ads/types/ad-inquiry.types';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { AUTH_ROUTES, loginUrl } from '@/features/authentication/constants/routes';
import { cn } from '@/lib/utils';
import { CONTACT_EMAILS } from '@/features/shared/constants/contact';

type Tab = 'market_ad' | 'partnership';

const emptyMarket = {
  fullName: '',
  email: '',
  phone: '',
  company: '',
  title: '',
  description: '',
  imageUrl: '',
  linkUrl: '',
  ctaLabel: 'Fırsatı İncele',
};

const emptyPartnership = {
  fullName: '',
  email: '',
  phone: '',
  company: '',
  partnershipType: 'sponsorship' as PartnershipType,
  message: '',
};

const PORCELAIN_CARD_CLASS = cn(
  'overflow-hidden rounded-2xl',
  'bg-white dark:bg-zinc-900',
  'border border-slate-200/95 dark:border-zinc-800',
  'ring-1 ring-slate-900/[0.03] dark:ring-white/[0.04]',
  'shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_20px_-6px_rgba(15,23,42,0.09),0_18px_34px_-16px_rgba(15,23,42,0.08)]',
  'dark:shadow-[0_2px_6px_rgba(0,0,0,0.35),0_14px_28px_-10px_rgba(0,0,0,0.5)]',
);

const INPUT_CLASS =
  'h-9 min-h-[36px] rounded-xl border-slate-200/90 dark:border-zinc-800 bg-slate-50/60 focus-visible:bg-white focus-visible:border-amber-400 focus-visible:ring-amber-400/20 dark:bg-zinc-950/60 font-display text-[12.5px] font-medium tracking-[-0.01em] text-[#0F172A] dark:text-zinc-100 placeholder:font-normal placeholder:text-slate-400 shadow-none transition-colors';

const TEXTAREA_CLASS =
  'rounded-xl border-slate-200/90 dark:border-zinc-800 bg-slate-50/60 focus-visible:bg-white focus-visible:border-amber-400 focus-visible:ring-amber-400/20 dark:bg-zinc-950/60 font-display text-[12.5px] font-medium tracking-[-0.01em] text-[#0F172A] dark:text-zinc-100 placeholder:font-normal placeholder:text-slate-400 shadow-none transition-colors';

export function ReklamPageView() {
  const { user, isLoading: authLoading } = useAuth();
  const [tab, setTab] = useState<Tab>('market_ad');
  const [market, setMarket] = useState(emptyMarket);
  const [partnership, setPartnership] = useState(emptyPartnership);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [doneId, setDoneId] = useState<string | null>(null);
  const [publishedItemId, setPublishedItemId] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  async function handleImageSelect(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    if (!user) {
      toast.error('Görsel yüklemek için giriş yapmalısınız');
      window.location.assign(loginUrl(ADS_ROUTES.public));
      return;
    }
    setUploadingImage(true);
    try {
      await assertUploadImageSafe(file);
      const url = await uploadMarketAdMedia(user.id, file);
      setMarket((s) => ({ ...s, imageUrl: url }));
      toast.success('Görsel yüklendi');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Görsel yüklenemedi');
    } finally {
      setUploadingImage(false);
      if (imageInputRef.current) imageInputRef.current.value = '';
    }
  }

  async function submitMarket(e: React.FormEvent) {
    e.preventDefault();
    if (authLoading) return;
    if (!user) {
      toast.error('Ödeme için giriş yapmalısınız');
      window.location.assign(loginUrl(ADS_ROUTES.public));
      return;
    }

    setSubmitting(true);
    try {
      const { checkout } = await adsPublicApi.checkoutMarketAd({
        fullName: market.fullName,
        email: market.email,
        phone: market.phone || undefined,
        company: market.company || undefined,
        title: market.title,
        description: market.description || undefined,
        imageUrl: market.imageUrl || undefined,
        linkUrl: market.linkUrl || undefined,
        ctaLabel: market.ctaLabel || undefined,
      });

      if (checkout.mode === 'redirect') {
        toast.message('Ödeme sayfasına yönlendiriliyorsunuz…');
        window.location.assign(checkout.checkoutUrl);
        return;
      }

      setPublishedItemId(checkout.marketItem.id);
      setDoneId(checkout.inquiryId);
      setMarket(emptyMarket);
      toast.success('Ödeme alındı — reklamınız yayınlandı');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Ödeme başlatılamadı';
      if (/oturum|unauth|401|giriş/i.test(msg)) {
        toast.error('Ödeme için giriş yapmalısınız');
        window.location.assign(loginUrl(ADS_ROUTES.public));
        return;
      }
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function submitPartnership(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { inquiry } = await adsPublicApi.submit({
        kind: 'partnership',
        fullName: partnership.fullName,
        email: partnership.email,
        phone: partnership.phone || undefined,
        company: partnership.company || undefined,
        partnershipType: partnership.partnershipType,
        message: partnership.message,
      });
      setPublishedItemId(null);
      setDoneId(inquiry.id);
      setPartnership(emptyPartnership);
      toast.success('İş birliği talebiniz alındı');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gönderilemedi');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="gc-header-offset min-h-[100svh] flex flex-col justify-center min-w-0 overflow-x-clip bg-slate-100/45 dark:bg-background">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-3 pb-8 sm:px-5 lg:px-6">
        {doneId ? (
          <div className={cn(PORCELAIN_CARD_CLASS, 'mx-auto max-w-lg')}>
            <div className="px-6 pt-8 pb-6 text-center bg-gradient-to-b from-amber-50/40 via-white to-white dark:from-amber-500/[0.06] dark:via-zinc-900 dark:to-zinc-900">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-6 w-6" aria-hidden />
              </div>
              <h1 className="mt-4 font-display text-xl font-semibold tracking-[-0.015em] text-[#0F172A] dark:text-zinc-100">
                {publishedItemId ? 'İlanınız Yayına Alındı' : 'Talebiniz Alındı'}
              </h1>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-600 dark:text-zinc-400">
                {publishedItemId
                  ? 'Ödemeniz başarıyla doğrulandı. Fırsat kartınız Girişimbee Market vitrininde yayında.'
                  : `Yönetim ekibimiz talebinizi inceleyecek ve sizinle ${CONTACT_EMAILS.ads} üzerinden iletişime geçecektir.`}
              </p>
            </div>

            <div className="h-px mx-5 bg-slate-200/90 dark:bg-zinc-700/80" aria-hidden="true" />

            <div className="p-5 flex flex-wrap items-center justify-center gap-2.5">
              {publishedItemId ? (
                <Link href={`/market/${publishedItemId}`} className="group">
                  <div className="gc-incele-hover-pulse rounded-xl bg-amber-50/95 group-hover:bg-amber-500 border border-amber-200/80 group-hover:border-amber-500 py-2.5 px-4 flex items-center gap-1.5 transition-colors duration-200">
                    <span className="font-display text-[12.5px] font-semibold text-amber-950 group-hover:text-slate-950">
                      Kartı Görüntüle
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-amber-950 group-hover:text-slate-950" aria-hidden />
                  </div>
                </Link>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-xl font-display text-[12.5px]"
                  onClick={() => setDoneId(null)}
                >
                  Yeni Başvuru
                </Button>
              )}
              <Button asChild variant="outline" className="rounded-xl font-display text-[12.5px]">
                <Link href={ADS_ROUTES.market}>
                  Market Vitrinine Git
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row lg:items-start gap-4 xl:gap-5">
            {/* SOL PORSELEN KONTROL KARTI — Tüm İlan, Market ve Trend Sayfalarıyla Aynı Mimari */}
            <aside className="w-full lg:w-[272px] shrink-0 font-display lg:sticky lg:top-[calc(var(--gc-header-height)+12px)]">
              <div className={cn(PORCELAIN_CARD_CLASS, 'flex flex-col')}>
                {/* Üst Başlık Bloğu */}
                <div className="px-4 pt-3.5 pb-3 bg-gradient-to-b from-amber-50/40 via-white to-white dark:from-amber-500/[0.06] dark:via-zinc-900 dark:to-zinc-900">
                  <Link
                    href={ADS_ROUTES.market}
                    className="mb-1.5 inline-flex items-center gap-1 font-display text-[10.5px] font-semibold text-slate-500 hover:text-amber-700 dark:text-zinc-400 dark:hover:text-amber-400 transition-colors"
                  >
                    <ArrowLeft className="h-3 w-3" />
                    <span>Girişimbee Market</span>
                  </Link>
                  <h1 className="font-display text-[15px] font-semibold tracking-[-0.015em] leading-[1.3] text-[#0F172A] dark:text-zinc-100">
                    Çözümünü Yayınla
                  </h1>
                  <p className="mt-1 text-[11.5px] leading-[1.45] text-slate-500 dark:text-zinc-400">
                    Market vitrininde sponsorlu öne çıkın veya kurumsal iş birliği başlatın.
                  </p>
                </div>

                {/* Girişimbee Ayrım Çizgisi */}
                <div className="h-px mx-3.5 bg-slate-200/90 dark:bg-zinc-700/80 shrink-0" aria-hidden="true" />

                {/* İlan ve Talep Türü Seçicileri */}
                <div className="p-3.5 flex flex-col gap-2">
                  <span className="block font-display text-[10.5px] font-semibold tracking-[0.01em] text-slate-500 dark:text-zinc-400">
                    İlan ve Talep Türü
                  </span>

                  <TabButton
                    active={tab === 'market_ad'}
                    onClick={() => setTab('market_ad')}
                    icon={Store}
                    title="Sponsorlu Fırsat / Reklam"
                    subtitle={`${MARKET_AD_PRICE_LABEL} · Vitrinde anında canlı`}
                  />

                  <TabButton
                    active={tab === 'partnership'}
                    onClick={() => setTab('partnership')}
                    icon={Handshake}
                    title="Kurumsal Çözüm ve İş Birliği"
                    subtitle="Dijital araç, hizmet ve sponsorluk"
                  />
                </div>

                {/* Girişimbee Ayrım Çizgisi */}
                <div className="h-px mx-3.5 bg-slate-200/90 dark:bg-zinc-700/80 shrink-0" aria-hidden="true" />

                {/* Seçili Tür Özeti */}
                <div className="px-4 py-3 space-y-2">
                  {(tab === 'market_ad'
                    ? [
                        `${MARKET_AD_PRICE_LABEL} sabit yayın ücreti`,
                        'Ana sayfa ve Market vitrininde görünüm',
                        'Güvenli ödeme sonrası anında yayında',
                      ]
                    : [
                        'Özel kurumsal çözüm ve sponsorluk',
                        'Karar verici ekip tarafından inceleme',
                        `${CONTACT_EMAILS.ads} üzerinden doğrudan dönüş`,
                      ]
                  ).map((point) => (
                    <div
                      key={point}
                      className="flex items-start gap-2 text-[11.5px] leading-[1.4] text-slate-600 dark:text-zinc-400"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400">
                        <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                      </span>
                      <span>{point}</span>
                    </div>
                  ))}
                </div>

                {/* Girişimbee Ayrım Çizgisi */}
                <div className="h-px mx-3.5 bg-slate-200/90 dark:bg-zinc-700/80 shrink-0" aria-hidden="true" />

                {/* Alt Kehribar Aksiyon Şeridi */}
                <div className="p-3.5 pt-3">
                  <Link href={ADS_ROUTES.market} className="group block w-full">
                    <div className="gc-incele-hover-pulse w-full rounded-xl bg-amber-50/95 group-hover:bg-amber-500 dark:bg-amber-500/15 dark:group-hover:bg-amber-500 border border-amber-200/80 group-hover:border-amber-500 dark:border-amber-500/25 py-2.5 px-3 flex items-center justify-center gap-1.5 transition-colors duration-200">
                      <Store className="h-3.5 w-3.5 text-amber-950 group-hover:text-slate-950 dark:text-amber-300 dark:group-hover:text-slate-950 transition-colors" />
                      <span className="font-display text-[12.5px] font-semibold tracking-[0.02em] text-amber-950 group-hover:text-slate-950 dark:text-amber-300 dark:group-hover:text-slate-950 transition-colors duration-200">
                        Market Vitrinini İncele
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            </aside>

            {/* SOL KART İLE FORM ALANI ARASI DİKEY GİRİŞİMBEE AYRIM ÇİZGİSİ */}
            <div
              className="hidden lg:block w-px self-stretch my-3 bg-slate-200/90 dark:bg-zinc-800 shrink-0"
              aria-hidden="true"
            />

            {/* SAĞ EDİTORYAL FORM VE CANLI ÖNİZLEME ALANI */}
            <div className="min-w-0 flex-1">
              {tab === 'market_ad' ? (
                <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
                  {/* ANA PORSELEN FORM KARTI */}
                  <form
                    onSubmit={(e) => void submitMarket(e)}
                    className={cn(PORCELAIN_CARD_CLASS, 'flex flex-col')}
                  >
                    {/* Form Başlığı */}
                    <div className="px-5 pt-4 pb-3.5 sm:px-6 bg-gradient-to-b from-amber-50/35 via-white to-white dark:from-amber-500/[0.05] dark:via-zinc-900 dark:to-zinc-900">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="block font-display text-[10.5px] font-semibold tracking-[0.04em] text-amber-700/90 dark:text-amber-400/90">
                            GİRİŞİMBEE MARKET · SPONSORLU VİTRİN
                          </span>
                          <h2 className="mt-1 font-display text-[18px] sm:text-[19px] font-semibold tracking-[-0.015em] text-[#0F172A] dark:text-zinc-100">
                            Sponsorlu Fırsat / Reklam İlanı
                          </h2>
                        </div>
                        <span className="inline-flex items-center rounded-xl border border-amber-300/80 bg-amber-50/90 dark:border-amber-500/30 dark:bg-amber-500/15 px-3 py-1.5 font-display text-[12px] font-semibold text-amber-950 dark:text-amber-300">
                          {MARKET_AD_PRICE_LABEL} · Anında Canlı
                        </span>
                      </div>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600 dark:text-zinc-400">
                        Girişimbee Market ana sayfa vitrininde ve katalogda öne çıkacak fırsat kartınızı oluşturun.{' '}
                        <strong className="font-semibold text-amber-700 dark:text-amber-400">{MARKET_AD_PRICE_LABEL}</strong> güvenli ödeme sonrası kartınız hemen yayına alınır.
                      </p>

                      {!user && !authLoading ? (
                        <div className="mt-3 flex items-center gap-2 rounded-xl border border-amber-300/70 bg-amber-50/80 dark:border-amber-500/30 dark:bg-amber-500/10 px-3.5 py-2 text-[12px] font-medium text-amber-950 dark:text-amber-200">
                          <ShieldCheck className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                          <span>
                            Ödeme ve yayın için{' '}
                            <Link href={loginUrl(ADS_ROUTES.public)} className="font-semibold underline underline-offset-2 hover:text-amber-700">
                              giriş yapın
                            </Link>
                            {' '}veya{' '}
                            <Link href={AUTH_ROUTES.register} className="font-semibold underline underline-offset-2 hover:text-amber-700">
                              ücretsiz kayıt olun
                            </Link>
                            .
                          </span>
                        </div>
                      ) : null}
                    </div>

                    <div className="h-px mx-5 sm:mx-6 bg-slate-200/90 dark:bg-zinc-700/80" aria-hidden="true" />

                    {/* Form Alanları */}
                    <div className="p-5 sm:p-6 space-y-5">
                      <ContactFields
                        values={market}
                        onChange={(patch) => setMarket((s) => ({ ...s, ...patch }))}
                      />

                      <div className="h-px bg-slate-200/75 dark:bg-zinc-800" aria-hidden="true" />

                      <div className="grid gap-3.5 sm:grid-cols-2">
                        <Field label="Reklam başlığı *" htmlFor="ad-title">
                          <Input
                            id="ad-title"
                            required
                            maxLength={120}
                            value={market.title}
                            onChange={(e) => setMarket((s) => ({ ...s, title: e.target.value }))}
                            placeholder="Örn. KOBİ ve Girişimler İçin Bulut Ön Muhasebe Paketi"
                            className={INPUT_CLASS}
                          />
                        </Field>
                        <Field label="Buton (CTA) metni" htmlFor="ad-cta">
                          <Input
                            id="ad-cta"
                            maxLength={40}
                            value={market.ctaLabel}
                            onChange={(e) => setMarket((s) => ({ ...s, ctaLabel: e.target.value }))}
                            placeholder="Fırsatı İncele"
                            className={INPUT_CLASS}
                          />
                        </Field>
                      </div>

                      <Field label="Kısa açıklama" htmlFor="ad-desc">
                        <Textarea
                          id="ad-desc"
                          rows={3}
                          maxLength={500}
                          value={market.description}
                          onChange={(e) => setMarket((s) => ({ ...s, description: e.target.value }))}
                          placeholder="Kart üzerinde görünecek 1–2 cümlelik net değer önerisi..."
                          className={TEXTAREA_CLASS}
                        />
                      </Field>

                      <div className="grid gap-3.5 sm:grid-cols-2 items-start">
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="ad-image-file"
                            className="block font-display text-[11px] font-semibold tracking-[0.01em] text-slate-600 dark:text-zinc-400"
                          >
                            Reklam görseli
                          </Label>
                          <input
                            ref={imageInputRef}
                            id="ad-image-file"
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="sr-only"
                            disabled={uploadingImage || submitting}
                            onChange={(e) => void handleImageSelect(e.target.files)}
                          />
                          {market.imageUrl ? (
                            <div className="relative overflow-hidden rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-slate-100">
                              <div className="relative aspect-[16/10] w-full">
                                <Image
                                  src={market.imageUrl}
                                  alt="Reklam görseli önizleme"
                                  fill
                                  className="object-cover"
                                  sizes="(max-width: 768px) 100vw, 360px"
                                  unoptimized
                                />
                              </div>
                              <div className="absolute right-2 top-2 flex gap-1.5">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  className="h-7 rounded-lg bg-white/95 text-[11px] font-display shadow-sm"
                                  disabled={uploadingImage}
                                  onClick={() => imageInputRef.current?.click()}
                                >
                                  Değiştir
                                </Button>
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="secondary"
                                  className="h-7 w-7 rounded-lg bg-white/95 shadow-sm"
                                  disabled={uploadingImage}
                                  onClick={() => setMarket((s) => ({ ...s, imageUrl: '' }))}
                                  aria-label="Görseli kaldır"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={uploadingImage || submitting}
                              onClick={() => {
                                if (!user) {
                                  toast.error('Görsel yüklemek için giriş yapmalısınız');
                                  window.location.assign(loginUrl(ADS_ROUTES.public));
                                  return;
                                }
                                imageInputRef.current?.click();
                              }}
                              onDragOver={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                              onDrop={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                void handleImageSelect(e.dataTransfer.files);
                              }}
                              className={cn(
                                'flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300/90 dark:border-zinc-700',
                                'bg-slate-50/70 dark:bg-zinc-950/60 px-4 py-5 text-center transition-colors cursor-pointer',
                                'hover:border-amber-400 hover:bg-amber-50/40 dark:hover:bg-amber-500/10',
                                'disabled:pointer-events-none disabled:opacity-60',
                              )}
                            >
                              {uploadingImage ? (
                                <Loader2 className="h-6 w-6 animate-spin text-amber-600" aria-hidden />
                              ) : (
                                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400">
                                  <ImagePlus className="h-4.5 w-4.5" aria-hidden />
                                </span>
                              )}
                              <span className="font-display text-[12px] font-semibold text-[#0F172A] dark:text-zinc-100">
                                {uploadingImage ? 'Yükleniyor…' : 'Görsel seç veya sürükle'}
                              </span>
                              <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                                JPEG, PNG, WebP · maks. 5 MB · 16:10
                              </span>
                            </button>
                          )}
                        </div>

                        <Field label="Hedef bağlantı (URL)" htmlFor="ad-link">
                          <Input
                            id="ad-link"
                            value={market.linkUrl}
                            onChange={(e) => setMarket((s) => ({ ...s, linkUrl: e.target.value }))}
                            placeholder="https://... veya /sayfa"
                            className={INPUT_CLASS}
                          />
                          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-zinc-400">
                            Boş bırakırsanız kullanıcılar Girişimbee Market içindeki özel fırsat detay sayfasına yönlendirilir.
                          </p>
                        </Field>
                      </div>
                    </div>

                    <div className="h-px mx-5 sm:mx-6 bg-slate-200/90 dark:bg-zinc-700/80" aria-hidden="true" />

                    {/* Alt Ödeme ve Yayın Şeridi */}
                    <div className="px-5 py-4 sm:px-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-slate-50/40 dark:bg-zinc-950/30">
                      <p className="text-[12px] text-slate-600 dark:text-zinc-400">
                        Güvenli ödeme sonrası kartınız <strong className="font-semibold text-[#0F172A] dark:text-zinc-200">Girişimbee Market</strong> vitrininde anında yayınlanır.
                      </p>
                      <button
                        type="submit"
                        disabled={submitting || authLoading || uploadingImage}
                        className="gc-incele-hover-pulse inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 border border-amber-500 px-5 py-2.5 font-display text-[13px] font-semibold text-slate-950 shadow-sm transition-colors cursor-pointer"
                      >
                        <span>{submitting ? 'Ödeme hazırlanıyor…' : `Öde ve Yayınla · ${MARKET_AD_PRICE_LABEL}`}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    </div>
                  </form>

                  {/* SAĞ CANLI MARKET KART ÖNİZLEMESİ */}
                  <div className="hidden xl:flex flex-col gap-2.5 sticky top-[calc(var(--gc-header-height)+12px)]">
                    <span className="font-display text-[10.5px] font-semibold tracking-[0.04em] text-slate-500 dark:text-zinc-400 pl-1">
                      CANLI MARKET KART ÖNİZLEMESİ
                    </span>
                    <article className={cn(PORCELAIN_CARD_CLASS, 'group flex flex-col')}>
                      <div className="p-2.5 bg-white dark:bg-zinc-900">
                        <div className="relative h-[164px] w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-zinc-800 ring-1 ring-slate-900/[0.04] dark:ring-white/[0.06]">
                          {market.imageUrl ? (
                            <Image
                              src={market.imageUrl}
                              alt="Canlı kart önizlemesi"
                              fill
                              className="object-cover object-center"
                              sizes="320px"
                              unoptimized
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-slate-400">
                              <Store className="h-7 w-7 opacity-35" />
                              <span className="font-display text-[11px] font-medium">
                                16:10 Vitrin Görseli
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="h-px mx-3 bg-slate-200/90 dark:bg-zinc-700/80 shrink-0" aria-hidden="true" />

                      <div className="flex flex-1 flex-col justify-between px-4 pt-3 pb-3.5 bg-gradient-to-b from-amber-50/25 via-white to-white dark:from-amber-500/[0.04] dark:via-zinc-900 dark:to-zinc-900">
                        <div className="min-w-0">
                          <span className="block font-display text-[10.5px] font-semibold tracking-[0.04em] text-amber-700/90 dark:text-amber-400/90 truncate">
                            {market.company.trim() || 'Girişimbee Market · Seçili Fırsat'}
                          </span>
                          <h3 className="mt-1.5 font-display text-[15.5px] font-semibold tracking-[-0.015em] leading-[1.3] text-[#0F172A] dark:text-zinc-100 line-clamp-2 min-h-[2.6em]">
                            {market.title.trim() || 'Fırsat veya Çözüm Başlığınız Burada Görünür'}
                          </h3>
                          <p className="mt-1.5 text-[12.5px] leading-[1.5] text-slate-600 dark:text-zinc-400 line-clamp-3 min-h-[4.5em]">
                            {market.description.trim()
                              || 'Kart açıklaması burada yer alır. Hedef kitlenize sunduğunuz net avantajı 1–2 cümlede özetleyin.'}
                          </p>
                        </div>

                        <div className="mt-3 w-full rounded-xl bg-amber-50/95 border border-amber-200/80 dark:bg-amber-500/15 dark:border-amber-500/25 py-2.5 px-3.5 flex items-center justify-center">
                          <span className="font-display text-[13px] font-semibold tracking-[0.02em] text-amber-950 dark:text-amber-300">
                            {market.ctaLabel.trim() || 'Fırsatı İncele'}
                          </span>
                        </div>
                      </div>
                    </article>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
                  {/* KURUMSAL İŞ BİRLİĞİ PORSELEN FORM KARTI */}
                  <form
                    onSubmit={(e) => void submitPartnership(e)}
                    className={cn(PORCELAIN_CARD_CLASS, 'flex flex-col')}
                  >
                    <div className="px-5 pt-4 pb-3.5 sm:px-6 bg-gradient-to-b from-amber-50/35 via-white to-white dark:from-amber-500/[0.05] dark:via-zinc-900 dark:to-zinc-900">
                      <span className="block font-display text-[10.5px] font-semibold tracking-[0.04em] text-amber-700/90 dark:text-amber-400/90">
                        KURUMSAL ÇÖZÜM VE STRATEJİK ORTAKLIK
                      </span>
                      <h2 className="mt-1 font-display text-[18px] sm:text-[19px] font-semibold tracking-[-0.015em] text-[#0F172A] dark:text-zinc-100">
                        Özel İş Birliği Talebi
                      </h2>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600 dark:text-zinc-400">
                        Farklı reklam paketi, sponsorluk, dijital çözüm entegrasyonu veya uzun soluklu iş birliği için firma bilgilerinizi ve talebinizi iletin.
                      </p>
                    </div>

                    <div className="h-px mx-5 sm:mx-6 bg-slate-200/90 dark:bg-zinc-700/80" aria-hidden="true" />

                    <div className="p-5 sm:p-6 space-y-5">
                      <ContactFields
                        values={partnership}
                        onChange={(patch) => setPartnership((s) => ({ ...s, ...patch }))}
                      />

                      <div className="h-px bg-slate-200/75 dark:bg-zinc-800" aria-hidden="true" />

                      <Field label="İş birliği türü *" htmlFor="p-type">
                        <Select
                          value={partnership.partnershipType}
                          onValueChange={(v) =>
                            setPartnership((s) => ({
                              ...s,
                              partnershipType: v as PartnershipType,
                            }))
                          }
                        >
                          <SelectTrigger id="p-type" className={INPUT_CLASS}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="font-display">
                            {PARTNERSHIP_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {PARTNERSHIP_TYPE_LABELS[type]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>

                      <Field label="Talebiniz *" htmlFor="p-message">
                        <Textarea
                          id="p-message"
                          required
                          rows={5}
                          minLength={20}
                          maxLength={2000}
                          value={partnership.message}
                          onChange={(e) =>
                            setPartnership((s) => ({ ...s, message: e.target.value }))
                          }
                          placeholder="Ne tür bir reklam, dijital çözüm veya iş birliği düşünüyorsunuz? Hedef kitle, süre ve kapsam detaylarını paylaşabilirsiniz…"
                          className={TEXTAREA_CLASS}
                        />
                      </Field>
                    </div>

                    <div className="h-px mx-5 sm:mx-6 bg-slate-200/90 dark:bg-zinc-700/80" aria-hidden="true" />

                    <div className="px-5 py-4 sm:px-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-slate-50/40 dark:bg-zinc-950/30">
                      <p className="text-[12px] text-slate-600 dark:text-zinc-400">
                        Talebiniz doğrudan iş geliştirme ekibimize iletilir.
                      </p>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="gc-incele-hover-pulse inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 border border-amber-500 px-5 py-2.5 font-display text-[13px] font-semibold text-slate-950 shadow-sm transition-colors cursor-pointer"
                      >
                        <span>{submitting ? 'Gönderiliyor…' : 'Talebi Gönder'}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    </div>
                  </form>

                  {/* SAĞ İLETİŞİM VE SÜREÇ KARTI */}
                  <div className="hidden xl:flex flex-col gap-2.5 sticky top-[calc(var(--gc-header-height)+12px)]">
                    <span className="font-display text-[10.5px] font-semibold tracking-[0.04em] text-slate-500 dark:text-zinc-400 pl-1">
                      İŞ BİRLİĞİ SÜRECİ
                    </span>
                    <div className={cn(PORCELAIN_CARD_CLASS, 'flex flex-col')}>
                      <div className="px-4 pt-4 pb-3 bg-gradient-to-b from-amber-50/35 via-white to-white dark:from-amber-500/[0.05] dark:via-zinc-900 dark:to-zinc-900">
                        <h3 className="font-display text-[14.5px] font-semibold text-[#0F172A] dark:text-zinc-100">
                          Doğrudan Kurumsal İletişim
                        </h3>
                        <p className="mt-1 text-[12px] leading-relaxed text-slate-600 dark:text-zinc-400">
                          Başvurunuz incelendikten sonra hedef kitlenize en uygun görünürlük planı birlikte netleştirilir.
                        </p>
                      </div>

                      <div className="h-px mx-4 bg-slate-200/90 dark:bg-zinc-700/80" aria-hidden="true" />

                      <div className="p-4 space-y-3 text-[12px] text-slate-600 dark:text-zinc-400">
                        <div className="flex items-start gap-2.5">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/15 font-display text-[11px] font-bold text-amber-800 dark:text-amber-300">
                            1
                          </span>
                          <span>Talep ve kapsam bilgileri ekibimize ulaşır.</span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/15 font-display text-[11px] font-bold text-amber-800 dark:text-amber-300">
                            2
                          </span>
                          <span>24 saat içinde özel teklif ve takvim paylaşılır.</span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/15 font-display text-[11px] font-bold text-amber-800 dark:text-amber-300">
                            3
                          </span>
                          <span>Onay sonrası Girişimbee vitrininde canlıya alınır.</span>
                        </div>
                      </div>

                      <div className="h-px mx-4 bg-slate-200/90 dark:bg-zinc-700/80" aria-hidden="true" />

                      <div className="p-4 flex items-center gap-2 text-[12px] font-medium text-slate-700 dark:text-zinc-300">
                        <Mail className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                        <a
                          href={`mailto:${CONTACT_EMAILS.ads}`}
                          className="font-display font-semibold hover:text-amber-700 dark:hover:text-amber-400 transition-colors"
                        >
                          {CONTACT_EMAILS.ads}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  title,
  subtitle,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Store;
  title: string;
  subtitle: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full rounded-xl border px-3 py-2.5 text-left transition-all duration-200 cursor-pointer',
        active
          ? 'border-amber-400/90 bg-amber-50/75 dark:border-amber-500/70 dark:bg-amber-500/15 ring-1 ring-amber-400/30'
          : 'border-slate-200/90 dark:border-zinc-800 bg-slate-50/60 hover:bg-white hover:border-amber-400/60 dark:bg-zinc-950/60 dark:hover:border-zinc-700',
      )}
    >
      <span className="flex items-start gap-2.5">
        <span
          className={cn(
            'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors',
            active
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-200/70 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400',
          )}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              'block font-display text-[12.5px] font-semibold leading-snug',
              active ? 'text-[#0F172A] dark:text-white' : 'text-slate-700 dark:text-zinc-200',
            )}
          >
            {title}
          </span>
          <span className="mt-0.5 block text-[11px] leading-snug text-slate-500 dark:text-zinc-400">
            {subtitle}
          </span>
        </span>
      </span>
    </button>
  );
}

function ContactFields({
  values,
  onChange,
}: {
  values: { fullName: string; email: string; phone: string; company: string };
  onChange: (patch: Partial<typeof values>) => void;
}) {
  return (
    <div className="grid gap-3.5 sm:grid-cols-2">
      <Field label="Ad soyad *" htmlFor="c-name">
        <Input
          id="c-name"
          required
          value={values.fullName}
          onChange={(e) => onChange({ fullName: e.target.value })}
          placeholder="Adınız ve soyadınız"
          className={INPUT_CLASS}
        />
      </Field>
      <Field label="E-posta *" htmlFor="c-email">
        <Input
          id="c-email"
          type="email"
          required
          value={values.email}
          onChange={(e) => onChange({ email: e.target.value })}
          placeholder="ornek@firma.com"
          className={INPUT_CLASS}
        />
      </Field>
      <Field label="Telefon" htmlFor="c-phone">
        <Input
          id="c-phone"
          value={values.phone}
          onChange={(e) => onChange({ phone: e.target.value })}
          placeholder="05xx xxx xx xx"
          className={INPUT_CLASS}
        />
      </Field>
      <Field label="Firma / Marka" htmlFor="c-company">
        <Input
          id="c-company"
          value={values.company}
          onChange={(e) => onChange({ company: e.target.value })}
          placeholder="Firma veya girişim adı"
          className={INPUT_CLASS}
        />
      </Field>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <Label
        htmlFor={htmlFor}
        className="block font-display text-[11px] font-semibold tracking-[0.01em] text-slate-600 dark:text-zinc-400"
      >
        {label}
      </Label>
      {children}
    </div>
  );
}
