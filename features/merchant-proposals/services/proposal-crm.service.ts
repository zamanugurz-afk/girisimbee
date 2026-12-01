import {
  ProposalCrmJob,
  ProposalCrmStage,
  ProposalCrmStats,
  SubmitQuoteInput,
} from '../types/proposal-crm.types';

// CRM Başlangıç Mock Verileri (Gerçekçi Senaryolar)
const INITIAL_CRM_JOBS: ProposalCrmJob[] = [
  // 1. YENİ AÇIK FIRSAT (Maltepe - Avukat)
  {
    id: 'crm-job-001',
    referenceCode: '#GB-TKLF-8921',
    professionId: 'avukat',
    professionTitle: 'Avukatlık ve Hukuki Danışmanlık',
    categoryGroupTitle: 'Hukuk ve Finans',
    city: 'İstanbul',
    district: 'Maltepe',
    customerNameMasked: 'Mehmet K.',
    customerPhoneMasked: '+90 532 *** ** 44',
    customerPhoneUnmasked: '+90 532 543 21 09',
    jobTitle: 'Ağır Ceza Mahkemesi Sanık Müdafiliği',
    jobDescription:
      'Maltepe Adliyesi 2. Ağır Ceza Mahkemesinde görülen ticari ceza dosyamız için duruşma temsilcisi ve müdafilik hizmeti talep ediyoruz. İlk duruşma 3 hafta sonra.',
    urgency: 'urgent',
    officialFloorFeeTRY: 48000,
    avgMarketRateTRY: 156000,
    createdAt: 'Bugün 13:45',
    stage: 'lead',
  },

  // 2. YENİ AÇIK FIRSAT (Kadıköy - Tesisatçı)
  {
    id: 'crm-job-002',
    referenceCode: '#GB-TKLF-8922',
    professionId: 'tesisatci',
    professionTitle: 'Sıhhi Tesisatçı ve Doğalgaz',
    categoryGroupTitle: 'Usta ve Zanaat',
    city: 'İstanbul',
    district: 'Kadıköy',
    customerNameMasked: 'Elif Y.',
    customerPhoneMasked: '+90 533 *** ** 88',
    customerPhoneUnmasked: '+90 533 874 52 11',
    jobTitle: 'Termal Kamera ve Akustik Cihazla Su Kaçağı Tespiti',
    jobDescription:
      'Caferağa Moda Caddesi 3. katta alt dairenin tavanına su akıyor. Kırmadan dökmeden cihazla noktasal tespit ve onarım talep ediyoruz.',
    urgency: 'urgent',
    officialFloorFeeTRY: 2500,
    avgMarketRateTRY: 4900,
    createdAt: 'Bugün 11:20',
    stage: 'lead',
  },

  // 3. TEKLİF VERİLDİ (Kadıköy - Mali Müşavir)
  {
    id: 'crm-job-003',
    referenceCode: '#GB-TKLF-8740',
    professionId: 'mali-musavir',
    professionTitle: 'Mali Müşavir (SMMM)',
    categoryGroupTitle: 'Hukuk ve Finans',
    city: 'İstanbul',
    district: 'Kadıköy',
    customerNameMasked: 'Hakan T.',
    customerPhoneMasked: '+90 535 *** ** 90',
    customerPhoneUnmasked: '+90 535 912 34 56',
    jobTitle: 'Limited Şirket Kuruluşu ve Aylık Muhasebe Defter Tutma',
    jobDescription:
      '2 ortaklı e-ticaret limited şirketi kuruluşu, MERSİS tescili ve aylık 150 faturalı ön muhasebe yönetimi.',
    urgency: 'this_week',
    officialFloorFeeTRY: 12000,
    avgMarketRateTRY: 28500,
    createdAt: 'Dün 16:30',
    stage: 'quoted',
    myOffer: {
      amountTRY: 26000,
      submittedAt: 'Dün 17:15',
      availabilityText: 'Hemen MERSİS başvurusu başlatılabilir',
      warrantyMonths: 12,
      note: 'İlk 2 ay e-fatura entegrasyonu ve beyanname takibi dahil fiyatımızdır.',
      status: 'pending',
    },
  },

  // 4. KAZANILDI ve DEVAM EDEN İŞ (Kadıköy - Evden Eve Nakliyat)
  {
    id: 'crm-job-004',
    referenceCode: '#GB-TKLF-8610',
    professionId: 'nakliyat',
    professionTitle: 'Evden Eve Nakliyat ve Asansörlü Taşıma',
    categoryGroupTitle: 'Lojistik ve Emlak',
    city: 'İstanbul',
    district: 'Kadıköy',
    customerNameMasked: 'Burak S.',
    customerPhoneMasked: '+90 544 *** ** 70',
    customerPhoneUnmasked: '+90 544 650 78 90',
    jobTitle: 'Kadıköy Göztepe - Ataşehir 3+1 Ev Taşıma (Asansörlü)',
    jobDescription:
      '8. kattan hidrolik asansörlü eşya indirme, mobilya montaj-demontajı ve sigortalı taşıma.',
    urgency: 'this_week',
    officialFloorFeeTRY: 18000,
    avgMarketRateTRY: 34000,
    createdAt: '2 gün önce',
    stage: 'in_progress',
    myOffer: {
      amountTRY: 32000,
      submittedAt: '2 gün önce 14:00',
      availabilityText: 'Cumartesi sabah 08:30 araç kapıda',
      warrantyMonths: 12,
      note: 'Tüm mobilyalar patpat naylonla paketlenecek, 10 koli ücretsiz hediye.',
      status: 'accepted',
    },
    clientNotes: [
      'Müşteri ile telefon görüşmesi yapıldı, taşıma tarihi 29 Kasım Cumartesi 08:30 olarak teyit edildi.',
    ],
  },

  // 5. TAMAMLANAN İŞ (Kadıköy - Çilingir)
  {
    id: 'crm-job-005',
    referenceCode: '#GB-TKLF-8490',
    professionId: 'cilingir-anahtar',
    professionTitle: 'Çilingir ve Kilit Servisi',
    categoryGroupTitle: 'Usta ve Zanaat',
    city: 'İstanbul',
    district: 'Kadıköy',
    customerNameMasked: 'Ayşe D.',
    customerPhoneMasked: '+90 536 *** ** 33',
    customerPhoneUnmasked: '+90 536 789 12 88',
    jobTitle: 'Çelik Kapı Kilit Göbeği Değişimi ve Yüksek Güvenlikli Tuzaklı Barel',
    jobDescription:
      'Yeni taşınılan dairenin çelik kapı kilit barelinin hırsıza karşı tuzaklı barel ile değişimi.',
    urgency: 'urgent',
    officialFloorFeeTRY: 1200,
    avgMarketRateTRY: 2400,
    createdAt: '1 hafta önce',
    stage: 'completed',
    myOffer: {
      amountTRY: 2200,
      submittedAt: '1 hafta önce',
      availabilityText: '20 dakikada adrese ulaşıldı',
      warrantyMonths: 24,
      note: 'Kale tuzaklı barel montajı yapıldı, 3 orijinal anahtar teslim edildi.',
      status: 'accepted',
    },
  },
];

const CRM_STORAGE_KEY = 'girisimbee_proposal_crm_jobs_v2';

class ProposalCrmStore {
  private jobs: ProposalCrmJob[] = [...INITIAL_CRM_JOBS];
  private isHydrated: boolean = false;

  constructor() {
    this.initFromStorage();
  }

  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  }

  private initFromStorage(): void {
    if (!this.isBrowser()) return;
    try {
      const stored = window.localStorage.getItem(CRM_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.jobs = parsed;
          this.isHydrated = true;
          return;
        }
      }
    } catch {
      // fallback to initial
    }
    this.jobs = JSON.parse(JSON.stringify(INITIAL_CRM_JOBS));
    this.isHydrated = true;
  }

  private persistAndNotify(): void {
    if (!this.isBrowser()) return;
    try {
      window.localStorage.setItem(CRM_STORAGE_KEY, JSON.stringify(this.jobs));
      window.dispatchEvent(
        new CustomEvent('girisimbee:crm-updated', {
          detail: {
            openLeadsCount: this.getCrmStats().openLeadsCount,
            jobsCount: this.jobs.length,
          },
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }

  public ensureHydrated(): void {
    if (!this.isHydrated && this.isBrowser()) {
      this.initFromStorage();
    }
  }

  resetToDefaults(): void {
    this.jobs = JSON.parse(JSON.stringify(INITIAL_CRM_JOBS));
    if (this.isBrowser()) {
      try {
        window.localStorage.removeItem(CRM_STORAGE_KEY);
        window.dispatchEvent(
          new CustomEvent('girisimbee:crm-updated', {
            detail: {
              openLeadsCount: this.getCrmStats().openLeadsCount,
              jobsCount: this.jobs.length,
            },
          })
        );
      } catch {
        // ignore
      }
    }
  }

  getAllJobs(): ProposalCrmJob[] {
    this.ensureHydrated();
    return [...this.jobs];
  }

  getJobsByStage(stage?: ProposalCrmStage | 'all'): ProposalCrmJob[] {
    this.ensureHydrated();
    if (!stage || stage === 'all') {
      return [...this.jobs];
    }
    return this.jobs.filter((j) => j.stage === stage);
  }

  getCrmStats(): ProposalCrmStats {
    this.ensureHydrated();
    const openLeads = this.jobs.filter((j) => j.stage === 'lead');
    const activeQuoted = this.jobs.filter((j) => j.stage === 'quoted');
    const wonProjects = this.jobs.filter((j) => j.stage === 'in_progress');
    const completed = this.jobs.filter((j) => j.stage === 'completed');

    const activeQuotedVolume = activeQuoted.reduce(
      (acc, j) => acc + (j.myOffer?.amountTRY || j.avgMarketRateTRY),
      0,
    );
    const wonVolume = wonProjects.reduce(
      (acc, j) => acc + (j.myOffer?.amountTRY || j.avgMarketRateTRY),
      0,
    );
    const completedVolume = completed.reduce(
      (acc, j) => acc + (j.myOffer?.amountTRY || j.avgMarketRateTRY),
      0,
    );

    const totalDecided = wonProjects.length + completed.length + this.jobs.filter((j) => j.stage === 'lost').length;
    const totalWon = wonProjects.length + completed.length;
    const winRate = totalDecided > 0 ? Math.round((totalWon / totalDecided) * 100) : 80;

    return {
      openLeadsCount: openLeads.length,
      activeQuotedCount: activeQuoted.length,
      activeQuotedVolumeTRY: activeQuotedVolume,
      wonProjectsCount: wonProjects.length,
      wonProjectsVolumeTRY: wonVolume,
      completedCount: completed.length,
      completedVolumeTRY: completedVolume,
      winRatePercent: winRate,
      ratingScore: 4.9,
    };
  }

  submitQuote(input: SubmitQuoteInput): { success: boolean; error?: string; job?: ProposalCrmJob } {
    this.ensureHydrated();
    const job = this.jobs.find((j) => j.id === input.jobId);
    if (!job) {
      return { success: false, error: 'Talep bulunamadı.' };
    }

    // YASAL TABAN DENETİMİ (GEMINI.md Değişmez Kuralı)
    if (input.amountTRY < job.officialFloorFeeTRY) {
      return {
        success: false,
        error: `Teklif tutarı yasal asgari tabanın (${job.officialFloorFeeTRY.toLocaleString('tr-TR')} ₺) altına inemez.`,
      };
    }

    job.myOffer = {
      amountTRY: input.amountTRY,
      submittedAt: 'Az önce',
      availabilityText: input.availabilityText,
      warrantyMonths: input.warrantyMonths,
      scopeTitle: input.scopeTitle,
      includedServices: input.includedServices,
      note: input.note,
      status: 'pending',
    };
    job.stage = 'quoted';

    this.persistAndNotify();

    return { success: true, job };
  }

  updateJobStage(jobId: string, newStage: ProposalCrmStage): boolean {
    this.ensureHydrated();
    const job = this.jobs.find((j) => j.id === jobId);
    if (!job) return false;
    job.stage = newStage;
    if (job.myOffer) {
      if (newStage === 'in_progress' || newStage === 'completed') {
        job.myOffer.status = 'accepted';
      } else if (newStage === 'lost') {
        job.myOffer.status = 'rejected';
      }
    }
    this.persistAndNotify();
    return true;
  }

  addClientNote(jobId: string, noteText: string): boolean {
    this.ensureHydrated();
    const job = this.jobs.find((j) => j.id === jobId);
    if (!job) return false;
    if (!job.clientNotes) job.clientNotes = [];
    job.clientNotes.push(noteText);
    this.persistAndNotify();
    return true;
  }

  createNewLead(newJobData: Partial<ProposalCrmJob>): ProposalCrmJob {
    this.ensureHydrated();
    const id = `crm-job-${Date.now()}`;
    const newJob: ProposalCrmJob = {
      id,
      referenceCode: `#GB-TKLF-${Math.floor(1000 + Math.random() * 9000)}`,
      professionId: newJobData.professionId || 'tesisatci',
      professionTitle: newJobData.professionTitle || 'Hizmet Talebi',
      categoryGroupTitle: newJobData.categoryGroupTitle || 'Genel Hizmet',
      city: newJobData.city || 'İstanbul',
      district: newJobData.district || 'Kadıköy',
      customerNameMasked: newJobData.customerNameMasked || 'Bölge Sakini',
      customerPhoneMasked: newJobData.customerPhoneMasked || '+90 53* *** ** **',
      customerPhoneUnmasked: newJobData.customerPhoneUnmasked || '+90 532 000 00 00',
      jobTitle: newJobData.jobTitle || 'Genel Hizmet Talebi',
      jobDescription: newJobData.jobDescription || '',
      urgency: newJobData.urgency || 'urgent',
      officialFloorFeeTRY: newJobData.officialFloorFeeTRY || 1000,
      avgMarketRateTRY: newJobData.avgMarketRateTRY || 3000,
      createdAt: 'Az önce',
      stage: 'lead',
    };

    this.jobs.unshift(newJob);
    this.persistAndNotify();
    return newJob;
  }

  generateCustomerWhatsAppUrl(job: ProposalCrmJob, merchantName: string = 'Girişimbee Esnafı'): string {
    const phone = (job.customerPhoneUnmasked || job.customerPhoneMasked).replace(/[^0-9]/g, '');
    const cleanPhone = phone.startsWith('90') ? phone : `90${phone.replace(/^0/, '')}`;
    
    const message = encodeURIComponent(
      `Merhaba ${job.customerNameMasked}, Girişimbee üzerinden oluşturduğunuz '${job.jobTitle}' (${job.referenceCode}) talebiniz için teklifimizi hazırladık. Detayları ve müsaitlik saatini netleştirmek isteriz.`
    );
    return `https://wa.me/${cleanPhone}?text=${message}`;
  }
}

// Global Singleton Instance
export const proposalCrmService = new ProposalCrmStore();
