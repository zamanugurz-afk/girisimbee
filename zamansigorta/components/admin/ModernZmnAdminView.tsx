'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { 
  LayoutDashboard,
  PhoneCall,
  Phone,
  Headphones,
  MessageSquare,
  ShieldCheck,
  Scale,
  FileText,
  Users,
  Shield,
  Search,
  RefreshCw,
  Download,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  TrendingUp,
  AlertCircle,
  X,
  Copy,
  Calendar,
  Building2,
  Car,
  HeartPulse,
  Home,
  Check,
  Menu,
  Sparkles,
  Lock,
  ArrowUpRight,
  Zap,
  Filter,
  UserCheck,
  Activity,
  Award
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { ZmnLead, ZmnConsentRecord } from '@/zamansigorta/lib/crm-service';

interface RetentionProcedure {
  id: string;
  code: string;
  title: string;
  category: 'kvkk' | 'commercial' | 'quote' | 'terms' | 'evidence';
  summary: string;
  legalBasis: string;
  storageLocation: string;
  retentionPeriod: string;
  retrievalProcedure: string;
  evidenceFormat: string;
  slaHours: number;
}

const RETENTION_PROCEDURES: RetentionProcedure[] = [
  {
    id: 'proc_zmn_kvkk',
    code: 'zmn.kvkk.aydinlatma',
    title: 'KVKK Aydınlatma & Açık Rıza Kaydı',
    category: 'kvkk',
    summary: 'Müşterinin teklif talebi veya arama isteği anında onayladığı 6698 sayılı KVKK aydınlatma metni onayı.',
    legalBasis: '6698 Sayılı KVKK Madde 5/1-f (Meşru menfaat) ve Madde 10 Aydınlatma Yükümlülüğü',
    storageLocation: 'data/zmnsigorta/consents.json (immutable append-only) & Supabase zmn_consents',
    retentionPeriod: 'TTK Madde 82 gereğince işlem tarihinden itibaren 10 YIL (2036)',
    retrievalProcedure: '1) Yönetici panelinden İzin Saklama sekmesine girilir.\n2) Müşteri TCKN, Talep No veya Telefon ile arama yapılır.\n3) Kanıt İncele butonu ile resmi sertifika açılır veya JSON indirilir.',
    evidenceFormat: 'SHA-256 hash özeti + ISO zaman damgası + İstemci IP adresi + User-Agent',
    slaHours: 24,
  },
  {
    id: 'proc_zmn_etk',
    code: 'zmn.etk.ticari_ileti',
    title: 'Ticari Elektronik İleti İzni (İYS Entegrasyon Standardı)',
    category: 'commercial',
    summary: 'Müşteriye SMS, telefon ve e-posta yoluyla teklif ve kampanya iletimi için alınan elektronik iletişim rızası.',
    legalBasis: '6563 Sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun (ETK)',
    storageLocation: 'data/zmnsigorta/consents.json & İYS uyumlu rıza tablosu',
    retentionPeriod: 'Onayın geri alındığı tarihten itibaren 3 YIL; ticari uyuşmazlıklar için 10 YIL',
    retrievalProcedure: 'Talep detayından İYS Rıza Durumu sorgulanır; ret bildiriminde durum derhal Pasif yapılır.',
    evidenceFormat: 'Zaman damgalı rıza kaydı + IP adresi + SMS/Web opt-in doğrulama kodu',
    slaHours: 12,
  },
  {
    id: 'proc_zmn_callback',
    code: 'zmn.call.arama_izni',
    title: 'Acente Arama ve Teklif Danışmanlığı İzni',
    category: 'quote',
    summary: 'Sitedeki "Sizi Arayalım" çarkı veya branş formlarından başlatılan acente arama talebinin hukuki dayanağı.',
    legalBasis: 'Sigortacılık Kanunu Madde 32 & Sigorta Acenteleri Yönetmeliği',
    storageLocation: 'data/zmnsigorta/leads.json (isCallbackRequested: true)',
    retentionPeriod: 'Arama sonuçlanıp poliçeleşene kadar canlı; reddedilirse veya cevapsız kalırsa 2 YIL',
    retrievalProcedure: 'Arama Kuyruğu ekranından anlık arama zamanı, arayan acente ve görüşme notları doğrulanır.',
    evidenceFormat: 'Arama butonu tıklama logu + CRM görüşme notları',
    slaHours: 4,
  },
  {
    id: 'proc_zmn_terms',
    code: 'zmn.terms.kullanici_sozlesmesi',
    title: 'Kullanıcı Sözleşmesi ve Hizmet Şartları Onayı',
    category: 'terms',
    summary: 'zmnsigorta.com platform kullanım ve karşılaştırmalı teklif alma şartlarının elektronik ortamda kabulü.',
    legalBasis: 'Türk Borçlar Kanunu (TBK) Sözleşmenin Kurulması & Elektronik Ortamda Sözleşmeler',
    storageLocation: 'data/zmnsigorta/consents.json (termsAccepted: true, version: "v2026.1_zmn")',
    retentionPeriod: 'Sözleşme ilişkisi sona erdikten sonra 10 YIL (TTK Md. 82)',
    retrievalProcedure: 'İlgili rıza kimliği ile sözleşme versiyon tarihi eşleştirilerek resmi kanıt paketi sunulur.',
    evidenceFormat: 'Sözleşme sürüm hash’i + Kullanıcı rıza kaydı (JSON)',
    slaHours: 24,
  },
  {
    id: 'proc_zmn_crypto',
    code: 'zmn.crypto.sha256_evidence',
    title: 'Kriptografik Bütünlük ve SHA-256 Kanıt Sertifikası',
    category: 'evidence',
    summary: 'Herhangi bir rıza verisinin sonradan değiştirilmediğini ispatlayan kriptografik özetleme mekanizması.',
    legalBasis: '5070 Sayılı Elektronik İmza Kanunu Madde 5 & HMK Madde 199 (Elektronik Delil)',
    storageLocation: 'SHA-256 evidenceHash sütunu (değiştirilemez dijital mühür)',
    retentionPeriod: 'Tüm sistem ömrü boyunca kalıcı (min. 10 Yıl)',
    retrievalProcedure: 'Veri satırındaki tüm parametreler SHA-256 algoritmasından tekrar geçirilerek hash eşitliği doğrulanır.',
    evidenceFormat: '64 karakterlik SHA-256 hex özeti + Doğrulama Sertifikası (CERT-KVKK-...)',
    slaHours: 1,
  }
];
export default function ModernZmnAdminPage() {
  const [activeNav, setActiveNav] = useState<'overview' | 'crm' | 'consents' | 'agents' | 'logs'>('crm');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [leads, setLeads] = useState<ZmnLead[]>([]);
  const [consents, setConsents] = useState<ZmnConsentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranch, setSelectedBranch] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [metricFilter, setMetricFilter] = useState<'pending' | 'total' | 'inProgress' | 'sold' | 'conversion' | null>(null);

  // Tarih Filtresi State'leri (Çoklu Seçim ve Aralık)
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  // KVKK İzin Filtresi State'leri
  const [selectedConsentType, setSelectedConsentType] = useState<string>('all');
  const [consentMetricFilter, setConsentMetricFilter] = useState<'total' | 'tenYears' | 'sha' | 'etk' | null>(null);

  const [selectedLead, setSelectedLead] = useState<ZmnLead | null>(null);
  const [newNoteText, setNewNoteText] = useState('');
  const [isUpdatingLead, setIsUpdatingLead] = useState(false);

  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [currentEvidenceData, setCurrentEvidenceData] = useState<any>(null);
  const [copiedHash, setCopiedHash] = useState(false);

  const [consentSubTab, setConsentSubTab] = useState<'vault' | 'procedures'>('vault');
  const [selectedProcedure, setSelectedProcedure] = useState<RetentionProcedure | null>(null);

  const fetchAllData = useCallback(async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const [leadsRes, consentsRes] = await Promise.all([
        fetch('/api/zmnsigorta/leads?t=' + Date.now()),
        fetch('/api/zmnsigorta/consents?t=' + Date.now()),
      ]);

      const leadsJson = await leadsRes.json();
      const consentsJson = await consentsRes.json();

      if (leadsJson.success) {
        setLeads(leadsJson.leads || []);
      }
      if (consentsJson.success) {
        setConsents(consentsJson.consents || []);
      }
    } catch (err) {
      console.error('Veri yükleme hatası:', err);
      if (!silent) toast.error('Sunucu verisi alınamadı.');
    } finally {
      setLoading(false);
      if (!silent) setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
    const timer = setInterval(() => {
      fetchAllData(true);
    }, 15000);
    return () => clearInterval(timer);
  }, [fetchAllData]);

  // Canlı Destek Çekmecesi Açıkken Müşteriden Gelen Yeni Mesajları Otomatik Çek
  useEffect(() => {
    if (!selectedLead?.id) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/zmnsigorta/leads?id=${encodeURIComponent(selectedLead.id)}&t=${Date.now()}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.success && data.lead) {
          setSelectedLead((prev) => {
            if (!prev || prev.id !== data.lead.id) return prev;
            if (prev.notes.length !== data.lead.notes.length || prev.updatedAt !== data.lead.updatedAt) {
              return data.lead;
            }
            return prev;
          });
        }
      } catch (e) {
        // silent
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [selectedLead?.id]);

  const handleUpdateLead = async (leadId: string, updates: Partial<ZmnLead> & { newNote?: string; markCalled?: boolean }) => {
    setIsUpdatingLead(true);
    try {
      const res = await fetch('/api/zmnsigorta/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: leadId, ...updates, noteAuthor: 'Selin Aydın (Danışman)' }),
      });
      const data = await res.json();
      if (data.success && data.lead) {
        toast.success('Müşteri talebi güncellendi.');
        setLeads((prev) => prev.map((l) => (l.id === leadId ? data.lead : l)));
        if (selectedLead?.id === leadId) {
          setSelectedLead(data.lead);
        }
        setNewNoteText('');
        fetchAllData(true);
      } else {
        toast.error('Güncelleme yapılamadı: ' + (data.error || 'Hata'));
      }
    } catch (err) {
      toast.error('Bağlantı hatası.');
    } finally {
      setIsUpdatingLead(false);
    }
  };

  const handleViewEvidence = async (consentId: string) => {
    try {
      const res = await fetch(`/api/zmnsigorta/consents/${consentId}/evidence`);
      const data = await res.json();
      if (data.success) {
        setCurrentEvidenceData(data.evidence);
        setEvidenceModalOpen(true);
      } else {
        toast.error('Kanıt dosyası bulunamadı.');
      }
    } catch (err) {
      toast.error('Kanıt dosyası yüklenirken hata oluştu.');
    }
  };

  const handleDownloadEvidence = (consentId: string) => {
    window.open(`/api/zmnsigorta/consents/${consentId}/evidence?download=1`, '_blank');
    toast.success('Resmi KVKK kanıt paketi indiriliyor...');
  };

  const handleExportCsv = () => {
    if (leads.length === 0) {
      toast.error('Dışa aktarılacak kayıt yok.');
      return;
    }
    const headers = ['Talep No', 'Tarih', 'Ad Soyad', 'Telefon', 'Branş', 'Plaka', 'Şehir', 'Durum', 'Öncelik', 'Danışman', 'İzin No'];
    const rows = leads.map((l) => [
      l.id,
      new Date(l.createdAt).toLocaleString('tr-TR'),
      `"${l.fullName}"`,
      `"${l.phone}"`,
      `"${l.branchTitle}"`,
      `"${l.plateNumber || '-'}"`,
      `"${l.city || '-'}"`,
      l.status,
      l.priority,
      `"${l.assignedAgent || '-'}"`,
      l.consentId || '-',
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `zmnsigorta-talepler-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Talepler CSV olarak indirildi.');
  };

  const stats = useMemo(() => {
    const total = leads.length;
    const pendingCalls = leads.filter((l) => l.status === 'new').length;
    const inProgress = leads.filter((l) => l.status === 'calling' || l.status === 'offer_prepared').length;
    const sold = leads.filter((l) => l.status === 'policy_sold').length;
    const liveSupportCount = leads.filter((l) => l.source === 'live_support').length;
    const conversionRate = total > 0 ? Math.round((sold / total) * 100) : 0;

    return {
      total,
      pendingCalls,
      inProgress,
      sold,
      liveSupportCount,
      conversionRate,
    };
  }, [leads]);

  const handleMetricClick = (type: 'pending' | 'total' | 'inProgress' | 'sold' | 'conversion') => {
    setActiveNav('crm');
    if (type === 'pending') {
      if (selectedStatus === 'new') {
        setSelectedStatus('all');
        setMetricFilter(null);
        toast.info('Tüm talepler gösteriliyor');
      } else {
        setSelectedStatus('new');
        setMetricFilter('pending');
        toast.info('Bekleyen yeni arama talepleri filtrelendi');
      }
    } else if (type === 'total') {
      setSelectedStatus('all');
      setSelectedBranch('all');
      setSearchQuery('');
      setMetricFilter('total');
      toast.info('Tüm başvurular listeleniyor');
    } else if (type === 'inProgress') {
      if (selectedStatus === 'inProgress') {
        setSelectedStatus('all');
        setMetricFilter(null);
        toast.info('Tüm talepler gösteriliyor');
      } else {
        setSelectedStatus('inProgress');
        setMetricFilter('inProgress');
        toast.info('İşlemde ve teklif hazırlanan talepler filtrelendi');
      }
    } else if (type === 'sold') {
      if (selectedStatus === 'policy_sold' && metricFilter === 'sold') {
        setSelectedStatus('all');
        setMetricFilter(null);
        toast.info('Tüm talepler gösteriliyor');
      } else {
        setSelectedStatus('policy_sold');
        setMetricFilter('sold');
        toast.info('Poliçeleşen (satış) kayıtları filtrelendi');
      }
    } else if (type === 'conversion') {
      if (selectedStatus === 'policy_sold' && metricFilter === 'conversion') {
        setSelectedStatus('all');
        setMetricFilter(null);
        toast.info('Tüm talepler gösteriliyor');
      } else {
        setSelectedStatus('policy_sold');
        setMetricFilter('conversion');
        toast.info(`Satış başarı oranı kayıtları filtrelendi (%${stats.conversionRate})`);
      }
    }
  };

  // Tarih Filtresi Yardımcı Fonksiyonları
  const getLeadLocalDateStr = (isoString: string) => {
    try {
      const d = new Date(isoString);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch {
      return '';
    }
  };

  // Mevcut başvurulardan dinamik tarih listesi (Çoklu Seçim için)
  const availableLeadDates = useMemo(() => {
    const map = new Map<string, { dateStr: string; label: string; count: number }>();
    leads.forEach((l) => {
      const key = getLeadLocalDateStr(l.createdAt);
      if (!key) return;
      const label = new Date(l.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
      if (!map.has(key)) {
        map.set(key, { dateStr: key, label, count: 1 });
      } else {
        map.get(key)!.count += 1;
      }
    });
    return Array.from(map.values()).sort((a, b) => b.dateStr.localeCompare(a.dateStr));
  }, [leads]);

  const toggleDateSelection = (dateStr: string) => {
    setStartDate('');
    setEndDate('');
    setSelectedDates((prev) =>
      prev.includes(dateStr) ? prev.filter((d) => d !== dateStr) : [...prev, dateStr]
    );
  };

  const applyDatePreset = (preset: 'today' | 'yesterday' | 'last7' | 'thisMonth' | 'all') => {
    if (preset === 'all') {
      setSelectedDates([]);
      setStartDate('');
      setEndDate('');
      toast.info('Tüm tarihler listeleniyor');
      return;
    }

    const today = new Date();
    const getIsoDate = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const todayStr = getIsoDate(today);

    if (preset === 'today') {
      setSelectedDates([todayStr]);
      setStartDate('');
      setEndDate('');
      toast.info('Bugünkü başvurular filtrelendi');
    } else if (preset === 'yesterday') {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yestStr = getIsoDate(yesterday);
      setSelectedDates([yestStr]);
      setStartDate('');
      setEndDate('');
      toast.info('Dünkü başvurular filtrelendi');
    } else if (preset === 'last7') {
      const sevenDaysAgo = new Date(today);
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      setSelectedDates([]);
      setStartDate(getIsoDate(sevenDaysAgo));
      setEndDate(todayStr);
      toast.info('Son 7 günün başvuruları filtrelendi');
    } else if (preset === 'thisMonth') {
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      setSelectedDates([]);
      setStartDate(getIsoDate(firstDayOfMonth));
      setEndDate(todayStr);
      toast.info('Bu ayın başvuruları filtrelendi');
    }
  };

  const hasActiveDateFilter = selectedDates.length > 0 || !!startDate || !!endDate;

  const dateButtonLabel = useMemo(() => {
    if (selectedDates.length === 1) {
      const item = availableLeadDates.find((d) => d.dateStr === selectedDates[0]);
      if (item) return item.label;
      const parts = selectedDates[0].split('-');
      return `${parts[2]}.${parts[1]}.${parts[0]}`;
    }
    if (selectedDates.length > 1) {
      return `${selectedDates.length} Tarih Seçildi`;
    }
    if (startDate && endDate) {
      const s = startDate.split('-').reverse().join('.');
      const e = endDate.split('-').reverse().join('.');
      return `${s} - ${e}`;
    }
    if (startDate) return `${startDate.split('-').reverse().join('.')} Sonrası`;
    if (endDate) return `${endDate.split('-').reverse().join('.')} Öncesi`;
    return 'Tarih Seçimi';
  }, [selectedDates, startDate, endDate, availableLeadDates]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      // 1. Branş / Kaynak Filtresi
      if (selectedBranch === 'live_support') {
        if (lead.source !== 'live_support') return false;
      } else if (selectedBranch !== 'all' && lead.branch !== selectedBranch) {
        return false;
      }
      
      // 2. Durum Filtresi
      if (selectedStatus === 'inProgress') {
        if (lead.status !== 'calling' && lead.status !== 'offer_prepared') return false;
      } else if (selectedStatus !== 'all' && lead.status !== selectedStatus) {
        return false;
      }

      // 3. Çoklu Tarih ve Tarih Aralığı Filtresi
      const leadDateStr = getLeadLocalDateStr(lead.createdAt);
      if (selectedDates.length > 0) {
        if (!selectedDates.includes(leadDateStr)) return false;
      }
      if (startDate && leadDateStr < startDate) return false;
      if (endDate && leadDateStr > endDate) return false;

      // 4. Arama Sorgusu
      if (q) {
        const matchName = lead.fullName.toLowerCase().includes(q);
        const matchPhone = lead.phone.toLowerCase().includes(q);
        const matchPlate = (lead.plateNumber || '').toLowerCase().includes(q);
        const matchId = lead.id.toLowerCase().includes(q);
        if (!matchName && !matchPhone && !matchPlate && !matchId) return false;
      }
      return true;
    });
  }, [leads, selectedBranch, selectedStatus, selectedDates, startDate, endDate, searchQuery]);

  const handleConsentMetricClick = (type: 'total' | 'tenYears' | 'sha' | 'etk') => {
    if (type === 'total') {
      setSelectedConsentType('all');
      setConsentMetricFilter(null);
      setSelectedDates([]);
      setStartDate('');
      setEndDate('');
      toast.info('Tüm izin kayıtları listeleniyor');
    } else if (type === 'tenYears') {
      if (consentMetricFilter === 'tenYears') {
        setSelectedConsentType('all');
        setConsentMetricFilter(null);
        toast.info('Tüm izin kayıtları listeleniyor');
      } else {
        setSelectedConsentType('allAccepted');
        setConsentMetricFilter('tenYears');
        toast.info('10 Yıl Güvenceli (2036) izin kayıtları filtrelendi');
      }
    } else if (type === 'sha') {
      if (consentMetricFilter === 'sha') {
        setSelectedConsentType('all');
        setConsentMetricFilter(null);
        toast.info('Tüm izin kayıtları listeleniyor');
      } else {
        setSelectedConsentType('all');
        setConsentMetricFilter('sha');
        toast.info('SHA-256 kriptografik mühürlü kayıtlar listeleniyor');
      }
    } else if (type === 'etk') {
      if (consentMetricFilter === 'etk') {
        setSelectedConsentType('all');
        setConsentMetricFilter(null);
        toast.info('Tüm izin kayıtları listeleniyor');
      } else {
        setSelectedConsentType('etk');
        setConsentMetricFilter('etk');
        toast.info('Ticari Elektronik İleti (ETK) onaylı kayıtlar filtrelendi');
      }
    }
  };

  const filteredConsents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return consents.filter((c) => {
      // 1. İzin Türü Filtresi
      if (selectedConsentType === 'allAccepted' && !c.allAccepted) return false;
      if (selectedConsentType === 'etk' && !c.consents?.ticariElektronikIleti) return false;
      if (selectedConsentType === 'kvkk' && !c.consents?.kvkkAydinlatma) return false;
      if (selectedConsentType === 'terms' && !c.consents?.kullaniciSozlesmesi) return false;

      // 2. Çoklu Tarih ve Tarih Aralığı Filtresi
      const consentDateStr = getLeadLocalDateStr(c.consentedAt || c.createdAt);
      if (selectedDates.length > 0) {
        if (!selectedDates.includes(consentDateStr)) return false;
      }
      if (startDate && consentDateStr < startDate) return false;
      if (endDate && consentDateStr > endDate) return false;

      // 3. Arama Sorgusu
      if (q) {
        const matchName = c.fullName.toLowerCase().includes(q);
        const matchId = c.id.toLowerCase().includes(q);
        const matchLeadId = c.leadId.toLowerCase().includes(q);
        const matchPhone = c.phoneMasked.toLowerCase().includes(q);
        const matchHash = c.evidenceHash.toLowerCase().includes(q);
        const matchIp = c.ipAddress.includes(q);
        if (!matchName && !matchId && !matchLeadId && !matchPhone && !matchHash && !matchIp) return false;
      }
      return true;
    });
  }, [consents, selectedConsentType, selectedDates, startDate, endDate, searchQuery]);

  // Branch Visual Helper
  const getBranchVisual = (branch: string) => {
    switch (branch) {
      case 'kasko':
        return { icon: Car, color: 'text-blue-600 bg-blue-500/10' };
      case 'trafik':
        return { icon: Shield, color: 'text-indigo-600 bg-indigo-500/10' };
      case 'tss':
      case 'oss':
        return { icon: HeartPulse, color: 'text-rose-600 bg-rose-500/10' };
      case 'dask':
      case 'konut':
        return { icon: Home, color: 'text-amber-600 bg-amber-500/10' };
      case 'canli_yardim':
        return { icon: Headphones, color: 'text-indigo-600 bg-indigo-500/10' };
      default:
        return { icon: Sparkles, color: 'text-purple-600 bg-purple-500/10' };
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFBFE] text-slate-800 flex font-sans selection:bg-blue-500 selection:text-white">

      {/* ========================================================================= */}
      {/* 1. ULTRA MODERN FLOATING SIDEBAR                                          */}
      {/* ========================================================================= */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 bg-white/80 backdrop-blur-xl border-r border-slate-100 flex flex-col transition-all duration-300 md:static md:translate-x-0 shadow-[4px_0_24px_-4px_rgba(0,0,0,0.02)]',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Üst Logo Kartı */}
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-sky-500 text-white flex items-center justify-center font-black text-xl shadow-lg shadow-blue-600/30 ring-4 ring-blue-50">
                Z
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold tracking-tight text-slate-900 text-base">
                  ZMN SİGORTA
                </span>
                <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                  CRM
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-400 mt-0.5">Acente & İzin Yönetimi</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Ana Navigasyon (Ayrımsız, Modern Pill Butonlar) */}
        <nav className="flex-1 px-4 py-2 space-y-1.5 overflow-y-auto" aria-label="Yönetim Menüsü">
          
          <div className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Operasyon Merkezi
          </div>

          {/* Genel Bakış */}
          <button
            type="button"
            onClick={() => { setActiveNav('overview'); setMobileMenuOpen(false); }}
            className={cn(
              'w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer text-left',
              activeNav === 'overview'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            )}
          >
            <div className="flex items-center gap-3">
              <LayoutDashboard className="w-4 h-4" />
              <span>Genel Bakış</span>
            </div>
          </button>

          {/* Canlı Arama Kuyruğu & CRM */}
          <button
            type="button"
            onClick={() => { setActiveNav('crm'); setMobileMenuOpen(false); }}
            className={cn(
              'w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer text-left',
              activeNav === 'crm'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            )}
          >
            <div className="flex items-center gap-3">
              <PhoneCall className="w-4 h-4" />
              <span>Arama Kuyruğu & CRM</span>
            </div>
            {stats.pendingCalls > 0 && (
              <span className={cn(
                'px-2.5 py-0.5 rounded-full text-[11px] font-black',
                activeNav === 'crm'
                  ? 'bg-white/20 text-white'
                  : 'bg-rose-500 text-white shadow-sm shadow-rose-500/30 animate-pulse'
              )}>
                {stats.pendingCalls}
              </span>
            )}
          </button>

          {/* Canlı Yardım Masası */}
          <button
            type="button"
            onClick={() => {
              setActiveNav('crm');
              setSelectedBranch('live_support');
              setMobileMenuOpen(false);
              toast.info('Canlı Yardım Masasından gelen talepler filtrelendi');
            }}
            className={cn(
              'w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer text-left',
              activeNav === 'crm' && selectedBranch === 'live_support'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            )}
          >
            <div className="flex items-center gap-3">
              <Headphones className="w-4 h-4" />
              <span>Canlı Yardım Masası</span>
            </div>
            {stats.liveSupportCount > 0 && (
              <span className={cn(
                'px-2 py-0.5 rounded-full text-[10px] font-black',
                activeNav === 'crm' && selectedBranch === 'live_support'
                  ? 'bg-white/20 text-white'
                  : 'bg-indigo-500 text-white shadow-xs'
              )}>
                {stats.liveSupportCount}
              </span>
            )}
          </button>

          {/* İzin Saklama & KVKK Denetim Merkezi */}
          <button
            type="button"
            onClick={() => { setActiveNav('consents'); setMobileMenuOpen(false); }}
            className={cn(
              'w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer text-left',
              activeNav === 'consents'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            )}
          >
            <div className="flex items-center gap-3">
              <Scale className="w-4 h-4" />
              <span>İzin Saklama & KVKK</span>
            </div>
            <span className={cn(
              'px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase',
              activeNav === 'consents'
                ? 'bg-white/20 text-white'
                : 'bg-emerald-50 text-emerald-700'
            )}>
              10 YIL
            </span>
          </button>

          <div className="px-3 pt-5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Acente Yönetimi
          </div>

          {/* Acente Danışmanları */}
          <button
            type="button"
            onClick={() => { setActiveNav('agents'); setMobileMenuOpen(false); }}
            className={cn(
              'w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer text-left',
              activeNav === 'agents'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            )}
          >
            <div className="flex items-center gap-3">
              <Users className="w-4 h-4" />
              <span>Danışman Kadrosu</span>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
          </button>

          {/* Sistem Günlükleri */}
          <button
            type="button"
            onClick={() => { setActiveNav('logs'); setMobileMenuOpen(false); }}
            className={cn(
              'w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer text-left',
              activeNav === 'logs'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            )}
          >
            <div className="flex items-center gap-3">
              <Shield className="w-4 h-4" />
              <span>Sistem & Hash Logları</span>
            </div>
          </button>

        </nav>

      </aside>

      {/* ========================================================================= */}
      {/* 2. ANA İÇERİK KANVASI (BORDERLESS, SOFT SHADOWS & HARMONIOUS GLOWS)       */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Ana İçerik */}
        <main className="flex-1 p-6 sm:p-8 lg:p-10 space-y-8 max-w-[1520px] w-full mx-auto">

          {/* BAŞLIK VE HIZLI BUTONLAR */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="md:hidden w-10 h-10 rounded-2xl bg-white shadow-sm flex items-center justify-center text-slate-600 border border-slate-100 shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  {activeNav === 'overview' && 'Yönetim Özeti & Performans'}
                  {activeNav === 'crm' && 'Canlı Arama Kuyruğu & CRM'}
                  {activeNav === 'consents' && 'Yasal İzin Saklama & KVKK Kasası'}
                  {activeNav === 'agents' && 'Lisanslı Sigorta Danışmanları'}
                  {activeNav === 'logs' && 'SHA-256 Denetim İzleri & Kasa Logları'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                  {activeNav === 'overview' && 'Tüm gelen müşteri adayları, çağrı sırası ve poliçeleşme metrikleri.'}
                  {activeNav === 'crm' && 'Siteden gelen anlık çağrı talepleri, tek tıkla arama ve müşteri notları.'}
                  {activeNav === 'consents' && '6698 Sayılı KVKK ve 6563 Sayılı ETK uyarınca 10 yıl değiştirilemez (append-only) rıza arşivi.'}
                  {activeNav === 'agents' && 'Arama taleplerini yöneten nöbetçi danışman kadrosu.'}
                  {activeNav === 'logs' && 'Kriptografik dijital mühür ve veri bütünlüğü doğrulama günlükleri.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Canlı Yenileme Butonu */}
              <button
                type="button"
                onClick={() => fetchAllData()}
                disabled={isRefreshing}
                className="w-10 h-10 rounded-2xl bg-white hover:bg-slate-50 text-slate-600 shadow-sm border border-slate-100 flex items-center justify-center transition-all cursor-pointer shrink-0"
                title="Verileri Yenile"
              >
                <RefreshCw className={cn('w-4 h-4', isRefreshing && 'animate-spin text-blue-600')} />
              </button>

              <button
                type="button"
                onClick={handleExportCsv}
                className="px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center gap-2 shadow-sm border border-slate-100 transition-all hover:shadow cursor-pointer"
              >
                <Download className="w-4 h-4 text-blue-600" />
                <span>Raporu CSV İndir</span>
              </button>
            </div>
          </div>

          {/* ======================================================================= */}
          {/* LÜKS FİNTECH METRİK TİLE'LARI (TIKLANABİLİR & CANLI FİLTRELEME)         */}
          {/* ======================================================================= */}
          <section className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
            
            {/* 1. Bekleyen Arama */}
            <button
              type="button"
              onClick={() => handleMetricClick('pending')}
              className={cn(
                'relative overflow-hidden rounded-3xl bg-white p-5 sm:p-6 border transition-all text-center flex flex-col items-center cursor-pointer select-none group',
                (selectedStatus === 'new' || metricFilter === 'pending')
                  ? 'ring-2 ring-rose-500 border-rose-200 bg-gradient-to-b from-rose-50/50 to-white shadow-lg shadow-rose-500/10 -translate-y-1'
                  : 'border-slate-100/80 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-md hover:border-rose-200/60'
              )}
              title="Bekleyen çağrıları filtrele"
            >
              <div className="absolute -top-10 -right-10 w-28 h-28 bg-rose-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none" />
              <div className={cn(
                'w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs mb-2.5 transition-colors',
                (selectedStatus === 'new' || metricFilter === 'pending')
                  ? 'bg-rose-500 text-white shadow-rose-500/30'
                  : 'bg-rose-50 text-rose-600'
              )}>
                <PhoneCall className="w-5 h-5" />
              </div>
              <span className={cn(
                'text-xs font-bold uppercase tracking-wider transition-colors',
                (selectedStatus === 'new' || metricFilter === 'pending') ? 'text-rose-700' : 'text-slate-400'
              )}>
                Bekleyen Çağrı
              </span>
              <div className="text-3xl font-black tracking-tight text-rose-600 my-1">
                {stats.pendingCalls}
              </div>
            </button>

            {/* 2. Toplam Başvuru */}
            <button
              type="button"
              onClick={() => handleMetricClick('total')}
              className={cn(
                'relative overflow-hidden rounded-3xl bg-white p-5 sm:p-6 border transition-all text-center flex flex-col items-center cursor-pointer select-none group',
                (selectedStatus === 'all' && metricFilter === 'total')
                  ? 'ring-2 ring-blue-500 border-blue-200 bg-gradient-to-b from-blue-50/50 to-white shadow-lg shadow-blue-500/10 -translate-y-1'
                  : 'border-slate-100/80 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-md hover:border-blue-200/60'
              )}
              title="Tüm başvuruları listele"
            >
              <div className="absolute -top-10 -right-10 w-28 h-28 bg-blue-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none" />
              <div className={cn(
                'w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs mb-2.5 transition-colors',
                (selectedStatus === 'all' && metricFilter === 'total')
                  ? 'bg-blue-600 text-white shadow-blue-500/30'
                  : 'bg-blue-50 text-blue-600'
              )}>
                <FileText className="w-5 h-5" />
              </div>
              <span className={cn(
                'text-xs font-bold uppercase tracking-wider transition-colors',
                (selectedStatus === 'all' && metricFilter === 'total') ? 'text-blue-700' : 'text-slate-400'
              )}>
                Toplam Talep
              </span>
              <div className="text-3xl font-black tracking-tight text-slate-900 my-1">
                {stats.total}
              </div>
            </button>

            {/* 3. Görüşmede / Teklif */}
            <button
              type="button"
              onClick={() => handleMetricClick('inProgress')}
              className={cn(
                'relative overflow-hidden rounded-3xl bg-white p-5 sm:p-6 border transition-all text-center flex flex-col items-center cursor-pointer select-none group',
                (selectedStatus === 'inProgress' || metricFilter === 'inProgress')
                  ? 'ring-2 ring-amber-500 border-amber-200 bg-gradient-to-b from-amber-50/50 to-white shadow-lg shadow-amber-500/10 -translate-y-1'
                  : 'border-slate-100/80 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-md hover:border-amber-200/60'
              )}
              title="İşlemde ve teklif hazırlanan talepleri filtrele"
            >
              <div className="absolute -top-10 -right-10 w-28 h-28 bg-amber-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none" />
              <div className={cn(
                'w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs mb-2.5 transition-colors',
                (selectedStatus === 'inProgress' || metricFilter === 'inProgress')
                  ? 'bg-amber-500 text-white shadow-amber-500/30'
                  : 'bg-amber-50 text-amber-600'
              )}>
                <Clock className="w-5 h-5" />
              </div>
              <span className={cn(
                'text-xs font-bold uppercase tracking-wider transition-colors',
                (selectedStatus === 'inProgress' || metricFilter === 'inProgress') ? 'text-amber-700' : 'text-slate-400'
              )}>
                İşlemde / Teklif
              </span>
              <div className="text-3xl font-black tracking-tight text-amber-600 my-1">
                {stats.inProgress}
              </div>
            </button>

            {/* 4. Poliçeleşen (Satış) */}
            <button
              type="button"
              onClick={() => handleMetricClick('sold')}
              className={cn(
                'relative overflow-hidden rounded-3xl bg-white p-5 sm:p-6 border transition-all text-center flex flex-col items-center cursor-pointer select-none group',
                (selectedStatus === 'policy_sold' && metricFilter === 'sold')
                  ? 'ring-2 ring-emerald-500 border-emerald-200 bg-gradient-to-b from-emerald-50/50 to-white shadow-lg shadow-emerald-500/10 -translate-y-1'
                  : 'border-slate-100/80 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-md hover:border-emerald-200/60'
              )}
              title="Satışa dönüşen poliçeleri filtrele"
            >
              <div className="absolute -top-10 -right-10 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none" />
              <div className={cn(
                'w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs mb-2.5 transition-colors',
                (selectedStatus === 'policy_sold' && metricFilter === 'sold')
                  ? 'bg-emerald-500 text-white shadow-emerald-500/30'
                  : 'bg-emerald-50 text-emerald-600'
              )}>
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className={cn(
                'text-xs font-bold uppercase tracking-wider transition-colors',
                (selectedStatus === 'policy_sold' && metricFilter === 'sold') ? 'text-emerald-700' : 'text-slate-400'
              )}>
                Satışa Dönüşen
              </span>
              <div className="text-3xl font-black tracking-tight text-emerald-600 my-1">
                {stats.sold}
              </div>
            </button>

            {/* 5. Dönüşüm Oranı */}
            <button
              type="button"
              onClick={() => handleMetricClick('conversion')}
              className={cn(
                'col-span-2 lg:col-span-1 relative overflow-hidden rounded-3xl bg-white p-5 sm:p-6 border transition-all text-center flex flex-col items-center cursor-pointer select-none group',
                metricFilter === 'conversion'
                  ? 'ring-2 ring-purple-500 border-purple-200 bg-gradient-to-b from-purple-50/50 to-white shadow-lg shadow-purple-500/10 -translate-y-1'
                  : 'border-slate-100/80 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-md hover:border-purple-200/60'
              )}
              title="Satış başarı oranına göre filtrele"
            >
              <div className="absolute -top-10 -right-10 w-28 h-28 bg-purple-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none" />
              <div className={cn(
                'w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs mb-2.5 transition-colors',
                metricFilter === 'conversion'
                  ? 'bg-purple-600 text-white shadow-purple-500/30'
                  : 'bg-purple-50 text-purple-600'
              )}>
                <TrendingUp className="w-5 h-5" />
              </div>
              <span className={cn(
                'text-xs font-bold uppercase tracking-wider transition-colors',
                metricFilter === 'conversion' ? 'text-purple-700' : 'text-slate-400'
              )}>
                Başarı Oranı
              </span>
              <div className="text-3xl font-black tracking-tight text-purple-600 my-1">
                %{stats.conversionRate}
              </div>
            </button>

          </section>

          {/* ======================================================================= */}
          {/* TAB 1: CANLI ARAMA KUYRUĞU (MODERN ROW CARDS - PAZARCI ÇİZGİSİZ)         */}
          {/* ======================================================================= */}
          {(activeNav === 'crm' || activeNav === 'overview') && (
            <div className="space-y-4">
              
              {/* Modern Arama ve Filtre Çubuğu */}
              <div className="p-3 bg-white rounded-3xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-3">
                <div className="relative w-full md:w-96">
                  <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="İsim, telefon, plaka veya talep no ara..."
                    className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-50/80 hover:bg-slate-50 focus:bg-white text-xs font-medium text-slate-800 placeholder:text-slate-400 border border-transparent focus:border-blue-500/20 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                  />
                </div>

                <div className="flex items-center gap-2.5 w-full md:w-auto">
                  
                  {/* Tarih Seçimi Dropdown / Popover (Çoklu Seçim İzinli) */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setDatePickerOpen(!datePickerOpen)}
                      className={cn(
                        'px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer select-none',
                        hasActiveDateFilter
                          ? 'bg-blue-50 text-blue-700 border-blue-200 ring-2 ring-blue-500/20 shadow-xs'
                          : 'bg-slate-50/80 hover:bg-slate-50 text-slate-700 border-transparent focus:border-blue-500/20'
                      )}
                    >
                      <Calendar className={cn('w-3.5 h-3.5', hasActiveDateFilter ? 'text-blue-600' : 'text-slate-400')} />
                      <span>{dateButtonLabel}</span>
                      {hasActiveDateFilter && (
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                      )}
                      <ChevronDown className={cn('w-3 h-3 text-slate-400 ml-0.5 transition-transform', datePickerOpen && 'rotate-180')} />
                    </button>

                    {/* Popover */}
                    {datePickerOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-40"
                          onClick={() => setDatePickerOpen(false)}
                        />
                        <div className="absolute right-0 mt-2 w-[340px] sm:w-[380px] bg-white rounded-3xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] border border-slate-100 p-5 z-50 animate-in fade-in zoom-in-95 duration-150">
                          
                          {/* Başlık ve Temizle */}
                          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-blue-600" />
                              <span className="text-xs font-black text-slate-900 uppercase tracking-wide">
                                Çoklu Tarih Seçimi
                              </span>
                            </div>
                            {hasActiveDateFilter && (
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedDates([]);
                                  setStartDate('');
                                  setEndDate('');
                                }}
                                className="text-[11px] font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
                              >
                                Tarihi Sıfırla
                              </button>
                            )}
                          </div>

                          {/* Hızlı Seçim Hapları */}
                          <div className="mb-4">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                              Hızlı Dönem
                            </label>
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => applyDatePreset('all')}
                                className={cn(
                                  'px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer',
                                  !hasActiveDateFilter ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                                )}
                              >
                                Tümü
                              </button>
                              <button
                                type="button"
                                onClick={() => applyDatePreset('today')}
                                className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-600 transition-all cursor-pointer"
                              >
                                Bugün
                              </button>
                              <button
                                type="button"
                                onClick={() => applyDatePreset('yesterday')}
                                className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-600 transition-all cursor-pointer"
                              >
                                Dün
                              </button>
                              <button
                                type="button"
                                onClick={() => applyDatePreset('last7')}
                                className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-600 transition-all cursor-pointer"
                              >
                                Son 7 Gün
                              </button>
                              <button
                                type="button"
                                onClick={() => applyDatePreset('thisMonth')}
                                className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-600 transition-all cursor-pointer"
                              >
                                Bu Ay
                              </button>
                            </div>
                          </div>

                          {/* Çoklu Tarih Seçimi (Kayıtlı Günler) */}
                          <div className="mb-4">
                            <div className="flex items-center justify-between mb-2">
                              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                Kayıtlı Günler (Çoklu Seçim)
                              </label>
                              {selectedDates.length > 0 && (
                                <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                                  {selectedDates.length} gün seçili
                                </span>
                              )}
                            </div>
                            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                              {availableLeadDates.map((item) => {
                                const isSelected = selectedDates.includes(item.dateStr);
                                return (
                                  <button
                                    key={item.dateStr}
                                    type="button"
                                    onClick={() => toggleDateSelection(item.dateStr)}
                                    className={cn(
                                      'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all text-left cursor-pointer border',
                                      isSelected
                                        ? 'bg-blue-50/80 border-blue-300 text-blue-700 shadow-xs'
                                        : 'bg-white hover:bg-slate-50 border-slate-100 text-slate-700'
                                    )}
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <div className={cn(
                                        'w-4 h-4 rounded-md flex items-center justify-center border transition-all',
                                        isSelected
                                          ? 'bg-blue-600 border-blue-600 text-white'
                                          : 'border-slate-300 bg-white'
                                      )}>
                                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                      </div>
                                      <span>{item.label}</span>
                                    </div>
                                    <span className={cn(
                                      'text-[10px] font-bold px-2 py-0.5 rounded-full',
                                      isSelected ? 'bg-blue-200/60 text-blue-800' : 'bg-slate-100 text-slate-500'
                                    )}>
                                      {item.count} Talep
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Özel Tarih Aralığı (Date Range) */}
                          <div className="pt-3 border-t border-slate-100 mb-4">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                              Veya Özel Tarih Aralığı
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <span className="text-[10px] font-medium text-slate-400 block mb-1">Başlangıç</span>
                                <input
                                  type="date"
                                  value={startDate}
                                  onChange={(e) => {
                                    setSelectedDates([]);
                                    setStartDate(e.target.value);
                                  }}
                                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
                                />
                              </div>
                              <div>
                                <span className="text-[10px] font-medium text-slate-400 block mb-1">Bitiş</span>
                                <input
                                  type="date"
                                  value={endDate}
                                  onChange={(e) => {
                                    setSelectedDates([]);
                                    setEndDate(e.target.value);
                                  }}
                                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
                                />
                              </div>
                            </div>
                          </div>

                          {/* Kapat / Uygula Butonu */}
                          <button
                            type="button"
                            onClick={() => setDatePickerOpen(false)}
                            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition-all cursor-pointer text-center"
                          >
                            Uygula ({hasActiveDateFilter ? 'Filtre Aktif' : 'Tümü'})
                          </button>

                        </div>
                      </>
                    )}
                  </div>

                  {/* Branş Dropdown */}
                  <select
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value)}
                    className="flex-1 md:flex-none px-4 py-2.5 rounded-2xl bg-slate-50/80 hover:bg-slate-50 text-xs font-bold text-slate-700 border border-transparent focus:border-blue-500/20 focus:outline-none cursor-pointer"
                  >
                    <option value="all">Tüm Branşlar ({leads.length})</option>
                    <option value="live_support">🎧 Canlı Yardım Masası ({stats.liveSupportCount})</option>
                    <option value="kasko">Kasko Sigortası</option>
                    <option value="trafik">Zorunlu Trafik</option>
                    <option value="tss">Tamamlayıcı Sağlık (TSS)</option>
                    <option value="oss">Özel Sağlık (ÖSS)</option>
                    <option value="dask">DASK Deprem</option>
                    <option value="konut">Konut Sigortası</option>
                    <option value="bes">Bireysel Emeklilik (BES)</option>
                  </select>

                  {/* Durum Dropdown */}
                  <select
                    value={selectedStatus}
                    onChange={(e) => {
                      setSelectedStatus(e.target.value);
                      setMetricFilter(null);
                    }}
                    className="flex-1 md:flex-none px-4 py-2.5 rounded-2xl bg-slate-50/80 hover:bg-slate-50 text-xs font-bold text-slate-700 border border-transparent focus:border-blue-500/20 focus:outline-none cursor-pointer"
                  >
                    <option value="all">Tüm Durumlar</option>
                    <option value="new">🔴 Yeni Talepler ({stats.pendingCalls})</option>
                    <option value="inProgress">🟡 İşlemde / Teklif ({stats.inProgress})</option>
                    <option value="calling">🔵 Aranıyor / Görüşmede</option>
                    <option value="offer_prepared">🟡 Teklif Gönderildi</option>
                    <option value="policy_sold">🟢 Poliçeleşti ({stats.sold})</option>
                    <option value="unreachable">🔴 Ulaşılamadı</option>
                  </select>

                  {(selectedStatus !== 'all' || selectedBranch !== 'all' || searchQuery || hasActiveDateFilter) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedStatus('all');
                        setSelectedBranch('all');
                        setSearchQuery('');
                        setMetricFilter(null);
                        setSelectedDates([]);
                        setStartDate('');
                        setEndDate('');
                      }}
                      className="px-3 py-2.5 rounded-2xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                      title="Tüm filtreleri temizle"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Temizle</span>
                    </button>
                  )}
                </div>
              </div>

              {/* LİSTE BAŞLIK ŞERİDİ (ORTALI VE HİZALI) */}
              <div className="hidden lg:grid grid-cols-12 gap-3.5 px-6 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <div className="col-span-3 lg:border-r lg:border-slate-200/40 lg:pr-3.5 text-center">Müşteri</div>
                <div className="col-span-2 lg:border-r lg:border-slate-200/40 lg:pr-3.5 text-center">İletişim & Hızlı Arama</div>
                <div className="col-span-2 lg:border-r lg:border-slate-200/40 lg:pr-3.5 text-center">Sigorta Branşı</div>
                <div className="col-span-2 lg:border-r lg:border-slate-200/40 lg:pr-3.5 text-center">Başvuru Tarih & Saat</div>
                <div className="col-span-2 lg:border-r lg:border-slate-200/40 lg:pr-3.5 text-center">Durum</div>
                <div className="col-span-1 text-center">İşlem</div>
              </div>

              {/* MODERN ROW CARDS (ORTALANMIŞ YAZILAR & SOLUK AYRIM ÇİZGİLERİ) */}
              <div className="space-y-3">
                {filteredLeads.length === 0 ? (
                  <div className="py-16 text-center bg-white rounded-3xl border border-slate-100">
                    <p className="text-sm font-semibold text-slate-400">Arama kriterinize uygun talep bulunamadı.</p>
                  </div>
                ) : (
                  filteredLeads.map((lead) => {
                    const visual = getBranchVisual(lead.branch);
                    const IconComp = visual.icon;
                    const isUrgent = lead.status === 'new';

                    return (
                      <div
                        key={lead.id}
                        onClick={() => setSelectedLead(lead)}
                        className={cn(
                          'group relative bg-white rounded-3xl p-4 sm:p-5 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] border border-slate-100 hover:border-blue-500/30 hover:shadow-[0_8px_30px_-6px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col lg:grid lg:grid-cols-12 gap-3.5 items-stretch',
                          isUrgent && 'ring-2 ring-blue-500/20 bg-gradient-to-r from-blue-50/20 to-white'
                        )}
                      >
                        {/* 1. MÜŞTERİ ADI & İZİN BİLGİSİ */}
                        <div className="col-span-3 flex items-center justify-start gap-3.5 self-stretch border-b border-slate-100 pb-3 w-full lg:border-b-0 lg:pb-0 lg:border-r lg:border-slate-200 lg:pr-3.5 px-2">
                          <div className={cn('w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 shadow-xs', visual.color)}>
                            {lead.source === 'live_support' ? (
                              <Headphones className="w-5 h-5 text-indigo-600" />
                            ) : (
                              <IconComp className="w-5 h-5" />
                            )}
                          </div>
                          <div className="min-w-0 flex flex-col items-start text-left">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-900 text-sm truncate">
                                {lead.fullName}
                              </span>
                              {isUrgent && (
                                <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping shrink-0" />
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                              {lead.source === 'live_support' && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold border border-indigo-200">
                                  <Headphones className="w-2.5 h-2.5" />
                                  Canlı Destek
                                </span>
                              )}
                              {lead.marketingConsent ? (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[9px] font-extrabold border border-emerald-200" title="ETK/İYS İzinli Pazarlama Onayı Var">
                                  İYS ONAYLI ✅
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 text-[9px] font-bold border border-amber-200" title="Yalnızca Bu Talep İçin Arama İzni (Pazarlama Yapılamaz)">
                                  YALNIZCA TALEP ⚠️
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* 2. TELEFON & BUTONLAR (ORTALANMIŞ) */}
                        <div className="col-span-2 flex flex-col items-center justify-center gap-1.5 min-w-0 self-stretch border-b border-slate-100 pb-3 w-full lg:border-b-0 lg:pb-0 lg:border-r lg:border-slate-200 lg:pr-3.5 text-center">
                          <span className="font-bold text-slate-900 text-xs tracking-tight whitespace-nowrap text-center">
                            {lead.phone}
                          </span>
                          
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Hemen Ara Pill Butonu */}
                            <a
                              href={`tel:${lead.phone.replace(/\s/g, '')}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUpdateLead(lead.id, { markCalled: true });
                              }}
                              className="h-6 px-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] flex items-center gap-1 shadow-xs shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all shrink-0"
                              title="Hemen Ara"
                            >
                              <Phone className="w-2.5 h-2.5" />
                              <span>Ara</span>
                            </a>

                            {/* WhatsApp Pill Butonu */}
                            <a
                              href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                                `Merhaba Sayın ${lead.fullName}, zmnsigorta.com üzerinden yapmış olduğunuz ${lead.branchTitle} teklif talebiniz için iletişime geçiyorum.`
                              )}`}
                              target="_blank"
                              onClick={(e) => e.stopPropagation()}
                              className="h-6 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] flex items-center gap-1 shadow-xs hover:scale-105 active:scale-95 transition-all shrink-0"
                              title="WhatsApp Aç"
                            >
                              <MessageSquare className="w-2.5 h-2.5 text-emerald-400" />
                              <span>WP</span>
                            </a>
                          </div>
                        </div>

                        {/* 3. SİGORTA BRANŞI / ÜRÜN (SADECE ÜRÜN) */}
                        <div className="col-span-2 flex items-center justify-center min-w-0 self-stretch border-b border-slate-100 pb-3 w-full lg:border-b-0 lg:pb-0 lg:border-r lg:border-slate-200 lg:pr-3.5 text-center px-2">
                          <span className="font-extrabold text-slate-900 text-xs tracking-tight text-center">
                            {lead.branchTitle}
                          </span>
                        </div>

                        {/* 4. BAŞVURU TARİHİ VE SAATİ (ORTALANMIŞ) */}
                        <div className="col-span-2 flex items-center justify-center gap-2.5 min-w-0 self-stretch border-b border-slate-100 pb-3 w-full lg:border-b-0 lg:pb-0 lg:border-r lg:border-slate-200 lg:pr-3.5">
                          <div className="w-8 h-8 rounded-xl bg-blue-50/80 text-blue-600 flex items-center justify-center shrink-0">
                            <Calendar className="w-3.5 h-3.5" />
                          </div>
                          <div className="leading-tight text-left">
                            <div className="font-bold text-slate-800 text-xs whitespace-nowrap">
                              {new Date(lead.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                            <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 mt-0.5 whitespace-nowrap">
                              <Clock className="w-3 h-3 text-slate-400" />
                              <span>{new Date(lead.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          </div>
                        </div>

                        {/* 5. DURUM ROZETİ (ORTALANMIŞ & YENİ ARAMA TALEBİ MAVİ) */}
                        <div className="col-span-2 flex items-center justify-center min-w-0 self-stretch border-b border-slate-100 pb-3 w-full lg:border-b-0 lg:pb-0 lg:border-r lg:border-slate-200 lg:pr-3.5">
                          {lead.status === 'new' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black bg-blue-50 text-blue-700 ring-1 ring-blue-200/80">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                              Yeni Arama Talebi
                            </span>
                          )}
                          {lead.status === 'calling' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/80">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                              Aranıyor / Görüşmede
                            </span>
                          )}
                          {lead.status === 'offer_prepared' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 ring-1 ring-amber-200/80">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                              Teklif Gönderildi
                            </span>
                          )}
                          {lead.status === 'policy_sold' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Poliçeleşti (Satış)
                            </span>
                          )}
                          {lead.status === 'unreachable' && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 ring-1 ring-rose-200/80">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                              Ulaşılamadı
                            </span>
                          )}
                        </div>

                        {/* 6. AKSİYON / DETAY OKU (ORTALANMIŞ) */}
                        <div className="col-span-1 flex items-center justify-center w-full lg:w-auto self-stretch">
                          <button
                            type="button"
                            onClick={() => setSelectedLead(lead)}
                            className="w-9 h-9 rounded-2xl bg-slate-50 group-hover:bg-blue-600 group-hover:text-white text-slate-500 flex items-center justify-center transition-all cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                      </div>
                    );
                  })
                )}
              </div>

            </div>
          )}

          {/* ======================================================================= */}
          {/* TAB 2: İZİN SAKLAMA & KVKK DENETİM MERKEZİ (LÜKS MESH KARTLAR)          */}
          {/* ======================================================================= */}
          {activeNav === 'consents' && (
            <div className="space-y-6">

              {/* Üst Koyu Mesh Panel */}
              <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white p-8 sm:p-10 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 max-w-3xl space-y-4">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>6698 Sayılı KVKK & 6563 Sayılı ETK Uyumlu Dijital Rıza Arşivi</span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-white">
                    zmnsigorta.com Yasal İzin Saklama & Denetim Merkezi
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                    Sitemiz üzerinden teklif alan veya arama talebinde bulunan her müşterinin Aydınlatma Metni, Açık Rıza ve Ticari İletişim onayları, SHA-256 kriptografik kanıt özeti, zaman damgası ve IP adresi ile <strong>10 yıl boyunca (2036)</strong> değiştirilemez (append-only) formatta saklanmaktadır.
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setConsentSubTab('vault')}
                      className={cn(
                        'px-5 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer shadow-sm',
                        consentSubTab === 'vault'
                          ? 'bg-blue-600 text-white shadow-blue-600/30'
                          : 'bg-white/10 hover:bg-white/20 text-white'
                      )}
                    >
                      Canlı Rıza Kasası ({consents.length} Kayıt)
                    </button>
                    <button
                      type="button"
                      onClick={() => setConsentSubTab('procedures')}
                      className={cn(
                        'px-5 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer shadow-sm',
                        consentSubTab === 'procedures'
                          ? 'bg-blue-600 text-white shadow-blue-600/30'
                          : 'bg-white/10 hover:bg-white/20 text-white'
                      )}
                    >
                      Saklama & İmha Prosedürleri (Playbooks)
                    </button>
                    <a
                      href="/api/zmnsigorta/consents"
                      target="_blank"
                      className="px-5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all inline-flex items-center gap-2"
                    >
                      <Download className="w-3.5 h-3.5 text-blue-400" />
                      <span>JSON Dışa Aktar</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* 1. CANLI RIZA KASASI */}
              {consentSubTab === 'vault' && (
                <div className="space-y-6">

                  {/* KVKK LÜKS FİNTECH METRİK TİLE'LARI (ORTALANMIŞ & TIKLANABİLİR FİLTRELER) */}
                  <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    
                    {/* 1. Toplam Rıza Kaydı */}
                    <button
                      type="button"
                      onClick={() => handleConsentMetricClick('total')}
                      className={cn(
                        'relative overflow-hidden rounded-3xl bg-white p-5 sm:p-6 border transition-all text-center flex flex-col items-center cursor-pointer select-none group',
                        (!consentMetricFilter && selectedConsentType === 'all')
                          ? 'ring-2 ring-blue-500 border-blue-200 bg-gradient-to-b from-blue-50/50 to-white shadow-lg shadow-blue-500/10 -translate-y-1'
                          : 'border-slate-100/80 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-md hover:border-blue-200/60'
                      )}
                      title="Tüm rıza kayıtlarını listele"
                    >
                      <div className="absolute -top-10 -right-10 w-28 h-28 bg-blue-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none" />
                      <div className={cn(
                        'w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs mb-2.5 transition-colors',
                        (!consentMetricFilter && selectedConsentType === 'all')
                          ? 'bg-blue-600 text-white shadow-blue-500/30'
                          : 'bg-blue-50 text-blue-600'
                      )}>
                        <Scale className="w-5 h-5" />
                      </div>
                      <span className={cn(
                        'text-xs font-bold uppercase tracking-wider transition-colors',
                        (!consentMetricFilter && selectedConsentType === 'all') ? 'text-blue-700' : 'text-slate-400'
                      )}>
                        Toplam Rıza Kaydı
                      </span>
                      <div className="text-3xl font-black tracking-tight text-slate-900 my-1">
                        {consents.length}
                      </div>
                    </button>

                    {/* 2. 10 Yıl Güvenceli */}
                    <button
                      type="button"
                      onClick={() => handleConsentMetricClick('tenYears')}
                      className={cn(
                        'relative overflow-hidden rounded-3xl bg-white p-5 sm:p-6 border transition-all text-center flex flex-col items-center cursor-pointer select-none group',
                        consentMetricFilter === 'tenYears' || selectedConsentType === 'allAccepted'
                          ? 'ring-2 ring-emerald-500 border-emerald-200 bg-gradient-to-b from-emerald-50/50 to-white shadow-lg shadow-emerald-500/10 -translate-y-1'
                          : 'border-slate-100/80 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-md hover:border-emerald-200/60'
                      )}
                      title="10 yıl güvenceli rızaları filtrele"
                    >
                      <div className="absolute -top-10 -right-10 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none" />
                      <div className={cn(
                        'w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs mb-2.5 transition-colors',
                        consentMetricFilter === 'tenYears' || selectedConsentType === 'allAccepted'
                          ? 'bg-emerald-500 text-white shadow-emerald-500/30'
                          : 'bg-emerald-50 text-emerald-600'
                      )}>
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <span className={cn(
                        'text-xs font-bold uppercase tracking-wider transition-colors',
                        consentMetricFilter === 'tenYears' || selectedConsentType === 'allAccepted' ? 'text-emerald-700' : 'text-slate-400'
                      )}>
                        10 Yıl Güvence (2036)
                      </span>
                      <div className="text-3xl font-black tracking-tight text-emerald-600 my-1">
                        {consents.filter((c) => c.retentionPeriodYears === 10).length}
                      </div>
                    </button>

                    {/* 3. SHA-256 Dijital Mühür */}
                    <button
                      type="button"
                      onClick={() => handleConsentMetricClick('sha')}
                      className={cn(
                        'relative overflow-hidden rounded-3xl bg-white p-5 sm:p-6 border transition-all text-center flex flex-col items-center cursor-pointer select-none group',
                        consentMetricFilter === 'sha'
                          ? 'ring-2 ring-indigo-500 border-indigo-200 bg-gradient-to-b from-indigo-50/50 to-white shadow-lg shadow-indigo-500/10 -translate-y-1'
                          : 'border-slate-100/80 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-md hover:border-indigo-200/60'
                      )}
                      title="SHA-256 mühürlü kayıtları listele"
                    >
                      <div className="absolute -top-10 -right-10 w-28 h-28 bg-indigo-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none" />
                      <div className={cn(
                        'w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs mb-2.5 transition-colors',
                        consentMetricFilter === 'sha'
                          ? 'bg-indigo-600 text-white shadow-indigo-500/30'
                          : 'bg-indigo-50 text-indigo-600'
                      )}>
                        <Lock className="w-5 h-5" />
                      </div>
                      <span className={cn(
                        'text-xs font-bold uppercase tracking-wider transition-colors',
                        consentMetricFilter === 'sha' ? 'text-indigo-700' : 'text-slate-400'
                      )}>
                        SHA-256 Dijital Mühür
                      </span>
                      <div className="text-3xl font-black tracking-tight text-indigo-600 my-1">
                        {consents.filter((c) => !!c.evidenceHash).length}
                      </div>
                    </button>

                    {/* 4. ETK Ticari İleti Onayı */}
                    <button
                      type="button"
                      onClick={() => handleConsentMetricClick('etk')}
                      className={cn(
                        'relative overflow-hidden rounded-3xl bg-white p-5 sm:p-6 border transition-all text-center flex flex-col items-center cursor-pointer select-none group',
                        consentMetricFilter === 'etk' || selectedConsentType === 'etk'
                          ? 'ring-2 ring-amber-500 border-amber-200 bg-gradient-to-b from-amber-50/50 to-white shadow-lg shadow-amber-500/10 -translate-y-1'
                          : 'border-slate-100/80 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.04)] hover:-translate-y-1 hover:shadow-md hover:border-amber-200/60'
                      )}
                      title="Ticari elektronik ileti izinlerini filtrele"
                    >
                      <div className="absolute -top-10 -right-10 w-28 h-28 bg-amber-500/10 rounded-full blur-2xl group-hover:scale-125 transition-transform pointer-events-none" />
                      <div className={cn(
                        'w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs mb-2.5 transition-colors',
                        consentMetricFilter === 'etk' || selectedConsentType === 'etk'
                          ? 'bg-amber-500 text-white shadow-amber-500/30'
                          : 'bg-amber-50 text-amber-600'
                      )}>
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <span className={cn(
                        'text-xs font-bold uppercase tracking-wider transition-colors',
                        consentMetricFilter === 'etk' || selectedConsentType === 'etk' ? 'text-amber-700' : 'text-slate-400'
                      )}>
                        Ticari İleti (ETK) İzni
                      </span>
                      <div className="text-3xl font-black tracking-tight text-amber-600 my-1">
                        {consents.filter((c) => c.consents?.ticariElektronikIleti).length}
                      </div>
                    </button>

                  </section>

                  {/* MODERN ARAMA VE ÇOKLU TARİH FİLTRE ÇUBUĞU */}
                  <div className="p-3 bg-white rounded-3xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-3">
                    <div className="relative w-full md:w-96">
                      <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="İzin no, talep no, müşteri veya hash ara..."
                        className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-50/80 hover:bg-slate-50 focus:bg-white text-xs font-medium text-slate-800 placeholder:text-slate-400 border border-transparent focus:border-blue-500/20 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all"
                      />
                    </div>

                    <div className="flex items-center gap-2.5 w-full md:w-auto">
                      
                      {/* Tarih Seçimi Dropdown / Popover (Çoklu Seçim) */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setDatePickerOpen(!datePickerOpen)}
                          className={cn(
                            'px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer select-none',
                            hasActiveDateFilter
                              ? 'bg-blue-50 text-blue-700 border-blue-200 ring-2 ring-blue-500/20 shadow-xs'
                              : 'bg-slate-50/80 hover:bg-slate-50 text-slate-700 border-transparent focus:border-blue-500/20'
                          )}
                        >
                          <Calendar className={cn('w-3.5 h-3.5', hasActiveDateFilter ? 'text-blue-600' : 'text-slate-400')} />
                          <span>{dateButtonLabel}</span>
                          {hasActiveDateFilter && (
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                          )}
                          <ChevronDown className={cn('w-3 h-3 text-slate-400 ml-0.5 transition-transform', datePickerOpen && 'rotate-180')} />
                        </button>

                        {/* Popover */}
                        {datePickerOpen && (
                          <>
                            <div
                              className="fixed inset-0 z-40"
                              onClick={() => setDatePickerOpen(false)}
                            />
                            <div className="absolute right-0 mt-2 w-[340px] sm:w-[380px] bg-white rounded-3xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] border border-slate-100 p-5 z-50 animate-in fade-in zoom-in-95 duration-150">
                              
                              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                                <div className="flex items-center gap-2">
                                  <Calendar className="w-4 h-4 text-blue-600" />
                                  <span className="text-xs font-black text-slate-900 uppercase tracking-wide">
                                    Çoklu Tarih Seçimi
                                  </span>
                                </div>
                                {hasActiveDateFilter && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedDates([]);
                                      setStartDate('');
                                      setEndDate('');
                                    }}
                                    className="text-[11px] font-bold text-rose-600 hover:text-rose-700 cursor-pointer"
                                  >
                                    Tarihi Sıfırla
                                  </button>
                                )}
                              </div>

                              {/* Hızlı Seçim Hapları */}
                              <div className="mb-4">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                                  Hızlı Dönem
                                </label>
                                <div className="flex flex-wrap gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => applyDatePreset('all')}
                                    className={cn(
                                      'px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer',
                                      !hasActiveDateFilter ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                                    )}
                                  >
                                    Tümü
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => applyDatePreset('today')}
                                    className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-600 transition-all cursor-pointer"
                                  >
                                    Bugün
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => applyDatePreset('yesterday')}
                                    className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-600 transition-all cursor-pointer"
                                  >
                                    Dün
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => applyDatePreset('last7')}
                                    className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-600 transition-all cursor-pointer"
                                  >
                                    Son 7 Gün
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => applyDatePreset('thisMonth')}
                                    className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-slate-50 hover:bg-slate-100 text-slate-600 transition-all cursor-pointer"
                                  >
                                    Bu Ay
                                  </button>
                                </div>
                              </div>

                              {/* Çoklu Tarih Seçimi (Kayıtlı Günler) */}
                              <div className="mb-4">
                                <div className="flex items-center justify-between mb-2">
                                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    Kayıtlı Günler (Çoklu Seçim)
                                  </label>
                                  {selectedDates.length > 0 && (
                                    <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                                      {selectedDates.length} gün seçili
                                    </span>
                                  )}
                                </div>
                                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                                  {availableLeadDates.map((item) => {
                                    const isSelected = selectedDates.includes(item.dateStr);
                                    return (
                                      <button
                                        key={item.dateStr}
                                        type="button"
                                        onClick={() => toggleDateSelection(item.dateStr)}
                                        className={cn(
                                          'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all text-left cursor-pointer border',
                                          isSelected
                                            ? 'bg-blue-50/80 border-blue-300 text-blue-700 shadow-xs'
                                            : 'bg-white hover:bg-slate-50 border-slate-100 text-slate-700'
                                        )}
                                      >
                                        <div className="flex items-center gap-2.5">
                                          <div className={cn(
                                            'w-4 h-4 rounded-md flex items-center justify-center border transition-all',
                                            isSelected
                                              ? 'bg-blue-600 border-blue-600 text-white'
                                              : 'border-slate-300 bg-white'
                                          )}>
                                            {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                          </div>
                                          <span>{item.label}</span>
                                        </div>
                                        <span className={cn(
                                          'text-[10px] font-bold px-2 py-0.5 rounded-full',
                                          isSelected ? 'bg-blue-200/60 text-blue-800' : 'bg-slate-100 text-slate-500'
                                        )}>
                                          {item.count} İzin
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Özel Tarih Aralığı */}
                              <div className="pt-3 border-t border-slate-100 mb-4">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                                  Veya Özel Tarih Aralığı
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <span className="text-[10px] font-medium text-slate-400 block mb-1">Başlangıç</span>
                                    <input
                                      type="date"
                                      value={startDate}
                                      onChange={(e) => {
                                        setSelectedDates([]);
                                        setStartDate(e.target.value);
                                      }}
                                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
                                    />
                                  </div>
                                  <div>
                                    <span className="text-[10px] font-medium text-slate-400 block mb-1">Bitiş</span>
                                    <input
                                      type="date"
                                      value={endDate}
                                      onChange={(e) => {
                                        setSelectedDates([]);
                                        setEndDate(e.target.value);
                                      }}
                                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500"
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Kapat / Uygula */}
                              <button
                                type="button"
                                onClick={() => setDatePickerOpen(false)}
                                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition-all cursor-pointer text-center"
                              >
                                Uygula ({hasActiveDateFilter ? 'Filtre Aktif' : 'Tümü'})
                              </button>

                            </div>
                          </>
                        )}
                      </div>

                      {/* İzin Türü Dropdown */}
                      <select
                        value={selectedConsentType}
                        onChange={(e) => {
                          setSelectedConsentType(e.target.value);
                          setConsentMetricFilter(null);
                        }}
                        className="flex-1 md:flex-none px-4 py-2.5 rounded-2xl bg-slate-50/80 hover:bg-slate-50 text-xs font-bold text-slate-700 border border-transparent focus:border-blue-500/20 focus:outline-none cursor-pointer"
                      >
                        <option value="all">Tüm İzin Türleri</option>
                        <option value="allAccepted">🟢 Tam Onaylı (KVKK + ETK + Sözleşme)</option>
                        <option value="etk">🟡 Ticari İleti (ETK) Onaylı</option>
                        <option value="kvkk">🔵 KVKK Açık Rıza</option>
                        <option value="terms">📋 Kullanıcı Sözleşmesi</option>
                      </select>

                      {(selectedConsentType !== 'all' || searchQuery || hasActiveDateFilter) && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedConsentType('all');
                            setConsentMetricFilter(null);
                            setSearchQuery('');
                            setSelectedDates([]);
                            setStartDate('');
                            setEndDate('');
                          }}
                          className="px-3 py-2.5 rounded-2xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                          title="Tüm filtreleri temizle"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Temizle</span>
                        </button>
                      )}

                    </div>
                  </div>

                  {/* LİSTE BAŞLIK ŞERİDİ (ORTALI VE HİZALI) */}
                  <div className="hidden lg:grid grid-cols-12 gap-3.5 px-6 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <div className="col-span-3 lg:border-r lg:border-slate-200/40 lg:pr-3.5 text-center">İzin Sahibi</div>
                    <div className="col-span-2 lg:border-r lg:border-slate-200/40 lg:pr-3.5 text-center">İletişim & Talep No</div>
                    <div className="col-span-2 lg:border-r lg:border-slate-200/40 lg:pr-3.5 text-center">İzin Kapsamı</div>
                    <div className="col-span-2 lg:border-r lg:border-slate-200/40 lg:pr-3.5 text-center">Onay Tarih & Saat</div>
                    <div className="col-span-2 lg:border-r lg:border-slate-200/40 lg:pr-3.5 text-center">Yasal Saklama Durumu</div>
                    <div className="col-span-1 text-center">İşlem</div>
                  </div>

                  {/* MODERN ROW CARDS (ORTALANMIŞ YAZILAR & SOLUK AYRIM ÇİZGİLERİ) */}
                  <div className="space-y-3">
                    {filteredConsents.length === 0 ? (
                      <div className="py-16 text-center bg-white rounded-3xl border border-slate-100">
                        <p className="text-sm font-semibold text-slate-400">Arama kriterinize uygun yasal izin kaydı bulunamadı.</p>
                      </div>
                    ) : (
                      filteredConsents.map((c) => (
                        <div
                          key={c.id}
                          className="group relative bg-white rounded-3xl p-4 sm:p-5 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] border border-slate-100 hover:border-blue-500/30 hover:shadow-[0_8px_30px_-6px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col lg:grid lg:grid-cols-12 gap-3.5 items-stretch"
                        >
                          {/* 1. İZİN SAHİBİ (SADECE İSİM SOYİSİM) */}
                          <div className="col-span-3 flex items-center justify-center gap-3.5 self-stretch border-b border-slate-100 pb-3 w-full lg:border-b-0 lg:pb-0 lg:border-r lg:border-slate-200 lg:pr-3.5">
                            <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
                              <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <span className="font-extrabold text-slate-900 text-sm truncate block">
                                {c.fullName}
                              </span>
                            </div>
                          </div>

                          {/* 2. İLETİŞİM & BELGE / TALEP KODU (ORTALANMIŞ) */}
                          <div className="col-span-2 flex flex-col items-center justify-center gap-1 min-w-0 self-stretch border-b border-slate-100 pb-3 w-full lg:border-b-0 lg:pb-0 lg:border-r lg:border-slate-200 lg:pr-3.5 text-center">
                            <span className="font-bold text-slate-900 text-xs tracking-tight whitespace-nowrap">
                              {c.phoneMasked}
                            </span>
                            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 font-mono">
                              <span className="bg-slate-50 px-2 py-0.5 rounded-md font-semibold text-slate-600">#{c.leadId}</span>
                            </div>
                          </div>

                          {/* 3. İZİN KAPSAMI (ORTALANMIŞ) */}
                          <div className="col-span-2 flex flex-col items-center justify-center min-w-0 self-stretch border-b border-slate-100 pb-3 w-full lg:border-b-0 lg:pb-0 lg:border-r lg:border-slate-200 lg:pr-3.5 text-center px-2">
                            {c.allAccepted ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80 whitespace-nowrap">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                KVKK + ETK + Sözleşme
                              </span>
                            ) : (
                              <div className="flex flex-wrap items-center justify-center gap-1">
                                {c.consents?.kvkkAydinlatma && (
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700">KVKK</span>
                                )}
                                {c.consents?.ticariElektronikIleti && (
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700">ETK</span>
                                )}
                              </div>
                            )}
                          </div>

                          {/* 4. ONAY TARİHİ VE SAATİ (ORTALANMIŞ) */}
                          <div className="col-span-2 flex items-center justify-center gap-2.5 min-w-0 self-stretch border-b border-slate-100 pb-3 w-full lg:border-b-0 lg:pb-0 lg:border-r lg:border-slate-200 lg:pr-3.5">
                            <div className="w-8 h-8 rounded-xl bg-blue-50/80 text-blue-600 flex items-center justify-center shrink-0">
                              <Calendar className="w-3.5 h-3.5" />
                            </div>
                            <div className="leading-tight text-left">
                              <div className="font-bold text-slate-800 text-xs whitespace-nowrap">
                                {new Date(c.consentedAt || c.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </div>
                              <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 mt-0.5 whitespace-nowrap">
                                <Clock className="w-3 h-3 text-slate-400" />
                                <span>{new Date(c.consentedAt || c.createdAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                            </div>
                          </div>

                          {/* 5. YASAL SAKLAMA DURUMU (ORTALANMIŞ & YEŞİL 10 YIL GÜVENCE) */}
                          <div className="col-span-2 flex flex-col items-center justify-center gap-1 min-w-0 self-stretch border-b border-slate-100 pb-3 w-full lg:border-b-0 lg:pb-0 lg:border-r lg:border-slate-200 lg:pr-3.5 text-center">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              10 Yıl Güvence (2036)
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 truncate max-w-[130px]" title={c.evidenceHash}>
                              SHA: {c.evidenceHash.slice(0, 8)}...
                            </span>
                          </div>

                          {/* 6. İŞLEMLER (ORTALANMIŞ BUTONLAR) */}
                          <div className="col-span-1 flex items-center justify-center gap-1.5 w-full lg:w-auto self-stretch">
                            <button
                              type="button"
                              onClick={() => handleViewEvidence(c.id)}
                              className="w-9 h-9 rounded-2xl bg-slate-50 hover:bg-blue-600 hover:text-white text-slate-600 flex items-center justify-center transition-all cursor-pointer shadow-xs"
                              title="Hukuki Kanıtı İncele"
                            >
                              <FileText className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadEvidence(c.id)}
                              className="w-9 h-9 rounded-2xl bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-600 flex items-center justify-center transition-all cursor-pointer shadow-xs"
                              title="Kanıt Paketini İndir"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>

                        </div>
                      ))
                    )}
                  </div>

                </div>
              )}

              {/* 2. SAKLAMA & İMHA PROSEDÜRLERİ PLAYBOOKS */}
              {consentSubTab === 'procedures' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {RETENTION_PROCEDURES.map((proc) => (
                    <div
                      key={proc.id}
                      className="p-6 rounded-3xl bg-white shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] border border-slate-100 hover:border-blue-500/30 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-xl">
                            {proc.code}
                          </span>
                          <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-xl">
                            SLA: {proc.slaHours} Saat
                          </span>
                        </div>
                        <h3 className="font-extrabold text-base text-slate-900 pt-1">
                          {proc.title}
                        </h3>
                        <p className="text-xs text-slate-500 leading-relaxed font-medium">
                          {proc.summary}
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-slate-50 text-xs space-y-2 font-medium">
                        <div>
                          <span className="text-slate-400">Mevzuat: </span>
                          <span className="text-slate-800 font-bold">{proc.legalBasis}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Süre: </span>
                          <span className="text-emerald-700 font-bold">{proc.retentionPeriod}</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedProcedure(proc)}
                        className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-800 text-xs font-bold transition-all cursor-pointer text-center"
                      >
                        Hukuki Prosedürü İncele →
                      </button>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}

          {/* ======================================================================= */}
          {/* TAB 3: DANIŞMAN KADROSU                                                 */}
          {/* ======================================================================= */}
          {activeNav === 'agents' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {[
                { name: 'Selin Aydın', role: 'Kasko & Trafik Danışmanı', active: 3, total: 142, phone: '0850 308 96 67 (Dahili: 101)', status: 'Nöbetçi / Aktif' },
                { name: 'Burak Çelik', role: 'Sağlık & TSS Uzmanı', active: 2, total: 98, phone: '0850 308 96 67 (Dahili: 102)', status: 'Görüşmede' },
                { name: 'Mehmet Karaca', role: 'DASK & Konut Danışmanı', active: 1, total: 115, phone: '0850 308 96 67 (Dahili: 103)', status: 'Müsait' },
              ].map((agent, i) => (
                <div key={i} className="p-6 rounded-3xl bg-white shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] border border-slate-100 space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
                      {agent.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900">{agent.name}</h3>
                      <p className="text-xs font-medium text-slate-400">{agent.role}</p>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 text-xs space-y-2 font-medium">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Durum:</span>
                      <span className="font-bold text-emerald-600">{agent.status}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Aktif Çağrı:</span>
                      <span className="font-bold text-slate-900">{agent.active} müşteri</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Tamamlanan Poliçe:</span>
                      <span className="font-bold text-slate-900">{agent.total} adet</span>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono text-center">
                    {agent.phone}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ======================================================================= */}
          {/* TAB 4: SİSTEM & KRİPTO LOGLARI                                          */}
          {/* ======================================================================= */}
          {activeNav === 'logs' && (
            <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] border border-slate-100 space-y-4">
              <div className="flex items-center justify-between pb-3">
                <span className="font-bold text-sm text-slate-900">Dijital Mühür ve Kriptografik Denetim Logları</span>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                  SHA-256 Aktif
                </span>
              </div>
              <div className="space-y-2.5 font-mono text-xs text-slate-600">
                <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between">
                  <span>[2026-09-11 22:50:50] POST /api/zmnsigorta/leads - Lead #ZMN-422831 oluşturuldu (Kasko / Dr. Zeynep Kaya)</span>
                  <span className="text-emerald-600 font-bold">200 OK</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between">
                  <span>[2026-09-11 22:50:52] SHA-256 Mühür: bfb020051ea95788c3a9f0e1... (KVKK-ZMN-422831)</span>
                  <span className="text-blue-600 font-bold">VERIFIED</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 flex items-center justify-between">
                  <span>[2026-09-11 22:50:55] PATCH /api/zmnsigorta/leads - Durum Güncellendi: &apos;calling&apos; (ZMN-422831)</span>
                  <span className="text-emerald-600 font-bold">UPDATED</span>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* ========================================================================= */}
      {/* 3. LÜKS SLIDE-OVER MÜŞTERİ DETAY ÇEKMECESİ                                 */}
      {/* ========================================================================= */}
      {selectedLead && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setSelectedLead(null)}
        >
          <div 
            className="w-full max-w-lg h-full bg-white shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="text-xl font-black text-slate-900 tracking-tight">{selectedLead.id}</span>
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                    {selectedLead.branchTitle}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-medium mt-1">
                  Kayıt: {new Date(selectedLead.createdAt).toLocaleString('tr-TR')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="w-9 h-9 rounded-full bg-white hover:bg-slate-200 flex items-center justify-center text-slate-500 shadow-xs transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Gövde */}
            <div className="p-6 space-y-6 flex-1 overflow-y-auto">
              
              {/* ÇAĞRI VE WHATSAPP BÜYÜK BUTONLARI */}
              <div className="grid grid-cols-2 gap-3">
                <a
                  href={`tel:${selectedLead.phone.replace(/\s/g, '')}`}
                  onClick={() => handleUpdateLead(selectedLead.id, { markCalled: true })}
                  className="py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-500/25 transition-all"
                >
                  <Phone className="w-4 h-4" />
                  <span>Hemen Ara (+90)</span>
                </a>
                <a
                  href={`https://wa.me/${selectedLead.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `Merhaba Sayın ${selectedLead.fullName}, zmnsigorta.com üzerinden ilettiğiniz ${selectedLead.branchTitle} teklifiniz hazırlandı.`
                  )}`}
                  target="_blank"
                  className="py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                  <span>WhatsApp Başlat</span>
                </a>
              </div>

              {/* MÜŞTERİ KARTI */}
              <div className="p-5 rounded-3xl bg-slate-50 space-y-3 text-xs">
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Müşteri Profili
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Ad Soyad:</span>
                  <span className="font-bold text-slate-900">{selectedLead.fullName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Başvuru Zamanı:</span>
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600" />
                    <span>{new Date(selectedLead.createdAt).toLocaleString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Telefon:</span>
                  <span className="font-bold text-slate-900">{selectedLead.phone}</span>
                </div>
                {selectedLead.email && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">E-posta:</span>
                    <span className="font-medium text-slate-800">{selectedLead.email}</span>
                  </div>
                )}
                {selectedLead.identityNumberMasked && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">TCKN:</span>
                    <span className="font-mono text-slate-900 font-bold">{selectedLead.identityNumberMasked}</span>
                  </div>
                )}
                {selectedLead.plateNumber && (
                  <div className="flex justify-between items-center pt-2 border-t border-slate-200/50">
                    <span className="text-slate-500">Araç Plakası:</span>
                    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white shadow-2xs overflow-hidden text-[11px] font-black tracking-wider">
                      <span className="bg-blue-600 text-white px-1.5 py-0.5 font-bold text-[9px]">TR</span>
                      <span className="px-2 py-0.5 text-slate-900 uppercase">{selectedLead.plateNumber}</span>
                    </div>
                  </div>
                )}
                {selectedLead.city && (
                  <div className="flex justify-between items-center pt-2 border-t border-slate-200/50">
                    <span className="text-slate-500">Şehir / Lokasyon:</span>
                    <span className="font-bold text-slate-800">{selectedLead.city}</span>
                  </div>
                )}
                {selectedLead.consentId && (
                  <div className="flex justify-between items-center pt-2 border-t border-slate-200/50">
                    <span className="text-slate-500">KVKK Rızası:</span>
                    <button
                      type="button"
                      onClick={() => handleViewEvidence(selectedLead.consentId!)}
                      className="font-bold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{selectedLead.consentId}</span>
                    </button>
                  </div>
                )}

                {/* Talep Kaynağı */}
                <div className="flex justify-between items-center pt-2 border-t border-slate-200/50">
                  <span className="text-slate-500">Talep Kaynağı:</span>
                  <span className="font-bold text-slate-800 inline-flex items-center gap-1.5">
                    {selectedLead.source === 'live_support' ? (
                      <>
                        <Headphones className="w-3.5 h-3.5 text-indigo-600" />
                        <span className="text-indigo-600">Canlı Danışma Masası (Web)</span>
                      </>
                    ) : (
                      <span>{selectedLead.source || 'Web Sitesi'}</span>
                    )}
                  </span>
                </div>

                {/* İzinli Pazarlama (ETK / İYS) */}
                <div className="flex justify-between items-center pt-2 border-t border-slate-200/50">
                  <span className="text-slate-500">İzinli Pazarlama (İYS):</span>
                  {selectedLead.marketingConsent ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      İYS ONAYLI (Pazarlama İzni Var ✅)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
                      <AlertCircle className="w-3 h-3 text-amber-600" />
                      Yalnızca Talep İçi (Pazarlama İzni Yok ⚠️)
                    </span>
                  )}
                </div>
              </div>

              {/* DURUM SEÇİCİ (MODERN SEGMENTED PILLS) */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Talep Durumunu Değiştir
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    {
                      id: 'calling',
                      label: 'Aranıyor / Görüşmede',
                      activeColor: 'bg-blue-600 text-white shadow-md shadow-blue-600/25 border-blue-600',
                      inactiveColor: 'bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border-slate-200/60 hover:border-blue-200',
                      dotColor: 'bg-blue-500',
                    },
                    {
                      id: 'offer_prepared',
                      label: 'Teklif Gönderildi',
                      activeColor: 'bg-amber-500 text-white shadow-md shadow-amber-500/25 border-amber-500',
                      inactiveColor: 'bg-slate-50 hover:bg-amber-50 text-slate-700 hover:text-amber-700 border-slate-200/60 hover:border-amber-200',
                      dotColor: 'bg-amber-500',
                    },
                    {
                      id: 'policy_sold',
                      label: 'Poliçeleşti (Satış)',
                      activeColor: 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25 border-emerald-600',
                      inactiveColor: 'bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border-slate-200/60 hover:border-emerald-200',
                      dotColor: 'bg-emerald-500',
                    },
                    {
                      id: 'unreachable',
                      label: 'Ulaşılamadı',
                      activeColor: 'bg-rose-600 text-white shadow-md shadow-rose-600/25 border-rose-600',
                      inactiveColor: 'bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-rose-700 border-slate-200/60 hover:border-rose-200',
                      dotColor: 'bg-rose-500',
                    },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleUpdateLead(selectedLead.id, { status: s.id as any })}
                      disabled={isUpdatingLead}
                      className={cn(
                        'py-3 px-3 rounded-2xl text-xs font-bold transition-all cursor-pointer text-center flex items-center justify-center gap-2 border',
                        selectedLead.status === s.id
                          ? s.activeColor
                          : s.inactiveColor
                      )}
                    >
                      <span className={cn('w-2 h-2 rounded-full', selectedLead.status === s.id ? 'bg-white' : s.dotColor)} />
                      <span>{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* GÖRÜŞME NOTLARI / CANLI SOHBET GEÇMİŞİ */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {selectedLead.source === 'live_support' ? 'Canlı Sohbet & Görüşme Geçmişi' : 'Görüşme Notları'} ({selectedLead.notes.length})
                  </label>
                  {selectedLead.source === 'live_support' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center gap-1 border border-emerald-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Canlı Destek Hattı
                    </span>
                  )}
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {selectedLead.notes.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">Henüz danışman notu bulunmuyor.</p>
                  ) : (
                    selectedLead.notes.map((n) => {
                      const isCust = n.author?.toLowerCase().includes('müşteri');
                      return (
                        <div 
                          key={n.id} 
                          className={cn(
                            "p-3 rounded-2xl text-xs space-y-1 border transition-all",
                            isCust 
                              ? "bg-blue-50/80 border-blue-200 text-blue-950 shadow-2xs" 
                              : "bg-slate-50 border-slate-200/70 text-slate-800"
                          )}
                        >
                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span className={cn("font-bold", isCust ? "text-blue-700" : "text-slate-700")}>
                              {n.author}
                            </span>
                            <span>{new Date(n.createdAt).toLocaleString('tr-TR')}</span>
                          </div>
                          <p className="leading-relaxed font-medium">{n.text}</p>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Yeni Not / Danışman Yanıt Girişi */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder={selectedLead.source === 'live_support' ? "Müşteriye yanıt veya acente notu yazın..." : "Müşteri görüşmesi notu yazın..."}
                    className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-100 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newNoteText.trim()) {
                        handleUpdateLead(selectedLead.id, { newNote: newNoteText });
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (newNoteText.trim()) {
                        handleUpdateLead(selectedLead.id, { newNote: newNoteText });
                      }
                    }}
                    disabled={isUpdatingLead || !newNoteText.trim()}
                    className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {selectedLead.source === 'live_support' ? 'Cevapla' : 'Ekle'}
                  </button>
                </div>
              </div>

            </div>

            <div className="p-5 bg-slate-50/70 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="w-full py-3 rounded-2xl bg-white hover:bg-slate-200 text-slate-800 text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                Kapat
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. RESMİ KVKK İZİN KANIT SERTİFİKASI MODALI (EVIDENCE MODAL)               */}
      {/* ========================================================================= */}
      {evidenceModalOpen && currentEvidenceData && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in"
          onClick={() => setEvidenceModalOpen(false)}
        >
          <div 
            className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-6 h-6 text-emerald-600" />
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">
                    Resmi KVKK İzin Kanıt Sertifikası
                  </h3>
                  <p className="text-xs text-slate-400">TTK Md. 82 & 6698 Sayılı KVKK Uyumlu İspat Paketi</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEvidenceModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              <div className="p-5 rounded-3xl bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto shadow-inner">
                <div className="text-emerald-400 mb-2 font-bold">{'// zmnsigorta.com 6698 KVKK Md. 7 / TTK Md. 82 Kanıt Belgesi'}</div>
                <pre>{JSON.stringify(currentEvidenceData, null, 2)}</pre>
              </div>
            </div>

            <div className="p-5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(currentEvidenceData, null, 2));
                  setCopiedHash(true);
                  setTimeout(() => setCopiedHash(false), 2000);
                }}
                className="px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                {copiedHash ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedHash ? 'Kopyalandı' : 'JSON Kopyala'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEvidenceModalOpen(false)}
                  className="px-4 py-2.5 rounded-2xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Kapat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(currentEvidenceData, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `CERT-${currentEvidenceData.consentRecord?.id || 'evidence'}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                    toast.success('Kanıt sertifikası indirildi.');
                  }}
                  className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-blue-600/25"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>JSON Dosyasını İndir</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. SAKLAMA & İMHA PROSEDÜRÜ DETAY MODALI                                    */}
      {/* ========================================================================= */}
      {selectedProcedure && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in"
          onClick={() => setSelectedProcedure(null)}
        >
          <div 
            className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-xl">
                  {selectedProcedure.code}
                </span>
                <h3 className="font-extrabold text-base text-slate-900 mt-1.5">
                  {selectedProcedure.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProcedure(null)}
                className="w-8 h-8 rounded-full bg-white hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs">
              <div className="space-y-1">
                <strong className="text-slate-900">Tanım:</strong>
                <p className="text-slate-600 leading-relaxed font-medium">{selectedProcedure.summary}</p>
              </div>
              <div className="space-y-1">
                <strong className="text-slate-900">Hukuki Mevzuat Dayanağı:</strong>
                <p className="text-slate-600 leading-relaxed font-medium">{selectedProcedure.legalBasis}</p>
              </div>
              <div className="space-y-1">
                <strong className="text-slate-900">Saklama Konumu:</strong>
                <p className="font-mono text-[11px] text-slate-800 bg-slate-100 p-2.5 rounded-xl">
                  {selectedProcedure.storageLocation}
                </p>
              </div>
              <div className="space-y-1">
                <strong className="text-slate-900">Yasal Saklama Süresi:</strong>
                <p className="text-emerald-700 font-bold">{selectedProcedure.retentionPeriod}</p>
              </div>
              <div className="space-y-1">
                <strong className="text-slate-900">Denetim Prosedürü:</strong>
                <pre className="text-slate-600 font-sans whitespace-pre-wrap leading-relaxed bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  {selectedProcedure.retrievalProcedure}
                </pre>
              </div>
            </div>

            <div className="p-5 bg-slate-50/80 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedProcedure(null)}
                className="px-6 py-2.5 rounded-2xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition-colors cursor-pointer shadow-md shadow-blue-600/25"
              >
                Anladım, Kapat
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
