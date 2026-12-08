'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BadgeCheck,
  Briefcase,
  Calculator,
  ChevronDown,
  Coffee,
  Compass,
  Flame,
  Handshake,
  Landmark,
  Megaphone,
  Menu,
  Plus,
  Scale,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GirisimbeeLogo as SiteLogo } from '@/components/girisimco/logo';
import {
  HEADER_DISCOVER_GROUPS,
  HEADER_IDEAS_ITEMS,
  HEADER_RADAR_GROUPS,
  type HeaderAccent,
  type HeaderIconName,
} from '@/components/girisimco/header.config';
import { MVP_COPY } from '@/features/shared/config/features';
import { AuthMenu } from '@/features/authentication/components/auth-menu';
import { MobileAuthLinks } from '@/features/authentication/components/mobile-auth-links';
import { MarketplaceNotificationsBell } from '@/components/girisimco/marketplace-notifications-bell';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { cn } from '@/lib/utils';

const HEADER_ICONS: Record<HeaderIconName, React.ComponentType<{ className?: string }>> = {
  briefcase: Briefcase,
  users: Users,
  handshake: Handshake,
  store: Store,
  coffee: Coffee,
  wrench: Wrench,
  'shopping-bag': ShoppingBag,
  flame: Flame,
  sparkles: Sparkles,
  compass: Compass,
  calculator: Calculator,
  scale: Scale,
  landmark: Landmark,
  'badge-check': BadgeCheck,
  zap: Zap,
  megaphone: Megaphone,
};

const ACCENT_STYLES: Record<
  HeaderAccent,
  {
    headerText: string;
    rowHover: string;
    iconBox: string;
    titleHover: string;
    mobileIcon: string;
  }
> = {
  emerald: {
    headerText: 'text-emerald-600 dark:text-emerald-400',
    rowHover: 'hover:bg-emerald-500/10 hover:border-emerald-500/20',
    iconBox: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    titleHover: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400',
    mobileIcon: 'text-emerald-500',
  },
  amber: {
    headerText: 'text-amber-600 dark:text-amber-400',
    rowHover: 'hover:bg-amber-500/10 hover:border-amber-500/20',
    iconBox: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    titleHover: 'group-hover:text-amber-600 dark:group-hover:text-amber-400',
    mobileIcon: 'text-amber-500',
  },
  sky: {
    headerText: 'text-sky-600 dark:text-sky-400',
    rowHover: 'hover:bg-sky-500/10 hover:border-sky-500/20',
    iconBox: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    titleHover: 'group-hover:text-sky-600 dark:group-hover:text-sky-400',
    mobileIcon: 'text-sky-500',
  },
  indigo: {
    headerText: 'text-indigo-600 dark:text-indigo-400',
    rowHover: 'hover:bg-indigo-500/10 hover:border-indigo-500/20',
    iconBox: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    titleHover: 'group-hover:text-indigo-600 dark:group-hover:text-indigo-400',
    mobileIcon: 'text-indigo-500',
  },
  rose: {
    headerText: 'text-rose-600 dark:text-rose-400',
    rowHover: 'hover:bg-rose-500/10 hover:border-rose-500/20',
    iconBox: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    titleHover: 'group-hover:text-rose-600 dark:group-hover:text-rose-400',
    mobileIcon: 'text-rose-500',
  },
  purple: {
    headerText: 'text-purple-600 dark:text-purple-400',
    rowHover: 'hover:bg-purple-500/10 hover:border-purple-500/20',
    iconBox: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    titleHover: 'group-hover:text-purple-600 dark:group-hover:text-purple-400',
    mobileIcon: 'text-purple-500',
  },
};

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const headerRef = useRef<HTMLElement>(null);
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
  }, [pathname]);

  // Close mobile menu on click outside or escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMobileOpen(false);
        setActiveDropdown(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setActiveDropdown(null);
      }
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        router.push('/ara');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [router]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleMouseEnter = (name: string) => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setActiveDropdown(name);
  };

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  };

  const handleSearchSubmit = (queryStr: string) => {
    const trimmed = queryStr.trim();
    if (!trimmed) {
      if (pathname !== '/ara') {
        router.push('/ara');
      }
      return;
    }
    router.push(`/ara?q=${encodeURIComponent(trimmed)}`);
  };

  const closeAllMenus = () => {
    setActiveDropdown(null);
    setMobileOpen(false);
  };

  const handleCreateListingClick = () => {
    closeAllMenus();
    if (pathname === '/ilan/olustur' && typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('gc:create-listing-home'));
    }
  };

  return (
    <header
      ref={headerRef}
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300 border-b bg-white dark:bg-zinc-950',
        scrolled
          ? 'border-slate-200/90 shadow-[0_4px_20px_-8px_rgba(0,0,0,0.08)] dark:border-zinc-800'
          : 'border-slate-200/80 dark:border-zinc-800/80',
      )}
    >
      <div className="relative mx-auto flex h-[var(--gc-header-height)] max-w-[1440px] items-center justify-between gap-1.5 sm:gap-2 lg:gap-3 xl:gap-4 px-3.5 sm:px-5 lg:px-5 xl:px-8">
        {/* Sol: Logo */}
        <div className="relative z-30 flex shrink-0 items-center">
          <SiteLogo className="shrink-0" onNavigate={closeAllMenus} />
        </div>

        {/* ========================================================================= */}
        {/* ORTA MENÜ ELEMANLARI (HİZALANMIŞ AKIŞKAN DESKTOP NAV)                    */}
        {/* ========================================================================= */}
        <nav
          className="hidden lg:flex items-center justify-center gap-0.5 xl:gap-1.5 2xl:gap-2 text-[11.5px] xl:text-xs 2xl:text-[13px] font-bold text-slate-700 dark:text-zinc-200 flex-1 min-w-0 z-20 relative mx-1 xl:mx-auto"
          onMouseLeave={handleMouseLeave}
        >
          {/* 1. İLANLARI KEŞFET */}
          <div onMouseEnter={() => handleMouseEnter('discover')} className="relative">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'discover' ? null : 'discover')}
              className={cn(
                'px-2 xl:px-2.5 2xl:px-3 py-1.5 rounded-full transition-all duration-150 flex items-center gap-1 xl:gap-1.5 cursor-pointer select-none whitespace-nowrap shrink-0',
                activeDropdown === 'discover'
                  ? 'bg-slate-100 dark:bg-zinc-800 text-slate-950 dark:text-white'
                  : 'hover:bg-slate-100/80 dark:hover:bg-zinc-800/60 hover:text-slate-950 dark:hover:text-white',
              )}
            >
              <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                <span className="hidden xl:inline">İlanları </span>
                <span>Keşfet</span>
              </span>
              <ChevronDown
                className={cn(
                  'w-3 h-3 text-slate-400 transition-transform duration-200 shrink-0',
                  activeDropdown === 'discover' && 'rotate-180 text-slate-700 dark:text-zinc-200',
                )}
              />
            </button>
          </div>

          {/* 2. İŞ FİKİRLERİ */}
          <div onMouseEnter={() => handleMouseEnter('ideas')} className="relative">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'ideas' ? null : 'ideas')}
              className={cn(
                'px-2 xl:px-2.5 2xl:px-3 py-1.5 rounded-full transition-all duration-150 flex items-center gap-1 xl:gap-1.5 cursor-pointer select-none whitespace-nowrap shrink-0',
                activeDropdown === 'ideas'
                  ? 'bg-slate-100 dark:bg-zinc-800 text-slate-950 dark:text-white'
                  : 'hover:bg-slate-100/80 dark:hover:bg-zinc-800/60 hover:text-slate-950 dark:hover:text-white',
              )}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>İş Fikirleri</span>
              <ChevronDown
                className={cn(
                  'w-3 h-3 text-slate-400 transition-transform duration-200 shrink-0',
                  activeDropdown === 'ideas' && 'rotate-180 text-slate-700 dark:text-zinc-200',
                )}
              />
            </button>
          </div>

          {/* 3. GİRİŞİM İŞ RADARI */}
          <div onMouseEnter={() => handleMouseEnter('ai-tools')} className="relative">
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'ai-tools' ? null : 'ai-tools')}
              className={cn(
                'px-2 xl:px-2.5 2xl:px-3 py-1.5 rounded-full transition-all duration-150 flex items-center gap-1 xl:gap-1.5 cursor-pointer select-none whitespace-nowrap shrink-0',
                activeDropdown === 'ai-tools'
                  ? 'bg-slate-100 dark:bg-zinc-800 text-slate-950 dark:text-white'
                  : 'hover:bg-slate-100/80 dark:hover:bg-zinc-800/60 hover:text-slate-950 dark:hover:text-white',
              )}
            >
              <Zap className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500 shrink-0" />
              <span>
                <span className="hidden 2xl:inline">Girişim </span>
                <span>İş Radarı</span>
              </span>
              <ChevronDown
                className={cn(
                  'w-3 h-3 text-slate-400 transition-transform duration-200 shrink-0',
                  activeDropdown === 'ai-tools' && 'rotate-180 text-slate-700 dark:text-zinc-200',
                )}
              />
            </button>
          </div>

          {/* 4. DOĞRUDAN SÜPER VİTRİN BAĞLANTISI */}
          <Link
            href="/kesfet"
            onClick={closeAllMenus}
            className={cn(
              'px-2 xl:px-2.5 2xl:px-3 py-1.5 rounded-full transition-all flex items-center gap-1 xl:gap-1.5 cursor-pointer select-none whitespace-nowrap shrink-0',
              pathname === '/kesfet'
                ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                : 'hover:bg-slate-100/80 dark:hover:bg-zinc-800/60 hover:text-slate-950 dark:hover:text-white text-slate-700 dark:text-zinc-200',
            )}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>Süper Vitrin</span>
          </Link>

          {/* ========================================================================= */}
          {/* ORTAK ORTALANMIŞ AÇILIR POPOVER PENCERE                                   */}
          {/* ========================================================================= */}
          {activeDropdown && (
            <div
              className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 z-50 animate-in fade-in-0 zoom-in-95 duration-150"
              onMouseEnter={() => {
                if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
              }}
              onMouseLeave={handleMouseLeave}
            >
              {/* 1. İLANLARI KEŞFET (3-KOLONLU YENİ MİMARİ MEGA MENÜ) */}
              {activeDropdown === 'discover' && (
                <div className="w-[820px] bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200/90 dark:border-zinc-800 shadow-2xl p-4 backdrop-blur-2xl">
                  <div className="grid grid-cols-3 divide-x divide-slate-200/70 dark:divide-zinc-800/80">
                    {HEADER_DISCOVER_GROUPS.map((group, idx) => {
                      const GroupIcon = HEADER_ICONS[group.icon];
                      const groupStyle = ACCENT_STYLES[group.accent];
                      return (
                        <div
                          key={group.id}
                          className={cn(
                            'space-y-1',
                            idx === 0 ? 'pr-3' : idx === HEADER_DISCOVER_GROUPS.length - 1 ? 'pl-3' : 'px-3',
                          )}
                        >
                          <div
                            className={cn(
                              'px-2 py-1 font-display text-[10px] font-extrabold uppercase tracking-[0.1em] flex items-center gap-1.5',
                              groupStyle.headerText,
                            )}
                          >
                            <GroupIcon className="w-3.5 h-3.5 shrink-0" />
                            <span>{group.title}</span>
                          </div>

                          {group.items.map((item) => {
                            const ItemIcon = HEADER_ICONS[item.icon];
                            const itemStyle = ACCENT_STYLES[item.accent];
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={closeAllMenus}
                                className={cn(
                                  'p-2 rounded-xl border border-transparent transition-all flex items-start gap-2.5 group',
                                  itemStyle.rowHover,
                                )}
                              >
                                <span
                                  className={cn(
                                    'p-1.5 rounded-lg shrink-0 group-hover:scale-105 transition-transform',
                                    itemStyle.iconBox,
                                  )}
                                >
                                  <ItemIcon className="w-3.5 h-3.5" />
                                </span>
                                <div className="min-w-0">
                                  <span
                                    className={cn(
                                      'block text-xs font-bold text-slate-900 dark:text-white leading-tight transition-colors',
                                      itemStyle.titleHover,
                                    )}
                                  >
                                    {item.title}
                                  </span>
                                  <span className="block text-[10.5px] font-medium text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                                    {item.description}
                                  </span>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>

                  {/* Alt Şerit: Süper Vitrin */}
                  <div className="mt-3.5 pt-2.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between px-2">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                      Tüm kategorilerdeki öne çıkan onaylı vitrin ilanları
                    </span>
                    <Link
                      href="/kesfet"
                      onClick={closeAllMenus}
                      className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1.5 py-1 px-2.5 rounded-lg hover:bg-emerald-500/10 transition-colors"
                    >
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                      <span>Tüm Süper Vitrin İlanları →</span>
                    </Link>
                  </div>
                </div>
              )}

              {/* 2. İŞ FİKİRLERİ VE MARKET (2×2 DENGELİ POPOVER) */}
              {activeDropdown === 'ideas' && (
                <div className="w-[560px] bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200/90 dark:border-zinc-800 shadow-2xl p-3.5 grid grid-cols-2 gap-2 backdrop-blur-2xl">
                  {HEADER_IDEAS_ITEMS.map((item) => {
                    const ItemIcon = HEADER_ICONS[item.icon];
                    const itemStyle = ACCENT_STYLES[item.accent];
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={closeAllMenus}
                        className={cn(
                          'p-2.5 rounded-2xl border border-transparent transition-all flex items-start gap-2.5 group',
                          itemStyle.rowHover,
                        )}
                      >
                        <span
                          className={cn(
                            'p-2 rounded-xl shrink-0 group-hover:scale-105 transition-transform',
                            itemStyle.iconBox,
                          )}
                        >
                          <ItemIcon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <span
                            className={cn(
                              'block text-xs font-bold text-slate-900 dark:text-white leading-tight transition-colors',
                              itemStyle.titleHover,
                            )}
                          >
                            {item.title}
                          </span>
                          <span className="block text-[10.5px] font-medium text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                            {item.description}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* 3. GİRİŞİM İŞ RADARI (7 SEKMELİ KOKPİT 1 + KOKPİT 2 MEGA MENÜ) */}
              {activeDropdown === 'ai-tools' && (
                <div className="w-[660px] bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200/90 dark:border-zinc-800 shadow-2xl p-4 backdrop-blur-2xl">
                  <div className="grid grid-cols-2 divide-x divide-slate-200/70 dark:divide-zinc-800/80">
                    {HEADER_RADAR_GROUPS.map((group, idx) => {
                      const GroupIcon = HEADER_ICONS[group.icon];
                      const groupStyle = ACCENT_STYLES[group.accent];
                      return (
                        <div
                          key={group.id}
                          className={cn(
                            'flex flex-col justify-between space-y-1',
                            idx === 0 ? 'pr-3.5' : 'pl-3.5',
                          )}
                        >
                          <div className="space-y-1">
                            <div
                              className={cn(
                                'px-2 py-1 font-display text-[10px] font-extrabold uppercase tracking-[0.1em] flex items-center gap-1.5',
                                groupStyle.headerText,
                              )}
                            >
                              <GroupIcon className="w-3.5 h-3.5 shrink-0" />
                              <span>{group.title}</span>
                            </div>

                            {group.items.map((item) => {
                              const ItemIcon = HEADER_ICONS[item.icon];
                              const itemStyle = ACCENT_STYLES[item.accent];
                              return (
                                <Link
                                  key={item.href}
                                  href={item.href}
                                  onClick={closeAllMenus}
                                  className={cn(
                                    'p-2 rounded-xl border border-transparent transition-all flex items-start gap-2.5 group',
                                    itemStyle.rowHover,
                                  )}
                                >
                                  <span
                                    className={cn(
                                      'p-1.5 rounded-lg shrink-0 group-hover:scale-105 transition-transform',
                                      itemStyle.iconBox,
                                    )}
                                  >
                                    <ItemIcon className="w-4 h-4" />
                                  </span>
                                  <div className="min-w-0">
                                    <span
                                      className={cn(
                                        'block text-xs font-bold text-slate-900 dark:text-white leading-tight transition-colors',
                                        itemStyle.titleHover,
                                      )}
                                    >
                                      {item.title}
                                    </span>
                                    <span className="block text-[10.5px] font-medium text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                                      {item.description}
                                    </span>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>

                          {idx === 1 && (
                            <div className="pt-2 mt-1 border-t border-slate-100 dark:border-zinc-800/80 px-2">
                              <Link
                                href="/#cockpit-container"
                                onClick={closeAllMenus}
                                className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-zinc-300 hover:text-amber-600 dark:hover:text-amber-400 py-1.5 transition-colors"
                              >
                                <span>81 İl ve 973 İlçe Senkronize Kokpitler</span>
                                <span aria-hidden>→</span>
                              </Link>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </nav>

        {/* ========================================================================= */}
        {/* SAĞ ALAN: BİLDİRİM, PROFİL, TEMA VE İLAN VER BUTONU                       */}
        {/* ========================================================================= */}
        <div className="relative z-20 flex shrink-0 items-center gap-1 sm:gap-1.5 xl:gap-2">
          <MarketplaceNotificationsBell />

          <AuthMenu />

          <ThemeToggle className="hidden sm:inline-flex lg:hidden xl:inline-flex h-9 w-9 rounded-full" />

          <Button
            size="sm"
            className="hidden sm:inline-flex h-8.5 xl:h-9 rounded-full bg-gradient-to-r from-emerald-500 to-[#00A86B] hover:from-emerald-600 hover:to-[#00925D] px-3 xl:px-4 text-xs font-black text-white shadow-sm shadow-emerald-500/25 hover:shadow-md hover:shadow-emerald-500/35 hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap"
            asChild
          >
            <Link href="/ilan/olustur" onClick={handleCreateListingClick}>
              <Plus className="mr-1 h-3.5 w-3.5 stroke-[2.5]" />
              {MVP_COPY.postCta}
            </Link>
          </Button>

          {/* Mobil Menü Butonu */}
          <button
            type="button"
            className="flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-all cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Menüyü kapat' : 'Menüyü aç'}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MOBİL AÇILIR MENÜ (MOBILE DRAWER — YENİ MİMARİ İLE TAM SENKRONİZE)       */}
      {/* ========================================================================= */}
      {mobileOpen && (
        <div className="border-t border-slate-200/80 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 px-4 sm:px-5 py-4 shadow-xl backdrop-blur-xl lg:hidden animate-in fade-in-0 slide-in-from-top-2 duration-200 max-h-[calc(100dvh-var(--gc-header-height))] overflow-y-auto">
          {/* Mobil Arama Çubuğu */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setMobileOpen(false);
              handleSearchSubmit(mobileSearchQuery);
            }}
            className="mb-3 flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-zinc-200"
            role="search"
          >
            <button type="submit" className="text-slate-400" aria-label="Ara">
              <Search className="h-4 w-4" />
            </button>
            <input
              type="search"
              value={mobileSearchQuery}
              onChange={(e) => setMobileSearchQuery(e.target.value)}
              placeholder="İlan, girişim veya niş fikir ara..."
              className="w-full bg-transparent text-xs placeholder:text-slate-400 focus:outline-none dark:placeholder:text-zinc-500"
              aria-label="İlan veya girişim ara"
            />
          </form>

          {/* Mobil Kategorik Linkler */}
          <div className="space-y-3 text-xs font-bold text-slate-700 dark:text-zinc-200">
            {/* 1. İlan ve Fırsat Kategorileri */}
            <div>
              <div className="px-2 py-1 text-[10.5px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5" />
                  İlanları Keşfet
                </span>
                <Link
                  href="/kesfet"
                  onClick={closeAllMenus}
                  className="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-0.5"
                >
                  <Flame className="w-3 h-3 fill-current" />
                  Süper Vitrin
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-1.5 mt-1">
                {HEADER_DISCOVER_GROUPS.flatMap((group) => group.items).map((item) => {
                  const ItemIcon = HEADER_ICONS[item.icon];
                  const itemStyle = ACCENT_STYLES[item.accent];
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeAllMenus}
                      className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center gap-2 transition-colors"
                    >
                      <ItemIcon className={cn('w-3.5 h-3.5 shrink-0', itemStyle.mobileIcon)} />
                      <span className="truncate">{item.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* 2. İş Fikirleri ve Market */}
            <div>
              <div className="px-2 py-1 text-[10.5px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 fill-current" />
                İş Fikirleri ve Market
              </div>
              <div className="grid grid-cols-2 gap-1.5 mt-1">
                {HEADER_IDEAS_ITEMS.map((item) => {
                  const ItemIcon = HEADER_ICONS[item.icon];
                  const itemStyle = ACCENT_STYLES[item.accent];
                  return (
                    <Link
                      key={`mobile-idea-${item.href}`}
                      href={item.href}
                      onClick={closeAllMenus}
                      className="p-2 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-800/40 flex items-center gap-2"
                    >
                      <ItemIcon className={cn('w-3.5 h-3.5 shrink-0', itemStyle.mobileIcon)} />
                      <span className="text-[11px] font-semibold truncate">{item.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* 3. Girişim İş Radarı ve Referans (7 Kokpit Sekmesi) */}
            <div>
              <div className="px-2 py-1 text-[10.5px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                <Zap className="w-3 h-3 fill-current" />
                Girişim İş Radarı ve Referans
              </div>
              <div className="grid grid-cols-2 gap-1.5 mt-1">
                {HEADER_RADAR_GROUPS.flatMap((group) => group.items).map((item) => {
                  const ItemIcon = HEADER_ICONS[item.icon];
                  const itemStyle = ACCENT_STYLES[item.accent];
                  return (
                    <Link
                      key={`mobile-radar-${item.href}`}
                      href={item.href}
                      onClick={closeAllMenus}
                      className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 flex items-center gap-2 transition-colors"
                    >
                      <ItemIcon className={cn('w-3.5 h-3.5 shrink-0', itemStyle.mobileIcon)} />
                      <span className="text-[11px] font-semibold truncate">{item.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-zinc-800 space-y-2">
            <MobileAuthLinks onNavigate={closeAllMenus} />
            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 dark:border-zinc-800 px-3 py-2">
              <span className="text-xs text-slate-500">Görünüm Teması</span>
              <ThemeToggle />
            </div>
            <Button size="sm" className="w-full rounded-full bg-[#00A86B] hover:bg-[#00925D] font-bold" asChild>
              <Link href="/ilan/olustur" onClick={handleCreateListingClick}>
                <Plus className="mr-1 h-3.5 w-3.5" />
                {MVP_COPY.postCta}
              </Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
