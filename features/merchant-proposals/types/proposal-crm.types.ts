export type ProposalCrmStage =
  | 'lead'        // Yeni Gelen Açık Talep / Fırsat (Henüz fiyat verilmedi)
  | 'quoted'      // Teklif Verildi (Müşteri değerlendiriyor)
  | 'in_progress' // Kazanıldı & Devam Eden İş (Müşteri kabul etti, hizmet veriliyor)
  | 'completed'   // Tamamlandı & Tahsil Edildi (İş bitti, puanlandı)
  | 'lost';       // Reddedildi / Başka Usta Seçildi / İptal

export interface ProposalMyOffer {
  amountTRY: number;
  submittedAt: string;
  availabilityText: string;
  warrantyMonths: number;
  scopeTitle?: string;
  includedServices?: string[];
  note?: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface ProposalCrmJob {
  id: string;
  referenceCode: string; // Örn: #GB-TKLF-8921
  professionId: string;  // Örn: avukat, tesisatci, mali-musavir
  professionTitle: string;
  categoryGroupTitle: string;
  city: string;
  district: string;
  customerNameMasked: string;
  customerPhoneMasked: string;
  customerName?: string;
  maskedPhone?: string;
  customerPhoneUnmasked?: string;
  jobTitle: string;
  jobDescription: string;
  urgency: 'urgent' | 'this_week' | 'flexible';
  officialFloorFeeTRY: number;
  avgMarketRateTRY: number;
  createdAt: string;
  stage: ProposalCrmStage;
  myOffer?: ProposalMyOffer;
  clientNotes?: string[];
}

export interface ProposalCrmStats {
  openLeadsCount: number;      // Yeni Açık Fırsatlar
  activeQuotedCount: number;   // Teklif Verilenler Adedi
  activeQuotedVolumeTRY: number; // Teklif Edilen Bekleyen Hacim
  wonProjectsCount: number;    // Kazanılan & Devam Eden
  wonProjectsVolumeTRY: number;
  completedCount: number;      // Tamamlanan
  completedVolumeTRY: number;
  winRatePercent: number;      // Başarı / Kazanma Oranı (%)
  ratingScore: number;         // 4.9/5
}

export interface SubmitQuoteInput {
  jobId: string;
  amountTRY: number;
  availabilityText: string;
  warrantyMonths: number;
  scopeTitle?: string;
  includedServices?: string[];
  note?: string;
}
