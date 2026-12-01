import { Suspense } from 'react';
import { AdminCalculationsView } from '@/features/admin/panel/views/AdminCalculationsView';

export const metadata = {
  title: 'Hesaplamalar ve Merkezi Veri Motoru — GirisimBee Admin',
  description: 'Girişimbee platformunda yer alan tüm hesaplama ve harita motorlarının resmi veri kaynakları, matematiksel formülleri ve aylık senkronizasyon raporu.',
};

export default function AdminCalculationsPage() {
  return (
    <Suspense
      fallback={
        <div className="px-5 py-6 text-sm text-muted-foreground lg:px-8">
          Hesaplamalar ve merkezi veri motoru raporu yükleniyor…
        </div>
      }
    >
      <AdminCalculationsView />
    </Suspense>
  );
}
