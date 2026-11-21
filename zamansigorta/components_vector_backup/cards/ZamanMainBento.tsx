'use client';

import React from 'react';
import { Car, Home, HeartPulse, ShieldCheck, ArrowUpRight } from 'lucide-react';

interface ZamanMainBentoProps {
  onSelectQuote?: (categoryId: string) => void;
}

export function ZamanMainBento({ onSelectQuote }: ZamanMainBentoProps) {
  return (
    <div className="relative z-10 mx-auto w-full max-w-[1280px] px-5 lg:px-8 shrink-0 mt-4 sm:mt-6 lg:mt-8 mb-3 sm:mb-5">
      {/* 1. GÖRSELDEKİ ALAN: 4'LÜ BENTO KARTLARI (GİRİSİMBEE İLE BİREBİR %100 UYUMLU) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* 1. Kutucuk: Araç Sigortaları */}
        <div
          onClick={() => onSelectQuote?.('arac')}
          className="group relative bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-lg hover:border-sky-500/40 hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col justify-between cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label="Araç Sigortaları"
        >
          <div className="relative z-1 pointer-events-none">
            <div className="flex items-center justify-between mb-3.5">
              <span className="p-3 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 group-hover:scale-105 transition-transform duration-300">
                <Car className="w-5 h-5" />
              </span>
              <span aria-hidden className="inline-flex">
                <ArrowUpRight className="w-4.5 h-4.5 text-zinc-400 group-hover:text-sky-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 duration-300" />
              </span>
            </div>
            <div>
              <h4 className="text-[16px] font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors duration-200">
                Araç Sigortaları
              </h4>
              <p className="text-[13.5px] text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed min-h-[38px]">
                Allianz Kapsamlı Kasko, Zorunlu Trafik ve Elektrikli Araç güvencesiyle her yolculuğunuz kontrol altında.
              </p>
            </div>
          </div>
          <div className="relative z-1 pointer-events-none mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[12.5px] text-zinc-400">
            <span className="font-semibold text-zinc-600 dark:text-zinc-300 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
              ● Allianz Kasko, Trafik & Elektrikli
            </span>
          </div>
        </div>

        {/* 2. Kutucuk: Konut Sigortaları */}
        <div
          onClick={() => onSelectQuote?.('konut')}
          className="group relative bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-lg hover:border-amber-500/40 hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col justify-between cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label="Konut Sigortaları"
        >
          <div className="relative z-1 pointer-events-none">
            <div className="flex items-center justify-between mb-3.5">
              <span className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 group-hover:scale-105 transition-transform duration-300">
                <Home className="w-5 h-5" />
              </span>
              <span aria-hidden className="inline-flex">
                <ArrowUpRight className="w-4.5 h-4.5 text-zinc-400 group-hover:text-amber-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 duration-300" />
              </span>
            </div>
            <div>
              <h4 className="text-[16px] font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors duration-200">
                Ev ve Konut Sigortaları
              </h4>
              <p className="text-[13.5px] text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed min-h-[38px]">
                Allianz Yuvam Konut Sigortası, resmi DASK ve Güvenli Evim ile eviniz ve sevdikleriniz 365 gün korumada.
              </p>
            </div>
          </div>
          <div className="relative z-1 pointer-events-none mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[12.5px] text-zinc-400">
            <span className="font-semibold text-zinc-600 dark:text-zinc-300 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
              ● Allianz Yuvam & Resmi DASK
            </span>
          </div>
        </div>

        {/* 3. Kutucuk: Sağlık Sigortaları */}
        <div
          onClick={() => onSelectQuote?.('saglik')}
          className="group relative bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-lg hover:border-rose-500/40 hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col justify-between cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label="Sağlık Sigortaları"
        >
          <div className="relative z-1 pointer-events-none">
            <div className="flex items-center justify-between mb-3.5">
              <span className="p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 group-hover:scale-105 transition-transform duration-300">
                <HeartPulse className="w-5 h-5" />
              </span>
              <span aria-hidden className="inline-flex">
                <ArrowUpRight className="w-4.5 h-4.5 text-zinc-400 group-hover:text-rose-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 duration-300" />
              </span>
            </div>
            <div>
              <h4 className="text-[16px] font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors duration-200">
                Sağlık Sigortaları
              </h4>
              <p className="text-[13.5px] text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed min-h-[38px]">
                Allianz Tamamlayıcı (TSS), Modüler ve Özel Sağlık (ÖSS) ile 1.800+ seçkin hastanede VIP tedavi.
              </p>
            </div>
          </div>
          <div className="relative z-1 pointer-events-none mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[12.5px] text-zinc-400">
            <span className="font-semibold text-zinc-600 dark:text-zinc-300 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
              ● Tamamlayıcı TSS & Özel Sağlık ÖSS
            </span>
          </div>
        </div>

        {/* 4. Kutucuk: Hayat Sigortaları */}
        <div
          onClick={() => onSelectQuote?.('hayat')}
          className="group relative bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-lg hover:border-indigo-500/40 hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col justify-between cursor-pointer"
          role="button"
          tabIndex={0}
          aria-label="Hayat Sigortaları"
        >
          <div className="relative z-1 pointer-events-none">
            <div className="flex items-center justify-between mb-3.5">
              <span className="p-3 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 group-hover:scale-105 transition-transform duration-300">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <span aria-hidden className="inline-flex">
                <ArrowUpRight className="w-4.5 h-4.5 text-zinc-400 group-hover:text-indigo-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 duration-300" />
              </span>
            </div>
            <div>
              <h4 className="text-[16px] font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-200">
                Bireysel Emeklilik & Hayat
              </h4>
              <p className="text-[13.5px] text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed min-h-[38px]">
                %30 devlet katkılı Allianz BES, Çocuğumla Büyüyen ve Yaşamaya Değer prim iadeli hayat güvencesi.
              </p>
            </div>
          </div>
          <div className="relative z-1 pointer-events-none mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between text-[12.5px] text-zinc-400">
            <span className="font-semibold text-zinc-600 dark:text-zinc-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              ● %30 Devlet Katkısı & Prim İadeli
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
