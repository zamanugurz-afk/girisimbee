'use client';

import React, { Suspense, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MVP_COPY } from '@/features/shared';
import { cn } from '@/lib/utils';
import { resolveContextualPostListingHref } from '@/features/listings/utils/contextual-post-listing-href';

interface PostListingButtonProps {
  isListingPage?: boolean;
  mobile?: boolean;
  onClick?: () => void;
  className?: string;
}

function ContextualButtonInner({
  isListingPage,
  mobile = false,
  onClick,
  className,
}: PostListingButtonProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const href = useMemo(() => {
    return resolveContextualPostListingHref(pathname, searchParams);
  }, [pathname, searchParams]);

  if (mobile) {
    return (
      <Button
        size="sm"
        className={cn(
          'w-full rounded-full bg-[#00A86B] hover:bg-[#00925D] font-bold',
          isListingPage && 'animate-periodic-cta ring-2 ring-emerald-400/80',
          className
        )}
        asChild
      >
        <Link href={href} onClick={onClick}>
          <Plus className="mr-1 h-3.5 w-3.5" />
          {MVP_COPY.postCta}
        </Link>
      </Button>
    );
  }

  return (
    <Button
      size="sm"
      className={cn(
        'hidden sm:inline-flex h-8.5 xl:h-9 rounded-full bg-gradient-to-r from-emerald-500 to-[#00A86B] hover:from-emerald-600 hover:to-[#00925D] px-3 xl:px-4 text-xs font-black text-white shadow-sm shadow-emerald-500/25 hover:shadow-md hover:shadow-emerald-500/35 hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer',
        isListingPage && 'animate-periodic-cta ring-2 ring-emerald-400/80',
        className
      )}
      asChild
    >
      <Link href={href} onClick={onClick}>
        <Plus className="mr-1 h-3.5 w-3.5 stroke-[2.5]" />
        {MVP_COPY.postCta}
      </Link>
    </Button>
  );
}

function FallbackButton({
  isListingPage,
  mobile = false,
  onClick,
  className,
}: PostListingButtonProps) {
  const pathname = usePathname();
  const href = resolveContextualPostListingHref(pathname, null);

  if (mobile) {
    return (
      <Button
        size="sm"
        className={cn(
          'w-full rounded-full bg-[#00A86B] hover:bg-[#00925D] font-bold',
          isListingPage && 'animate-periodic-cta ring-2 ring-emerald-400/80',
          className
        )}
        asChild
      >
        <Link href={href} onClick={onClick}>
          <Plus className="mr-1 h-3.5 w-3.5" />
          {MVP_COPY.postCta}
        </Link>
      </Button>
    );
  }

  return (
    <Button
      size="sm"
      className={cn(
        'hidden sm:inline-flex h-8.5 xl:h-9 rounded-full bg-gradient-to-r from-emerald-500 to-[#00A86B] hover:from-emerald-600 hover:to-[#00925D] px-3 xl:px-4 text-xs font-black text-white shadow-sm shadow-emerald-500/25 hover:shadow-md hover:shadow-emerald-500/35 hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer',
        isListingPage && 'animate-periodic-cta ring-2 ring-emerald-400/80',
        className
      )}
      asChild
    >
      <Link href={href} onClick={onClick}>
        <Plus className="mr-1 h-3.5 w-3.5 stroke-[2.5]" />
        {MVP_COPY.postCta}
      </Link>
    </Button>
  );
}

export function ContextualPostListingButton(props: PostListingButtonProps) {
  return (
    <Suspense fallback={<FallbackButton {...props} />}>
      <ContextualButtonInner {...props} />
    </Suspense>
  );
}
