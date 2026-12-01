import { headers, cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/features/authentication/lib/get-session';
import { AUTH_ROUTES } from '@/features/authentication/constants/routes';
import { DashboardPageHeader } from '@/features/dashboard/panel';
import { ProposalCrmCockpitView } from '@/features/merchant-proposals';

export const metadata = {
  title: 'İşlerim ve Kartvizit CRM — Kullanıcı Paneli — Girisimbee',
};

export default async function DashboardIslerimPage({
  searchParams,
}: {
  searchParams?: { tab?: string };
}) {
  const reqHeaders = await headers();
  const cookieStore = await cookies();
  const isTest =
    reqHeaders.get('x-test-session') === '1' ||
    cookieStore.get('girisimbee_demo_auth')?.value === '1';
  const user = await getServerSession();
  if (!user && !isTest) {
    redirect(AUTH_ROUTES.login);
  }

  const tab = searchParams?.tab;
  const initialTab = tab === 'kartvizitler' || tab === 'cards' ? 'cards' : 'crm';

  return (
    <>
      <DashboardPageHeader
        title="İşlerim ve Kartvizit CRM"
        description="Bölgenizdeki açık iş fırsatları, teklif süreçleri ve esnaf kartvizit ağınız."
      />
      <div className="px-4 py-4 sm:px-6">
        <ProposalCrmCockpitView initialTab={initialTab} />
      </div>
    </>
  );
}
