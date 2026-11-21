'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ZamanSigortaAnimatedLogo } from '../logo/ZamanSigortaAnimatedLogo';
import {
  PhoneCall,
  Shield,
  Zap,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  Plane,
  PawPrint,
  ShieldAlert,
  Building2,
  Scale,
  ShieldCheck,
} from 'lucide-react';

interface ZamanHeaderProps {
  onOpenQuoteModal?: (branch?: string) => void;
  onOpenHotlineModal?: () => void;
}

export function ZamanHeader({ onOpenQuoteModal, onOpenHotlineModal }: ZamanHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Dışarı tıklandığında dropdown'ı kapat
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const specialProducts = [
    { id: 'seyahat', label: 'Seyahat Sağlık (Schengen)', Icon: Plane, desc: '30.000 € Vize Teminatı' },
    { id: 'pati', label: 'Sevimli Dostum (Evcil Hayvan)', Icon: PawPrint, desc: 'Acil Tedavi & Aşı' },
    { id: 'isyeri', label: 'Allianz İş Yerim & Ticari', Icon: Building2, desc: 'KOBİ & Dükkan Koruması' },
    { id: 'siber', label: 'Siber Güvence Sigortası', Icon: ShieldAlert, desc: 'Dolandırıcılık & Veri Kalkanı' },
    { id: 'ferdi-kaza', label: 'Ferdi Kaza & Kişisel Güvence', Icon: ShieldCheck, desc: 'Kaza & Maluliyet Tazminatı' },
    { id: 'sorumluluk', label: 'Mesleki Sorumluluk & Kefalet', Icon: Scale, desc: 'İhale Senedi & Malpraktis' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-white/85 dark:bg-zinc-900/85 border-b border-slate-200/80 dark:border-zinc-800 transition-colors duration-300">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-18 sm:h-20 flex items-center justify-between">
        {/* Sol: Zaman Sigorta Hareketli Logo */}
        <div className="flex items-center gap-6">
          <Link href="/zamansigorta" className="focus:outline-none">
            <ZamanSigortaAnimatedLogo size="md" showBadge={true} />
          </Link>
        </div>

        {/* Orta: Masaüstü Navigasyon Menüsü */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
          <button
            type="button"
            onClick={() => onOpenQuoteModal?.('arac')}
            className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
          >
            Araç
          </button>
          <button
            type="button"
            onClick={() => onOpenQuoteModal?.('konut')}
            className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
          >
            Ev & Konut
          </button>
          <button
            type="button"
            onClick={() => onOpenQuoteModal?.('saglik')}
            className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
          >
            Sağlık
          </button>
          <button
            type="button"
            onClick={() => onOpenQuoteModal?.('hayat')}
            className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
          >
            Hayat & BES
          </button>

          {/* Özel Güvenceler Açılır Menüsü */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-1 hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer"
            >
              <span>Özel Güvenceler</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  dropdownOpen ? 'rotate-180 text-sky-600' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-72 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-xl p-2.5 space-y-1 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Allianz Özel Branşlar
                </div>
                {specialProducts.map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      onOpenQuoteModal?.(sp.id);
                    }}
                    className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer group"
                  >
                    <span className="p-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 group-hover:scale-110 transition-transform">
                      <sp.Icon className="w-4 h-4" />
                    </span>
                    <div>
                      <span className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-sky-600">
                        {sp.label}
                      </span>
                      <span className="block text-[10px] text-zinc-400">
                        {sp.desc}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenQuoteModal?.('arac')}
            className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <span>Online Teklif</span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
              3 Dk
            </span>
          </button>
        </nav>

        {/* Sağ: İletişim & Teklif CTA */}
        <div className="hidden sm:flex items-center gap-3">
          {/* 7/24 Acil Destek Hattı */}
          <button
            type="button"
            onClick={onOpenHotlineModal}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <PhoneCall className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span>0850 300 ZAMAN</span>
          </button>

          {/* Hızlı Teklif Al Butonu */}
          <button
            type="button"
            onClick={() => onOpenQuoteModal?.('arac')}
            className="px-4.5 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white text-xs font-extrabold shadow-sm hover:shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>Hızlı Teklif Al</span>
          </button>
        </div>

        {/* Mobil Menü Butonu */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenQuoteModal?.('arac')}
            className="p-2 rounded-xl bg-sky-600 text-white text-xs font-bold"
          >
            Teklif Al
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
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenQuoteModal?.('arac');
              }}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 text-left text-xs font-bold text-zinc-800 dark:text-zinc-200"
            >
              🚗 Araç & Kasko
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenQuoteModal?.('konut');
              }}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 text-left text-xs font-bold text-zinc-800 dark:text-zinc-200"
            >
              🏠 Allianz Yuvam
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenQuoteModal?.('saglik');
              }}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 text-left text-xs font-bold text-zinc-800 dark:text-zinc-200"
            >
              🩺 Tamamlayıcı TSS
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenQuoteModal?.('hayat');
              }}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 text-left text-xs font-bold text-zinc-800 dark:text-zinc-200"
            >
              🛡️ %30 Allianz BES
            </button>
          </div>

          <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider pt-2">Özel Güvenceler</div>
          <div className="grid grid-cols-2 gap-2">
            {specialProducts.map((sp) => (
              <button
                key={sp.id}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenQuoteModal?.(sp.id);
                }}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 text-left text-xs font-medium text-zinc-800 dark:text-zinc-200 truncate"
              >
                {sp.label}
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-zinc-800 flex justify-between items-center text-xs">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenQuoteModal?.('arac');
              }}
              className="font-semibold text-sky-600 dark:text-sky-400 cursor-pointer"
            >
              Hızlı Teklif Karşılaştır →
            </button>
            <span className="text-zinc-400 font-medium">0850 300 ZAMAN</span>
          </div>
        </div>
      )}
    </header>
  );
}
