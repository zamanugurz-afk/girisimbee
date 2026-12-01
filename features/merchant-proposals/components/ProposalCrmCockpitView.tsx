'use client';

import React, { useState, useMemo, useEffect } from 'react';
import {
  Briefcase,
  Clock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  TrendingUp,
  Send,
  MessageSquare,
  Phone,
  Search,
  Filter,
  Sparkles,
  X,
  ChevronRight,
  Calendar,
  Award,
  FileText,
  Check,
  AlertTriangle,
  ArrowUpRight,
  ExternalLink,
  Plus,
  Handshake,
} from 'lucide-react';
import {
  ProposalCrmJob,
  ProposalCrmStage,
  SubmitQuoteInput,
} from '../types/proposal-crm.types';
import { proposalCrmService } from '../services/proposal-crm.service';
import { getDynamicProposalFormConfig } from '../services/dynamic-proposal-form.config';
import { AccountMerchantCardsView } from '@/features/merchant-referral/components/AccountMerchantCardsView';
import { cn } from '@/lib/utils';
import { DashboardPageCockpitShell } from '@/components/girisimco/cockpit';
import { useBodyScrollLock } from '@/features/common/hooks/use-body-scroll-lock';

export interface ProposalCrmCockpitViewProps {
  initialTab?: 'crm' | 'cards';
}

interface SubmitModalState {
  isOpen: boolean;
  job: ProposalCrmJob | null;
  amount: number | string;
  availabilityText: string;
  warrantyMonths: number;
  scopeOptionId: string;
  scopeTitle: string;
  includedServices: string[];
  note: string;
  error?: string;
}

export function ProposalCrmCockpitView({
  initialTab = 'crm',
}: ProposalCrmCockpitViewProps = {}) {
  const [activeMainTab, setActiveMainTab] = useState<'crm' | 'cards'>(initialTab);
  const [jobs, setJobs] = useState<ProposalCrmJob[]>(() => proposalCrmService.getAllJobs());
  const [selectedStage, setSelectedStage] = useState<ProposalCrmStage | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUrgency, setSelectedUrgency] = useState<'all' | 'urgent' | 'this_week' | 'flexible'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Client hydration sync with localStorage and real-time CRM events
  useEffect(() => {
    setJobs(proposalCrmService.getAllJobs());

    const handleCrmUpdate = () => {
      setJobs(proposalCrmService.getAllJobs());
    };

    window.addEventListener('girisimbee:crm-updated', handleCrmUpdate);
    window.addEventListener('storage', handleCrmUpdate);

    return () => {
      window.removeEventListener('girisimbee:crm-updated', handleCrmUpdate);
      window.removeEventListener('storage', handleCrmUpdate);
    };
  }, []);

  // Teklif Verme Modalı
  const [submitModal, setSubmitModal] = useState<SubmitModalState>({
    isOpen: false,
    job: null,
    amount: '',
    availabilityText: '',
    warrantyMonths: 12,
    scopeOptionId: '',
    scopeTitle: '',
    includedServices: [],
    note: '',
  });

  // Pop-up ekran açıldığında arka plandaki ekranın kaymasını engelle (Body Scroll Lock)
  useBodyScrollLock(submitModal.isOpen);

  // Hızlı Not Ekleme Durumu
  const [addingNoteJobId, setAddingNoteJobId] = useState<string | null>(null);
  const [newNoteText, setNewNoteText] = useState('');

  // Canlı İstatistikler
  const stats = useMemo(() => {
    return proposalCrmService.getCrmStats();
  }, [jobs]);

  // Filtrelenmiş İş Talepleri
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      // Stage filtresi
      if (selectedStage !== 'all' && job.stage !== selectedStage) {
        return false;
      }
      // Urgency filtresi
      if (selectedUrgency !== 'all' && job.urgency !== selectedUrgency) {
        return false;
      }
      // Arama filtresi
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesQuery =
          job.jobTitle.toLowerCase().includes(query) ||
          job.referenceCode.toLowerCase().includes(query) ||
          job.professionTitle.toLowerCase().includes(query) ||
          job.district.toLowerCase().includes(query) ||
          job.customerNameMasked.toLowerCase().includes(query);
        if (!matchesQuery) return false;
      }
      return true;
    });
  }, [jobs, selectedStage, selectedUrgency, searchQuery]);

  // Toast Bildirim Yardımcısı
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Aktif modal için mesleğe göre dinamik yapılandırma
  const currentModalConfig = useMemo(() => {
    return submitModal.job ? getDynamicProposalFormConfig(submitModal.job.professionId) : null;
  }, [submitModal.job]);

  // Teklif Verme Modalı Açma (Mesleğe Özel Dinamik Form)
  const openSubmitModal = (job: ProposalCrmJob) => {
    const config = getDynamicProposalFormConfig(job.professionId);
    const initialScope = config.scopeOptions[0];
    const defaultIncluded = config.includedServicesPresets
      .filter((p) => p.defaultChecked)
      .map((p) => p.label);

    setSubmitModal({
      isOpen: true,
      job,
      amount: job.avgMarketRateTRY || job.officialFloorFeeTRY,
      availabilityText: config.defaultAvailability,
      warrantyMonths: initialScope?.warrantyMonths ?? 12,
      scopeOptionId: initialScope?.id ?? '',
      scopeTitle: initialScope?.label ?? '',
      includedServices: defaultIncluded,
      note: config.defaultNote,
      error: undefined,
    });
  };

  // Güvenli tutar ayrıştırıcı (Nokta, virgül, TL simgesi temizliği)
  const parseNumericAmount = (val: number | string): number => {
    if (typeof val === 'number') return isNaN(val) ? 0 : val;
    if (!val) return 0;
    let s = String(val).trim().replace(/[₺TL\s]/gi, '');
    if (s.includes('.') && s.includes(',')) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (s.includes('.') && !s.includes(',')) {
      const parts = s.split('.');
      if (parts.length > 1 && parts[parts.length - 1].length === 3) {
        s = parts.join('');
      }
    } else if (s.includes(',')) {
      s = s.replace(',', '.');
    }
    const n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  };

  // Teklifi Gönderme
  const handleSubmitQuote = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!submitModal.job) return;

    const parsedAmount = parseNumericAmount(submitModal.amount);
    if (!parsedAmount || parsedAmount <= 0) {
      setSubmitModal((prev) => ({ ...prev, error: 'Lütfen geçerli bir teklif tutarı giriniz.' }));
      return;
    }

    if (parsedAmount < submitModal.job.officialFloorFeeTRY) {
      setSubmitModal((prev) => ({
        ...prev,
        error: `Teklif tutarı yasal asgari tabanın (${submitModal.job!.officialFloorFeeTRY.toLocaleString('tr-TR')} ₺) altına inemez.`,
      }));
      return;
    }

    const res = proposalCrmService.submitQuote({
      jobId: submitModal.job.id,
      amountTRY: parsedAmount,
      availabilityText: submitModal.availabilityText,
      warrantyMonths: submitModal.warrantyMonths,
      scopeTitle: submitModal.scopeTitle,
      includedServices: submitModal.includedServices,
      note: submitModal.note,
    });

    if (!res.success) {
      setSubmitModal((prev) => ({ ...prev, error: res.error }));
      return;
    }

    // Başarılı
    const updatedJobs = proposalCrmService.getAllJobs();
    setJobs(updatedJobs);
    setSubmitModal((prev) => ({ ...prev, isOpen: false, job: null }));
    setSelectedStage('quoted');
    showToast(`✅ Teklifiniz başarıyla iletildi: ${parsedAmount.toLocaleString('tr-TR')} ₺`);
  };

  // Aşama Değiştirme
  const handleStageChange = (jobId: string, newStage: ProposalCrmStage) => {
    proposalCrmService.updateJobStage(jobId, newStage);
    setJobs(proposalCrmService.getAllJobs());
    showToast('Durum güncellendi.');
  };

  // Müşteri Notu Ekleme
  const handleAddNote = (jobId: string) => {
    if (!newNoteText.trim()) return;
    const noteLine = `${new Date().toLocaleDateString('tr-TR')} - ${newNoteText.trim()}`;
    const ok = proposalCrmService.addClientNote(jobId, noteLine);
    if (ok) {
      setJobs(proposalCrmService.getAllJobs());
      setNewNoteText('');
      setAddingNoteJobId(null);
      showToast('Görüşme notu eklendi.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Toast Bildirimi */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-2xl ring-1 ring-slate-800 animate-in fade-in slide-in-from-bottom-2">
          <Sparkles className="h-4 w-4 text-amber-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {activeMainTab === 'cards' ? (
        <DashboardPageCockpitShell
          leftTopContext={
            <div className="space-y-2">
              <div className="inline-flex w-full rounded-xl bg-slate-100 dark:bg-zinc-800 p-1 border border-slate-200/90 dark:border-zinc-700/80 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setActiveMainTab('crm')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:text-slate-900 cursor-pointer"
                >
                  <Briefcase className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>İşlerim</span>
                  {stats.openLeadsCount > 0 && (
                    <span className="rounded-full bg-emerald-500 px-1.5 py-0.2 text-[9px] font-bold text-white">
                      {stats.openLeadsCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMainTab('cards')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-2xs cursor-pointer"
                >
                  <Handshake className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  <span>Kartvizitler</span>
                </button>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/80 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Aktif Esnaf Kartı</span>
                  <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">Profilde Aktif</span>
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">Uğur Zaman — Hukuk ve Danışmanlık</div>
                <div className="text-[10.5px] text-muted-foreground">📍 İstanbul / Maltepe</div>
              </div>
            </div>
          }
          leftNavTitle="KARTVİZİT AĞI ve BAĞLANTILAR"
          leftNavBadge="Onaylı Esnaf"
          leftNavItems={[
            { id: 'network', label: 'Profilde Sıralı Kartvizitler', icon: Handshake, isActive: true, count: 4 },
            { id: 'requests', label: 'Gelen Kartvizit İstekleri', icon: AlertCircle, count: 2 },
            { id: 'outgoing', label: 'Bıraktığım Kartvizitler', icon: Clock, count: 1 },
          ]}
          centerChildren={<AccountMerchantCardsView />}
        />
      ) : (
        <DashboardPageCockpitShell
          leftTopContext={
            <div className="space-y-2">
              <div className="inline-flex w-full rounded-xl bg-slate-100 dark:bg-zinc-800 p-1 border border-slate-200/90 dark:border-zinc-700/80 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setActiveMainTab('crm')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold bg-white dark:bg-zinc-900 text-slate-900 dark:text-white shadow-2xs cursor-pointer"
                >
                  <Briefcase className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>İşlerim</span>
                  {stats.openLeadsCount > 0 && (
                    <span className="rounded-full bg-emerald-500 px-1.5 py-0.2 text-[9px] font-bold text-white">
                      {stats.openLeadsCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMainTab('cards')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:text-slate-900 cursor-pointer"
                >
                  <Handshake className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  <span>Kartvizitler</span>
                </button>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/80 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Aktif Profil</span>
                  <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">Yayında</span>
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">Uğur Zaman — Hukuk ve Danışmanlık</div>
                <div className="text-[10.5px] text-muted-foreground">📍 İstanbul / Maltepe</div>
              </div>
            </div>
          }
          leftNavTitle="İŞ VE TEKLİF AŞAMALARI"
          leftNavBadge={`${jobs.length} İş`}
          leftNavItems={[
            {
              id: 'all',
              label: 'Tüm İş Talepleri',
              icon: Briefcase,
              count: jobs.length,
              isActive: selectedStage === 'all',
              onClick: () => setSelectedStage('all'),
            },
            {
              id: 'lead',
              label: 'Yeni Açık Fırsatlar',
              icon: AlertCircle,
              count: stats.openLeadsCount,
              badgeText: stats.openLeadsCount > 0 ? 'Bekliyor' : undefined,
              isActive: selectedStage === 'lead',
              onClick: () => setSelectedStage('lead'),
            },
            {
              id: 'quoted',
              label: 'Verilen Teklifler',
              icon: Send,
              count: stats.activeQuotedCount,
              isActive: selectedStage === 'quoted',
              onClick: () => setSelectedStage('quoted'),
            },
            {
              id: 'in_progress',
              label: 'Kazanılan ve Devam Eden',
              icon: Clock,
              count: stats.wonProjectsCount,
              isActive: selectedStage === 'in_progress',
              onClick: () => setSelectedStage('in_progress'),
            },
            {
              id: 'completed',
              label: 'Tamamlanan İşler',
              icon: CheckCircle2,
              count: stats.completedCount,
              isActive: selectedStage === 'completed',
              onClick: () => setSelectedStage('completed'),
            },
          ]}
          leftBottomCard={
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/80 space-y-1 text-[10px] text-muted-foreground">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-zinc-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>2026 Resmi Taban Kalkanı</span>
              </div>
              <p className="leading-tight">
                TBB ve TÜRMOB 2026 resmi asgari tarifesiyle korunan teklif altyapısı.
              </p>
            </div>
          }
          centerHeaderTabs={[
            { id: 'all_urgency', label: 'Tüm Talepler', isActive: selectedUrgency === 'all', onClick: () => setSelectedUrgency('all') },
            { id: 'urgent', label: '🚨 Acil (24 Saat)', isActive: selectedUrgency === 'urgent', onClick: () => setSelectedUrgency('urgent') },
            { id: 'this_week', label: '📅 Bu Hafta', isActive: selectedUrgency === 'this_week', onClick: () => setSelectedUrgency('this_week') },
            { id: 'flexible', label: '🕒 Esnek', isActive: selectedUrgency === 'flexible', onClick: () => setSelectedUrgency('flexible') },
          ]}
          centerSearchPlaceholder="İş başlığı, talep no (#GB-...), ilçe veya müşteri ara..."
          centerSearchValue={searchQuery}
          onCenterSearchChange={setSearchQuery}
          centerPagination={{
            currentPage: 1,
            totalPages: 1,
            totalCountText: `${filteredJobs.length} İş Listelendi`,
          }}
          centerChildren={
            filteredJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-900/50 p-8 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-400">
                  <Briefcase className="h-5 w-5" />
                </div>
                <h3 className="mt-2.5 text-xs font-bold text-slate-800 dark:text-zinc-200">Bu Kriterde Talep Bulunamadı</h3>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
                  Arama terimini değiştirebilir veya sol menüden diğer aşamaları seçebilirsiniz.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredJobs.map((job) => {
                  const isLead = job.stage === 'lead';
                  const isQuoted = job.stage === 'quoted';
                  const isInProgress = job.stage === 'in_progress';
                  const isCompleted = job.stage === 'completed';
                  const whatsAppUrl = proposalCrmService.generateCustomerWhatsAppUrl(job);

                  return (
                    <div
                      key={job.id}
                      className={cn(
                        'relative rounded-2xl border bg-white dark:bg-zinc-900 p-3.5 sm:p-4 transition-all shadow-2xs hover:shadow-xs',
                        isLead && 'border-blue-200/80 dark:border-blue-900/50 bg-gradient-to-br from-white via-blue-50/10 to-transparent dark:from-zinc-900',
                        isQuoted && 'border-amber-200/80 dark:border-amber-900/50 bg-gradient-to-br from-white via-amber-50/10 to-transparent dark:from-zinc-900',
                        isInProgress && 'border-emerald-200/80 dark:border-emerald-900/50 bg-gradient-to-br from-white via-emerald-50/10 to-transparent dark:from-zinc-900',
                        isCompleted && 'border-purple-200/80 dark:border-purple-900/50 bg-gradient-to-br from-white via-purple-50/10 to-transparent dark:from-zinc-900',
                      )}
                    >
                      {/* Üst Satır: Rozetler, Konum ve Durum */}
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-zinc-800 pb-2.5">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="rounded-lg bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 text-[11px] font-mono font-bold text-slate-700 dark:text-zinc-300 shrink-0">
                            {job.referenceCode}
                          </span>
                          <span className="rounded-lg bg-amber-100 dark:bg-amber-950/40 px-2 py-0.5 text-[11px] font-semibold text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800 truncate">
                            {job.professionTitle}
                          </span>
                          <span className="text-[11px] font-medium text-slate-500 shrink-0">
                            📍 {job.city} / {job.district}
                          </span>
                          <span className="text-[11px] text-slate-400 shrink-0">
                            🕒 {job.createdAt}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="hidden sm:inline-block h-3.5 w-px bg-slate-200 dark:bg-zinc-700 shrink-0" aria-hidden="true" />
                          {isLead && (
                            <span className="rounded-full bg-blue-100 dark:bg-blue-950/40 px-2.5 py-0.5 text-[10.5px] font-bold text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shrink-0 whitespace-nowrap">
                              🔔 Yeni Talep (Fiyat Verilmedi)
                            </span>
                          )}
                          {isQuoted && (
                            <span className="rounded-full bg-amber-100 dark:bg-amber-950/40 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 shrink-0 whitespace-nowrap">
                              📤 Teklif İletildi
                            </span>
                          )}
                          {isInProgress && (
                            <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/40 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0 whitespace-nowrap">
                              ⏳ İş Devam Ediyor
                            </span>
                          )}
                          {isCompleted && (
                            <span className="rounded-full bg-purple-100 dark:bg-purple-950/40 px-2.5 py-0.5 text-[10.5px] font-bold text-purple-800 dark:text-purple-300 border border-purple-200 dark:border-purple-800 shrink-0 whitespace-nowrap">
                              ✅ Tamamlandı
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Başlık ve Müşteri Bilgisi */}
                      <div className="mt-2.5 flex flex-col gap-2 md:flex-row md:items-stretch md:justify-between">
                        <div className="space-y-1 flex-1 min-w-0 pr-3 max-w-xl">
                          <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                            {job.jobTitle}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                            {job.jobDescription}
                          </p>
                          <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                            <span>Müşteri: <strong className="text-slate-700 dark:text-zinc-300">{job.customerNameMasked}</strong></span>
                            <span>İletişim: <strong className="text-slate-700 dark:text-zinc-300">{job.customerPhoneMasked}</strong></span>
                          </div>
                        </div>

                        {/* Dikey Ayrım Çizgisi */}
                        <div className="hidden md:block w-px bg-slate-200 dark:bg-zinc-700 self-stretch my-0.5 shrink-0" aria-hidden="true" />

                        {/* Fiyat ve Tarife Kıyaslama Kutusu */}
                        <div className="rounded-xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-800/50 p-2.5 text-right self-start sm:min-w-[190px] shrink-0">
                          <div className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 flex items-center justify-end gap-1">
                            <ShieldCheck className="h-3 w-3 text-emerald-600" />
                            Yasal Asgari Taban (2026):
                          </div>
                          <div className="text-xs font-mono font-bold text-slate-700 dark:text-zinc-200">
                            {job.officialFloorFeeTRY.toLocaleString('tr-TR')} ₺
                          </div>
                          <div className="mt-0.5 text-[10px] font-medium text-slate-400">
                            Bölge Piyasa Ortalaması:
                          </div>
                          <div className="text-xs font-mono font-bold text-amber-700 dark:text-amber-400">
                            ~{job.avgMarketRateTRY.toLocaleString('tr-TR')} ₺
                          </div>
                        </div>
                      </div>

                      {/* Benim Teklifim (Varsa) */}
                      {job.myOffer && (
                        <div className="mt-2.5 rounded-xl border border-amber-300/80 dark:border-amber-800/80 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent p-2.5 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-1.5 pb-1 border-b border-amber-200/60 dark:border-amber-800/60">
                            <span className="font-bold text-amber-950 dark:text-amber-200">
                              Verdiğiniz Resmi Teklif:
                            </span>
                            <span className="font-mono text-xs font-extrabold text-amber-900 dark:text-amber-300">
                              {job.myOffer.amountTRY.toLocaleString('tr-TR')} ₺
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-amber-900 dark:text-amber-300">
                            <span className="font-semibold">
                              🛡️ {job.myOffer.scopeTitle || `${job.myOffer.warrantyMonths} Ay Güvence`}
                            </span>
                            <span>⚡ {job.myOffer.availabilityText}</span>
                          </div>
                        </div>
                      )}

                      {/* Görüşme Notları (Varsa) */}
                      {job.clientNotes && job.clientNotes.length > 0 && (
                        <div className="mt-2 rounded-lg bg-slate-50 dark:bg-zinc-800/60 p-2 border border-slate-100 dark:border-zinc-800 text-xs">
                          <span className="text-[10px] font-semibold text-slate-500">Notlar:</span>
                          <ul className="mt-0.5 space-y-0.5 text-[11px] text-slate-600 dark:text-zinc-400">
                            {job.clientNotes.map((note, idx) => (
                              <li key={idx} className="flex items-start gap-1">
                                <span className="text-amber-500">•</span>
                                <span>{note}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Not Ekleme Girişi */}
                      {addingNoteJobId === job.id && (
                        <div className="mt-2 flex items-center gap-1.5">
                          <input
                            type="text"
                            value={newNoteText}
                            onChange={(e) => setNewNoteText(e.target.value)}
                            placeholder="Görüşme notu ekle..."
                            className="flex-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
                          />
                          <button
                            onClick={() => handleAddNote(job.id)}
                            className="rounded-lg bg-slate-900 dark:bg-white px-2.5 py-1 text-xs font-bold text-white dark:text-slate-900 hover:bg-slate-800"
                          >
                            Kaydet
                          </button>
                          <button
                            onClick={() => {
                              setAddingNoteJobId(null);
                              setNewNoteText('');
                            }}
                            className="rounded-lg border border-slate-200 dark:border-zinc-700 px-2 py-1 text-xs text-slate-600 dark:text-zinc-400"
                          >
                            İptal
                          </button>
                        </div>
                      )}

                      {/* Aksiyon Butonları (Kompakt ve Şık) */}
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-zinc-800 pt-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <a
                            href={whatsAppUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#25D366] px-3 text-xs font-bold text-white shadow-2xs hover:bg-[#20ba5a] transition"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            <span>WhatsApp ile İletişime Geç</span>
                          </a>

                          <a
                            href={`tel:${job.customerPhoneMasked}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2.5 text-xs font-semibold text-slate-700 dark:text-zinc-300 hover:bg-slate-50 transition"
                          >
                            <Phone className="h-3 w-3" />
                            <span>Ara</span>
                          </a>

                          <button
                            onClick={() => setAddingNoteJobId(job.id)}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-dashed border-slate-300 dark:border-zinc-700 px-2.5 text-xs font-medium text-slate-600 dark:text-zinc-400 hover:bg-slate-50 transition"
                          >
                            <Plus className="h-3 w-3" />
                            <span>Not Ekle</span>
                          </button>

                          {/* Aciliyet Rozeti - Not Ekle yanına */}
                          {job.urgency === 'urgent' && (
                            <span className="inline-flex h-8 items-center gap-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 px-2.5 text-xs font-bold text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 shadow-2xs">
                              🚨 Acil (24 Saat)
                            </span>
                          )}
                          {job.urgency === 'this_week' && (
                            <span className="inline-flex h-8 items-center gap-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 px-2.5 text-xs font-semibold text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 shadow-2xs">
                              📅 Bu Hafta
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          {isLead && (
                            <button
                              onClick={() => openSubmitModal(job)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-white px-3.5 text-xs font-bold text-white dark:text-slate-900 shadow-2xs hover:bg-slate-800 transition"
                            >
                              <Send className="h-3 w-3" />
                              <span>Hızlı Teklif Ver</span>
                            </button>
                          )}

                          {isQuoted && (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleStageChange(job.id, 'in_progress')}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white shadow-2xs hover:bg-emerald-700 transition"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>İşi Aldım (Başlat)</span>
                              </button>
                              <button
                                onClick={() => openSubmitModal(job)}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2.5 text-xs font-medium text-slate-700 dark:text-zinc-300 hover:bg-slate-50 transition"
                              >
                                Revize Et
                              </button>
                            </div>
                          )}

                          {isInProgress && (
                            <button
                              onClick={() => handleStageChange(job.id, 'completed')}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-purple-600 px-3 text-xs font-bold text-white shadow-2xs hover:bg-purple-700 transition"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>İşi Tamamla ve Puan Al</span>
                            </button>
                          )}

                          {isCompleted && (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Hizmet Tamamlandı
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          }
        />
      )}

      {/* TEKLİF VERME MODALI — GENİŞLETİLMİŞ NİZAMLI & BASİT GÖSTERİM (TAM OPAK / KENDİ ÖZ RENGİYLE NET OKUNAN DÜZEN) */}
      {submitModal.isOpen && submitModal.job && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/80 p-3 sm:p-5 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="relative my-4 sm:my-6 w-full max-w-4xl xl:max-w-5xl rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-7 lg:p-8 shadow-2xl max-h-[92vh] overflow-y-auto ring-1 ring-slate-900/10">
            
            {/* ========================================================================= */}
            {/* 1. ÜST BAŞLIK & TALEP KÜNYESİ (HEADER BAR)                                */}
            {/* ========================================================================= */}
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-zinc-800 pb-4">
              <div className="space-y-1.5 min-w-0 pr-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-amber-100 dark:bg-amber-950 px-2.5 py-0.5 text-xs font-mono font-bold text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800">
                    {submitModal.job.referenceCode}
                  </span>
                  {currentModalConfig && (
                    <span className="rounded-lg bg-emerald-50 dark:bg-emerald-950 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      {currentModalConfig.badgeTitle}
                    </span>
                  )}
                  <span className="text-xs font-medium text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                    <span>📍 {submitModal.job.city} / {submitModal.job.district}</span>
                    <span>•</span>
                    <span>🕒 Bugün</span>
                  </span>
                </div>
                
                <h3 className="text-lg sm:text-xl lg:text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-snug">
                  {submitModal.job.jobTitle}
                </h3>

                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-zinc-400">
                  <span className="font-semibold text-slate-800 dark:text-zinc-200">Müşteri: {submitModal.job.customerName || 'Mehmet K.'}</span>
                  <span>•</span>
                  <span>İletişim: {submitModal.job.maskedPhone || '+90 532 *** ** 44'}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSubmitModal((prev) => ({ ...prev, isOpen: false, job: null }))}
                className="rounded-full p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors shrink-0 cursor-pointer"
                aria-label="Kapat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* ========================================================================= */}
            {/* 2. FORM GÖVDESİ — İKİ SÜTUNLU NİZAMLI & FERAH KOKPİT DÜZENİ               */}
            {/* ========================================================================= */}
            <form noValidate onSubmit={handleSubmitQuote} className="mt-5 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* --------------------------------------------------------------------- */}
                {/* SOL SÜTUN (lg:col-span-5): MALİ PARAMETRELER, TUTAR & SÜREÇ           */}
                {/* --------------------------------------------------------------------- */}
                <div className="lg:col-span-5 space-y-4">
                  
                  {/* Yasal Taban Güvencesi Kartı */}
                  <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-3.5 text-xs text-emerald-950 dark:text-emerald-200 space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300">
                      <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Yasal Asgari Taban Güvencesi (2026 Resmi Tarife)</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-emerald-200 dark:border-emerald-800">
                      <div className="bg-white dark:bg-zinc-900 rounded-xl p-2.5 border border-emerald-100 dark:border-emerald-900 shadow-2xs">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Yasal Asgari Taban</span>
                        <span className="font-mono text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                          {submitModal.job.officialFloorFeeTRY.toLocaleString('tr-TR')} ₺
                        </span>
                      </div>
                      <div className="bg-white dark:bg-zinc-900 rounded-xl p-2.5 border border-emerald-100 dark:border-emerald-900 shadow-2xs">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">Bölge Piyasa Rayici</span>
                        <span className="font-mono text-sm font-extrabold text-slate-800 dark:text-zinc-200">
                          ~{submitModal.job.avgMarketRateTRY.toLocaleString('tr-TR')} ₺
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] leading-tight text-slate-600 dark:text-zinc-400 pt-0.5">
                      Yasal mevzuat ve haksız rekabet kuralları gereği bu hizmet için taban tutarın altında teklif verilemez.
                    </p>
                  </div>

                  {/* Teklif Tutarı Girişi */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                      Teklif Tutarınız (TL / ₺) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={submitModal.amount}
                        onChange={(e) => {
                          setSubmitModal((prev) => ({ ...prev, amount: e.target.value, error: undefined }));
                        }}
                        placeholder={'En az ' + submitModal.job.officialFloorFeeTRY.toLocaleString('tr-TR') + ' ₺'}
                        className="w-full h-12 rounded-2xl border-2 border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 pl-4 pr-12 text-lg font-mono font-black text-slate-900 dark:text-white focus:border-amber-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-base font-black text-slate-400">
                        ₺
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-zinc-400 px-1 pt-0.5">
                      <span className="flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Taban: {submitModal.job.officialFloorFeeTRY.toLocaleString('tr-TR')} ₺
                      </span>
                      <span>Ortalama: ~{submitModal.job.avgMarketRateTRY.toLocaleString('tr-TR')} ₺</span>
                    </div>
                  </div>

                  {/* Müsaitlik & Başlangıç */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300">
                      {currentModalConfig?.availabilityLabel || 'Müsaitlik / Başlama Zamanı'}
                    </label>
                    <input
                      type="text"
                      value={submitModal.availabilityText}
                      onChange={(e) =>
                        setSubmitModal((prev) => ({ ...prev, availabilityText: e.target.value }))
                      }
                      placeholder={
                        currentModalConfig?.availabilityPlaceholder ||
                        'Örn: En geç 24 saat içinde veya randevu gününde'
                      }
                      className="w-full h-10 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-3.5 text-xs sm:text-sm font-medium text-slate-800 dark:text-zinc-200 focus:border-amber-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>

                  {/* Hizmet Kapsamı & Temsil */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-300">
                      {currentModalConfig?.scopeLabel || 'Hizmet Kapsamı ve Güvence'}
                    </label>
                    <select
                      value={submitModal.scopeOptionId}
                      onChange={(e) => {
                        const selectedOpt = currentModalConfig?.scopeOptions.find(
                          (o) => o.id === e.target.value,
                        );
                        setSubmitModal((prev) => ({
                          ...prev,
                          scopeOptionId: e.target.value,
                          scopeTitle: selectedOpt?.label || '',
                          warrantyMonths: selectedOpt?.warrantyMonths ?? 12,
                        }));
                      }}
                      className="w-full h-10 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-3 text-xs sm:text-sm font-semibold text-slate-800 dark:text-zinc-200 focus:border-amber-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                    >
                      {currentModalConfig?.scopeOptions.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* --------------------------------------------------------------------- */}
                {/* SAĞ SÜTUN (lg:col-span-7): DAHİL EDİLEN HİZMETLER & MÜŞTERİ NOTU       */}
                {/* --------------------------------------------------------------------- */}
                <div className="lg:col-span-7 space-y-4 lg:border-l lg:border-slate-100 dark:lg:border-zinc-800 lg:pl-6">
                  
                  {/* Dahil Edilen Hizmetler (Dinamik Meslek Kontrol Listesi) */}
                  {currentModalConfig && currentModalConfig.includedServicesPresets.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                          {currentModalConfig.includedServicesLabel}
                        </label>
                        <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                          {submitModal.includedServices.length} / {currentModalConfig.includedServicesPresets.length} Seçili
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {currentModalConfig.includedServicesPresets.map((preset) => {
                          const isChecked = submitModal.includedServices.includes(preset.label);
                          return (
                            <label
                              key={preset.id}
                              className={cn(
                                'flex items-start gap-2.5 rounded-2xl p-3 text-xs border cursor-pointer transition-all duration-200 select-none group',
                                isChecked
                                  ? 'bg-amber-50 dark:bg-amber-950 border-amber-400 dark:border-amber-500 text-amber-950 dark:text-amber-100 font-bold shadow-2xs'
                                  : 'bg-slate-50 dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-zinc-600 hover:bg-slate-100',
                              )}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSubmitModal((prev) => ({
                                      ...prev,
                                      includedServices: [...prev.includedServices, preset.label],
                                    }));
                                  } else {
                                    setSubmitModal((prev) => ({
                                      ...prev,
                                      includedServices: prev.includedServices.filter(
                                        (s) => s !== preset.label,
                                      ),
                                    }));
                                  }
                                }}
                                className="mt-0.5 rounded text-amber-600 focus:ring-amber-500 w-4 h-4 cursor-pointer"
                              />
                              <span className="leading-snug">{preset.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Müşteri Notu (Dinamik Meslek Etiketi) */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-zinc-200">
                      {currentModalConfig?.noteLabel || 'Müşteriye İletilecek Teklif Notu (Opsiyonel)'}
                    </label>
                    <textarea
                      rows={4}
                      value={submitModal.note}
                      onChange={(e) => setSubmitModal((prev) => ({ ...prev, note: e.target.value }))}
                      placeholder={
                        currentModalConfig?.notePlaceholder ||
                        'Kullanılacak malzemeler, dahil olan ek hizmetler veya şartlar...'
                      }
                      className="w-full rounded-2xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 p-3.5 text-xs sm:text-sm text-slate-800 dark:text-zinc-200 focus:border-amber-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-amber-500 resize-none leading-relaxed transition-all"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      ℹ️ Teklifiniz müşteriye anında SMS ve platform içi bildirim olarak şeffaf biçimde iletilir.
                    </p>
                  </div>
                </div>
              </div>

              {/* Hata Uyarısı */}
              {submitModal.error && (
                <div className="flex items-center gap-2 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-3.5 text-xs font-semibold text-rose-700 dark:text-rose-300 animate-in fade-in">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>{submitModal.error}</span>
                </div>
              )}

              {/* ========================================================================= */}
              {/* 3. ALT AKSİYON VE GÜVENLİK ÇUBUĞU (FOOTER BAR)                            */}
              {/* ========================================================================= */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-5 border-t border-slate-100 dark:border-zinc-800">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-zinc-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>2026 TBB / Meslek Odası Resmi Asgari Tarife Güvenceli</span>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setSubmitModal((prev) => ({ ...prev, isOpen: false, job: null }))}
                    className="flex-1 sm:flex-none rounded-xl border border-slate-200 dark:border-zinc-700 px-5 py-2.5 text-xs font-bold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition cursor-pointer"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    onClick={(e) => {
                      e.preventDefault();
                      handleSubmitQuote();
                    }}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-amber-500 hover:bg-amber-600 dark:hover:bg-amber-400 px-6 py-2.5 text-xs font-extrabold text-white dark:text-slate-950 shadow-md hover:shadow-lg transition-all cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Teklifi İlet</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}