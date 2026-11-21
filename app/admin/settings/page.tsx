import { Suspense } from 'react';
import { AdminSettingsView } from '@/features/admin/panel/views/AdminSettingsView';

export const metadata = { title: 'Ayarlar — Yönetim' };

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<div className="px-5 py-6 text-sm text-muted-foreground lg:px-8">Yükleniyor…</div>}>
      <AdminSettingsView />
    </Suspense>
  );
}
