'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter } from 'next/navigation';
import { AlertTriangle, ArrowLeft, Clock, Hexagon, Loader2, Lock, MapPin, Pencil, Search, StickyNote, Trash2, Wrench, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { PROFESSION_TARIFFS_CATALOG } from '@/features/professional-tariffs/data/profession-tariff-catalog';
import {
  TURKEY_REFERANS_CITIES,
  TURKEY_CITY_DISTRICTS,
  getDistrictGeoCenter,
} from '@/features/merchant-referral/data/merchant-referral-catalog';
import { TURKEY_CITY_RENTAL_RATES } from '@/features/business-setup/data/district-rental-rates';
import { useAuth } from '@/features/authentication/hooks/use-auth';
import { loginUrl } from '@/features/authentication/constants/routes';
import { ListingContactCta } from '@/features/contact-requests/components/listing-contact-cta';
import {
  IS_KOVANI_CATEGORY_ID,
  IS_KOVANI_CONFIG,
  IS_KOVANI_URGENCY_LABELS,
  type IsKovaniJob,
  type IsKovaniUrgency,
} from '@/features/is-kovani/config/is-kovani.config';
import type { IsKovaniMapPin } from '@/features/is-kovani/components/IsKovaniMap';
import { IS_KOVANI_GUIDE_HINTS, useIsKovaniGuide, type IsKovaniGuideStep } from '@/features/is-kovani/hooks/use-is-kovani-guide';
import { GC_PAGE_CONTAINER_CLASS, GC_COCKPIT_CARD_HEIGHT_CLASS } from '@/components/girisimco/home/layout-scale.config';
import { cn } from '@/lib/utils';

const IsKovaniMap = dynamic(() => import('@/features/is-kovani/components/IsKovaniMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[320px] w-full items-center justify-center rounded-2xl bg-slate-100/70 dark:bg-zinc-900/50">
      <Loader2 className="h-6 w-6 animate-spin text-amber-500" />
    </div>
  ),
});

const RADIUS_OPTIONS = [
  { label: '250m', value: 250 },
  { label: '500m', value: 500 },
  { label: '1km', value: 1000 },
  { label: '2km', value: 2000 },
  { label: '5km', value: 5000 },
  { label: 'Tüm İl', value: 25000 },
];

const URGENCY_ORDER: IsKovaniUrgency[] = ['urgent', 'this_week', 'flexible'];

const URGENCY_BADGE: Record<IsKovaniUrgency, string> = {
  urgent: 'ACİL · BUGÜN',
  this_week: 'BU HAFTA',
  flexible: 'ESNEK',
};

function hashString(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

function formatDistance(m: number): string {
  return m < 1000 ? `~${Math.round(m / 50) * 50} m` : `~${(m / 1000).toFixed(1)} km`;
}

function timeAgo(iso: string): string {
  const diff = Math.max(0, Date.now() - new Date(iso).getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'az önce';
  if (min < 60) return `${min} dk önce`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} saat önce`;
  return `${Math.floor(h / 24)} gün önce`;
}

const GUIDE_HL_CLASS = 'kovan-guide-hl';

const GUIDE_STYLES = `
@keyframes kovanGuidePulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0); } 50% { box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.55); } }
@keyframes kovanGuideBlink { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
.kovan-guide-hl { animation: kovanGuidePulse 0.75s ease-in-out infinite; border-color: #f59e0b !important; position: relative; z-index: 1; }
.kovan-guide-hint { animation: kovanGuideBlink 1s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .kovan-guide-hl, .kovan-guide-hint { animation: none; } }
`;

function GuideHint({ step, number, total }: { step: IsKovaniGuideStep; number: number; total: number }) {
  return (
    <span
      role="status"
      className="kovan-guide-hint inline-flex items-center gap-1 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-black text-white shadow-sm whitespace-nowrap"
    >
      {number}/{total} · {IS_KOVANI_GUIDE_HINTS[step]}
    </span>
  );
}

export interface HomeIsKovaniSectionProps {
  initialCity?: string;
  initialDistrict?: string;
  initialProfessionId?: string;
  initialJobIds?: string[];
  onCityChange?: (city: string) => void;
  onDistrictChange?: (district: string) => void;
  onProfessionChange?: (professionId: string) => void;
}

export function HomeIsKovaniSection({
  initialCity = 'İstanbul',
  initialDistrict = 'Kadıköy',
  initialProfessionId,
  initialJobIds = [],
  onCityChange,
  onDistrictChange,
  onProfessionChange,
}: HomeIsKovaniSectionProps) {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [city, setCity] = useState(initialCity);
  const [district, setDistrict] = useState(initialDistrict);
  const [professionId, setProfessionId] = useState<string>(
    initialProfessionId && PROFESSION_TARIFFS_CATALOG.some((p) => p.id === initialProfessionId)
      ? initialProfessionId
      : 'all',
  );
  const [jobItemFilter, setJobItemFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [radiusMeters, setRadiusMeters] = useState(2000);
  const [jobs, setJobs] = useState<IsKovaniJob[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const [formProfessionId, setFormProfessionId] = useState<string>(
    professionId !== 'all' ? professionId : PROFESSION_TARIFFS_CATALOG[0]?.id ?? '',
  );
  const [formJobIds, setFormJobIds] = useState<string[]>(initialJobIds);
  const [urgency, setUrgency] = useState<IsKovaniUrgency>('this_week');
  const [note, setNote] = useState('');
  const [pickMode, setPickMode] = useState(false);
  const [pickedPoint, setPickedPoint] = useState<{ lat: number; lng: number } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmGenuine, setConfirmGenuine] = useState(false);
  const [confirmAccurate, setConfirmAccurate] = useState(false);
  const [professionTouched, setProfessionTouched] = useState(false);
  const [urgencyTouched, setUrgencyTouched] = useState(false);
  const [locationTouched, setLocationTouched] = useState(false);
  const [noteTouched, setNoteTouched] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const availableDistricts = useMemo(() => TURKEY_CITY_DISTRICTS[city] ?? [], [city]);
  const center = useMemo(
    () => getDistrictGeoCenter(city, district !== 'all' ? district : undefined),
    [city, district],
  );

  const loadJobs = useCallback(async () => {
    setLoadingJobs(true);
    try {
      const params = new URLSearchParams({ city });
      const res = await fetch(`/api/is-kovani?${params.toString()}`, { credentials: 'same-origin' });
      const json = (await res.json().catch(() => ({}))) as { data?: { jobs?: IsKovaniJob[] } };
      setJobs(res.ok ? json.data?.jobs ?? [] : []);
    } catch {
      setJobs([]);
    } finally {
      setLoadingJobs(false);
    }
  }, [city]);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs, user?.id]);

  useEffect(() => {
    if (initialJobIds.length > 0) setFormJobIds(initialJobIds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialJobIds.join(',')]);

  const positionedJobs = useMemo(
    () =>
      jobs.map((job) => {
        if (job.lat != null && job.lng != null) return { job, lat: job.lat, lng: job.lng };
        const base = getDistrictGeoCenter(job.city || city, job.district || undefined);
        const h = hashString(job.id);
        const angle = ((h % 360) * Math.PI) / 180;
        const r = 0.0006 + ((h >> 3) % 6) * 0.0003;
        return { job, lat: base.lat + Math.sin(angle) * r, lng: base.lng + Math.cos(angle) * r * 1.3 };
      }),
    [jobs, city],
  );

  const areaJobs = useMemo(
    () =>
      positionedJobs.filter(
        (p) => distanceMeters(center, p) <= radiusMeters || p.job.id === selectedJobId,
      ),
    [positionedJobs, center, radiusMeters, selectedJobId],
  );

  const professionCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const { job } of areaJobs) counts[job.professionId] = (counts[job.professionId] ?? 0) + 1;
    return counts;
  }, [areaJobs]);

  const displayedProfessions = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return PROFESSION_TARIFFS_CATALOG.filter(
      (p) =>
        !q ||
        p.title.toLocaleLowerCase('tr-TR').includes(q) ||
        p.shortTitle.toLocaleLowerCase('tr-TR').includes(q),
    )
      .map((p, idx) => ({ p, idx }))
      .sort((a, b) => (professionCounts[b.p.id] ?? 0) - (professionCounts[a.p.id] ?? 0) || a.idx - b.idx)
      .map(({ p }) => p);
  }, [searchQuery, professionCounts]);

  const selectedProfession = useMemo(
    () => PROFESSION_TARIFFS_CATALOG.find((p) => p.id === professionId) ?? null,
    [professionId],
  );

  const professionJobs = useMemo(
    () => areaJobs.filter((p) => professionId === 'all' || p.job.professionId === professionId),
    [areaJobs, professionId],
  );

  const jobItemCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const { job } of professionJobs) for (const id of job.jobItemIds) counts[id] = (counts[id] ?? 0) + 1;
    return counts;
  }, [professionJobs]);

  const visibleJobs = useMemo(
    () =>
      professionJobs.filter(
        (p) => jobItemFilter === 'all' || p.job.jobItemIds.includes(jobItemFilter) || p.job.id === selectedJobId,
      ),
    [professionJobs, jobItemFilter, selectedJobId],
  );

  const pins: IsKovaniMapPin[] = useMemo(
    () =>
      visibleJobs.map(({ job, lat, lng }) => ({
        id: job.id,
        lat,
        lng,
        label: job.jobTitles[0] ? `${job.jobTitles[0]}${job.urgency === 'urgent' ? ' · Acil' : ''}` : job.title,
        urgent: job.urgency === 'urgent',
        mine: job.isMine,
      })),
    [visibleJobs],
  );

  const selected = useMemo(
    () => positionedJobs.find((p) => p.job.id === selectedJobId) ?? null,
    [positionedJobs, selectedJobId],
  );

  const formProfession = useMemo(
    () => PROFESSION_TARIFFS_CATALOG.find((p) => p.id === formProfessionId) ?? null,
    [formProfessionId],
  );

  const guideProfessionIds = useMemo(() => {
    const cut = displayedProfessions.findIndex((p) => p.id === 'cilingir');
    return displayedProfessions.slice(0, cut >= 0 ? Math.min(cut + 1, 10) : 7).map((p) => p.id);
  }, [displayedProfessions]);

  const guideJobIds = useMemo(() => (formProfession?.jobItems ?? []).slice(0, 6).map((j) => j.id), [formProfession]);

  const guide = useIsKovaniGuide({
    containerRef: sectionRef,
    enabled: !selectedJobId && !confirmOpen && !submitting && !pickMode,
    done: {
      profession: professionTouched || formJobIds.length > 0,
      jobs: formJobIds.length > 0,
      urgency: urgencyTouched,
      location: locationTouched,
      note: noteTouched,
      submit: false,
    },
    sequenceLengths: {
      profession: guideProfessionIds.length,
      jobs: guideJobIds.length,
      urgency: URGENCY_ORDER.length,
    },
  });

  const guideHint = (step: IsKovaniGuideStep) =>
    guide.step === step ? <GuideHint step={step} number={guide.stepNumber} total={guide.total} /> : null;

  const handleCityChange = (value: string) => {
    setCity(value);
    setLocationTouched(true);
    const first = TURKEY_CITY_DISTRICTS[value]?.[0] ?? 'all';
    setDistrict(first);
    setPickedPoint(null);
    setSelectedJobId(null);
    onCityChange?.(value);
    if (first !== 'all') onDistrictChange?.(first);
  };

  const handleDistrictChange = (value: string) => {
    setDistrict(value);
    setLocationTouched(true);
    setPickedPoint(null);
    setSelectedJobId(null);
    if (value !== 'all') onDistrictChange?.(value);
  };

  const handleSelectProfession = (id: string) => {
    setProfessionId(id);
    setJobItemFilter('all');
    setSelectedJobId(null);
    if (id !== 'all') {
      setProfessionTouched(true);
      setFormProfessionId(id);
      setFormJobIds([]);
      onProfessionChange?.(id);
    }
  };

  const handleSelectJob = (id: string | null) => {
    setSelectedJobId(id);
    if (id) setPickMode(false);
  };

  const toggleFormJob = (id: string) => {
    setFormJobIds((prev) =>
      prev.includes(id)
        ? prev.filter((j) => j !== id)
        : prev.length >= IS_KOVANI_CONFIG.maxJobItems
          ? prev
          : [...prev, id],
    );
  };

  const handleReview = () => {
    if (!user) {
      router.push(loginUrl(pathname || '/'));
      return;
    }
    if (!formProfession) {
      toast.error('Lütfen bir meslek seçin.');
      return;
    }
    if (formJobIds.length === 0) {
      toast.error('Lütfen en az bir iş kalemi seçin.');
      return;
    }
    if (district === 'all') {
      toast.error('Lütfen ilçe seçin.');
      return;
    }
    setConfirmGenuine(false);
    setConfirmAccurate(false);
    setConfirmOpen(true);
  };

  const handleSubmit = async () => {
    if (!user || !formProfession || formJobIds.length === 0 || district === 'all') return;
    if (!confirmGenuine || !confirmAccurate) return;
    setSubmitting(true);
    try {
      const point =
        pickedPoint ??
        (() => {
          const angle = Math.random() * Math.PI * 2;
          const r = 0.0006 + Math.random() * 0.0012;
          return { lat: center.lat + Math.sin(angle) * r, lng: center.lng + Math.cos(angle) * r * 1.3 };
        })();
      const res = await fetch('/api/is-kovani', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          professionId: formProfession.id,
          jobItemIds: formJobIds,
          urgency,
          city,
          district,
          lat: point?.lat ?? null,
          lng: point?.lng ?? null,
          note: note.trim(),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; data?: { id?: string } };
      if (!res.ok) throw new Error(json.error ?? 'İş kovana bırakılamadı.');
      setConfirmOpen(false);
      setProfessionTouched(false);
      setUrgencyTouched(false);
      setLocationTouched(false);
      setNoteTouched(false);
      guide.reset();
      toast.success('İşin kovana bırakıldı.', {
        description: 'Bölgendeki ustalar iletişim talebi gönderdiğinde Panel → İletişim Talepleri’nde göreceksin.',
      });
      setNote('');
      setFormJobIds([]);
      setPickMode(false);
      setPickedPoint(null);
      setProfessionId(formProfession.id);
      setJobItemFilter('all');
      await loadJobs();
      if (json.data?.id) setSelectedJobId(json.data.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'İş kovana bırakılamadı.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemove = async (id: string) => {
    setRemoving(true);
    try {
      const res = await fetch(`/api/is-kovani?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Kaldırılamadı.');
      toast.message('İşin kovandan kaldırıldı.');
      setSelectedJobId(null);
      await loadJobs();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Kaldırılamadı.');
    } finally {
      setRemoving(false);
    }
  };

  const selectClass =
    'h-9 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 px-2 text-xs font-bold text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 cursor-pointer';
  const labelClass = 'text-[11px] font-bold uppercase tracking-wider text-muted-foreground block';

  return (
    <section ref={sectionRef} className="relative w-full" aria-labelledby="home-is-kovani-heading">
      <style>{GUIDE_STYLES}</style>
      <div className={cn('mx-auto w-full px-5 lg:px-8 pt-3 pb-0', GC_PAGE_CONTAINER_CLASS)}>
        <div
          className={cn(
            'relative overflow-hidden rounded-3xl bg-white/95 dark:bg-zinc-900/90 border-2 border-slate-200/90 dark:border-zinc-800 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.3)] p-4 sm:p-5 lg:p-6 flex flex-col backdrop-blur-md',
            GC_COCKPIT_CARD_HEIGHT_CLASS,
          )}
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:flex-1 lg:min-h-0">
            {/* SOL: lokasyon + meslekler */}
            <div className="lg:col-span-3 flex flex-col justify-between space-y-4 border-b lg:border-b-0 lg:border-r border-slate-200/70 dark:border-zinc-800/80 pb-5 lg:pb-0 lg:pr-5 lg:h-full min-h-0">
              <div className="flex flex-col flex-1 min-h-0">
                <div className="mb-3 space-y-1.5 shrink-0">
                  <label className={labelClass}>Lokasyon Seçimi (81 İl)</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <select aria-label="İl Seçimi" value={city} onChange={(e) => handleCityChange(e.target.value)} className={selectClass}>
                      {TURKEY_REFERANS_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {TURKEY_CITY_RENTAL_RATES[c]?.plate ? `${c} (${TURKEY_CITY_RENTAL_RATES[c].plate})` : c}
                        </option>
                      ))}
                    </select>
                    <select aria-label="İlçe Seçimi" value={district} onChange={(e) => handleDistrictChange(e.target.value)} className={selectClass}>
                      <option value="all">Tümü</option>
                      {availableDistricts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mb-2.5 space-y-1.5 shrink-0">
                  <div className="flex items-center justify-between gap-2">
                    <label className={labelClass}>Meslek Grubu</label>
                    {guideHint('profession') ?? (<span className="text-[10.5px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full tabular-nums shrink-0">
                      {areaJobs.length} Açık İş
                    </span>)}
                  </div>
                  <div className="relative flex items-center">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Meslek ara (örn: Tesisatçı, Avukat)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-10 w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-800/60 pl-8 pr-8 text-xs font-semibold text-foreground placeholder:text-muted-foreground placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                    />
                    {searchQuery && (
                      <button type="button" onClick={() => setSearchQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label="Aramayı temizle">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex-1 min-h-0 h-[400px] lg:h-auto overflow-y-auto space-y-2 pr-1">
                  {[{ id: 'all', title: 'Tüm Meslekler', emoji: '🌐', count: areaJobs.length }, ...displayedProfessions.map((p) => ({ id: p.id, title: p.shortTitle || p.title, emoji: p.iconEmoji, count: professionCounts[p.id] ?? 0 }))].map((item) => {
                    const isSelected = professionId === item.id;
                    const isGuided = guide.step === 'profession' && guideProfessionIds[guide.index] === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectProfession(item.id)}
                        title={item.title}
                        className={cn(
                          'w-full h-[56px] shrink-0 flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all duration-200 border cursor-pointer',
                          isGuided && GUIDE_HL_CLASS,
                          isSelected
                            ? 'bg-amber-500/15 border-amber-500/60 text-slate-900 dark:text-white shadow-xs font-bold ring-1 ring-amber-500/30'
                            : 'bg-white/60 dark:bg-zinc-900/40 border-slate-200/60 dark:border-zinc-800/60 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-800/40 font-medium',
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base shrink-0">{item.emoji}</span>
                          <span className={cn('text-xs truncate', item.id === 'all' ? 'font-bold' : 'font-medium')}>{item.title}</span>
                        </div>
                        {item.count > 0 ? (
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-800 dark:text-amber-200 border border-amber-500/30 tabular-nums">{item.count}</span>
                        ) : (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold text-muted-foreground bg-slate-100 dark:bg-zinc-800 tabular-nums">0</span>
                        )}
                      </button>
                    );
                  })}
                  {displayedProfessions.length === 0 && (
                    <p className="p-3 text-center text-xs text-muted-foreground">&quot;{searchQuery}&quot; ile eşleşen meslek bulunamadı.</p>
                  )}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-zinc-800/50 border border-slate-200/70 dark:border-zinc-700/60 text-[11px] text-muted-foreground leading-relaxed shrink-0">
                🐝 <strong>İş Kovanı:</strong> Müşteriler işini kovana bırakır; bölgedeki esnaf haritada görür ve iletişim talebi gönderir.
              </div>
            </div>

            {/* ORTA: iş kalemleri + harita */}
            <div className="lg:col-span-6 flex flex-col space-y-3 lg:h-full min-h-0">
              <div className="flex flex-col pb-0.5 space-y-1 shrink-0">
                <h2 id="home-is-kovani-heading" className="font-sans text-3xl sm:text-4xl lg:text-[40px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                  İş <span className="text-amber-500">Kovanı</span>
                </h2>
                <div className="h-1.5 w-16 rounded-full bg-gradient-to-r from-teal-400 to-amber-500" />
                <p className="text-[12px] sm:text-[13px] text-muted-foreground leading-relaxed pt-0.5">
                  <strong className="text-slate-900 dark:text-zinc-100 font-semibold">Müşteriler</strong> ihtiyacı olan işi kovana bırakır; <strong className="text-slate-900 dark:text-zinc-100 font-semibold">esnaf ve ustalar</strong> bölgelerindeki açık işleri haritada görür, tek tıkla iletişime geçer.
                </p>
              </div>

              <div className="relative w-full flex-1 min-h-[320px] lg:min-h-0 rounded-2xl overflow-hidden shadow-inner border border-slate-200/80 dark:border-zinc-800">
                <IsKovaniMap
                  centerLat={center.lat}
                  centerLng={center.lng}
                  zoom={center.zoom}
                  radiusMeters={radiusMeters}
                  pins={pins}
                  selectedId={selectedJobId}
                  onSelect={handleSelectJob}
                  pickMode={pickMode && !selectedJobId}
                  pickedPoint={selectedJobId ? null : pickedPoint}
                  onPick={(lat, lng) => {
                    setPickedPoint({ lat, lng });
                  setLocationTouched(true);
                    setPickMode(false);
                  }}
                />

                {selectedProfession && (
                  <div className="absolute left-2 right-2 top-2 z-[500] flex flex-wrap gap-1.5 max-h-[84px] overflow-y-auto">
                    <button
                      type="button"
                      onClick={() => setJobItemFilter('all')}
                      className={cn('px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm border', jobItemFilter === 'all' ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-700 border-slate-200')}
                    >
                      Tüm {selectedProfession.shortTitle} İşleri · {professionJobs.length}
                    </button>
                    {selectedProfession.jobItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setJobItemFilter(item.id)}
                        title={item.title}
                        className={cn('max-w-[200px] truncate px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm border', jobItemFilter === item.id ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-700 border-slate-200')}
                      >
                        {item.title} · {jobItemCounts[item.id] ?? 0}
                      </button>
                    ))}
                  </div>
                )}

                {pickMode && !selectedJobId && (
                  <div className="absolute left-1/2 top-1/2 z-[500] -translate-x-1/2 -translate-y-1/2 pointer-events-none rounded-xl bg-slate-900/85 px-3 py-2 text-xs font-bold text-white">
                    İşin yapılacağı yere tıkla
                  </div>
                )}

                <div className="absolute left-2 bottom-2 z-[500] flex items-center gap-2 rounded-xl bg-white/95 px-3 py-1.5 text-[11px] font-bold text-slate-700 shadow-sm">
                  {loadingJobs ? <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-500" /> : <Hexagon className="h-3.5 w-3.5 text-amber-500" />}
                  Haritada {visibleJobs.length} Açık İş
                  <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-500" />Acil</span>
                  <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-500" />Normal</span>
                </div>

                {!loadingJobs && visibleJobs.length === 0 && (
                  <div className="absolute left-1/2 top-1/2 z-[400] -translate-x-1/2 -translate-y-1/2 pointer-events-none rounded-xl bg-white/95 px-4 py-3 text-center text-xs font-semibold text-slate-600 shadow">
                    Bu bölgede henüz açık iş yok.
                    <br />
                    İlk işi sen bırak!
                  </div>
                )}
              </div>

              <div className="flex items-center justify-start gap-3 pt-1.5 shrink-0">
                <div className="inline-flex items-center rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-slate-100/90 dark:bg-zinc-800/80 p-0.5 shadow-2xs shrink-0">
                  {RADIUS_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRadiusMeters(opt.value)}
                      className={cn(
                        'px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold transition-all',
                        radiusMeters === opt.value ? 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900',
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* SAĞ: ilan formu veya iş detayı */}
            <div className="lg:col-span-3 flex flex-col lg:h-full min-h-0 rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-gradient-to-b from-white to-amber-50/40 dark:from-zinc-900 dark:to-zinc-900 p-4 overflow-y-auto">
              {selected ? (
                <div className="flex flex-col gap-3 flex-1">
                  <button type="button" onClick={() => setSelectedJobId(null)} className="inline-flex items-center gap-1 text-[11.5px] font-bold text-muted-foreground hover:text-foreground self-start">
                    <ArrowLeft className="h-3.5 w-3.5" /> Kovana İş Bırak
                  </button>
                  <div className="flex flex-wrap gap-1.5">
                    <span className={cn('text-[10px] font-black px-2 py-0.5 rounded-full', selected.job.urgency === 'urgent' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800')}>
                      {URGENCY_BADGE[selected.job.urgency]}
                    </span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">{timeAgo(selected.job.createdAt)}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight">{selected.job.jobTitles[0] ?? selected.job.title}</h3>
                    <p className="mt-1 text-[11.5px] font-semibold text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {selected.job.professionTitle} · {selected.job.district}, {selected.job.city} · {formatDistance(distanceMeters(center, selected))}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-700"><Lock className="h-4 w-4" /></div>
                    <div>
                      <p className="text-[12.5px] font-extrabold">{selected.job.isMine ? 'Senin işin' : selected.job.ownerMasked}</p>
                      <p className="text-[10.5px] text-muted-foreground">İletişim bilgileri gizli · kabul edilince açılır</p>
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2.5">
                    <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1">İstenen İşler</p>
                    <ul className="space-y-1">
                      {selected.job.jobTitles.map((t) => (
                        <li key={t} className="text-[12px] font-semibold text-slate-800 dark:text-zinc-200">• {t}</li>
                      ))}
                    </ul>
                  </div>
                  {selected.job.note && (
                    <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2.5">
                      <p className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mb-1">Müşteri Notu</p>
                      <p className="text-[12px] text-slate-700 dark:text-zinc-300 whitespace-pre-line">{selected.job.note}</p>
                    </div>
                  )}
                  <div className="mt-auto space-y-2">
                    {selected.job.isMine ? (
                      <>
                        <p className="text-[11px] text-muted-foreground">Ustalardan gelen talepleri Panel → İletişim Talepleri’nde görebilirsin.</p>
                        <button
                          type="button"
                          disabled={removing}
                          onClick={() => handleRemove(selected.job.id)}
                          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-2xl border border-red-200 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-60"
                        >
                          {removing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Kovandan Kaldır
                        </button>
                      </>
                    ) : (
                      <ListingContactCta
                        key={selected.job.id}
                        listingId={selected.job.id}
                        listingTitle={selected.job.title}
                        categoryId={IS_KOVANI_CATEGORY_ID}
                        identityGated
                        buttonLabel="İletişime Geç"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      />
                    )}
                    <p className="text-center text-[10px] font-semibold text-muted-foreground">① Talep gönderilir · ② Müşteri kabul eder · ③ Bilgiler açılır</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3 flex-1">
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">🐝 Kovana İş Bırak</h3>
                    <p className="text-[11.5px] text-muted-foreground">İhtiyacını yaz, bölgendeki ustalar seni bulsun. Ücretsiz, 1 dakika.</p>
                  </div>
                  <div className="space-y-1">
                    <label className={labelClass}>Meslek</label>
                    <select
                      aria-label="Meslek"
                      value={formProfessionId}
                      onChange={(e) => {
                        setFormProfessionId(e.target.value);
                        setProfessionTouched(true);
                        setFormJobIds([]);
                      }}
                      className={selectClass}
                    >
                      {PROFESSION_TARIFFS_CATALOG.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.iconEmoji} {p.shortTitle || p.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <label className={labelClass}>İş Kalemi</label>
                      {guideHint('jobs')}
                    </div>
                    <div className="flex flex-wrap gap-1.5 max-h-[150px] overflow-y-auto">
                      {formProfession?.jobItems.map((item) => {
                        const active = formJobIds.includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleFormJob(item.id)}
                            title={item.title}
                            className={cn('max-w-full truncate px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors', guide.step === 'jobs' && guideJobIds[guide.index] === item.id && GUIDE_HL_CLASS, active ? 'bg-amber-100 border-amber-500 text-amber-900' : 'bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:border-amber-400')}
                          >
                            {active ? '✓ ' : ''}
                            {item.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <label className={labelClass}>Ne Zaman?</label>
                      {guideHint('urgency')}
                    </div>
                    <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 dark:bg-zinc-800 p-0.5">
                      {URGENCY_ORDER.map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => {
                            setUrgency(u);
                            setUrgencyTouched(true);
                          }}
                          className={cn('rounded-lg py-1.5 text-[11px] font-bold border border-transparent', guide.step === 'urgency' && URGENCY_ORDER[guide.index] === u && GUIDE_HL_CLASS, urgency === u ? (u === 'urgent' ? 'bg-red-500 text-white' : 'bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-sm') : 'text-slate-600 dark:text-zinc-400')}
                        >
                          {IS_KOVANI_URGENCY_LABELS[u]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <label className={labelClass}>Konum</label>
                      {guideHint('location')}
                    </div>
                    <div className={cn('flex items-center justify-between gap-2 rounded-xl border', guide.step === 'location' && GUIDE_HL_CLASS, ' border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 h-9')}>
                      <span className="text-xs font-bold truncate">📍 {district === 'all' ? 'İlçe seçin' : district}, {city}{pickedPoint ? ' · pin' : ''}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setPickMode((v) => !v);
                          setLocationTouched(true);
                        }} className="text-[11px] font-bold text-amber-600 hover:underline shrink-0">
                        {pickMode ? 'Vazgeç' : 'Haritadan seç'}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <label className={labelClass}>Kısa Not (İsteğe Bağlı)</label>
                      {guideHint('note')}
                    </div>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      onBlur={() => note.trim() && setNoteTouched(true)}
                      maxLength={IS_KOVANI_CONFIG.noteMaxLength}
                      rows={3}
                      placeholder="Örn: Eski kombi sökülüp yenisi takılacak, 3+1 daire."
                      className={cn('w-full rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/40 resize-none', guide.step === 'note' && GUIDE_HL_CLASS)}
                    />
                  </div>
                  <div className="mt-auto space-y-1.5">
                    {guide.step === 'submit' && <div className="flex justify-center">{guideHint('submit')}</div>}
                    <button
                      type="button"
                      onClick={handleReview}
                      disabled={submitting || authLoading}
                      className={cn(guide.step === 'submit' && GUIDE_HL_CLASS, 'inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 text-sm font-black text-slate-950 hover:bg-amber-600 disabled:opacity-60')}
                    >
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : '🐝'} {user ? 'İşimi Kovana Bırak' : 'Giriş Yap ve Kovana Bırak'}
                    </button>
                    <p className="text-center text-[10px] text-muted-foreground">🔒 Adın ve telefonun gizli kalır; sadece senin kabul ettiğin ustalar görür.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Dialog open={confirmOpen} onOpenChange={(open) => !submitting && setConfirmOpen(open)}>
        <DialogContent className="sm:max-w-[480px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="mx-auto mb-1 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 [clip-path:polygon(25%_5%,75%_5%,100%_50%,75%_95%,25%_95%,0_50%)]">
              <Hexagon className="h-6 w-6" />
            </div>
            <DialogTitle className="text-center text-lg font-black">Bu işi kovana bırakmaya emin misin?</DialogTitle>
            <DialogDescription className="text-center text-xs">
              İş yayına girince bölgendeki ustalar görür ve sana iletişim talebi gönderir. Lütfen bilgileri son kez kontrol et.
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 divide-y divide-slate-200 dark:divide-zinc-800 text-[12.5px]">
            <div className="flex gap-2.5 p-3">
              <Wrench className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <div className="min-w-0">
                <p className="font-extrabold text-slate-900 dark:text-white">{formProfession?.shortTitle || formProfession?.title}</p>
                <ul className="mt-1 space-y-0.5 text-slate-700 dark:text-zinc-300">
                  {formProfession?.jobItems
                    .filter((item) => formJobIds.includes(item.id))
                    .map((item) => (
                      <li key={item.id}>• {item.title}</li>
                    ))}
                </ul>
              </div>
            </div>
            <div className="flex gap-2.5 p-3">
              <MapPin className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <p className="text-slate-700 dark:text-zinc-300">
                <span className="font-bold text-slate-900 dark:text-white">{district === 'all' ? '-' : district}, {city}</span>
                <span className="block text-[11px] text-muted-foreground">
                  {pickedPoint ? 'Haritada işaretlediğin nokta' : 'İlçe merkezine yakın yaklaşık konum'}
                </span>
              </p>
            </div>
            <div className="flex gap-2.5 p-3 items-center">
              <Clock className="h-4 w-4 shrink-0 text-amber-600" />
              <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-black', urgency === 'urgent' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800')}>
                {IS_KOVANI_URGENCY_LABELS[urgency]}
              </span>
              <span className="text-[11px] text-muted-foreground">· {IS_KOVANI_CONFIG.openDays} gün yayında kalır</span>
            </div>
            <div className="flex gap-2.5 p-3">
              <StickyNote className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <p className={cn('whitespace-pre-line', note.trim() ? 'text-slate-700 dark:text-zinc-300' : 'italic text-muted-foreground')}>
                {note.trim() || 'Not eklenmedi. Kısa bir not, ustaların doğru teklif vermesini kolaylaştırır.'}
              </p>
            </div>
          </div>

          {urgency === 'urgent' && (
            <div className="flex gap-2 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/30 dark:border-red-900 p-2.5 text-[11.5px] text-red-700 dark:text-red-300">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span><strong>Acil</strong> seçtin: ustalar bugün dönüş yapmanı bekler. Acil değilse &quot;Bu Hafta&quot;yı seç.</span>
            </div>
          )}

          <div className="space-y-2.5">
            <label className="flex items-start gap-2.5 cursor-pointer text-[12px] text-slate-700 dark:text-zinc-300">
              <Checkbox checked={confirmGenuine} onCheckedChange={(v) => setConfirmGenuine(v === true)} className="mt-0.5" aria-label="Gerçek talep onayı" />
              <span>Bu iş için gerçekten usta arıyorum; deneme ya da sahte bir talep değil.</span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer text-[12px] text-slate-700 dark:text-zinc-300">
              <Checkbox checked={confirmAccurate} onCheckedChange={(v) => setConfirmAccurate(v === true)} className="mt-0.5" aria-label="Bilgi doğruluğu onayı" />
              <span>Meslek, iş kalemleri ve konum doğru. Gelen talepleri Panel → İletişim Talepleri&apos;nden takip edeceğim.</span>
            </label>
          </div>

          <p className="flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
            <Lock className="h-3 w-3" /> Adın ve telefonun gizli kalır; sadece kabul ettiğin ustalar görür.
          </p>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button type="button" variant="outline" onClick={() => setConfirmOpen(false)} disabled={submitting} className="rounded-xl">
              <Pencil className="h-4 w-4 mr-1.5" /> Düzenle
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={submitting || !confirmGenuine || !confirmAccurate}
              className="rounded-xl bg-amber-500 text-slate-950 font-black hover:bg-amber-600"
            >
              {submitting ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Hexagon className="h-4 w-4 mr-1.5" />}
              Evet, Kovana Bırak
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
