import { Suspense } from 'react';
import { AdminTrendIdeasView } from '@/features/admin/panel/views/AdminTrendIdeasView';

export const metadata = {
  title: 'Trend İş Fikirleri Yönetimi — GirisimBee Admin',
};

export default function AdminTrendIdeasPage() {
  return (
    <Suspense
      fallback={
        <div className="px-5 py-6 text-sm text-muted-foreground lg:px-8">
          Trend fikirler paneli yükleniyor…
        </div>
      }
    >
      <AdminTrendIdeasView />
    </Suspense>
  );
}
