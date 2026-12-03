'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Briefcase,
  ChevronDown,
  Coffee,
  Compass,
  Flame,
  Handshake,
  Landmark,
  Layers,
  Menu,
  Plus,
  Rocket,
  Search,
  Sparkles,
  Store,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GirisimbeeLogo as SiteLogo } from '@/components/girisimco/logo';
import { MVP_COPY } from '@/features/shared/config/features';
import { AuthMenu } from '@/features/authentication/components/auth-menu';
import { MobileAuthLinks } from '@/features/authentication/components/mobile-auth-links';
import { MarketplaceNotificationsBell } from '@/components/girisimco/marketplace-notifications-bell';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { cn } from '@/lib/utils';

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

  return (
    <header
      ref={headerRef}
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300 border-b bg-white dark:bg-zinc-950',
        scrolled
          ? 'border-slate-200/90 shadow-[0_4px_20px_-8px_rgba(0,0,0,0.08)] dark:border-zinc-800'
          : 'border-slate-200/80 dark:border-zinc-800/80'
      )}
    >
      <div className="relative mx-auto flex h-[var(--gc-header-height)] max-w-[1440px] items-center justify-between gap-1.5 sm:gap-2 lg:gap-3 xl:gap-4 px-3.5 sm:px-5 lg:px-5 xl:px-8">
        {/* Sol: Logo */}
        <div className="relative z-30 flex shrink-0 items-center">
          <SiteLogo
            className="shrink-0"
            onNavigate={() => {
              setActiveDropdown(null);
              setMobileOpen(false);
            }}
          />
        </div>

        {/* ========================================================================= */}
        {/* ORTA MENÜ ELEMANLARI (HİZALANMIŞ AKIŞKAN DESKTOP NAV)                    */}
        {/* ========================================================================= */}
        <nav
          className="hidden lg:flex items-center justify-center gap-0.5 xl:gap-1.5 2xl:gap-2 text-[11.5px] xl:text-xs 2xl:text-[13px] font-bold text-slate-700 dark:text-zinc-200 flex-1 min-w-0 z-20 relative mx-1 xl:mx-auto"
          onMouseLeave={handleMouseLeave}
        >
          {/* 1. İLANLARI KEŞFET (10 KATEGORİLİ MERKEZİ MEGA MENÜ) */}
          <div
            onMouseEnter={() => handleMouseEnter('discover')}
            className="relative"
          >
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'discover' ? null : 'discover')}
              className={cn(
                'px-2 xl:px-2.5 2xl:px-3 py-1.5 rounded-full transition-all duration-150 flex items-center gap-1 xl:gap-1.5 cursor-pointer select-none whitespace-nowrap shrink-0',
                activeDropdown === 'discover'
                  ? 'bg-slate-100 dark:bg-zinc-800 text-slate-950 dark:text-white'
                  : 'hover:bg-slate-100/80 dark:hover:bg-zinc-800/60 hover:text-slate-950 dark:hover:text-white'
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
                  activeDropdown === 'discover' && 'rotate-180 text-slate-700 dark:text-zinc-200'
                )}
              />
            </button>
          </div>

          {/* 2. İŞ FİKİRLERİ */}
          <div
            onMouseEnter={() => handleMouseEnter('ideas')}
            className="relative"
          >
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'ideas' ? null : 'ideas')}
              className={cn(
                'px-2 xl:px-2.5 2xl:px-3 py-1.5 rounded-full transition-all duration-150 flex items-center gap-1 xl:gap-1.5 cursor-pointer select-none whitespace-nowrap shrink-0',
                activeDropdown === 'ideas'
                  ? 'bg-slate-100 dark:bg-zinc-800 text-slate-950 dark:text-white'
                  : 'hover:bg-slate-100/80 dark:hover:bg-zinc-800/60 hover:text-slate-950 dark:hover:text-white'
              )}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>İş Fikirleri</span>
              <ChevronDown
                className={cn(
                  'w-3 h-3 text-slate-400 transition-transform duration-200 shrink-0',
                  activeDropdown === 'ideas' && 'rotate-180 text-slate-700 dark:text-zinc-200'
                )}
              />
            </button>
          </div>

          {/* 3. GİRİŞİM İŞ RADARI */}
          <div
            onMouseEnter={() => handleMouseEnter('ai-tools')}
            className="relative"
          >
            <button
              type="button"
              onClick={() => setActiveDropdown(activeDropdown === 'ai-tools' ? null : 'ai-tools')}
              className={cn(
                'px-2 xl:px-2.5 2xl:px-3 py-1.5 rounded-full transition-all duration-150 flex items-center gap-1 xl:gap-1.5 cursor-pointer select-none whitespace-nowrap shrink-0',
                activeDropdown === 'ai-tools'
                  ? 'bg-slate-100 dark:bg-zinc-800 text-slate-950 dark:text-white'
                  : 'hover:bg-slate-100/80 dark:hover:bg-zinc-800/60 hover:text-slate-950 dark:hover:text-white'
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
                  activeDropdown === 'ai-tools' && 'rotate-180 text-slate-700 dark:text-zinc-200'
                )}
              />
            </button>
          </div>

          {/* 4. DOĞRUDAN SÜPER VİTRİN BAĞLANTISI */}
          <Link
            href="/kesfet"
            className="px-2 xl:px-2.5 2xl:px-3 py-1.5 rounded-full hover:bg-slate-100/80 dark:hover:bg-zinc-800/60 hover:text-slate-950 dark:hover:text-white text-slate-700 dark:text-zinc-200 transition-all flex items-center gap-1 xl:gap-1.5 cursor-pointer select-none whitespace-nowrap shrink-0"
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
              {/* 1. İLANLARI KEŞFET (10 KATEGORİLİ 3-KOLONLU MERKEZİ MEGA MENÜ) */}
              {activeDropdown === 'discover' && (
                <div className="w-[780px] bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200/90 dark:border-zinc-800 shadow-2xl p-4 backdrop-blur-2xl">
                  <div className="grid grid-cols-3 gap-3">
                    {/* Kolon 1: Yatırım & Girişim */}
                    <div className="space-y-1">
                      <div className="px-2 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                        <Landmark className="w-3.5 h-3.5" />
                        <span>Yatırım ve Girişim</span>
                      </div>
                      <Link
                        href="/kategori/yatirim-ara"
                        className="p-2 rounded-xl hover:bg-emerald-500/10 transition-all flex items-start gap-2 group"
                      >
                        <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0 group-hover:scale-105 transition-transform">
                          <Rocket className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 leading-tight">
                            Yatırım Arayan Girişimler
                          </span>
                          <span className="block text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                            Girişim sunumları ve fonlama
                          </span>
                        </div>
                      </Link>
                      <Link
                        href="/ilan/olustur?category=yatirim-ara"
                        className="p-2 rounded-xl hover:bg-emerald-500/10 transition-all flex items-start gap-2 group"
                      >
                        <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0 group-hover:scale-105 transition-transform">
                          <Sparkles className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 leading-tight">
                            Girişimine Yatırım Bul
                          </span>
                          <span className="block text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                            4 adımda yatırım ilanı ver
                          </span>
                        </div>
                      </Link>
                      <Link
                        href="/kategori/ortak-bul"
                        className="p-2 rounded-xl hover:bg-sky-500/10 transition-all flex items-start gap-2 group"
                      >
                        <span className="p-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 shrink-0 group-hover:scale-105 transition-transform">
                          <Handshake className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 leading-tight">
                            Kurucu Ortak Arayışı
                          </span>
                          <span className="block text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                            Co-founder ve sermaye ortağı
                          </span>
                        </div>
                      </Link>
                      <Link
                        href="/kategori/dijital-ai"
                        className="p-2 rounded-xl hover:bg-indigo-500/10 transition-all flex items-start gap-2 group"
                      >
                        <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0 group-hover:scale-105 transition-transform">
                          <Zap className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 leading-tight">
                            Dijital ve Yapay Zekâ
                          </span>
                          <span className="block text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                            SaaS ve AI çözümleri
                          </span>
                        </div>
                      </Link>
                    </div>

                    {/* Kolon 2: İşletme & Büyüme */}
                    <div className="space-y-1">
                      <div className="px-2 py-1 text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5" />
                        <span>İşletme ve Büyüme</span>
                      </div>
                      <Link
                        href="/franchise/buy"
                        className="p-2 rounded-xl hover:bg-amber-500/10 transition-all flex items-start gap-2 group"
                      >
                        <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0 group-hover:scale-105 transition-transform">
                          <Coffee className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 leading-tight">
                            Franchise ve Bayilik
                          </span>
                          <span className="block text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                            Hazır şube ağları ve bayilikler
                          </span>
                        </div>
                      </Link>
                      <Link
                        href="/isletme-devri"
                        className="p-2 rounded-xl hover:bg-emerald-500/10 transition-all flex items-start gap-2 group"
                      >
                        <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0 group-hover:scale-105 transition-transform">
                          <Store className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 leading-tight">
                            Devren İşletmeler
                          </span>
                          <span className="block text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                            Hazır kârlı dükkan ve şirketler
                          </span>
                        </div>
                      </Link>
                      <Link
                        href="/kategori/hizmetler"
                        className="p-2 rounded-xl hover:bg-rose-500/10 transition-all flex items-start gap-2 group"
                      >
                        <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 shrink-0 group-hover:scale-105 transition-transform">
                          <Wrench className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 leading-tight">
                            Hizmetler ve B2B
                          </span>
                          <span className="block text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                            Hukuk, yazılım ve uzmanlar
                          </span>
                        </div>
                      </Link>
                    </div>

                    {/* Kolon 3: Kariyer & Yetenek */}
                    <div className="space-y-1">
                      <div className="px-2 py-1 text-[10px] font-black uppercase tracking-wider text-purple-600 dark:text-purple-400 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        <span>Kariyer ve Yetenek</span>
                      </div>
                      <Link
                        href="/is"
                        className="p-2 rounded-xl hover:bg-indigo-500/10 transition-all flex items-start gap-2 group"
                      >
                        <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0 group-hover:scale-105 transition-transform">
                          <Briefcase className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 leading-tight">
                            Kariyer Merkezi
                          </span>
                          <span className="block text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                            İş arayan ve işveren ana üssü
                          </span>
                        </div>
                      </Link>
                      <Link
                        href="/is?jobFlow=seek"
                        className="p-2 rounded-xl hover:bg-purple-500/10 transition-all flex items-start gap-2 group"
                      >
                        <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 shrink-0 group-hover:scale-105 transition-transform">
                          <Users className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 leading-tight">
                            Aday ve Yetenek Havuzu
                          </span>
                          <span className="block text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                            Kıdemli profesyonel CV&apos;leri
                          </span>
                        </div>
                      </Link>
                      <Link
                        href="/is?jobFlow=hire"
                        className="p-2 rounded-xl hover:bg-indigo-500/10 transition-all flex items-start gap-2 group"
                      >
                        <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0 group-hover:scale-105 transition-transform">
                          <Briefcase className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 leading-tight">
                            Açık İş Pozisyonları
                          </span>
                          <span className="block text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                            Girişimlerde açık roller
                          </span>
                        </div>
                      </Link>
                    </div>
                  </div>

                  {/* Alt Şerit: Süper Vitrin */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between px-2">
                    <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                      Tüm kategorilerdeki öne çıkan onaylı vitrin ilanları
                    </span>
                    <Link
                      href="/kesfet"
                      className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1.5 py-1 px-2.5 rounded-lg hover:bg-emerald-500/10 transition-colors"
                    >
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                      <span>Tüm Süper Vitrin İlanları →</span>
                    </Link>
                  </div>
                </div>
              )}

              {/* 3. İŞ FİKİRLERİ */}
              {activeDropdown === 'ideas' && (
                <div className="w-[520px] bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200/90 dark:border-zinc-800 shadow-2xl p-3 grid grid-cols-2 gap-2 backdrop-blur-2xl">
                  <Link
                    href="/trend-fikirler"
                    className="p-2.5 rounded-2xl hover:bg-amber-500/10 border border-transparent hover:border-amber-500/20 transition-all flex items-start gap-2.5 group"
                  >
                    <span className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0 group-hover:scale-105 transition-transform">
                      <Flame className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 leading-tight">
                        Trend ve Yeni Fikirler
                      </span>
                      <span className="block text-[10.5px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                        2026 popüler iş modelleri ve analizler
                      </span>
                    </div>
                  </Link>

                  <Link
                    href="/is-kurma-asistani"
                    className="p-2.5 rounded-2xl hover:bg-sky-500/10 border border-transparent hover:border-sky-500/20 transition-all flex items-start gap-2.5 group"
                  >
                    <span className="p-2 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 shrink-0 group-hover:scale-105 transition-transform">
                      <Store className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 leading-tight">
                        İş Kurma Bütçe Robotu
                      </span>
                      <span className="block text-[10.5px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                        55 sektörde anahtar teslim maliyet
                      </span>
                    </div>
                  </Link>

                  <Link
                    href="/is-kurma-asistani#grants-section"
                    className="p-2.5 rounded-2xl hover:bg-indigo-500/10 border border-transparent hover:border-indigo-500/20 transition-all flex items-start gap-2.5 group"
                  >
                    <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 shrink-0 group-hover:scale-105 transition-transform">
                      <Landmark className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 leading-tight">
                        Hibe ve Teşvik Destekleri
                      </span>
                      <span className="block text-[10.5px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                        375.000 TL KOSGEB hibesi ve muafiyet
                      </span>
                    </div>
                  </Link>
                </div>
              )}

              {/* 4. GİRİŞİM İŞ RADARI */}
              {activeDropdown === 'ai-tools' && (
                <div className="w-[520px] bg-white dark:bg-zinc-900 rounded-3xl border border-slate-200/90 dark:border-zinc-800 shadow-2xl p-3 grid grid-cols-2 gap-2 backdrop-blur-2xl">
                  <Link
                    href="/radar"
                    className="p-2.5 rounded-2xl hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 transition-all flex items-start gap-2.5 group"
                  >
                    <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0 group-hover:scale-105 transition-transform">
                      <Compass className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 leading-tight">
                        Lokasyon Radarı
                      </span>
                      <span className="block text-[10.5px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                        81 İl canlı demografi ve rakip haritası
                      </span>
                    </div>
                  </Link>

                  <Link
                    href="/is-kurma-asistani"
                    className="p-2.5 rounded-2xl hover:bg-sky-500/10 border border-transparent hover:border-sky-500/20 transition-all flex items-start gap-2.5 group"
                  >
                    <span className="p-2 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 shrink-0 group-hover:scale-105 transition-transform">
                      <Wrench className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 leading-tight">
                        İş Kurma Asistanı
                      </span>
                      <span className="block text-[10.5px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                        55 sektör dinamik maliyet ve demirbaş robotu
                      </span>
                    </div>
                  </Link>

                  <Link
                    href="/is-kurma-asistani#legal-section"
                    className="p-2.5 rounded-2xl hover:bg-amber-500/10 border border-transparent hover:border-amber-500/20 transition-all flex items-start gap-2.5 group"
                  >
                    <span className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0 group-hover:scale-105 transition-transform">
                      <Store className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 leading-tight">
                        Resmi Başvuru Süreci
                      </span>
                      <span className="block text-[10.5px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                        MERSİS, ruhsat ve 5 adımlı yol haritası
                      </span>
                    </div>
                  </Link>

                  <Link
                    href="/is-kurma-asistani#grants-section"
                    className="p-2.5 rounded-2xl hover:bg-teal-500/10 border border-transparent hover:border-teal-500/20 transition-all flex items-start gap-2.5 group"
                  >
                    <span className="p-2 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 shrink-0 group-hover:scale-105 transition-transform">
                      <Landmark className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 leading-tight">
                        Hibe ve Teşvik Radarı
                      </span>
                      <span className="block text-[10.5px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
                        2026 KOSGEB ve bölgesel teşvik analizi
                      </span>
                    </div>
                  </Link>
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
            <Link href="/ilan/olustur">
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
      {/* MOBİL AÇILIR MENÜ (MOBILE DRAWER)                                         */}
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
          <div className="space-y-1 text-xs font-bold text-slate-700 dark:text-zinc-200">
            {/* 1. İlan & Fırsat Kategorileri (Konsolide Tek Bölüm) */}
            <div className="px-2 py-1 text-[10.5px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Compass className="w-3.5 h-3.5" />
                İlan ve Fırsat Kategorileri
              </span>
              <Link
                href="/kesfet"
                onClick={() => setMobileOpen(false)}
                className="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-0.5"
              >
                <Flame className="w-3 h-3 fill-current" />
                Vitrin
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-1.5 mb-2.5">
              <Link
                href="/kategori/yatirim-ara"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 hover:bg-emerald-500/10 flex items-center gap-2"
              >
                <Rocket className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="truncate">Yatırım Arayan</span>
              </Link>
              <Link
                href="/ilan/olustur?category=yatirim-ara"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 hover:bg-emerald-500/10 flex items-center gap-2"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="truncate">Yatırım İlanı Ver</span>
              </Link>
              <Link
                href="/kategori/ortak-bul"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 hover:bg-sky-500/10 flex items-center gap-2"
              >
                <Handshake className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                <span className="truncate">Kurucu Ortak</span>
              </Link>
              <Link
                href="/kategori/dijital-ai"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 hover:bg-indigo-500/10 flex items-center gap-2"
              >
                <Zap className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="truncate">Dijital ve AI</span>
              </Link>
              <Link
                href="/franchise/buy"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 hover:bg-amber-500/10 flex items-center gap-2"
              >
                <Coffee className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="truncate">Franchise ve Bayilik</span>
              </Link>
              <Link
                href="/isletme-devri"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 hover:bg-emerald-500/10 flex items-center gap-2"
              >
                <Store className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="truncate">Devren İşletme</span>
              </Link>
              <Link
                href="/is?jobFlow=hire"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 hover:bg-indigo-500/10 flex items-center gap-2"
              >
                <Briefcase className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="truncate">Açık İş İlanları</span>
              </Link>
              <Link
                href="/is?jobFlow=seek"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 hover:bg-purple-500/10 flex items-center gap-2"
              >
                <Users className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                <span className="truncate">Aday ve Yetenek</span>
              </Link>
            </div>

            <Link
              href="/kategori/hizmetler"
              onClick={() => setMobileOpen(false)}
              className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 hover:bg-rose-500/10 flex items-center gap-2 mb-2 text-slate-700 dark:text-zinc-300"
            >
              <Wrench className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span>Hizmetler ve B2B Danışmanlık</span>
            </Link>

            {/* 2. İş Fikirleri */}
            <div className="px-2 py-1 text-[10.5px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 fill-current" />
              İş Fikirleri
            </div>
            <div className="grid grid-cols-1 gap-1.5 mb-2">
              <Link
                href="/trend-fikirler"
                onClick={() => setMobileOpen(false)}
                className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <Flame className="w-3.5 h-3.5 text-amber-500 fill-current" />
                  <span>Trend ve Yeni İş Fikirleri</span>
                </div>
                <span className="text-[10px] font-mono font-black">2026 Model</span>
              </Link>
            </div>

            {/* 3. Girişim İş Radarı */}
            <div className="px-2 py-1 text-[10.5px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
              <Zap className="w-3 h-3 fill-current" />
              Girişim İş Radarı
            </div>
            <div className="grid grid-cols-2 gap-1.5 mb-3">
              <Link
                href="/radar"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 flex items-center gap-2"
              >
                <Compass className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="text-[11px] font-semibold truncate">Lokasyon Radarı</span>
              </Link>
              <Link
                href="/is-kurma-asistani"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 flex items-center gap-2"
              >
                <Wrench className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                <span className="text-[11px] font-semibold truncate">Kurma Asistanı</span>
              </Link>
              <Link
                href="/is-kurma-asistani#legal-section"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 flex items-center gap-2"
              >
                <Store className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="text-[11px] font-semibold truncate">Resmi Süreç</span>
              </Link>
              <Link
                href="/is-kurma-asistani#grants-section"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-900 flex items-center gap-2"
              >
                <Landmark className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                <span className="text-[11px] font-semibold truncate">Hibe ve Teşvik</span>
              </Link>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 space-y-2">
            <MobileAuthLinks onNavigate={() => setMobileOpen(false)} />
            <div className="flex items-center justify-between rounded-xl border border-slate-200/80 dark:border-zinc-800 px-3 py-2">
              <span className="text-xs text-slate-500">Görünüm Teması</span>
              <ThemeToggle />
            </div>
            <Button size="sm" className="w-full rounded-full bg-[#00A86B] hover:bg-[#00925D] font-bold" asChild>
              <Link href="/ilan/olustur" onClick={() => setMobileOpen(false)}>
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
