export type MerchantSectorCategory =
  | 'all'
  | 'automotive'
  | 'real-estate'
  | 'corporate-finance'
  | 'food-hospitality'
  | 'wedding-events'
  | 'pet-care'
  | 'craft-services'
  | 'health-beauty'
  | 'dijital-ai';

export interface MerchantSectorTab {
  id: MerchantSectorCategory;
  title: string;
  badge: string;
  iconName: string;
  description: string;
}

export interface MerchantCard {
  id: string;
  businessName: string;
  ownerName: string;
  ownerTitle: string;
  avatarUrl?: string;
  sectorCategory: MerchantSectorCategory;
  sectorTitle: string;
  profession: string;
  city: string;
  district: string;
  addressSummary?: string;
  addressFull?: string;
  latitude?: number;
  longitude?: number;
  phoneMasked: string;
  phoneUnmasked?: string;
  emailMasked?: string;
  emailUnmasked?: string;
  website?: string;
  whatsappAvailable: boolean;
  isVerified: boolean;
  verifiedYear: number;
  referralCount: number;
  rating: number;
  cardTheme: 'amber' | 'slate' | 'emerald' | 'indigo' | 'rose' | 'sky';
  
  // Esnaf Paslaşma Odakları
  servicesSummary: string; // "Ne yaparız?"
  targetReferrals: string; // "Bize hangi işleri paslayabilirsiniz?"
  symbioticPartners: string[]; // Doğal paslaştığı esnaflar (örn: Emlakçılar, Oto Galericiler)
  specialNeighborOffer?: string; // "Komşu Esnafa Özel İndirim / Jest"
  
  // Kartvizitlik ve Kabul durumu
  isInWallet?: boolean;
  isAccepted?: boolean; // Karşı tarafça veya kullanıcıca kabul edilince kişisel bilgiler açılır
}

export interface JobReferralInput {
  targetCardId: string;
  senderBusinessName: string;
  senderPhone: string;
  jobTitle: string; // Örn: "Daire Boya Badana İşi", "10 Araçlık Filo Mekanik Bakımı"
  jobDescription: string; // İşin kapsamı, detayları ve beklentiler
  estimatedBudget?: string; // Tahmini İş Hacmi / Bütçesi
  urgency?: 'normal' | 'urgent'; // Aciliyet derecesi
  locationNotice?: string; // Şehir / İlçe veya Bölge
}

// Geriye dönük uyumluluk (backward compatibility) için:
export type ReferralLeadInput = JobReferralInput;

export interface CreateCardInput {
  businessName: string;
  ownerName: string;
  ownerTitle: string;
  sectorCategory: MerchantSectorCategory;
  profession: string;
  city: string;
  district: string;
  servicesSummary: string;
  targetReferrals: string;
  specialNeighborOffer?: string;
  phone: string;
  email?: string;
  website?: string;
  addressFull?: string;
  latitude?: number;
  longitude?: number;
  cardTheme?: 'amber' | 'slate' | 'emerald' | 'indigo' | 'rose' | 'sky';
  // Yasal Rıza ve Güvenlik İzinleri
  consents?: {
    kvkkConsent: boolean;
    privacyMaskingProtocol: boolean;
    commercialElectronicMessageConsent: boolean;
    merchantTruthDeclaration: boolean;
    consentTimestamp: string;
  };
}

export interface IncomingCardRequest {
  id: string;
  senderCard: MerchantCard;
  note: string;
  createdAt: string;
}

export interface OutgoingCardRequest {
  id: string;
  targetCard: MerchantCard;
  note: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}
