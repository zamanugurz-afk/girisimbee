import { Suspense } from 'react';
import { AdminRadarView } from '@/features/admin/panel/views/AdminRadarView';

export const metadata = {
  title: 'Girişim İş Radarı ve Lokasyon — GirisimBee Admin',
};

export default function AdminRadarPage() {
  return (
    <Suspense
      fallback={
        <div className="px-5 py-6 text-sm text-muted-foreground lg:px-8">
          Radar yönetim paneli yükleniyor…
        </div>
      }
    >
      <AdminRadarView />
    </Suspense>
  );
}
