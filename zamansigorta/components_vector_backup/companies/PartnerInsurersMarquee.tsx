'use client';

import React from 'react';
import { TOP_PARTNER_INSURERS } from '../../data/partner-companies';
import { Star, Shield, Phone, ExternalLink, Award } from 'lucide-react';

interface PartnerInsurersProps {
  onSelectPartner?: (partnerId: string) => void;
}

export function PartnerInsurersMarquee({ onSelectPartner }: PartnerInsurersProps) {
  return (
    <section className="relative z-10 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Başlık Alanı */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 mb-3">
          <Award className="w-3.5 h-3.5" />
          <span>Yetkili & Lisanslı Ekosistem</span>
        </div>
        <h3 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
          Türkiye’nin En Güvenilir Sigorta Şirketleri
        </h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">
          Zaman Sigorta, SEDDK lisanslı tüm lider şirketlerle entegre çalışır. Fiyatları tek ekranda tarafsızca kıyaslar, poliçenizi anında düzenler.
        </p>
      </div>

      {/* Şirket Kartları Izgarası */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {TOP_PARTNER_INSURERS.map((company) => (
          <div
            key={company.id}
            onClick={() => onSelectPartner?.(company.id)}
            className="group relative bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-xs hover:shadow-lg hover:border-sky-500/40 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between cursor-pointer"
          >
            <div>
              {/* Üst Logo & Rozet */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs text-white shadow-xs"
                    style={{ backgroundColor: company.brandColor }}
                  >
                    {company.name.slice(0, 2).toUpperCase()}
                  </div>
                  <h4 className="font-extrabold text-zinc-900 dark:text-white text-base tracking-tight group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                    {company.name}
                  </h4>
                </div>

                {company.badge && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 shrink-0">
                    {company.badge}
                  </span>
                )}
              </div>

              {/* Slogan */}
              <p className="text-xs text-zinc-500 dark:text-zinc-400 italic mb-3">
                "{company.tagline}"
              </p>

              {/* Öne Çıkan Ürünler */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                {company.featuredProducts.map((prod, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-medium px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border border-sky-100 dark:border-sky-900/30"
                  >
                    {prod}
                  </span>
                ))}
              </div>
            </div>

            {/* Alt Bilgi: Pazar Payı, Puan ve İletişim */}
            <div className="pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <div className="flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span>{company.rating}</span>
                <span className="text-[10px] text-zinc-400 font-normal">
                  ({(company.reviewCount / 1000).toFixed(1)}k)
                </span>
              </div>

              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                {company.marketShare}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
