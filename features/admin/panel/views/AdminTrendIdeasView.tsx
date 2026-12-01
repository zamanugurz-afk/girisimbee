'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Flame,
  Globe,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Trash2,
  ExternalLink,
  TrendingUp,
  Clock,
  Layers,
  ArrowUpRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AdminPageShell } from '@/features/admin/panel/components/AdminPageShell';
import { AdminReportCard } from '@/features/admin/panel/components/AdminReportCard';
import type { PracticalBusinessIdea } from '@/lib/data/monthly-trend-ideas';

export function AdminTrendIdeasView() {
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [overview, setOverview] = useState<{
    currentEdition: string;
    publishedCount: number;
    draftsCount: number;
    nextScheduledSync: string;
    sourceRegions: string[];
  } | null>(null);
  const [published, setPublished] = useState<PracticalBusinessIdea[]>([]);
  const [drafts, setDrafts] = useState<PracticalBusinessIdea[]>([]);
  const [activeTab, setActiveTab] = useState<'drafts' | 'published'>('drafts');

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/trend-ideas');
      const json = await res.json();
      if (json.success && json.data) {
        setOverview(json.data.overview);
        setPublished(json.data.published || []);
        setDrafts(json.data.drafts || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const handleScanGlobal = async () => {
    try {
      setScanning(true);
      const res = await fetch('/api/admin/trend-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'scan' }),
      });
      const json = await res.json();
      if (json.success) {
        setToastMessage(json.message);
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setScanning(false);
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  const handleApprove = async (ideaId: string) => {
    try {
      const res = await fetch('/api/admin/trend-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'approve', ideaId }),
      });
      const json = await res.json();
      if (json.success) {
        setToastMessage(json.message);
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  const handleDeleteDraft = async (ideaId: string) => {
    try {
      const res = await fetch('/api/admin/trend-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', ideaId }),
      });
      const json = await res.json();
      if (json.success) {
        setToastMessage(json.message);
        await fetchData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  return (
    <AdminPageShell
      title="Aylık Trend ve Yeni Nesil İş Fikirleri"
      description="Her ayın 1'inde Avrupa ve dünya trend radarlarından toplanan, fizibilitesi yapılmış modelleri onaylayıp yayına alma merkezi."
      action={
        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            asChild
            className="rounded-xl border-slate-200 dark:border-zinc-800"
          >
            <Link href="/trend-fikirler" target="_blank">
              <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
              Vitrine Git
            </Link>
          </Button>

          <Button
            size="sm"
            onClick={handleScanGlobal}
            disabled={scanning}
            className="rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold shadow-sm shadow-amber-500/20"
          >
            <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${scanning ? 'animate-spin' : ''}`} />
            {scanning ? 'Trendler Taranıyor…' : 'Dünya ve Avrupa Trendlerini Tara'}
          </Button>
        </div>
      }
    >
      {/* Toast Bildirimi */}
      {toastMessage && (
        <div className="mb-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center justify-between animate-in fade-in-0 slide-in-from-top-1">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            Kapat
          </button>
        </div>
      )}

      {/* İstatistik Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <AdminReportCard
          title="Aktif Yayındaki Edisyon"
          value={overview?.currentEdition || 'Aralık 2026 Edisyonu'}
          description="1 Aralıkta güncellendi (8 Niş Model)"
          icon={Flame}
        />
        <AdminReportCard
          title="Onay Bekleyen Taslaklar"
          value={String(drafts.length)}
          description="Avrupa/Dünya radarı havuzu"
          icon={Sparkles}
        />
        <AdminReportCard
          title="Sonraki Otomatik Senkron"
          value={overview?.nextScheduledSync || '1 Ocak 2027'}
          description="Cron: Her ayın 1'i saat 00:00"
          icon={Clock}
        />
        <AdminReportCard
          title="Taranan Coğrafyalar"
          value="AB ve Global"
          description="Almanya, İngiltere, Fransa, İskandinavya"
          icon={Globe}
        />
      </div>

      {/* Tab Seçici */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-zinc-800 pb-3 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab('drafts')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'drafts'
              ? 'bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/20'
              : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
          }`}
        >
          Taslak ve Onay Bekleyen Modeller ({drafts.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('published')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'published'
              ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950'
              : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
          }`}
        >
          Yayındaki Modeller ({published.length})
        </button>
      </div>

      {/* Yükleniyor Durumu */}
      {loading ? (
        <div className="py-12 text-center text-xs font-medium text-slate-400">
          Trend verileri yükleniyor…
        </div>
      ) : activeTab === 'drafts' ? (
        /* Taslaklar Listesi */
        <div className="space-y-4">
          {drafts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 p-12 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-amber-500/50 mb-3" />
              <p className="text-sm font-bold text-slate-700 dark:text-zinc-300">
                Şu an sırada bekleyen taslak fikir yok
              </p>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 mb-4">
                Yeni fikirleri havuzdan çekmek için &quot;Dünya ve Avrupa Trendlerini Tara&quot; butonuna tıklayabilirsiniz.
              </p>
              <Button size="sm" onClick={handleScanGlobal} disabled={scanning} className="rounded-xl">
                Şimdi Tara
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {drafts.map((draft) => (
                <div
                  key={draft.id}
                  className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[11px] font-bold">
                        <Globe className="w-3 h-3" />
                        {draft.sourceRegion || 'Avrupa Trendi'}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {draft.monthEdition}
                      </span>
                    </div>

                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                      {draft.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                      {draft.tagline}
                    </p>

                    {/* Metrikler */}
                    <div className="mt-3.5 grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-zinc-800/60 text-center">
                      <div>
                        <div className="text-[10px] text-slate-400 font-medium">Min. Sermaye</div>
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white mt-0.5">
                          ₺{draft.financials.minCapital.toLocaleString('tr-TR')}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 font-medium">Aylık Net Kâr</div>
                        <div className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                          ₺{draft.financials.monthlyNetProfit.toLocaleString('tr-TR')}
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 font-medium">Amortisman</div>
                        <div className="text-xs font-extrabold text-amber-600 dark:text-amber-400 mt-0.5">
                          {draft.financials.paybackPeriodMonths} Ay
                        </div>
                      </div>
                    </div>

                    {/* Neden Tutar */}
                    <div className="mt-3 text-[11px] text-slate-500 dark:text-zinc-400 bg-amber-500/5 border border-amber-500/15 p-2.5 rounded-xl">
                      <strong className="text-amber-700 dark:text-amber-300">Pazar Dinamiği: </strong>
                      {draft.marketReality.whyItWorks}
                    </div>
                  </div>

                  {/* Aksiyon Butonları */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => handleDeleteDraft(draft.id)}
                      className="text-xs text-rose-500 hover:text-rose-700 dark:hover:text-rose-400 font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Taslağı Sil
                    </button>

                    <Button
                      size="sm"
                      onClick={() => handleApprove(draft.id)}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                      Onayla ve Yayınla
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Yayındaki Fikirler Listesi (Aralık 2026) */
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 font-medium flex items-center justify-between">
            <span>
              Aşağıdaki 8 fikir <strong>Aralık 2026 Edisyonu</strong> kapsamında canlı vitrinde (`/trend-fikirler`) ve ana sayfada listelenmektedir.
            </span>
            <Link
              href="/trend-fikirler"
              target="_blank"
              className="text-xs font-bold underline flex items-center gap-1 shrink-0 ml-2"
            >
              Canlıda Gör <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {published.map((item, index) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10.5px] font-black px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-300">
                      #{index + 1}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400">
                      {item.category}
                    </span>
                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      {item.sourceRegion || 'Global Model'}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {item.title}
                  </h4>
                  <p className="text-[11.5px] text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                    ₺{item.financials.minCapital.toLocaleString('tr-TR')} Sermaye • ₺{item.financials.monthlyNetProfit.toLocaleString('tr-TR')} Net Kâr ({item.financials.paybackPeriodMonths} Ay Amortisman)
                  </p>
                </div>

                <Link
                  href={`/trend-fikirler/${item.id}`}
                  target="_blank"
                  className="p-2 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors shrink-0"
                  title="Detayı Görüntüle"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminPageShell>
  );
}
