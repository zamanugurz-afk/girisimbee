export type ThemeAccent = 'emerald' | 'amber' | 'rose' | 'indigo' | 'teal' | 'purple' | 'sky' | 'blue';

export interface InsuranceSubProduct {
  id: string;
  title: string;
  description: string;
  tag?: string;
  topInsurers?: string[];
}

export interface InsuranceCategory {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  iconName: string;
  themeColor: ThemeAccent;
  activeCountText: string;
  subProducts: InsuranceSubProduct[];
  benefits: string[];
  href: string;
  isMainBento?: boolean; // 1. resimdeki 4 ana kutu
  isPopularPill?: boolean; // 2. resimdeki popüler butonlar
}

export interface PartnerCompany {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  marketShare: string;
  rating: number;
  reviewCount: number;
  phone: string;
  featuredProducts: string[];
  logoText: string;
  badge?: string;
  brandColor: string;
}

export interface QuoteRequestInput {
  category: string;
  subProduct?: string;
  fullName: string;
  phone: string;
  email?: string;
  identityNumber?: string;
  plateNumber?: string;
  city?: string;
  daskPolicyNo?: string;
  birthDate?: string;
  notes?: string;
}

export interface QuoteResponseResult {
  success: boolean;
  message: string;
  leadId?: string;
  estimatedOffersCount?: number;
}

export interface ProjectCardItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  category: 'architecture' | 'vercel' | 'supabase' | 'identity' | 'insurance';
  status: 'active' | 'production-ready' | 'configured';
  icon: string;
  description: string;
  accentColor: string;
  tags: string[];
  metrics?: { label: string; value: string }[];
  deliverables: string[];
}
