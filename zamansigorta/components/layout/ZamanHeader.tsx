'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ZamanSigortaAnimatedLogo } from '../logo/ZamanSigortaAnimatedLogo';
import {
  PhoneCall,
  Zap,
  Menu,
  X,
  ChevronDown,
  Car,
  Home,
  HeartPulse,
  TrendingUp,
  HeartHandshake,
  Sparkles,
  Plane,
  PawPrint,
  ShieldAlert,
  Building2,
  Scale,
  ShieldCheck,
  Headphones,
} from 'lucide-react';

interface ZamanHeaderProps {
  onOpenQuoteModal?: (branch?: string) => void;
  onOpenHotlineModal?: () => void;
  onOpenLiveSupport?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  desc: string;
  Icon: React.ComponentType<{ className?: string }>;
  href: string;
}

interface NavCategory {
  id: string;
  label: string;
  headerTitle: string;
  items: NavItem[];
}

const navCategories: NavCategory[] = [
  {
    id: 'arac',
    label: 'Araç',
    headerTitle: 'Araç Sigortaları',
    items: [
      {
        id: 'kasko',
        label: 'Kasko Sigortası',
        desc: 'Kaza, Çekici & İkame Araç',
        Icon: Car,
        href: '/zamansigorta/kasko',
      },
      {
        id: 'trafik',
        label: 'Zorunlu Trafik Sigortası',
        desc: 'Tavan Fiyat & Yasal Teminat',
        Icon: ShieldCheck,
        href: '/zamansigorta/trafik',
      },
    ],
  },
  {
    id: 'konut',
    label: 'Ev & Konut',
    headerTitle: 'Konut & Deprem Sigortaları',
    items: [
      {
        id: 'konut',
        label: 'Konut & Eşya Sigortası',
        desc: 'Bina, Eşya & Su Baskını',
        Icon: Home,
        href: '/zamansigorta/konut',
      },
      {
        id: 'dask',
        label: 'DASK Deprem Sigortası',
        desc: 'Resmi Afet & Deprem Kalkanı',
        Icon: Building2,
        href: '/zamansigorta/dask',
      },
    ],
  },
  {
    id: 'saglik',
    label: 'Sağlık',
    headerTitle: 'Sağlık Sigortaları',
    items: [
      {
        id: 'tamamlayici-saglik',
        label: 'Tamamlayıcı Sağlık (TSS)',
        desc: '0 TL SGK Farkı ile Tedavi',
        Icon: HeartPulse,
        href: '/zamansigorta/tamamlayici-saglik',
      },
      {
        id: 'ozel-saglik',
        label: 'Özel Sağlık Sigortası (ÖSS)',
        desc: 'A+ Elit Hastane Ağı & Tedavi',
        Icon: Sparkles,
        href: '/zamansigorta/ozel-saglik',
      },
    ],
  },
  {
    id: 'hayat-bes',
    label: 'Hayat & BES',
    headerTitle: 'Hayat & Emeklilik Sigortaları',
    items: [
      {
        id: 'bireysel-emeklilik',
        label: 'Bireysel Emeklilik (BES)',
        desc: '%30 Doğrudan Devlet Katkısı',
        Icon: TrendingUp,
        href: '/zamansigorta/bireysel-emeklilik',
      },
      {
        id: 'hayat',
        label: 'Hayat Sigortası',
        desc: 'Aile & Kredi Borç Güvencesi',
        Icon: HeartHandshake,
        href: '/zamansigorta/hayat',
      },
    ],
  },
  {
    id: 'ozel',
    label: 'Özel Güvenceler',
    headerTitle: 'Özel Güvence Branşları',
    items: [
      {
        id: 'seyahat',
        label: 'Seyahat Sağlık (Schengen)',
        desc: '30.000 € Vize Teminatı',
        Icon: Plane,
        href: '/zamansigorta/seyahat',
      },
      {
        id: 'pati',
        label: 'Sevimli Dostum (Evcil Hayvan)',
        desc: 'Acil Tedavi & Aşı',
        Icon: PawPrint,
        href: '/zamansigorta/pati',
      },
      {
        id: 'isyeri',
        label: 'İş Yeri & Ticari KOBİ',
        desc: 'Dükkan, Ofis & Mal Koruması',
        Icon: Building2,
        href: '/zamansigorta/isyeri',
      },
      {
        id: 'siber',
        label: 'Siber Güvence Sigortası',
        desc: 'Dolandırıcılık & Veri Kalkanı',
        Icon: ShieldAlert,
        href: '/zamansigorta/siber',
      },
      {
        id: 'ferdi-kaza',
        label: 'Ferdi Kaza & Kişisel Güvence',
        desc: 'Kaza & Maluliyet Tazminatı',
        Icon: ShieldCheck,
        href: '/zamansigorta/ferdi-kaza',
      },
      {
        id: 'sorumluluk',
        label: 'Mesleki Sorumluluk & Kefalet',
        desc: 'İhale Senedi & Malpraktis',
        Icon: Scale,
        href: '/zamansigorta/sorumluluk',
      },
    ],
  },
];

export function ZamanHeader({ onOpenQuoteModal, onOpenHotlineModal, onOpenLiveSupport }: ZamanHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  const handleLiveSupportClick = () => {
    if (onOpenLiveSupport) {
      onOpenLiveSupport();
    } else if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('zmn:open-live-support'));
    }
  };

  // Sayfa kaydırma dinleyicisi (üstte şeffaf, kaydırılınca hafif cam efektli)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Dışarı tıklandığında dropdown'ı kapat
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-white/85 dark:bg-zinc-900/85 backdrop-blur-xl border-b border-slate-200/70 dark:border-zinc-800 shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between relative">
        {/* Sol: Zaman Sigorta Hareketli Logo */}
        <div className="flex items-center gap-4 sm:gap-6 z-20 shrink-0">
          <Link href="/zamansigorta" className="focus:outline-none">
            <div className="hidden sm:block">
              <ZamanSigortaAnimatedLogo size="lg" />
            </div>
            <div className="sm:hidden">
              <ZamanSigortaAnimatedLogo size="xs" />
            </div>
          </Link>
        </div>

        {/* Orta: Masaüstü Şık, Dengelenmiş ve Birebir Aynı Tasarım Kapsül Navigasyon Menüsü */}
        <nav
          ref={navRef}
          className="hidden lg:flex items-center gap-0.5 sm:gap-1 p-1 rounded-full bg-white/75 dark:bg-zinc-900/75 backdrop-blur-xl border border-white/90 dark:border-zinc-700/60 shadow-[0_8px_30px_rgb(0,0,0,0.06)] ring-1 ring-slate-900/5 text-[13px] font-bold tracking-tight text-slate-700 dark:text-zinc-200 z-30 mx-auto"
        >
          {navCategories.map((cat) => {
            const isOpen = activeDropdown === cat.id;
            return (
              <div
                key={cat.id}
                className="relative group"
                onMouseEnter={() => setActiveDropdown(cat.id)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <button
                  type="button"
                  onClick={() => setActiveDropdown(isOpen ? null : cat.id)}
                  aria-expanded={isOpen}
                  className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full hover:bg-white/95 dark:hover:bg-zinc-800/90 hover:text-blue-600 dark:hover:text-blue-400 hover:shadow-2xs transition-all duration-200 cursor-pointer ${
                    isOpen ? 'text-blue-600 dark:text-blue-400 bg-white/95 dark:bg-zinc-800/90 shadow-2xs' : ''
                  }`}
                >
                  <span>{cat.label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-blue-600 opacity-100' : 'group-hover:rotate-180'
                    }`}
                  />
                </button>

                {/* Açılır Menü Katmanı - Birebir Özel Güvenceler İle Aynı Tasarım */}
                <div
                  className={`absolute top-full left-1/2 -translate-x-1/2 mt-2.5 w-80 rounded-2xl bg-white dark:bg-zinc-900 shadow-[0_16px_48px_-8px_rgba(0,0,0,0.16)] border border-slate-200/90 dark:border-zinc-800 p-2.5 space-y-1 z-50 transition-all duration-200 ${
                    isOpen
                      ? 'opacity-100 pointer-events-auto visible animate-in fade-in slide-in-from-top-2 duration-150'
                      : 'opacity-0 pointer-events-none invisible group-hover:opacity-100 group-hover:pointer-events-auto group-hover:visible'
                  }`}
                >
                  <div className="px-3 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                    {cat.headerTitle}
                  </div>
                  {cat.items.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setActiveDropdown(null)}
                      className="w-full flex items-center gap-3 p-2.5 rounded-xl text-left hover:bg-blue-50/90 dark:hover:bg-zinc-800 transition-colors cursor-pointer group/item"
                    >
                      <span className="p-2.5 rounded-xl bg-blue-50 dark:bg-sky-950/40 text-blue-600 dark:text-sky-400 group-hover/item:scale-105 group-hover/item:bg-blue-600 group-hover/item:text-white transition-all shrink-0 shadow-2xs">
                        <item.Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block text-[13px] font-bold text-slate-800 dark:text-zinc-200 group-hover/item:text-blue-600 leading-tight">
                          {item.label}
                        </span>
                        <span className="block text-[11px] text-slate-400 dark:text-zinc-400 font-normal mt-0.5 leading-tight">
                          {item.desc}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        {/* Sağ: İletişim & Teklif CTA */}
        <div className="hidden sm:flex items-center gap-2.5 z-20 shrink-0">
          {/* 7/24 Acil Destek Hattı / Telefon */}
          <button
            type="button"
            onClick={onOpenHotlineModal}
            aria-label="0850 300 00 00 Hemen Ara"
            className="h-10 px-4 sm:px-4.5 rounded-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-[13px] font-bold tracking-tight shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer select-none"
          >
            <PhoneCall className="w-3.5 h-3.5 text-blue-100 shrink-0" />
            <span className="whitespace-nowrap font-bold">0850 300 00 00</span>
          </button>

          {/* Canlı Yardım Butonu (Telefon butonu ile uyumlu, şık zümrüt yeşili, yavaşça ve akıcı yanıp sönen) */}
          <button
            type="button"
            onClick={handleLiveSupportClick}
            aria-label="Canlı Yardım Masasına Bağlan"
            className="group relative h-10 px-4 sm:px-4.5 rounded-full bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-[13px] font-bold tracking-tight shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer select-none animate-zmn-slow-blink border border-emerald-400/40"
          >
            {/* Canlı yeşil sinyal noktası */}
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
            </span>

            <Headphones className="w-3.5 h-3.5 text-white shrink-0 group-hover:rotate-12 transition-transform" />
            <span className="whitespace-nowrap font-bold">Canlı Yardım</span>
          </button>
        </div>

        {/* Mobil Menü Butonu */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={handleLiveSupportClick}
            aria-label="Canlı Yardım"
            className="px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold shadow-xs flex items-center gap-1 animate-zmn-slow-blink border border-emerald-400/30 cursor-pointer shrink-0"
          >
            <Headphones className="w-3 h-3 text-white shrink-0" />
            <span className="whitespace-nowrap">Canlı Yardım</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800"
            aria-label="Menüyü Aç"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobil Menü Açılır Katmanı */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl px-4 py-4 space-y-3">
          <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">Ana Branşlar</div>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/zamansigorta/kasko"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 text-left text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-blue-50 flex items-center gap-2"
            >
              <Car className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Araç & Kasko</span>
            </Link>
            <Link
              href="/zamansigorta/konut"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 text-left text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-blue-50 flex items-center gap-2"
            >
              <Home className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Konut & Eşya</span>
            </Link>
            <Link
              href="/zamansigorta/tamamlayici-saglik"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 text-left text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-blue-50 flex items-center gap-2"
            >
              <HeartPulse className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Tamamlayıcı TSS</span>
            </Link>
            <Link
              href="/zamansigorta/bireysel-emeklilik"
              onClick={() => setMobileMenuOpen(false)}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 text-left text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-blue-50 flex items-center gap-2"
            >
              <TrendingUp className="w-4 h-4 text-blue-600 shrink-0" />
              <span>%30 Katkılı BES</span>
            </Link>
          </div>

          <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider pt-2">Özel Güvenceler</div>
          <div className="grid grid-cols-2 gap-2">
            {navCategories
              .find((c) => c.id === 'ozel')
              ?.items.map((sp) => (
                <Link
                  key={sp.id}
                  href={sp.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 text-left text-xs font-medium text-zinc-800 dark:text-zinc-200 truncate hover:bg-blue-50 flex items-center gap-2"
                >
                  <sp.Icon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span className="truncate">{sp.label}</span>
                </Link>
              ))}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex justify-between items-center text-xs">
            <Link
              href="/zamansigorta/kasko"
              onClick={() => setMobileMenuOpen(false)}
              className="font-semibold text-blue-600 dark:text-blue-400 cursor-pointer"
            >
              Hızlı Teklif Karşılaştır →
            </Link>
            <a href="tel:08503000000" className="text-zinc-600 font-bold">
              0850 300 00 00
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
