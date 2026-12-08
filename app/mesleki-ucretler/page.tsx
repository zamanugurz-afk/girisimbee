import { Metadata } from 'next';
import { HomeGirisimbeeReferansSection } from '@/components/girisimco/home/HomeGirisimbeeReferansSection';
import { ArrowLeft, ShieldCheck, Scale, CheckCircle2, Calculator, MapPin } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Ortalama Mesleki Ücretler ve 2026 Tarife Rehberi | Girişimbee',
  description:
    'Avukat, Mali Müşavir (SMMM), Mimar, Mühendis, Esnaf ve 31+ meslek grubunun 2026 resmi asgari tarifeleri ve il/ilçe bazlı piyasa ortalama ücret hesaplayıcısı.',
  keywords: [
    'ortalama mesleki ücretler',
    'avukatlık asgari ücret tarifesi 2026',
    'smmm ücret tarifesi',
    'mimari proje çizim fiyatı',
    'noter ücretleri 2026',
    'usta yevmiyesi',
    'tesisatçı fiyatları',
    'arabuluculuk asgari ücret tarifesi',
    'serbest meslek rayiçleri',
    'girişimbee',
  ],
};

export default function ProfessionalTariffsPage() {
  return (
    <div className="gc-header-offset min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50/80 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 pb-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2 space-y-4">
        {/* Üst Navigasyon & Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-zinc-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ana Sayfaya Dön</span>
          </Link>

          <div className="flex items-center gap-2 text-xs font-semibold text-sky-600 dark:text-sky-400 bg-sky-500/10 px-3 py-1 rounded-full border border-sky-500/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>2026 Resmi Asgari Tebliğ ve Bölgesel Rayiçler</span>
          </div>
        </div>
      </div>

      {/* Ana Mesleki Ücretler & Referans Kokpiti (3'lü Segmented Düzen) */}
      <HomeGirisimbeeReferansSection initialTab="tariffs" />

      {/* Alt Bilgilendirme ve Güven Kartları */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 space-y-1.5 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
              <CheckCircle2 className="w-4 h-4 text-sky-500" />
              <span>Referans Tarife Bilgisi</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              TBB, TÜRMOB, TMMOB, TESK ve ilgili kurumların 2026 yılı yayımlanan tarifeleri bilgilendirme amaçlı referans alınır; nihai ücret taraflar arasında belirlenir.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 space-y-1.5 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
              <Calculator className="w-4 h-4 text-amber-500" />
              <span>81 İl ve İlçe Piyasa Çarpanı</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Bölgesel ticari kira, işletme giderleri ve uzmanlık endeksiyle il/ilçe bazında gerçek piyasa fiyat aralığı hesaplanır.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 space-y-1.5 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-zinc-100">
              <MapPin className="w-4 h-4 text-emerald-500" />
              <span>Haritada Doğrudan Esnaf Kartviziti</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Hesapladığınız hizmet kalemi için harita üzerinden ilgili meslekten teyitli esnaflara tek tıkla kartvizit bırakabilir veya arayabilirsiniz.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
