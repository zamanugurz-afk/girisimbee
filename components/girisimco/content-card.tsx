import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Building2,
  Clock,
  Coins,
  Handshake,
  MapPin,
  Rocket,
  ShieldCheck,
  Sparkles,
  Store,
  User,
  Wrench,
  Zap,
} from 'lucide-react';
import { FavoriteButton } from '@/components/girisimco/marketplace/favorite-button';
import type { ListingId } from '@/lib/domain/ids';
import { ContactAction } from '@/features/shared/premium';
import { listingHref } from '@/features/listings/services/listing.service';
import type { ContentItem } from '@/features/categories';
import { VerifiedBadgeGroup } from '@/components/girisimco/trust/verified-badge';
import { GcTag } from '@/components/girisimco/ui/gc-tag';
import { LISTING_TYPE_ICON_MAP } from '@/components/girisimco/listing/listing-type-icon';
import { buttonVariants } from '@/components/ui/button';
import { GC_ACCENT } from '@/lib/design-system';
import { cn } from '@/lib/utils';

import { resolveContextualListingImage } from '@/features/listings/services/contextual-listing-image-resolver';

interface ContentCardProps {
  item: ContentItem;
  accent?: string;
  compact?: boolean;
  superHighlight?: boolean;
}

function Avatar({ initials, accent }: { initials: string; accent?: string }) {
  return (
    <div
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-xs"
      style={{ backgroundColor: accent ?? GC_ACCENT }}
    >
      {initials}
    </div>
  );
}

function TypeIcon({ type }: { type: ContentItem['type'] }) {
  const cls = 'h-4 w-4 text-muted-foreground';
  switch (type) {
    case 'person':
      return <User className={cls} />;
    case 'job':
      return <Briefcase className={cls} />;
    case 'company':
      return <Building2 className={cls} />;
    case 'article':
    case 'story':
      return <BookOpen className={cls} />;
    default:
      return null;
  }
}

export function ContentCard({ item, accent, compact, superHighlight = false }: ContentCardProps) {
  const isArticle = item.type === 'article' || item.type === 'story';
  const isListingCard = Boolean(item.listingId && item.listingTypeLabel);
  const listingLink = item.href ?? (item.listingId ? listingHref(item.id) : null);
  const resolvedAccent = accent ?? item.listingGroupColor ?? GC_ACCENT;

  const card = isListingCard ? (
    <TextListingCardLayout
      item={item}
      listingLink={listingLink}
      compact={compact}
      superHighlight={superHighlight}
    />
  ) : (
    <LegacyContentCardLayout
      item={item}
      isArticle={isArticle}
      listingLink={listingLink}
      resolvedAccent={resolvedAccent}
    />
  );

  if (listingLink) {
    return (
      <Link href={listingLink} prefetch={true} className="block h-full">
        {card}
      </Link>
    );
  }

  return card;
}

/** Girişimbee 4'lü yan yana editoryal ilan kartı: üstte paspartulu saf görsel, ortada ayrım çizgisi, altta sade tipografi ve hover'da yanıp sönen kehribar İncele şeridi. */
function TextListingCardLayout({
  item,
  listingLink,
  compact = false,
  superHighlight = false,
}: {
  item: ContentItem;
  listingLink: string | null;
  compact?: boolean;
  superHighlight?: boolean;
}) {
  const typeLabel = item.listingTypeLabel ?? item.listingGroupLabel ?? 'İlan';
  const description = item.description || item.detail;
  const displayImage = resolveContextualListingImage({
    title: item.title,
    description: description,
    categorySlug: item.listingGroupLabel || item.tag,
    categoryName: typeLabel,
    sector: item.sector,
    imageUrl: item.imageUrl,
    coverUrl: item.coverUrl,
  });

  const kickerParts = [typeLabel];
  if (item.location) kickerParts.push(item.location);
  const kickerText = kickerParts.join(' · ');

  return (
    <article
      className={cn(
        'group flex h-full flex-col overflow-hidden rounded-2xl',
        'bg-white dark:bg-zinc-900 transition-all duration-300 ease-out',
        superHighlight
          ? 'border-2 border-amber-400/80 dark:border-amber-500/70 ring-1 ring-amber-500/15 shadow-[0_4px_20px_rgba(245,158,11,0.14),0_14px_30px_-10px_rgba(15,23,42,0.08)] hover:border-amber-500 hover:-translate-y-1 hover:shadow-[0_8px_28px_rgba(245,158,11,0.26),0_18px_36px_-10px_rgba(15,23,42,0.14)]'
          : 'border border-slate-200/95 dark:border-zinc-800 ring-1 ring-slate-900/[0.03] dark:ring-white/[0.04] shadow-[0_1px_2px_rgba(15,23,42,0.05),0_8px_20px_-6px_rgba(15,23,42,0.09),0_18px_34px_-16px_rgba(15,23,42,0.08)] dark:shadow-[0_2px_6px_rgba(0,0,0,0.35),0_14px_28px_-10px_rgba(0,0,0,0.5)] hover:border-amber-400/80 dark:hover:border-amber-500/60 hover:-translate-y-1 hover:shadow-[0_4px_10px_rgba(15,23,42,0.06),0_18px_36px_-8px_rgba(15,23,42,0.14),0_24px_46px_-14px_rgba(245,158,11,0.22)]',
        listingLink && 'cursor-pointer',
      )}
    >
      {/* 1. ÜST SAF GÖRSEL ALANI (Süper İlanlarda Daha Büyük Vitrin Ölçeği) */}
      <div className={cn('bg-white dark:bg-zinc-900', superHighlight ? 'p-2.5' : 'p-2')}>
        <div
          className={cn(
            'relative aspect-[16/9] sm:aspect-auto w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-zinc-800 ring-1 ring-slate-900/[0.04] dark:ring-white/[0.06]',
            superHighlight ? 'sm:h-[146px]' : 'sm:h-[106px]',
          )}
        >
          <Image
            src={displayImage}
            alt={item.title}
            fill
            loading="lazy"
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.045]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
            unoptimized
          />

          {/* Sağ Üst Sade Favori Butonu */}
          {item.listingId && (
            <div className="absolute top-1.5 right-1.5 z-10">
              <div className="rounded-xl bg-black/35 backdrop-blur-md p-0.5 border border-white/15 hover:bg-black/55 transition-colors">
                <FavoriteButton listingId={item.listingId as ListingId} title={item.title} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* GİRİŞİMBEE AYRIM ÇİZGİSİ (Görsel ile Metin Arasında) */}
      <div
        className={cn(
          'h-px bg-slate-200/90 dark:bg-zinc-700/80 shrink-0',
          superHighlight ? 'mx-3' : 'mx-2.5',
        )}
        aria-hidden="true"
      />

      {/* 2. ALT EDİTORYAL İÇERİK VE AKSİYON BLOĞU */}
      <div
        className={cn(
          'flex flex-1 min-w-0 flex-col justify-between bg-gradient-to-b from-amber-50/25 via-white to-white dark:from-amber-500/[0.04] dark:via-zinc-900 dark:to-zinc-900',
          superHighlight
            ? 'px-3.5 pt-2.5 pb-3.5'
            : compact
              ? 'px-3 py-2'
              : 'px-3 pt-2 pb-2.5',
        )}
      >
        <div className="min-w-0">
          {/* Kategori ve Konum Üst Satırı */}
          <div className="flex items-center gap-1.5 min-w-0">
            {superHighlight && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-slate-950">
                <Zap className="h-3 w-3 fill-slate-950" />
                <span>Süper</span>
              </span>
            )}
            <span
              className={cn(
                'block font-semibold tracking-[0.04em] text-amber-700/90 dark:text-amber-400/90 truncate',
                superHighlight ? 'text-[10.5px]' : 'text-[9.5px]',
              )}
            >
              {kickerText}
            </span>
          </div>

          {/* İlan Başlığı */}
          <h3
            className={cn(
              'font-display font-semibold tracking-[-0.015em] text-[#0F172A] dark:text-zinc-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors line-clamp-2 [text-wrap:balance]',
              superHighlight
                ? 'mt-1.5 text-[15px] leading-[1.28] min-h-[2.56em]'
                : compact
                  ? 'mt-1 text-[13px] leading-[1.25] min-h-[2.5em]'
                  : 'mt-1 text-[13.5px] leading-[1.25] min-h-[2.5em]',
            )}
          >
            {item.title}
          </h3>

          {/* Kısa Açıklama */}
          {description ? (
            <p
              className={cn(
                'text-slate-600 dark:text-zinc-400 line-clamp-2',
                superHighlight
                  ? 'mt-1.5 text-[12.5px] leading-[1.42] min-h-[2.84em]'
                  : compact
                    ? 'mt-1 text-[11px] leading-[1.38] min-h-[2.76em]'
                    : 'mt-1 text-[11.5px] leading-[1.38] min-h-[2.76em]',
              )}
            >
              {description}
            </p>
          ) : null}

          {/* Gerçek Şirket Adı (Varsa — "Doğrulanmış Üye" yer tutucusu asla gösterilmez) */}
          {item.companyName ? (
            <div className="mt-1 flex items-center gap-1 min-w-0 text-[10.5px] font-medium text-slate-500 dark:text-zinc-400">
              <Building2 className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{item.companyName}</span>
            </div>
          ) : null}
        </div>

        {/* 3. ALT KEHRİBAR İNCELE ÇUBUĞU (Hover'da Yanıp Söner) */}
        <div
          className={cn(
            'gc-incele-hover-pulse w-full rounded-xl bg-amber-50/95 group-hover:bg-amber-500 dark:bg-amber-500/15 dark:group-hover:bg-amber-500 border border-amber-200/80 group-hover:border-amber-500 dark:border-amber-500/25 px-3 flex items-center justify-center transition-colors duration-200',
            superHighlight ? 'mt-3 py-2' : 'mt-2 py-1.5',
          )}
        >
          <span
            className={cn(
              'font-display font-semibold tracking-[0.02em] text-amber-950 group-hover:text-slate-950 dark:text-amber-300 dark:group-hover:text-slate-950 transition-colors duration-200',
              superHighlight ? 'text-[13px]' : compact ? 'text-[11.5px]' : 'text-[12px]',
            )}
          >
            İncele
          </span>
        </div>
      </div>
    </article>
  );
}

function LegacyContentCardLayout({
  item,
  isArticle,
  listingLink,
  resolvedAccent,
}: {
  item: ContentItem;
  isArticle: boolean;
  listingLink: string | null;
  resolvedAccent: string;
}) {
  return (
    <article
      className={cn(
        'group flex h-full flex-col gc-card-interactive p-4',
        isArticle && 'sm:flex-row sm:items-center sm:gap-4',
        listingLink && 'cursor-pointer',
      )}
    >
      {item.type === 'person' && item.initials && (
        <div className="mb-3 flex items-start gap-3 sm:mb-0">
          <Avatar initials={item.initials} accent={resolvedAccent} />
          <div className="min-w-0 flex-1">
            <CardHeader item={item} />
            <CardBody item={item} accent={resolvedAccent} />
          </div>
        </div>
      )}

      {item.type !== 'person' && (
        <>
          <CardHeader item={item} />
          <CardBody item={item} accent={resolvedAccent} />
        </>
      )}

      {!isArticle && (
        <div className="mt-auto pt-3">
          <CardFooter item={item} accent={resolvedAccent} listingLink={listingLink} />
        </div>
      )}

      {isArticle && (
        <div className="mt-3 flex items-center justify-between sm:mt-0 sm:ml-auto sm:flex-col sm:items-end sm:gap-2">
          {item.meta && <span className="text-xs text-muted-foreground">{item.meta}</span>}
          <span
            className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground transition-colors duration-200 group-hover:text-primary"
          >
            Oku
            <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      )}
    </article>
  );
}

function CardHeader({ item }: { item: ContentItem }) {
  if (item.type === 'person') {
    return (
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-foreground">{item.title}</h3>
          {item.trust && (
            <VerifiedBadgeGroup
              user={item.trust.user}
              company={item.trust.company}
              investor={item.trust.investor}
            />
          )}
          {item.subtitle && (
            <p className="mt-0.5 text-xs text-muted-foreground">{item.subtitle}</p>
          )}
        </div>
        {item.timeAgo && (
          <span className="shrink-0 text-[11px] text-muted-foreground">{item.timeAgo}</span>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        {item.emoji && (
          <span className="shrink-0 text-lg" role="img" aria-hidden>
            {item.emoji}
          </span>
        )}
        {!item.emoji && item.type !== 'article' && item.type !== 'story' && (
          <TypeIcon type={item.type} />
        )}
        <h3 className="truncate text-sm font-semibold text-foreground">{item.title}</h3>
        {item.trust && (
          <VerifiedBadgeGroup
            user={item.trust.user}
            company={item.trust.company}
            investor={item.trust.investor}
          />
        )}
      </div>
      {item.timeAgo && (
        <span className="shrink-0 text-[11px] text-muted-foreground">{item.timeAgo}</span>
      )}
    </div>
  );
}

function CardBody({ item, accent }: { item: ContentItem; accent?: string }) {
  if (item.type === 'person') {
    return (
      <div className="mt-2 space-y-1">
        {item.detail && (
          <p className="text-xs font-medium text-foreground">{item.detail}</p>
        )}
        {item.location && <p className="text-xs text-muted-foreground">{item.location}</p>}
      </div>
    );
  }

  if (item.type === 'job') {
    return (
      <div className="mt-2 space-y-1">
        {item.subtitle && (
          <p className="text-xs font-medium text-muted-foreground">{item.subtitle}</p>
        )}
        {item.detail && (
          <p className="text-sm font-medium" style={{ color: accent }}>
            {item.detail}
          </p>
        )}
        {item.location && <p className="text-xs text-muted-foreground">{item.location}</p>}
      </div>
    );
  }

  if (item.type === 'article' || item.type === 'story') {
    return (
      <div className="mt-1.5">
        {item.detail && (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
        )}
      </div>
    );
  }

  return (
    <div className="mt-2 space-y-1">
      {item.detail && (
        <p className="text-xs font-medium text-foreground">{item.detail}</p>
      )}
      {item.location && <p className="text-xs text-muted-foreground">{item.location}</p>}
    </div>
  );
}

function CardFooter({
  item,
  accent,
  listingLink,
}: {
  item: ContentItem;
  accent?: string;
  listingLink?: string | null;
}) {
  const contactVariant =
    item.type === 'person' ? 'profile' : item.type === 'job' ? 'message' : 'detail';

  return (
    <div className="flex items-center justify-between">
      {item.tag && (
        <GcTag variant="category" color={accent}>
          {item.tag}
        </GcTag>
      )}
      {item.trust && (
        <VerifiedBadgeGroup
          user={item.trust.user}
          company={item.trust.company}
          investor={item.trust.investor}
          className={item.tag ? '' : 'ml-0'}
        />
      )}
      {listingLink ? (
        <div className="ml-auto flex items-center gap-2.5">
          <span className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground transition-colors duration-200 group-hover:text-primary">
            Detay
            <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover:-translate-y-px group-hover:translate-x-px" />
          </span>
          {item.listingId && (
            <>
              <span className="h-3.5 w-px bg-border/80 shrink-0" aria-hidden />
              <FavoriteButton listingId={item.listingId as ListingId} title={item.title} />
            </>
          )}
        </div>
      ) : (
        <div className="ml-auto flex items-center gap-2.5">
          <ContactAction variant={contactVariant} />
          {item.listingId && (
            <>
              <span className="h-3.5 w-px bg-border/80 shrink-0" aria-hidden />
              <FavoriteButton listingId={item.listingId as ListingId} title={item.title} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function ContentCardCompact({ item, accent }: ContentCardProps) {
  const resolvedAccent = accent ?? GC_ACCENT;
  const href = item.id ? listingHref(item.id) : undefined;

  const innerContent = (
    <>
      {item.initials ? (
        <Avatar initials={item.initials} accent={resolvedAccent} />
      ) : item.emoji ? (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted/60 text-lg">
          {item.emoji}
        </span>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground group-hover:text-primary transition-colors">{item.title}</p>
        <p className="truncate text-xs text-muted-foreground">
          {item.subtitle ?? item.detail ?? item.location}
        </p>
      </div>
      {item.timeAgo && (
        <span className="shrink-0 text-[11px] text-muted-foreground">{item.timeAgo}</span>
      )}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="group flex w-full items-center gap-3 rounded-xl border border-border/80 bg-card p-3 text-left shadow-soft transition-all duration-200 ease-smooth hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-card cursor-pointer"
      >
        {innerContent}
      </Link>
    );
  }

  return (
    <div
      className="group flex w-full items-center gap-3 rounded-xl border border-border/80 bg-card p-3 text-left shadow-soft transition-all duration-200 ease-smooth hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-card"
    >
      {innerContent}
    </div>
  );
}
