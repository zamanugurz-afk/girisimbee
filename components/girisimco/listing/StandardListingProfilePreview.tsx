'use client';

import React from 'react';
import Image from 'next/image';
import {
  Building2,
  CheckCircle2,
  ChevronRight,
  Cpu,
  CreditCard,
  Layers,
  MapPin,
  Rocket,
  ShieldCheck,
  Sliders,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { ListingOwnerActionsBar } from '@/components/girisimco/listing/listing-owner-actions-bar';
import { ListingContactCta } from '@/features/contact-requests/components/listing-contact-cta';
import { isContactIdentityGated } from '@/features/contact-requests/config/contact-cta-copy';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { isEmptyDisplayValue } from '@/features/listings/utils/display-value';
import type { ListingDetail } from '@/features/listings';
import { cn } from '@/lib/utils';

interface StandardListingProfilePreviewProps {
  listing: ListingDetail;
  className?: string;
}

type ToneKey = 'indigo' | 'purple' | 'amber';

interface ToneStyle {
  cardBorder: string;
  cardGlow: string;
  dividerBorder: string;
  headerText: string;
  iconBox: string;
  badge: string;
  step1Bg: string;
  step2Bg: string;
  step3Bg: string;
  stepSubtitle: string;
  checkIcon: string;
  chipBorder: string;
  ctaBg: string;
}

const TONES: Record<ToneKey, ToneStyle> = {
  indigo: {
    cardBorder: 'border-indigo-200/90 dark:border-indigo-800/40',
    cardGlow: 'shadow-[0_2px_12px_-4px_rgba(99,102,241,0.12)]',
    dividerBorder: 'border-indigo-200/90 dark:border-indigo-800/50',
    headerText: 'text-indigo-700 dark:text-indigo-400',
    iconBox: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200/80 dark:border-indigo-900/40 text-indigo-600 dark:text-indigo-400',
    badge: 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200/60 dark:border-indigo-800/40 text-indigo-700 dark:text-indigo-400',
    step1Bg: 'bg-[#4f46e5]',
    step2Bg: 'bg-[#4338ca]',
    step3Bg: 'bg-[#3730a3]',
    stepSubtitle: 'text-indigo-700 dark:text-indigo-400',
    checkIcon: 'text-indigo-600 dark:text-indigo-400',
    chipBorder: 'border-indigo-100/90 dark:border-indigo-900/40 hover:border-indigo-300',
    ctaBg: 'bg-indigo-600 hover:bg-indigo-700 text-white',
  },
  purple: {
    cardBorder: 'border-purple-200/90 dark:border-purple-800/40',
    cardGlow: 'shadow-[0_2px_12px_-4px_rgba(139,92,246,0.12)]',
    dividerBorder: 'border-purple-200/90 dark:border-purple-800/50',
    headerText: 'text-purple-700 dark:text-purple-400',
    iconBox: 'bg-purple-50 dark:bg-purple-950/40 border-purple-200/80 dark:border-purple-900/40 text-purple-600 dark:text-purple-400',
    badge: 'bg-purple-50 dark:bg-purple-950/60 border-purple-200/60 dark:border-purple-800/40 text-purple-700 dark:text-purple-400',
    step1Bg: 'bg-[#7c3aed]',
    step2Bg: 'bg-[#6d28d9]',
    step3Bg: 'bg-[#5b21b6]',
    stepSubtitle: 'text-purple-700 dark:text-purple-400',
    checkIcon: 'text-purple-600 dark:text-purple-400',
    chipBorder: 'border-purple-100/90 dark:border-purple-900/40 hover:border-purple-300',
    ctaBg: 'bg-purple-600 hover:bg-purple-700 text-white',
  },
  amber: {
    cardBorder: 'border-amber-200/90 dark:border-amber-800/40',
    cardGlow: 'shadow-[0_2px_12px_-4px_rgba(245,158,11,0.12)]',
    dividerBorder: 'border-amber-200/90 dark:border-amber-800/50',
    headerText: 'text-amber-700 dark:text-amber-400',
    iconBox: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-900/40 text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200/60 dark:border-amber-800/40 text-amber-700 dark:text-amber-400',
    step1Bg: 'bg-[#d97706]',
    step2Bg: 'bg-[#b45309]',
    step3Bg: 'bg-[#92400e]',
    stepSubtitle: 'text-amber-700 dark:text-amber-400',
    checkIcon: 'text-amber-600 dark:text-amber-400',
    chipBorder: 'border-amber-100/90 dark:border-amber-900/40 hover:border-amber-300',
    ctaBg: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
};

function clean(val?: string | null, fallback = ''): string {
  if (!val) return fallback;
  const trimmed = val.trim();
  if (!trimmed || isEmptyDisplayValue(trimmed)) return fallback;
  return trimmed;
}

export function StandardListingProfilePreview({
  listing,
  className,
}: StandardListingProfilePreviewProps) {
  const { user } = useAuth();
  const isOwner = Boolean(
    user?.id && listing.ownerUserId && user.id === listing.ownerUserId,
  );
  const catId = String(listing.category.id || '').toLowerCase();
  const isInvestor = Boolean(listing.investorCard) || catId === 'invest';
  const isDigitalAi = catId === 'digital-ai';

  const toneKey: ToneKey = isInvestor ? 'indigo' : isDigitalAi ? 'purple' : 'amber';
  const t = TONES[toneKey];
  const coverUrl = listing.gallery[0]?.imageUrl ?? null;

  const inv = listing.investorCard;
  const facts = listing.customFacts ?? [];
  const capabilities = listing.capabilityModules ?? [];

  // Sol sütun verileri
  const displaySector = isInvestor
    ? (inv?.sectors?.slice(0, 2).join(', ') || clean(listing.investment.industry, 'Çoklu Sektör'))
    : clean(listing.company.sector, clean(listing.category.label, 'Genel Sektör'));

  const displayLocation = isInvestor
    ? (inv?.geographies?.slice(0, 2).join(', ') || clean(listing.location, 'Türkiye Geneli'))
    : clean(listing.location, clean(listing.company.city, 'Türkiye Geneli'));

  const statusTitle = isInvestor ? 'YATIRIMCI PROFİLİ' : isDigitalAi ? 'ÇÖZÜM KATEGORİSİ' : 'İLAN DURUMU';
  const statusMain = isInvestor
    ? clean(inv?.investorType, 'Melek Yatırımcı / Fon')
    : isDigitalAi
      ? clean(facts[0]?.value, 'Dijital ve Yapay Zeka Çözümü')
      : clean(facts[0]?.value, listing.category.label);
  const statusSub = isInvestor
    ? (inv?.stages?.slice(0, 2).join(', ') || 'Tüm Aşamalar')
    : clean(listing.company.name, 'Doğrulanmış İlan');

  const modelTitle = isInvestor ? 'HEDEF MODEL' : isDigitalAi ? 'TESLİMAT / MODEL' : 'KAPSAM / MODEL';
  const modelMain = isInvestor
    ? (inv?.businessModels?.slice(0, 2).join(', ') || 'B2B / SaaS / Ölçeklenebilir')
    : clean(facts[1]?.value, clean(listing.company.employees, 'Kurumsal ve KOBİ Odaklı'));

  const termsTitle = isInvestor ? 'YATIRIM ŞARTLARI' : isDigitalAi ? 'ÇÖZÜM ÖZETİ' : 'TEMEL BİLGİLER';
  const term1Label = isInvestor ? 'YATIRIM BİLETİ' : (facts[2]?.label || 'HEDEF / BÜTÇE');
  const term1Value = isInvestor
    ? clean(inv?.ticket, clean(listing.investment.requested, 'Esnek Bütçe'))
    : clean(facts[2]?.value, clean(listing.investment.requested, 'Teklif Üzerine'));
  const term2Label = isInvestor ? 'BEKLENTİ' : (facts[3]?.label || 'KURULUŞ / DENEYİM');
  const term2Value = isInvestor
    ? clean(inv?.revenueExpectation || inv?.tractionExpectation, 'Ölçeklenebilir Model')
    : clean(facts[3]?.value, clean(listing.company.founded, listing.publishedAt || 'Aktif'));

  // Sağ sütun özet
  const summaryText = clean(
    isInvestor ? inv?.summary || inv?.shortSummary : listing.longDescription || listing.shortDescription,
    listing.shortDescription || listing.title,
  );

  // 3 Bölüm (01 / 02 / 03)
  const sectionHeading = isInvestor
    ? 'YATIRIM TEZİ VE KRİTERLER'
    : isDigitalAi
      ? 'ÇÖZÜM YETENEKLERİ VE MİMARİ'
      : 'İLAN KAPSAMI VE DETAYLAR';

  const step1 = isInvestor
    ? {
        title: 'Yatırım Tezi ve Odak',
        subtitle: `${displaySector} · ${displayLocation}`,
        line1: clean(inv?.thesis, 'Ölçeklenebilir teknoloji ve güçlü kurucu ekiplere odaklanan stratejik yatırım yaklaşımı.'),
        line2: `Hedef aşamalar: ${inv?.stages?.join(', ') || 'Tohum ve Erken Aşama'}.`,
      }
    : isDigitalAi && capabilities[0]
      ? {
          title: capabilities[0].title,
          subtitle: 'Temel Dijital Yetenek',
          line1: capabilities[0].description,
          line2: 'Hızlı entegrasyon ve ölçülebilir verimlilik odaklı kurulum.',
        }
      : {
          title: 'Temel Kapsam ve Konum',
          subtitle: `${displaySector} · ${displayLocation}`,
          line1: clean(listing.shortDescription, listing.title),
          line2: clean(listing.company.summary, 'Doğrulanmış platform profili üzerinden güvenli süreç.'),
        };

  const step2 = isInvestor
    ? {
        title: 'Bilet Aralığı ve Beklentiler',
        subtitle: `Yatırım Bileti: ${term1Value}`,
        line1: `Gelir / çekiş beklentisi: ${term2Value}.`,
        line2: `Hedef müşteri segmenti: ${inv?.targetCustomers?.join(', ') || 'B2B ve B2C'}.`,
      }
    : isDigitalAi && capabilities[1]
      ? {
          title: capabilities[1].title,
          subtitle: 'Operasyonel Otomasyon',
          line1: capabilities[1].description,
          line2: `Teslimat ve model: ${modelMain}.`,
        }
      : {
          title: 'Model ve Şartlar',
          subtitle: term1Value,
          line1: facts[0] ? `${facts[0].label}: ${facts[0].value}` : `Çalışma modeli: ${modelMain}.`,
          line2: facts[1] ? `${facts[1].label}: ${facts[1].value}` : 'Esnek kapsam ve şeffaf teklif süreci.',
        };

  const step3 = isInvestor
    ? {
        title: 'Değerlendirme ve Süreç',
        subtitle: 'Hızlı ve Şeffaf İnceleme',
        line1: inv?.highlights?.[0] || 'Sunum (pitch deck) ve temel metrikler üzerinden hızlı ön değerlendirme.',
        line2: inv?.highlights?.[1] || 'Onaylanan iletişim talepleriyle doğrudan kurucu görüşmesi planlanır.',
      }
    : isDigitalAi && capabilities[2]
      ? {
          title: capabilities[2].title,
          subtitle: 'Ölçeklenebilir Altyapı',
          line1: capabilities[2].description,
          line2: 'Sürekli teknik destek ve performans takibi sağlanır.',
        }
      : {
          title: 'İletişim ve Teslimat Süreci',
          subtitle: 'Şeffaf ve Güvenli İlerleyiş',
          line1: facts[2] ? `${facts[2].label}: ${facts[2].value}` : 'Doğrudan ilan sahibi ile görüşerek kapsam netleştirilir.',
          line2: 'Platform üzerinden güvenli iletişim talebiyle hızlı başlangıç.',
        };

  // Sağ küçük liste (Uzmanlık / Etiketler / Yetenekler)
  const listTitle = isInvestor
    ? 'ODAK SEKTÖRLER'
    : isDigitalAi
      ? 'ÖNE ÇIKAN YETENEKLER'
      : 'ÖNE ÇIKAN ÖZELLİKLER';

  const rawChips = isInvestor
    ? [...(inv?.sectors ?? []), ...(inv?.businessModels ?? []), ...(inv?.highlights ?? []), ...listing.tags]
    : isDigitalAi
      ? [...capabilities.map((c) => c.title), ...listing.tags, ...facts.map((f) => f.value)]
      : [...listing.tags, ...facts.map((f) => `${f.label}: ${f.value}`)];

  const displayChips = Array.from(
    new Set(rawChips.map((item) => clean(item)).filter(Boolean)),
  ).slice(0, 6);

  const identityGated = isContactIdentityGated(
    listing.category.id,
    listing.identityRedacted,
  );

  return (
    <div className={cn('w-full space-y-4', className)}>
      {listing.listingId && isOwner ? (
        <ListingOwnerActionsBar
          listingId={listing.listingId}
          slug={listing.slug}
          title={listing.title}
          views={listing.stats?.views ?? listing.views}
          favorites={listing.stats?.favorites}
          applications={listing.stats?.inquiries}
        />
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)] 2xl:grid-cols-[320px_minmax(0,1fr)] gap-5">
        {/* SOL SÜTUN */}
        <aside
          className={cn(
            'space-y-3.5 sm:space-y-4 pb-4 border-b lg:pb-0 lg:border-b-0 lg:border-r lg:pr-5',
            t.dividerBorder,
          )}
        >
          {/* 1. KART: Görsel, Başlık, Sektör, Konum */}
          <div className={cn('rounded-2xl border bg-white dark:bg-card p-4 sm:p-5', t.cardBorder, t.cardGlow)}>
            {coverUrl ? (
              <div className="relative w-full h-28 rounded-xl overflow-hidden mb-3 border border-slate-200/80 dark:border-border bg-slate-100 dark:bg-muted">
                <Image
                  src={coverUrl}
                  alt={listing.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 300px"
                  unoptimized
                />
              </div>
            ) : null}
            <h1 className="font-bold text-slate-900 dark:text-foreground text-base sm:text-lg leading-snug">
              {listing.title}
            </h1>
            <hr className="border-slate-100 dark:border-border/80 my-2.5" />
            <div className="space-y-1">
              <p className="text-xs sm:text-[13px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                {displaySector}
              </p>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-muted-foreground flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3 shrink-0" />
                <span>{displayLocation}</span>
              </p>
            </div>
          </div>

          {/* 2. KART: Durum / Profil */}
          <div className={cn('rounded-2xl border bg-white dark:bg-card p-4 sm:p-5 space-y-2', t.cardBorder, t.cardGlow)}>
            <div className={cn('flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider', t.headerText)}>
              {isDigitalAi ? <Cpu className="h-4 w-4" /> : <Rocket className="h-4 w-4" />}
              <span>{statusTitle}</span>
            </div>
            <div className="space-y-0.5">
              <p className="text-xs sm:text-[13px] font-bold text-slate-800 dark:text-foreground">{statusMain}</p>
              <p className="text-[11px] text-slate-500 dark:text-muted-foreground">{statusSub}</p>
            </div>
          </div>

          {/* 3. KART: Model */}
          <div className={cn('rounded-2xl border bg-white dark:bg-card p-4 sm:p-5 space-y-2', t.cardBorder, t.cardGlow)}>
            <div className={cn('flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider', t.headerText)}>
              <Target className="h-4 w-4" />
              <span>{modelTitle}</span>
            </div>
            <p className="text-xs sm:text-[13px] font-bold text-slate-800 dark:text-foreground">{modelMain}</p>
          </div>

          {/* 4. KART: Şartlar */}
          <div className={cn('rounded-2xl border bg-white dark:bg-card p-4 sm:p-5 space-y-3', t.cardBorder, t.cardGlow)}>
            <div className={cn('flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider', t.headerText)}>
              <CreditCard className="h-4 w-4" />
              <span>{termsTitle}</span>
            </div>
            <div className="space-y-2.5">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">{term1Label}</p>
                <p className="text-xs sm:text-[13px] font-semibold text-slate-800 dark:text-foreground">{term1Value}</p>
              </div>
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">{term2Label}</p>
                <p className="text-xs sm:text-[13px] font-semibold text-slate-800 dark:text-foreground">{term2Value}</p>
              </div>
            </div>
          </div>

          {/* 5. KART: İletişim CTA */}
          {!isOwner && listing.listingId ? (
            <ListingContactCta
              listingId={listing.listingId}
              listingTitle={listing.title}
              isOwner={isOwner}
              categoryId={listing.category.id}
              identityGated={identityGated}
              variant="compact"
              className={cn('w-full h-10 rounded-xl px-4 text-xs font-bold tracking-wide justify-center', t.ctaBg)}
            />
          ) : null}
        </aside>

        {/* SAĞ GENİŞ KOLON */}
        <main className="space-y-4">
          {/* 1. ÜST ÖZET KARTI */}
          <div className={cn('rounded-2xl border bg-white dark:bg-card p-4 sm:p-5 shadow-xs flex items-center gap-4', t.cardBorder)}>
            <div className={cn('w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 shadow-2xs', t.iconBox)}>
              {isDigitalAi ? <Cpu className="h-6 w-6" /> : <Building2 className="h-6 w-6" />}
            </div>
            <p className="text-xs sm:text-[13.5px] font-medium leading-relaxed text-slate-800 dark:text-slate-200 line-clamp-4">
              {summaryText}
            </p>
          </div>

          {/* 2. ORTA BÖLÜM: 01/02/03 + SAĞ LİSTE */}
          <div className={cn('rounded-2xl border bg-white dark:bg-card p-5 sm:p-6 shadow-xs space-y-4', t.cardBorder)}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs sm:text-[13px] font-extrabold uppercase tracking-wider text-slate-900 dark:text-foreground">
                <Layers className={cn('h-4 w-4', t.checkIcon)} />
                <span>{sectionHeading}</span>
              </div>
              <span className={cn('rounded-full px-3 py-0.5 text-[11px] font-bold border', t.badge)}>
                3 BÖLÜM
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7 xl:col-span-8 space-y-3">
                {[
                  { num: '01', bg: t.step1Bg, data: step1, Icon: Building2 },
                  { num: '02', bg: t.step2Bg, data: step2, Icon: TrendingUp },
                  { num: '03', bg: t.step3Bg, data: step3, Icon: ShieldCheck },
                ].map(({ num, bg, data, Icon }) => (
                  <div
                    key={num}
                    className={cn('rounded-2xl border bg-white dark:bg-card/50 overflow-hidden shadow-2xs flex items-stretch', t.cardBorder)}
                  >
                    <div className={cn('w-14 sm:w-16 text-white flex flex-col items-center justify-between py-4 px-2 shrink-0', bg)}>
                      <span className="text-xl sm:text-2xl font-extrabold tracking-tight">{num}</span>
                      <Icon className="h-5 w-5 opacity-80" />
                    </div>
                    <div className="p-3.5 sm:p-4 flex-1 min-w-0 space-y-1.5">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-foreground text-xs sm:text-[13.5px]">
                          {data.title}
                        </h4>
                        <p className={cn('text-[11px] font-semibold', t.stepSubtitle)}>{data.subtitle}</p>
                      </div>
                      <ul className="space-y-1 text-[11.5px] sm:text-xs text-slate-600 dark:text-slate-300">
                        <li className="flex items-start gap-1.5">
                          <CheckCircle2 className={cn('h-3.5 w-3.5 shrink-0 mt-0.5', t.checkIcon)} />
                          <span>{data.line1}</span>
                        </li>
                        <li className="flex items-start gap-1.5">
                          <CheckCircle2 className={cn('h-3.5 w-3.5 shrink-0 mt-0.5', t.checkIcon)} />
                          <span>{data.line2}</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                ))}
              </div>

              <div className={cn('lg:col-span-5 xl:col-span-4 rounded-2xl border bg-slate-50/40 dark:bg-zinc-900/40 p-4 space-y-3', t.cardBorder)}>
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-900 dark:text-foreground">
                  <Sliders className={cn('h-3.5 w-3.5', t.checkIcon)} />
                  <span>{listTitle}</span>
                </div>
                <div className="space-y-2">
                  {(displayChips.length > 0 ? displayChips : [displaySector, displayLocation, statusMain]).map((chip) => (
                    <div
                      key={chip}
                      className={cn(
                        'flex items-center justify-between gap-2 rounded-xl border bg-white dark:bg-card px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors',
                        t.chipBorder,
                      )}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <CheckCircle2 className={cn('h-3.5 w-3.5 shrink-0', t.checkIcon)} />
                        <span className="truncate">{chip}</span>
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-300 shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 3. ALT GÜVEN ŞERİDİ (4 KUTU) */}
          <div className={cn('rounded-2xl border bg-white dark:bg-card p-3.5 sm:p-4 shadow-xs grid grid-cols-2 lg:grid-cols-4 gap-3', t.cardBorder)}>
            {[
              { icon: Sparkles, title: 'Doğrulanmış İlan', sub: 'Platform kontrolünden geçmiş profil' },
              { icon: ShieldCheck, title: 'Güvenli İletişim', sub: 'Onaylı mesajlaşma ve veri gizliliği' },
              { icon: Layers, title: 'Şeffaf Kapsam', sub: 'Net beklenti ve açık şartlar' },
              { icon: TrendingUp, title: 'Hızlı Eşleşme', sub: 'Doğrudan karar vericiyle temas' },
            ].map(({ icon: Icon, title, sub }) => (
              <div key={title} className="flex items-center gap-2.5 min-w-0">
                <div className={cn('w-9 h-9 rounded-xl border flex items-center justify-center shrink-0', t.iconBox)}>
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
    </div>
  );
}

export default StandardListingProfilePreview;
