'use client';

import React, { useState } from 'react';
import { ZamanSigortaLogo } from './ZamanSigortaLogo';
import { ZamanSigortaAnimatedLogo } from './ZamanSigortaAnimatedLogo';
import { Sparkles, Shield, Clock, Award, CheckCircle2 } from 'lucide-react';

export function LogoShowcase() {
  const [speed, setSpeed] = useState<'normal' | 'fast' | 'gentle'>('normal');

  return (
    <div className="rounded-3xl border border-slate-200/80 dark:border-zinc-800/80 bg-gradient-to-br from-white via-sky-50/30 to-slate-50 dark:from-zinc-900/90 dark:via-zinc-900/60 dark:to-zinc-950 p-6 sm:p-8 backdrop-blur-xl shadow-lg relative overflow-hidden">
      {/* Arka plan ışık efekti */}
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-sky-400/10 dark:bg-sky-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-amber-400/10 dark:bg-amber-500/10 blur-3xl pointer-events-none" />

      <div className="relative z-10">
        {/* Üst Başlık & Badge */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200/60 dark:border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Marka Kimliği & Logo Sistemi</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
              Zaman Sigorta — Chrono-Shield Kalkan Logosu
            </h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
              "Zaman" ve "Güvence" kavramlarını tek bir çağdaş formda buluşturan vektörel ve hareketli logo mimarisi.
            </p>
          </div>

          {/* Animasyon Hız Kontrolü */}
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-zinc-800/80 p-1.5 rounded-xl border border-slate-200/80 dark:border-zinc-700/60 text-xs">
            <span className="text-zinc-500 dark:text-zinc-400 px-2 font-medium">Animasyon Hızı:</span>
            {(['gentle', 'normal', 'fast'] as const).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setSpeed(spd)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-all ${
                  speed === spd
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-300 hover:text-sky-600'
                }`}
              >
                {spd === 'gentle' ? 'Yavaş' : spd === 'normal' ? 'Normal' : 'Hızlı'}
              </button>
            ))}
          </div>
        </div>

        {/* Logo Önizleme Izgarası */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
          {/* 1. Hareketli Canlı Logo (Hero & Header Uyumu) */}
          <div className="rounded-2xl border border-sky-200/60 dark:border-sky-900/40 bg-white/80 dark:bg-zinc-900/80 p-6 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> Hareketli Logo (Animated Chrono-Shield)
                </span>
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  Canlı Dönen İbre & Radar
                </span>
              </div>
              <div className="py-8 flex items-center justify-center bg-slate-50/80 dark:bg-zinc-950/60 rounded-xl border border-slate-100 dark:border-zinc-800/60">
                <ZamanSigortaAnimatedLogo size="xl" speed={speed} />
              </div>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-4 leading-relaxed">
              360° kesintisiz dönen altın uçlu kronometre ibresi, dışarı yayılan koruma sonar dalgası ve 10:10 denge pozisyonu ile zamanında poliçe ve 7/24 hasar desteğini sembolize eder.
            </p>
          </div>

          {/* 2. Statik Kurumsal Vektör Logo (Yazışma & Evrak Uyumu) */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-900/80 p-6 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                  <Shield className="w-4 h-4" /> Kurumsal Statik Logo (SVG / Vector)
                </span>
                <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 bg-zinc-500/10 px-2 py-0.5 rounded-full">
                  Resmi Evrak & Yazışma
                </span>
              </div>
              <div className="py-8 flex items-center justify-center bg-slate-50/80 dark:bg-zinc-950/60 rounded-xl border border-slate-100 dark:border-zinc-800/60">
                <ZamanSigortaLogo size="xl" variant="full" />
              </div>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-4 leading-relaxed">
              Resmi sigorta poliçeleri, e-posta imzaları, fatura ve antetli kağıt baskılarına uygun; net geometrik oranlara sahip zamansız kalkan ve kadran sembolü.
            </p>
          </div>
        </div>

        {/* 3. Logo Tasarım Anlamı ve Çekirdek Unsurlar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200/60 dark:border-zinc-800 text-xs">
          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/40 border border-slate-100 dark:border-zinc-800/60">
            <div className="p-2 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h5 className="font-bold text-zinc-900 dark:text-zinc-100">Zaman & Sürat</h5>
              <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">
                3 dakikada en iyi teklif ve acil durumlarda anında tazminat ödeme hızı.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/40 border border-slate-100 dark:border-zinc-800/60">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h5 className="font-bold text-zinc-900 dark:text-zinc-100">Kalkan & Koruma</h5>
              <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">
                Araç, konut, sağlık ve geleceğinizi sarıp sarmalayan aşılmaz finansal zırh.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-zinc-900/40 border border-slate-100 dark:border-zinc-800/60">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h5 className="font-bold text-zinc-900 dark:text-zinc-100">10:10 Harmoni İlkesi</h5>
              <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">
                Saatçilik sanatında güven, pozitif enerji ve zaferi temsil eden klasik açı.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
