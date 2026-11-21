import { Suspense } from 'react';
import type { Metadata } from 'next';
import { RegisterForm } from '@/features/authentication/components/register-form';

export const metadata: Metadata = {
  title: 'Kayıt Ol — Girisimbee',
  description: 'Girişimbee ekosistemine katılın. Bireysel girişimci veya kurumsal firma hesabı oluşturarak ilan yayınlayın.',
};

function RegisterLoadingSkeleton() {
  return (
    <div className="mx-auto max-w-[1040px] px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-2xl text-center space-y-3">
        <div className="h-6 w-48 mx-auto animate-pulse rounded-full bg-slate-200 dark:bg-zinc-800" />
        <div className="h-10 w-80 mx-auto animate-pulse rounded-xl bg-slate-200 dark:bg-zinc-800" />
        <div className="h-4 w-96 mx-auto animate-pulse rounded bg-slate-100 dark:bg-zinc-800/60" />
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="h-96 animate-pulse rounded-[1.75rem] border border-slate-200 dark:border-zinc-800 bg-slate-100/60 dark:bg-zinc-900" />
        <div className="h-96 animate-pulse rounded-[1.75rem] border border-slate-200 dark:border-zinc-800 bg-slate-100/60 dark:bg-zinc-900" />
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <main className="w-full py-1 sm:py-2 flex flex-col justify-center my-auto">
      <Suspense fallback={<RegisterLoadingSkeleton />}>
        <RegisterForm />
      </Suspense>
    </main>
  );
}
