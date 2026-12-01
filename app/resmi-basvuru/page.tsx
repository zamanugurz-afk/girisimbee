import { Metadata } from 'next';
import { HomeLegalAssistantSection } from '@/components/girisimco/legal-assistant/HomeLegalAssistantSection';
import { ArrowLeft, Scale, CheckCircle2, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Resmi Başvuru Süreci | MERSİS, Ruhsat ve Yasal İzin Rehberi | Girişimbee',
  description:
    'İşletme türünüze ve sektörünüze özel 2026 MERSİS şirket kuruluşu, vergi dairesi yoklaması, belediye işyeri açma ve çalışma ruhsatı, itfaiye uygunluk raporu ve oda kayıt maliyetlerini adım adım takip edin.',
  keywords: [
    'resmi başvuru süreci',
    'şirket açma evrakları',
    'belediye ruhsat ücreti 2026',
    'mersis kuruluş adımları',
    'itfaiye raporu',
    'esnaf odası kaydı',
    'smmm sözleşme bedeli',
    'girişimbee',
  ],
  openGraph: {
    title: 'Resmi Başvuru Süreci | Girişimbee',
    description:
      '81 il ve 56 sektörde şirket kuruluşundan belediye ruhsatına kadar tüm resmi adımları, evrak listelerini ve yasal harçları simüle edin.',
    type: 'website',
  },
};

export default function ResmiBasvuruPage() {
  return (
    <div className="gc-header-offset min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50/80 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 pb-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2 space-y-4">
        
        {/* Üst Navigasyon & Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ana Sayfaya Dön</span>
          </Link>

          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20">
            <Scale className="w-3.5 h-3.5" />
            <span>2026 MERSİS ve Ruhsat Mevzuatı Entegre</span>
          </div>
        </div>

      </div>

      {/* Ana Resmi Başvuru Kokpiti */}
      <HomeLegalAssistantSection />

      {/* Alt Bilgilendirme Kartları */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 space-y-1.5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
              <CheckCircle2 className="w-4 h-4 text-indigo-500" />
              <span>MERSİS ve Ticaret Sicil Kuruluşu</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Şahıs, Limited veya Anonim şirket esas sözleşmesi, noter onayları, unvan tescili ve imza sirküleri süreçleri.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 space-y-1.5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
              <CheckCircle2 className="w-4 h-4 text-amber-500" />
              <span>İlçe Belediyesi Çalışma Ruhsatı</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              İşyeri açma ve çalışma ruhsat harçları, kat mülkiyeti muvafakatnamesi, çevre temizlik vergisi ve tabela kayıtları.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 space-y-1.5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>İtfaiye Yangın Uygunluk Raporu</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Büyükşehir/İlçe İtfaiye Daire Başkanlığı yangın söndürme cihazı, acil çıkış yönlendirmesi ve tahliye planı denetimi.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
