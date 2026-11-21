import React from 'react';
import { redirect } from 'next/navigation';
// Modül şimdilik yayından kaldırıldı (ileride dönüştürülmek üzere kodları korundu)
// import { VentureBuilderWizard } from '@/components/girisimco/venture-builder/VentureBuilderWizard';

export const metadata = {
  title: 'Trend İş Fikirleri | Girisimbee',
  description: 'Girişim ve iş fikirleri kataloğu.',
};

export default function FikrimVarPage() {
  redirect('/trend-fikirler');
}

/*
Gelecekte yeniden kullanılmak üzere korunan orijinal arayüz:
export function FikrimVarOriginalView() {
  return (
    <div className="gc-header-offset min-w-0 overflow-x-hidden border-b border-[#EEF0F4] bg-[#FAFBFC] dark:border-border dark:bg-background">
      <div className="mx-auto min-w-0 max-w-[1240px] px-4 py-4 sm:py-6">
        <VentureBuilderWizard />
      </div>
    </div>
  );
}
*/
