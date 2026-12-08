'use client';

import React from 'react';
import Image from 'next/image';
import {
  Rocket,
  ShieldCheck,
  MapPin,
  TrendingUp,
  Percent,
  Coins,
  Users,
  Target,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  PieChart,
  FileText,
  ExternalLink,
  Layers,
  Building2,
  Calendar,
  Eye,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DirectContactDialog } from '@/components/girisimco/listing/direct-contact-dialog';
import { ListingOwnerPackagePanel } from '@/components/girisimco/listing/listing-owner-package-panel';
import { ListingOwnerActionsBar } from '@/components/girisimco/listing/listing-owner-actions-bar';
import { ListingRichText } from '@/components/girisimco/listing/listing-rich-text';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import type { ListingDetail } from '@/features/listings';
import type { InvestmentCardData } from '@/features/investments/lib/investment-card';
import { cn } from '@/lib/utils';

interface InvestmentSeekingProfilePreviewProps {
  investment?: InvestmentCardData;
  listing: ListingDetail;
  className?: string;
}

const theme = {
  cardBorder: 'border-emerald-200/90 dark:border-emerald-800/40',
  cardGlow: 'shadow-[0_2px_12px_-4px_rgba(5,150,105,0.12)]',
  headerText: 'text-emerald-700 dark:text-emerald-400',
  iconBg: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  numNode: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 font-bold',
  ctaBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm font-bold',
};

function toDisplay(val: unknown, fallback = ''): string {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') return val.trim() || fallback;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (Array.isArray(val)) {
    const joined = val
      .filter(Boolean)
      .map((item) => (typeof item === 'object' ? JSON.stringify(item) : String(item)))
      .join(', ');
    return joined || fallback;
  }
  return String(val);
}

export function InvestmentSeekingProfilePreview({
  investment,
  listing,
  className,
}: InvestmentSeekingProfilePreviewProps) {
  const { user } = useAuth();
  const [contactDialogOpen, setContactDialogOpen] = React.useState(false);
  const [isPulsing, setIsPulsing] = React.useState(true);

  const isOwner = Boolean(user?.id && listing.ownerUserId && user.id === listing.ownerUserId);
  const coverUrl = listing.gallery[0]?.imageUrl ?? null;
  const cf = (listing as unknown as { customFields?: Record<string, unknown> }).customFields ?? {};

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setIsPulsing(false);
    }, 4500);
    return () => clearTimeout(timer);
  }, []);

  // Temel Kimlik Değerleri
  const startupName =
    investment?.startupName ||
    toDisplay(cf.businessName) ||
    listing.title ||
    'Girişim';
  const sector =
    investment?.sector ||
    toDisplay(cf.sector) ||
    toDisplay(listing.industry) ||
    'Teknoloji ve SaaS';
  const stage =
    investment?.stage ||
    toDisplay(cf.stage) ||
    toDisplay(cf.investmentStage) ||
    'Erken Aşama (Seed)';
  const productStatus =
    investment?.productStatus ||
    toDisplay(cf.productStatus) ||
    'Canlı Ürün / Pazarda Aktif';
  const location =
    investment?.city ||
    [listing.city, listing.district].filter(Boolean).join(', ') ||
    'İstanbul';

  // Finansal Değerler
  const fundingAmount =
    investment?.fundingAmount ||
    toDisplay(cf.investmentAmount) ||
    '2.500.000 TL';
  const equityOffered =
    investment?.equityOffered ||
    toDisplay(cf.equityOffered) ||
    toDisplay(cf.shareOffered) ||
    '%10';
  const valuation =
    investment?.valuation ||
    toDisplay(cf.valuation);

  // Problem & Çözüm
  const problem =
    investment?.problem ||
    toDisplay(cf.problem) ||
    'Sektördeki geleneksel operasyonel süreçlerin yarattığı yüksek maliyet ve verimsizlik.';
  const solution =
    investment?.solution ||
    toDisplay(cf.solution) ||
    'Yapay zekâ ve otomasyon destekli yeni nesil ölçeklenebilir dijital altyapı.';
  const differentiation =
    investment?.differentiation ||
    toDisplay(cf.differentiation);

  // Çekiş / Büyüme Metrikleri
  const mrr =
    toDisplay(cf.mrr) ||
    toDisplay(cf.currentMRR) ||
    toDisplay(cf.monthlyRevenue);
  const customerCount =
    toDisplay(cf.activeCustomers) ||
    toDisplay(cf.customerCount) ||
    toDisplay(cf.totalCustomers);
  const growthRate =
    toDisplay(cf.growthRate) ||
    toDisplay(cf.monthlyGrowth);

  // Fon Kullanımı
  const useOfFunds = investment?.useOfFunds || toDisplay(cf.useOfFunds);
  const useOfFundsDetail = investment?.useOfFundsDetail || toDisplay(cf.useOfFundsDetail);

  // Ekip
  const teamLabel =
    investment?.team ||
    toDisplay(cf.teamSize) ||
    [toDisplay(cf.founderCount, '2 Kurucu'), toDisplay(cf.teamSize, '5 Kişilik Ekip')]
      .filter(Boolean)
      .join(' · ');

  // Özet
  const summaryText =
    investment?.summary ||
    listing.longDescription ||
    listing.shortDescription ||
    `${startupName}, ${location} merkezli, ${sector} alanında yenilikçi çözümler sunan erken aşama bir girişimdir. Hedeflenen tohum yatırımla ürün geliştirme ve pazar genişlemesi amaçlanmaktadır.`;

  const handleContactClick = () => {
    setIsPulsing(false);
    setContactDialogOpen(true);
  };

  return (
    <div className={cn('w-full flex-1 min-h-0 flex flex-col gap-4', className)}>
      {listing.listingId && isOwner ? (
        <div className="shrink-0">
          <ListingOwnerActionsBar listingId={listing.listingId} title={startupName} />
        </div>
      ) : null}

      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)] 2xl:grid-cols-[320px_minmax(0,1fr)] gap-5">
        {/* SOL SÜTUN - AYRIK 300PX STICKY ASIDE */}
        <aside className="space-y-3.5 sm:space-y-4 pb-4 border-b-2 border-emerald-300/85 dark:border-emerald-700/70 lg:pb-0 lg:border-b-0 lg:border-r-2 lg:pr-5 lg:h-full lg:overflow-y-auto [scrollbar-width:thin]">
          {/* 1. KART: Başlık, Görsel & Konum */}
          <div
            className={cn(
              'rounded-2xl border bg-white dark:bg-card p-4 sm:p-5',
              theme.cardBorder,
              theme.cardGlow,
            )}
          >
            {coverUrl ? (
              <div className="relative w-full h-32 rounded-xl overflow-hidden mb-3.5 border border-slate-200/80 dark:border-border bg-slate-100 dark:bg-muted">
                <Image
                  src={coverUrl}
                  alt={startupName}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 300px"
                  priority
                />
              </div>
            ) : (
              <div className="w-full h-24 rounded-xl mb-3.5 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20 border border-emerald-100 dark:border-emerald-900/40 flex items-center justify-center">
                <div className="p-3 rounded-2xl bg-emerald-600/10 text-emerald-600 dark:text-emerald-400">
                  <Rocket className="h-8 w-8 stroke-[1.8]" />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
              <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold bg-emerald-600 text-white">
                <Rocket className="h-3 w-3" />
                Yatırım Arayışı
              </span>
              <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800">
                <ShieldCheck className="h-3 w-3 text-emerald-600" />
                Doğrulanmış Girişim
              </span>
            </div>

            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-foreground leading-snug">
              {startupName}
            </h2>

            <div className="mt-2.5 space-y-1 text-xs text-slate-600 dark:text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{sector}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{location}</span>
              </div>
            </div>
          </div>

          {/* 2. KART: Yatırım Şartları */}
          <div
            className={cn(
              'rounded-2xl border bg-white dark:bg-card p-4 sm:p-5 space-y-3',
              theme.cardBorder,
              theme.cardGlow,
            )}
          >
            <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100 dark:border-border">
              <Coins className="h-4 w-4 text-emerald-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-foreground">
                Yatırım Şartları
              </h3>
            </div>

            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Aranan Yatırım Tutarı
                </p>
                <p className="text-base font-extrabold text-emerald-900 dark:text-emerald-200 mt-0.5">
                  {fundingAmount}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded-xl bg-slate-50 dark:bg-muted/40 border border-slate-100 dark:border-border">
                  <p className="text-[10px] text-slate-500 dark:text-muted-foreground flex items-center gap-1 font-medium">
                    <Percent className="h-3 w-3 text-emerald-600" />
                    Sunulan Pay
                  </p>
                  <p className="text-sm font-bold text-slate-800 dark:text-foreground mt-0.5">
                    {equityOffered.endsWith('%') ? equityOffered : `%${equityOffered.replace(/%/g, '')}`}
                  </p>
                </div>

                <div className="p-2 rounded-xl bg-slate-50 dark:bg-muted/40 border border-slate-100 dark:border-border">
                  <p className="text-[10px] text-slate-500 dark:text-muted-foreground flex items-center gap-1 font-medium">
                    <TrendingUp className="h-3 w-3 text-emerald-600" />
                    Değerleme
                  </p>
                  <p className="text-xs font-bold text-slate-800 dark:text-foreground mt-0.5 truncate" title={valuation || 'Belirtilmedi'}>
                    {valuation || 'Görüşülecek'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 3. KART: Aşama & Ekip */}
          <div
            className={cn(
              'rounded-2xl border bg-white dark:bg-card p-4 sm:p-5 space-y-2.5 text-xs',
              theme.cardBorder,
              theme.cardGlow,
            )}
          >
            <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100 dark:border-border">
              <Rocket className="h-4 w-4 text-emerald-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-foreground">
                Aşama ve Ekip
              </h3>
            </div>

            <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
              <span className="text-slate-500 dark:text-muted-foreground">Aşama:</span>
              <span className="font-semibold text-right">{stage}</span>
            </div>

            <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
              <span className="text-slate-500 dark:text-muted-foreground">Ürün:</span>
              <span className="font-semibold text-right truncate max-w-[150px]">{productStatus}</span>
            </div>

            {teamLabel ? (
              <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                <span className="text-slate-500 dark:text-muted-foreground">Ekip:</span>
                <span className="font-semibold text-right">{teamLabel}</span>
              </div>
            ) : null}
          </div>

          {/* 4. KART: İletişim & Aksiyon */}
          <div
            className={cn(
              'rounded-2xl border bg-white dark:bg-card p-4 sm:p-5 space-y-3',
              theme.cardBorder,
              theme.cardGlow,
            )}
          >
            <Button
              type="button"
              onClick={handleContactClick}
              className={cn(
                'w-full py-2.5 text-xs font-bold rounded-xl transition-all',
                theme.ctaBtn,
                isPulsing ? 'animate-pulse ring-2 ring-emerald-500/40' : '',
              )}
            >
              <Rocket className="h-4 w-4 mr-1.5 shrink-0" />
              Yatırım Teklifi / İletişim Gönder
            </Button>

            <div className="rounded-xl border border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/50 dark:bg-emerald-950/20 p-2.5 text-[11px] text-slate-600 dark:text-zinc-400 space-y-1">
              <div className="flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-300">
                <Lock className="h-3 w-3 shrink-0" />
                <span>Güvenli İletişim Protokolü</span>
              </div>
              <p className="leading-relaxed">
                İletişim talebiniz girişim kurucu ekibine iletilir; onaylandığında güvenli mesajlaşma ve sunum kanalı açılır.
              </p>
            </div>
          </div>

          {/* 5. KART: Paket / Vitrin Durumu (Yalnızca İlan Sahibi) */}
          {listing.listingId && isOwner ? (
            <div className="pt-1">
              <ListingOwnerPackagePanel listingId={listing.listingId} />
            </div>
          ) : null}
        </aside>

        {/* SAĞ SÜTUN - GENİŞ MAIN İÇERİK */}
        <main className="space-y-5 lg:h-full lg:overflow-y-auto lg:pr-1 [scrollbar-width:thin]">
          {/* ÜST BİLGİ ŞERİDİ */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-muted-foreground px-1">
            <div className="flex items-center gap-2">
              <span className="font-mono font-medium">#{listing.listingNumber || listing.listingId?.slice(0, 8)}</span>
              {listing.publishedAt ? (
                <>
                  <span>·</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(listing.publishedAt).toLocaleDateString('tr-TR')}
                  </span>
                </>
              ) : null}
            </div>
            {listing.views != null ? (
              <span className="flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {listing.views} görüntülenme
              </span>
            ) : null}
          </div>

          {/* BAŞLIK & VİZYON */}
          <div className="rounded-3xl border border-slate-200/90 dark:border-border bg-white dark:bg-card p-6 sm:p-7 shadow-xs space-y-2">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">
              {listing.title}
            </h1>
            {listing.shortDescription ? (
              <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-zinc-400">
                {listing.shortDescription}
              </p>
            ) : null}
          </div>

          {/* 1. BÖLÜM: YÖNETİCİ ÖZETİ & GİRİŞİM TEZİ */}
          <div className="rounded-3xl border border-slate-200/90 dark:border-border bg-white dark:bg-card p-6 sm:p-7 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-border">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-foreground">
                  Yönetici Özeti ve Girişim Tezi
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-muted-foreground">
                  Girişimin büyüme potansiyeli, faaliyet alanı ve pazar hedefi.
                </p>
              </div>
            </div>

            <div className="text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-zinc-300">
              <ListingRichText content={summaryText} />
            </div>

            {/* Öne Çıkan Özellikler (Highlights) */}
            {investment?.highlights && investment.highlights.length > 0 ? (
              <div className="pt-3 border-t border-slate-100 dark:border-border">
                <p className="text-xs font-bold text-slate-800 dark:text-zinc-200 mb-2">
                  Girişimin Güçlü Yönleri
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {investment.highlights.map((hl, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100/80 dark:border-emerald-900/30 text-xs text-slate-800 dark:text-zinc-200"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{hl}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* 2. BÖLÜM: PROBLEM VE ÇÖZÜM İKİLİSİ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Problem Kartı */}
            <div className="rounded-3xl border border-rose-200/90 dark:border-rose-900/40 bg-white dark:bg-card p-5 sm:p-6 shadow-xs space-y-2.5">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <h4 className="text-xs font-bold uppercase tracking-wider">Çözülen Problem</h4>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                {problem}
              </p>
            </div>

            {/* Çözüm Kartı */}
            <div className="rounded-3xl border border-emerald-200/90 dark:border-emerald-900/40 bg-white dark:bg-card p-5 sm:p-6 shadow-xs space-y-2.5">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <h4 className="text-xs font-bold uppercase tracking-wider">Sunulan Çözüm</h4>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                {solution}
              </p>
            </div>
          </div>

          {/* 3. BÖLÜM: ÇEKİŞ (TRACTION) & METRİKLER */}
          {(mrr || customerCount || growthRate || (investment?.tractionMetrics && investment.tractionMetrics.length > 0)) ? (
            <div className="rounded-3xl border border-slate-200/90 dark:border-border bg-white dark:bg-card p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-border">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-foreground">
                    Çekiş (Traction) & Büyüme Göstergeleri
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-muted-foreground">
                    Doğrulanmış pazar kanıtları, gelir ve müşteri metrikleri.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {mrr ? (
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-muted/40 border border-slate-100 dark:border-border">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground">
                      Aylık Gelir (MRR)
                    </span>
                    <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-foreground mt-1">
                      {mrr}
                    </p>
                  </div>
                ) : null}

                {customerCount ? (
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-muted/40 border border-slate-100 dark:border-border">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground">
                      Aktif Müşteri / Kullanıcı
                    </span>
                    <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-foreground mt-1">
                      {customerCount}
                    </p>
                  </div>
                ) : null}

                {growthRate ? (
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-muted/40 border border-slate-100 dark:border-border">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground">
                      Büyüme Oranı
                    </span>
                    <p className="text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                      {growthRate.endsWith('%') ? growthRate : `%${growthRate.replace(/%/g, '')}`}
                    </p>
                  </div>
                ) : null}

                {investment?.tractionMetrics?.map((m, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-muted/40 border border-slate-100 dark:border-border"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground truncate block">
                      {m.label}
                    </span>
                    <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-foreground mt-1">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {/* 4. BÖLÜM: YATIRIMIN KULLANIM ALANLARI */}
          {useOfFunds ? (
            <div className="rounded-3xl border border-slate-200/90 dark:border-border bg-white dark:bg-card p-6 sm:p-7 shadow-xs space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-border">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <PieChart className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-foreground">
                    Fonun Kullanım Dağılımı
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-muted-foreground">
                    Alınacak yatırım sermayesinin tahsis edileceği ana alanlar.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {useOfFunds.split(',').map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    {item.trim()}
                  </span>
                ))}
              </div>

              {useOfFundsDetail ? (
                <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-zinc-400 pt-1">
                  {useOfFundsDetail}
                </p>
              ) : null}
            </div>
          ) : null}

          {/* 5. BÖLÜM: RAKİPLERDEN FARK VE SUNUM */}
          {differentiation ? (
            <div className="rounded-3xl border border-slate-200/90 dark:border-border bg-white dark:bg-card p-6 sm:p-7 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-foreground">
                <Target className="h-4 w-4 text-emerald-600" />
                <h3 className="text-sm font-bold">Rakiplerden Farklılaşma ve Rekabet Avantajı</h3>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                {differentiation}
              </p>
            </div>
          ) : null}

          {/* 6. BÖLÜM: GİRİŞİM DOSYALARI & BAĞLANTILAR */}
          <div className="rounded-3xl border border-slate-200/90 dark:border-border bg-white dark:bg-card p-6 sm:p-7 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-foreground flex items-center gap-2">
              <FileText className="h-4 w-4 text-emerald-600" />
              Girişim Sunumu (Pitch Deck) & Bilgi Talebi
            </h3>
            <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
              Detaylı finansal projeksiyonlar, sunum dosyası ve canlı demo oturumu için girişim ekibiyle doğrudan iletişime geçebilirsiniz.
            </p>
            <div className="pt-2">
              <Button
                type="button"
                onClick={handleContactClick}
                variant="outline"
                className="text-xs font-bold rounded-xl border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300"
              >
                <Rocket className="h-3.5 w-3.5 mr-1.5" />
                Sunum ve Görüşme Talebi İlet
              </Button>
            </div>
          </div>
        </main>
      </div>

      {/* İLETİŞİM DİYALOĞU */}
      <DirectContactDialog
        open={contactDialogOpen}
        onOpenChange={setContactDialogOpen}
        listingId={listing.listingId}
        listingTitle={startupName}
      />
    </div>
  );
}
