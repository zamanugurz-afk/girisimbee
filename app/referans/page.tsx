import type { Metadata } from 'next';
import { MerchantReferansBrowseView } from '@/features/merchant-referral/components/MerchantReferansBrowseView';

export const metadata: Metadata = {
  title: 'Kartvizitleri İncele — Girişimbee Referans',
  description:
    'Bölgenizdeki esnaf ve işletmecilerin dijital kartvizitlerini inceleyin, profilinize uygun komşularla kartvizit tokuşturup iş paslaşın.',
};

export default function ReferansPage() {
  return <MerchantReferansBrowseView />;
}
