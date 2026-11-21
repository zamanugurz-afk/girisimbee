import dynamic from 'next/dynamic';

const ModernZmnAdminView = dynamic(
  () => import('@/zamansigorta/components/admin/ModernZmnAdminView'),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold">ZMN Yönetim Paneli Yükleniyor...</span>
        </div>
      </div>
    ),
  },
);

export default function ZamanSigortaAdminPage() {
  return <ModernZmnAdminView />;
}
