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
  Sliders,
  ChevronRight,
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

  // Temel Kimlik Değerleri (yalnızca kullanıcının gerçek verileri — uydurma varsayılan yok)
  const startupName =
    investment?.startupName ||
    toDisplay(cf.businessName) ||
    listing.title ||
    'İlan';
  const sector =
    investment?.sector ||
    toDisplay(cf.sector) ||
    toDisplay(listing.investment?.industry) ||
    listing.category.label ||
    'Belirtilmedi';
  const stage =
    investment?.stage ||
    toDisplay(cf.stage) ||
    toDisplay(cf.investmentStage) ||
    toDisplay(listing.investment?.stage) ||
    'Belirtilmedi';
  const productStatus =
    investment?.productStatus ||
    toDisplay(cf.productStatus) ||
    'Belirtilmedi';
  const location =
    investment?.city ||
    listing.location ||
    'Belirtilmedi';

  // Finansal Değerler
  const fundingAmount =
    investment?.fundingAmount ||
    toDisplay(cf.investmentAmount) ||
    toDisplay(listing.investment?.requested) ||
    'Görüşülecek';
  const equityOffered =
    investment?.equityOffered ||
    toDisplay(cf.equityOffered) ||
    toDisplay(cf.shareOffered) ||
    toDisplay(listing.investment?.equity) ||
    'Belirtilmedi';
  const valuation =
    investment?.valuation ||
    toDisplay(cf.valuation);

  // Problem & Çözüm
  const problem =
    investment?.problem ||
    toDisplay(cf.problem);
  const solution =
    investment?.solution ||
    toDisplay(cf.solution);
  const differentiation =
    investment?.differentiation ||
    toDisplay(cf.differentiation);

  // Çekiş / Büyüme Metrikleri (Belirtilmedi değerlerini filtrele)
  const cleanMetric = (v: unknown) => {
    const t = toDisplay(v);
    return t && t.toLocaleLowerCase('tr-TR') !== 'belirtilmedi' ? t : '';
  };
  const mrr =
    cleanMetric(cf.mrr) ||
    cleanMetric(cf.currentMRR) ||
    cleanMetric(cf.monthlyRevenue);
  const customerCount =
    cleanMetric(cf.activeCustomers) ||
    cleanMetric(cf.customerCount) ||
    cleanMetric(cf.totalCustomers);
  const growthRate =
    cleanMetric(cf.growthRate) ||
    cleanMetric(cf.monthlyGrowth);
  const businessModelLabel =
    investment?.businessModel ||
    toDisplay(cf.businessModel);
  const targetCustomerLabel =
    investment?.targetCustomer ||
    toDisplay(cf.targetCustomer);

  // Fon Kullanımı
  const useOfFunds = investment?.useOfFunds || toDisplay(cf.useOfFunds) || toDisplay(listing.investment?.useOfFunds);
  const useOfFundsDetail = investment?.useOfFundsDetail || toDisplay(cf.useOfFundsDetail);

  // Ekip (yalnızca girildiyse göster)
  const rawFounders = toDisplay(cf.founderCount);
  const rawTeamSize = toDisplay(cf.teamSize);
  const teamLabel =
    investment?.team ||
    [
      rawFounders ? `${rawFounders} Kurucu` : '',
      rawTeamSize ? `${rawTeamSize} Kişilik Ekip` : '',
    ]
      .filter(Boolean)
      .join(' · ');

  // Özet
  const summaryText =
    investment?.summary ||
    listing.longDescription ||
    listing.shortDescription ||
    `${startupName} — ${sector} alanında yatırım arayışı.`;

  const handleContactClick = () => {
    setIsPulsing(false);
    setContactDialogOpen(true);
  };

  return (
    <div className={cn('w-full space-y-4', className)}>
      <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)] 2xl:grid-cols-[320px_minmax(0,1fr)] gap-5">
        {/* SOL SÜTUN - AYRIK 300PX STICKY ASIDE */}
        <aside className="space-y-3 pb-4 border-b border-emerald-200/90 dark:border-emerald-800/50 lg:pb-0 lg:border-b-0 lg:border-r lg:pr-5">
          {/* 1. KART: Başlık, Görsel & Konum */}
          <div
            className={cn(
              'rounded-2xl border bg-white dark:bg-card p-3.5 sm:p-4',
              theme.cardBorder,
              theme.cardGlow,
            )}
          >
            {coverUrl ? (
              <div className="relative w-full h-28 rounded-xl overflow-hidden mb-3 border border-slate-200/80 dark:border-border bg-slate-100 dark:bg-muted">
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
              'rounded-2xl border bg-white dark:bg-card p-3.5 sm:p-4 space-y-2.5',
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
                    {equityOffered.replace(/%/g, '').trim().toLowerCase() === 'belirtilmedi'
                      ? 'Belirtilmedi'
                      : equityOffered.endsWith('%')
                        ? equityOffered
                        : `%${equityOffered.replace(/%/g, '')}`}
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

          {/* 3. KART: Girişim Durumu / Aşama & Ekip */}
          <div
            className={cn(
              'rounded-2xl border bg-white dark:bg-card p-3.5 sm:p-4 space-y-2 text-xs',
              theme.cardBorder,
              theme.cardGlow,
            )}
          >
            <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100 dark:border-border">
              <Rocket className="h-4 w-4 text-emerald-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-foreground">
                {teamLabel ? 'Aşama ve Ekip' : 'Girişim Durumu'}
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

            {businessModelLabel ? (
              <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                <span className="text-slate-500 dark:text-muted-foreground">İş Modeli:</span>
                <span className="font-semibold text-right truncate max-w-[150px]">{businessModelLabel}</span>
              </div>
            ) : null}

            {teamLabel ? (
              <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                <span className="text-slate-500 dark:text-muted-foreground">Ekip:</span>
                <span className="font-semibold text-right">{teamLabel}</span>
              </div>
            ) : targetCustomerLabel ? (
              <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                <span className="text-slate-500 dark:text-muted-foreground">Hedef:</span>
                <span className="font-semibold text-right truncate max-w-[150px]">{targetCustomerLabel}</span>
              </div>
            ) : null}
          </div>

          {/* 4. İletişim Aksiyon Butonu */}
          <Button
            type="button"
            onClick={handleContactClick}
            className={cn(
              'w-full h-10 rounded-xl px-4 text-xs font-bold tracking-wide flex items-center justify-center gap-2 transition-all',
              theme.ctaBtn,
              isPulsing ? 'animate-pulse ring-2 ring-emerald-500/40' : '',
            )}
          >
            <Rocket className="h-3.5 w-3.5 shrink-0" />
            <span>YATIRIM TEKLİFİ / İLETİŞİM GÖNDER</span>
          </Button>
        </aside>

        {/* SAĞ SÜTUN - 01/02/03 YENİ NESİL PREMIUM GÖVDE */}
        <main className="space-y-4">
          {/* 1. ÜST ÖZET VE VİZYON KARTI */}
          <div className="rounded-2xl border border-emerald-200/90 dark:border-emerald-950/60 bg-white dark:bg-card p-4 sm:p-5 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-2xs">
              <Rocket className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xs sm:text-[13.5px] font-medium leading-relaxed text-slate-800 dark:text-slate-200 line-clamp-4">
                {summaryText}
              </p>
            </div>
          </div>

          {/* 2. ORTA BÖLÜM: 01/02/03 YATIRIM TEZİ VE FON ALANLARI */}
          <div className="rounded-2xl border border-emerald-200/90 dark:border-border bg-white dark:bg-card p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-slate-900 dark:text-foreground">
                <Layers className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>GİRİŞİM TEZİ VE YATIRIM KAPSAMI</span>
              </div>
              <span className="rounded-full px-3 py-0.5 text-[11px] font-bold border bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/60 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-400">
                3 BÖLÜM
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7 xl:col-span-8 space-y-3">
                {/* 01 - Problem ve Çözüm */}
                <div className="rounded-2xl border border-emerald-100/90 dark:border-border bg-white dark:bg-card/50 overflow-hidden shadow-2xs flex items-stretch">
                  <div className="w-14 sm:w-16 bg-[#059669] text-white flex flex-col items-center justify-between py-4 px-2 shrink-0">
                    <span className="text-xl sm:text-2xl font-extrabold tracking-tight">01</span>
                    <Sparkles className="h-5 w-5 opacity-80" />
                  </div>
                  <div className="p-3.5 sm:p-4 flex-1 min-w-0 space-y-1.5">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-foreground text-xs sm:text-[13.5px]">
                        Problem ve Sunulan Çözüm
                      </h4>
                      <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {sector} · {stage}
                      </p>
                    </div>
                    <ul className="space-y-1 text-[11.5px] sm:text-xs text-slate-600 dark:text-slate-300">
                      {problem && problem !== 'Belirtilmedi' ? (
                        <li className="flex items-start gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{problem}</span>
                        </li>
                      ) : null}
                      {solution && solution !== 'Belirtilmedi' ? (
                        <li className="flex items-start gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{solution}</span>
                        </li>
                      ) : null}
                      {(!problem || problem === 'Belirtilmedi') && (!solution || solution === 'Belirtilmedi') ? (
                        <li className="flex items-start gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{listing.shortDescription || `${sector} alanında ${stage} yatırım fırsatı.`}</span>
                        </li>
                      ) : null}
                    </ul>
                  </div>
                </div>

                {/* 02 - İş Modeli ve Çekiş */}
                <div className="rounded-2xl border border-emerald-100/90 dark:border-border bg-white dark:bg-card/50 overflow-hidden shadow-2xs flex items-stretch">
                  <div className="w-14 sm:w-16 bg-[#047857] text-white flex flex-col items-center justify-between py-4 px-2 shrink-0">
                    <span className="text-xl sm:text-2xl font-extrabold tracking-tight">02</span>
                    <TrendingUp className="h-5 w-5 opacity-80" />
                  </div>
                  <div className="p-3.5 sm:p-4 flex-1 min-w-0 space-y-1.5">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-foreground text-xs sm:text-[13.5px]">
                        Yatırım Turu ve Büyüme Göstergeleri
                      </h4>
                      <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        Hedef: {fundingAmount} · Sunulan Pay:{' '}
                        {equityOffered.replace(/%/g, '').trim().toLowerCase() === 'belirtilmedi'
                          ? 'Belirtilmedi'
                          : equityOffered}
                      </p>
                    </div>
                    <ul className="space-y-1 text-[11.5px] sm:text-xs text-slate-600 dark:text-slate-300">
                      <li className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          {valuation && valuation.toLocaleLowerCase('tr-TR') !== 'belirtilmedi'
                            ? `Değerleme: ${valuation} · `
                            : ''}
                          Ürün durumu: {productStatus}
                          {businessModelLabel ? ` · İş modeli: ${businessModelLabel}` : ''}.
                        </span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          {mrr
                            ? `Aylık Gelir (MRR): ${mrr}`
                            : differentiation && differentiation.toLocaleLowerCase('tr-TR') !== 'belirtilmedi'
                              ? differentiation
                              : targetCustomerLabel
                                ? `Hedef müşteri segmenti: ${targetCustomerLabel}.`
                                : 'Ölçeklenebilir gelir modeli ve büyüme potansiyeli.'}
                        </span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* 03 - Fon Kullanımı ve Ekip */}
                <div className="rounded-2xl border border-emerald-100/90 dark:border-border bg-white dark:bg-card/50 overflow-hidden shadow-2xs flex items-stretch">
                  <div className="w-14 sm:w-16 bg-[#065f46] text-white flex flex-col items-center justify-between py-4 px-2 shrink-0">
                    <span className="text-xl sm:text-2xl font-extrabold tracking-tight">03</span>
                    <PieChart className="h-5 w-5 opacity-80" />
                  </div>
                  <div className="p-3.5 sm:p-4 flex-1 min-w-0 space-y-1.5">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-foreground text-xs sm:text-[13.5px]">
                        {teamLabel ? 'Fon Kullanım Planı ve Kurucu Ekip' : 'Fon Kullanım Planı'}
                      </h4>
                      {teamLabel ? (
                        <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          {teamLabel}
                        </p>
                      ) : (
                        <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                          {sector} · {stage}
                        </p>
                      )}
                    </div>
                    <ul className="space-y-1 text-[11.5px] sm:text-xs text-slate-600 dark:text-slate-300">
                      <li className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          {useOfFundsDetail || (useOfFunds ? `Fon dağılımı: ${useOfFunds}.` : 'Ürün geliştirme, teknoloji ve büyüme odaklı sermaye kullanımı.')}
                        </span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>Detaylı sunum (pitch deck) ve finansal projeksiyonlar talep üzerine paylaşılır.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Sağ Liste: Fon Alanları ve Öne Çıkanlar */}
              <div className="lg:col-span-5 xl:col-span-4 rounded-2xl border border-emerald-200/90 dark:border-emerald-900/40 bg-emerald-50/20 dark:bg-zinc-900/40 p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-900 dark:text-foreground">
                  <Sliders className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>FON ALANLARI VE GÜÇLÜ YÖNLER</span>
                </div>
                <div className="space-y-2">
                  {(() => {
                    const useItems = useOfFunds
                      ? useOfFunds.split(',').map((s) => s.trim()).filter(Boolean)
                      : [];
                    const cleanHighlights = (investment?.highlights ?? []).filter((hl) => {
                      const low = hl.toLocaleLowerCase('tr-TR');
                      if (low.includes('belirtilmedi')) return false;
                      if (low.startsWith('kullanım:') && useItems.length > 0) return false;
                      return true;
                    });
                    const cleanMetrics = (investment?.tractionMetrics ?? [])
                      .filter((m) => m.value && m.value.toLocaleLowerCase('tr-TR') !== 'belirtilmedi')
                      .map((m) => `${m.label}: ${m.value}`);
                    const rawList = [
                      ...useItems,
                      ...cleanHighlights,
                      ...cleanMetrics,
                      businessModelLabel ? `İş modeli: ${businessModelLabel}` : '',
                      targetCustomerLabel ? `Hedef: ${targetCustomerLabel}` : '',
                      sector !== 'Belirtilmedi' ? sector : '',
                      stage !== 'Belirtilmedi' ? stage : '',
                    ].filter(Boolean);
                    const seen = new Set<string>();
                    const unique = rawList.filter((item) => {
                      const key = item.toLocaleLowerCase('tr-TR');
                      if (seen.has(key)) return false;
                      seen.add(key);
                      return true;
                    });
                    return unique.slice(0, 6).map((item) => (
                      <div
                        key={item}
                        className="flex items-center justify-between gap-2 rounded-xl border border-emerald-100/90 dark:border-emerald-900/40 bg-white dark:bg-card px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">{item}</span>
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                      </div>
                    ));
                  })()}
                </div>
              </div>
            </div>
          </div>

          {/* 3. ALT GÜVEN ŞERİDİ (4 KUTU) */}
          <div className="rounded-2xl border border-emerald-200/90 dark:border-emerald-950/60 bg-white dark:bg-card p-3.5 sm:p-4 shadow-xs grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { icon: Sparkles, title: 'Doğrulanmış Girişim', sub: 'İncelenmiş kurucu ve proje profili' },
              { icon: ShieldCheck, title: 'Güvenli İletişim', sub: 'Onaylı mesajlaşma ve NDA uyumu' },
              { icon: FileText, title: 'Pitch Deck Hazır', sub: 'Sunum ve finansal veri paylaşımı' },
              { icon: TrendingUp, title: 'Ölçeklenebilir Model', sub: 'Yüksek büyüme ve pazar potansiyeli' },
            ].map(({ icon: Icon, title, sub }) => (
              <div key={title} className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-foreground truncate">{title}</p>
                  <p className="text-[10.5px] text-slate-500 dark:text-muted-foreground leading-tight line-clamp-2">{sub}</p>
                </div>
              </div>
            ))}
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
