'use client';

import React, { useState } from 'react';
import { ZAMAN_SIGORTA_PROJECT_CARDS } from '../../data/project-cards-data';
import { ProjectCardItem } from '../../lib/types';
import {
  Layers,
  Zap,
  Database,
  Shield,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  Code2,
  Copy,
  Check,
} from 'lucide-react';

interface ProjectCardsViewerProps {
  className?: string;
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Layers,
  Zap,
  Database,
  Shield,
  Sparkles,
};

export function ProjectCardsViewer({ className = '' }: ProjectCardsViewerProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const filteredCards =
    selectedCategory === 'all'
      ? ZAMAN_SIGORTA_PROJECT_CARDS
      : ZAMAN_SIGORTA_PROJECT_CARDS.filter((c) => c.category === selectedCategory);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <section className={`relative z-10 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12 ${className}`}>
      {/* Başlık Alanı */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 mb-2">
            <Layers className="w-3.5 h-3.5" />
            <span>Sistem Koordinasyon Kartları</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
            Zaman Sigorta — Proje & Entegrasyon Kartları
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl">
            Vercel Edge ağı, Supabase veritabanı, SEDDK uyumlu teklif motoru ve marka kimliği yetkinliklerini belgeleyen resmî mimari kartları.
          </p>
        </div>

        {/* Kategori Filtre Butonları */}
        <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-zinc-800/80 p-1.5 rounded-2xl border border-slate-200/80 dark:border-zinc-700/60 text-xs">
          {[
            { id: 'all', label: 'Tümü (5)' },
            { id: 'architecture', label: 'Mimari' },
            { id: 'vercel', label: 'Vercel' },
            { id: 'supabase', label: 'Supabase' },
            { id: 'insurance', label: 'Ürünler' },
            { id: 'identity', label: 'Logo & Kimlik' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                selectedCategory === tab.id
                  ? 'bg-white dark:bg-zinc-900 text-sky-600 dark:text-sky-400 shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Kartlar Izgarası */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCards.map((card) => {
          const IconComp = iconMap[card.icon] || Layers;

          return (
            <div
              key={card.id}
              className="group relative bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-slate-200/80 dark:border-zinc-800 rounded-3xl p-6 shadow-sm hover:shadow-xl hover:border-sky-500/50 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Üst Kod & Statü Rozeti */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-xs font-mono font-bold text-sky-600 dark:text-sky-400 bg-sky-500/10 px-2.5 py-1 rounded-lg border border-sky-500/20">
                    {card.code}
                  </span>

                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                      card.status === 'production-ready'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : card.status === 'configured'
                        ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20'
                        : 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                    }`}
                  >
                    ● {card.status === 'production-ready' ? 'Yayına Hazır' : card.status === 'configured' ? 'Yapılandırıldı' : 'Aktif'}
                  </span>
                </div>

                {/* İkon & Başlık */}
                <div className="flex items-start gap-3.5 mb-3">
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-sky-500/10 to-indigo-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 shrink-0 group-hover:scale-105 transition-transform">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-zinc-900 dark:text-white leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-xs font-medium text-sky-600 dark:text-sky-400 mt-0.5">
                      {card.subtitle}
                    </p>
                  </div>
                </div>

                {/* Açıklama */}
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mb-4">
                  {card.description}
                </p>

                {/* Metrikler */}
                {card.metrics && (
                  <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/50 border border-slate-100 dark:border-zinc-800 mb-4">
                    {card.metrics.map((metric, i) => (
                      <div key={i} className="text-left">
                        <span className="block text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">
                          {metric.label}
                        </span>
                        <span className="block text-xs font-bold text-zinc-800 dark:text-zinc-200 truncate">
                          {metric.value}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Teslim Edilen Maddeler (Deliverables) */}
                <div className="space-y-1.5 mb-4">
                  <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">
                    Kilit Bileşenler:
                  </span>
                  {card.deliverables.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Alt Etiketler */}
              <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex flex-wrap gap-1">
                {card.tags.map((tag, tIdx) => (
                  <span
                    key={tIdx}
                    className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
