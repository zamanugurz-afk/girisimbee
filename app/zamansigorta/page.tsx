import dynamic from 'next/dynamic';

const ZamanSigortaHomeView = dynamic(
  () => import('@/zamansigorta/components/home/ZamanSigortaHomeView'),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-white flex items-center justify-center text-slate-900">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold text-slate-700">ZMN Sigorta Yükleniyor...</span>
        </div>
      </div>
    ),
  },
);

export default function ZamanSigortaHomePage() {
  return <ZamanSigortaHomeView />;
}
