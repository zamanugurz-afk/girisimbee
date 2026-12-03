'use client';

import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface MarketplaceSearchBarProps {
  defaultQuery?: string;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  autoFocus?: boolean;
}

export function MarketplaceSearchBar({
  defaultQuery = '',
  placeholder = 'İlan no, başlık veya şirket ara…',
  className,
  inputClassName,
  autoFocus,
}: MarketplaceSearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultQuery);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/ara?q=${encodeURIComponent(q)}` : '/ara');
  };

  return (
    <form onSubmit={submit} className={cn('relative', className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={cn(
          'h-10 min-h-[40px] w-full rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground transition-all duration-200 focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20',
          inputClassName,
        )}
      />
    </form>
  );
}
