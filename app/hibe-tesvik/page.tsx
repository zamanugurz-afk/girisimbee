import { Metadata } from 'next';
import { HomeGrantsIncentivesSection } from '@/components/girisimco/grants-incentives/HomeGrantsIncentivesSection';
import { ArrowLeft, Landmark, CheckCircle2, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Hibe ve Teşvik Radarı | 2026 KOSGEB, Vergi ve SGK Destekleri | Girişimbee',
  description:
    '2026 güncel KOSGEB Girişimcilik Destek Programları, Genç Girişimci Vergi ve Bağ-Kur Muafiyeti, 81 il 6 bölgesel yatırım teşvikleri ve SGK prim desteklerini sektörünüze göre anında hesaplayın.',
  keywords: [
    'hibe teşvik radarı',
    'kosgeb hibe hesaplama',
    'genç girişimci desteği 2026',
    'bölgesel teşvik haritası',
    'sgk prim teşviki',
    'vergi muafiyeti',
    'kosgeb kadın girişimci desteği',
    'girişimbee',
  ],
  openGraph: {
    title: 'Hibe ve Teşvik Radarı | Girişimbee',
    description:
      'İş fikriniz veya sektörünüz için 2026 KOSGEB hibe tutarlarını ve bölgesel vergi teşviklerini saniyeler içinde simüle edin.',
    type: 'website',
  },
};

export default function HibeTesvikPage() {
  return (
    <div className="gc-header-offset min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50/80 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 pb-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2 space-y-4">
        
        {/* Üst Navigasyon & Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ana Sayfaya Dön</span>
          </Link>

          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            <Landmark className="w-3.5 h-3.5" />
            <span>2026 KOSGEB ve Bölgesel Teşvik Mevzuatı Entegre</span>
          </div>
        </div>

      </div>

      {/* Ana Hibe & Teşvik Kokpiti */}
      <HomeGrantsIncentivesSection />

      {/* Alt Bilgilendirme Kartları */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 space-y-1.5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>KOSGEB Girişimci Destek Programı</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              İmalat, hizmet ve teknoloji alanlarında 2026 üst limitli geri ödemesiz kuruluş ve makine-ekipman hibe kotaları.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 space-y-1.5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
              <CheckCircle2 className="w-4 h-4 text-teal-500" />
              <span>Genç Girişimci Vergi ve Bağ-Kur</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              18-29 yaş arası ilk kez işletme açanlar için 3 yıl gelir vergisi istisnası ve 1 yıl hazine karşılamalı Bağ-Kur prim muafiyeti.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 space-y-1.5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
              <CheckCircle2 className="w-4 h-4 text-blue-500" />
              <span>Bölgesel Yatırım Teşvik Derecesi</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Sanayi ve Teknoloji Bakanlığı 1. bölgeden 6. bölgeye kadar il bazlı KDV istisnası, vergi indirimi ve SGK işveren hissesi destekleri.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
