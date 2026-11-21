import type { Metadata } from 'next';
import { IntentGateway } from '@/features/categories';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Girişimbee — Türkiye'nin Girişim, Yatırım ve İş Platformu",
  description: 'Yatırımcılar, girişimciler, iş arayanlar ve işverenleri tek çatı altında buluşturan yeni nesil ekosistem.',
};

export default function HomePage() {
  return (
    <main>
      <IntentGateway />
    </main>
  );
}
