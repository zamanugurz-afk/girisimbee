'use client';

import React from 'react';
import {
  Zap,
  ShieldCheck,
  CreditCard,
  UserCheck,
  Headphones,
  Award,
  Clock,
  Sparkles,
  ArrowRight,
  PhoneCall,
} from 'lucide-react';

interface ZamanFeaturesProps {
  onStartQuote?: (branch?: string) => void;
  onOpenHotline?: () => void;
}

export function ZamanFeatures({ onStartQuote, onOpenHotline }: ZamanFeaturesProps) {
  const trustFeatures = [
    {
      icon: Zap,
      iconColor: 'text-sky-600 dark:text-sky-400',
      bgClass: 'bg-sky-500/10',
      borderHover: 'hover:border-sky-500/40',
      title: '3 Dakikada Anında Teklif',
      description:
        'Türkiye Sigorta, Anadolu, Sompo, Axa dahil 24+ lisanslı şirketin resmi sistemlerine bağlanarak en avantajlı teklifleri 0 komisyonla önünüze getiririz.',
    },
    {
      icon: ShieldCheck,
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      bgClass: 'bg-emerald-500/10',
      borderHover: 'hover:border-emerald-500/40',
      title: '%100 Hasar Anında Yanınızda',
      description:
        'Kaza, arıza veya deprem anında yalnız değilsiniz. 7/24 ikame araç, çekici ve tazminat dosya takibini bizzat acenteniz yürütür.',
    },
    {
      icon: CreditCard,
      iconColor: 'text-amber-600 dark:text-amber-400',
      bgClass: 'bg-amber-500/10',
      borderHover: 'hover:border-amber-500/40',
      title: 'Peşin Fiyatına 12 Taksit',
      description:
        'Tüm kredi kartlarına vade farksız taksit imkânı, resmi prim indirimleri ve Zaman Sigorta acente avantajlarıyla bütçenizi koruruz.',
    },
    {
      icon: UserCheck,
      iconColor: 'text-indigo-600 dark:text-indigo-400',
      bgClass: 'bg-indigo-500/10',
      borderHover: 'hover:border-indigo-500/40',
      title: 'Kişisel Lisanslı Acente Danışmanı',
      description:
        'Otomatik robot yanıtlar yerine, her poliçenize özel atanan SEDDK lisanslı uzman danışmanınızla birebir görüşme rahatlığı.',
    },
  ];

  const stats = [
    { label: 'Düzenlenen Poliçe', value: '150.000+', desc: 'Güvenle teslim edildi' },
    { label: 'Müşteri Memnuniyeti', value: '%98.6', desc: 'Gerçek hasar geri bildirimi' },
    { label: 'Anlaşmalı Sigorta Şirketi', value: '24+', desc: 'SEDDK lisanslı liderler' },
    { label: 'Ortalama Poliçe Süresi', value: '3 Dk', desc: 'Anında dijital tescil' },
  ];

  return (
    <section className="relative z-10 mx-auto w-full max-w-[1280px] px-5 lg:px-8 py-8 sm:py-12">
      {/* 1. Güven Metrikleri Bandı (Trust Metrics Strip) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-sky-900/90 via-slate-900 to-indigo-950 text-white shadow-xl mb-12 border border-sky-800/40">
        {stats.map((stat, idx) => (
          <div key={idx} className="text-center md:text-left md:border-r last:border-r-0 border-white/10 md:pr-4">
            <span className="block text-2xl sm:text-3xl lg:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-blue-200 tracking-tight">
              {stat.value}
            </span>
            <span className="block text-xs sm:text-sm font-bold text-zinc-200 mt-1">
              {stat.label}
            </span>
            <span className="block text-[11px] text-zinc-400 mt-0.5">
              {stat.desc}
            </span>
          </div>
        ))}
      </div>

      {/* 2. Neden Zaman Sigorta? (4 Güven Sütunu) */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Zamanında Güvence Standartları</span>
        </div>
        <h3 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
          Neden Zaman Sigorta ile Güvendesiniz?
        </h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">
          Sadece poliçe satmıyor, olası her risk anında 7/24 yanınızda duran tam yetkili dijital acente gücünü sunuyoruz.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
        {trustFeatures.map((feat, idx) => (
          <div
            key={idx}
            className={`group relative bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-xs hover:shadow-lg ${feat.borderHover} hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col justify-between`}
          >
            <div>
              <span className={`inline-flex p-3 rounded-xl ${feat.bgClass} ${feat.iconColor} mb-4 group-hover:scale-105 transition-transform duration-300`}>
                <feat.icon className="w-5 h-5" />
              </span>
              <h4 className="text-[16px] font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors duration-200 mb-2">
                {feat.title}
              </h4>
              <p className="text-[13px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {feat.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* 3. 7/24 Canlı Danışman & Hızlı Destek Çağrı Bandı */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-100 dark:bg-zinc-900/90 border border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="w-14 h-14 rounded-2xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <Headphones className="w-7 h-7" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-zinc-900 dark:text-white">
              Poliçeniz Hakkında Sorularınız mı Var?
            </h4>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Uzman sigorta danışmanlarımız 7/24 telefon veya WhatsApp üzerinden ücretsiz destek vermektedir.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenHotline}
            className="px-5 py-3 rounded-xl bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-700 transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <PhoneCall className="w-4 h-4 text-emerald-500" />
            <span>0850 300 ZAMAN</span>
          </button>

          <button
            type="button"
            onClick={() => onStartQuote?.('arac')}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>Anında Teklif Al</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
