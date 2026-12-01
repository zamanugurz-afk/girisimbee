'use client';

import React from 'react';
import Link from 'next/link';
import {
  X,
  Sparkles,
  Lock,
  Building2,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  UserCheck,
  Send,
  Handshake,
} from 'lucide-react';

export type MerchantAuthModalMode = 'publish' | 'request' | 'refer';

interface MerchantAuthRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: MerchantAuthModalMode;
  targetMerchantName?: string;
}

export function MerchantAuthRequiredModal({
  isOpen,
  onClose,
  mode = 'publish',
  targetMerchantName,
}: MerchantAuthRequiredModalProps) {
  if (!isOpen) return null;

  const contentMap = {
    publish: {
      badge: 'Üyelik Zorunludur',
      title: 'Esnaf Çemberine Kartvizit Bırakın',
      desc: 'Bölgenizdeki komşu esnaflarla dijital kartvizit tokuşturmak ve kendi kartvizitinizi yayınlamak için Girişimbee üyesi olmanız veya giriş yapmanız gerekmektedir.',
      icon: Lock,
      actionParam: 'leave-card',
    },
    request: {
      badge: 'Giriş Yapmanız Gerekiyor',
      title: targetMerchantName
        ? `${targetMerchantName} İşletmesine Kartvizit Bırakın`
        : 'Esnafa Kartvizit Bırakın ve İletişim Açın',
      desc: targetMerchantName
        ? `${targetMerchantName} ile karşılıklı kartvizit tokuşturmak, iletişim numaranızı açmak ve paslaşma başlatmak için önce üye girişi yapmalısınız.`
        : 'Komşu esnafla kartvizit tokuşturmak, iletişim numaranızı açmak ve paslaşma başlatmak için önce üye girişi yapmalısınız.',
      icon: Send,
      actionParam: 'request-card',
    },
    refer: {
      badge: 'Giriş Yapmanız Gerekiyor',
      title: targetMerchantName
        ? `${targetMerchantName} ile İletişime Geçin`
        : 'Esnafla İletişime Geçmek İçin Giriş Yapın',
      desc: targetMerchantName
        ? `${targetMerchantName} işletmesiyle doğrudan görüşmek, bireysel hizmet almak veya iş paslaşmak için Girişimbee hesabınıza giriş yapmalısınız.`
        : 'Bölgedeki esnaflarla doğrudan iletişime geçmek, bireysel hizmet almak veya iş paslaşmak için Girişimbee hesabınıza giriş yapmalısınız.',
      icon: Handshake,
      actionParam: 'contact-merchant',
    },
  }[mode];

  const IconComponent = contentMap.icon;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/45 dark:bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg rounded-[2rem] bg-white/95 dark:bg-zinc-900/95 border border-slate-200/90 dark:border-zinc-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.18)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] backdrop-blur-xl ring-1 ring-black/5 dark:ring-white/10 p-6 sm:p-8 space-y-6 overflow-hidden">
        
        {/* Kapat Butonu */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-5 top-5 h-8 w-8 rounded-full bg-slate-100/80 hover:bg-slate-200/90 dark:bg-zinc-800/80 dark:hover:bg-zinc-700 text-slate-400 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 flex items-center justify-center transition-all cursor-pointer z-20"
          title="Kapat"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Başlık & İkon */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 shadow-inner">
            <IconComponent className="w-6 h-6" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-800 dark:text-amber-300 text-[11px] font-black uppercase tracking-wider mb-1">
              <Sparkles className="w-3 h-3 text-amber-500" />
              {contentMap.badge}
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
              {contentMap.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1 leading-relaxed">
              {contentMap.desc}
            </p>
          </div>
        </div>

        {/* Güvence Maddeleri */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/80 space-y-2.5 text-xs">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <span className="text-slate-700 dark:text-zinc-300">
              <strong className="text-slate-900 dark:text-white">Bireysel veya Kurumsal:</strong> Şahıs esnafı, şirket veya serbest meslek fark etmeksizin tüm kayıtlı üyelerimiz ücretsiz kartvizit yayınlayabilir ve tokuşturabilir.
            </span>
          </div>

          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <span className="text-slate-700 dark:text-zinc-300">
              <strong className="text-slate-900 dark:text-white">Çift Taraflı Körleme Güvencesi:</strong> İletişim bilgileriniz ve telefon numaranız, karşılıklı onay anına dek reklamcılardan ve istenmeyen aramalardan gizlenir.
            </span>
          </div>

          <div className="flex items-start gap-2.5">
            <Building2 className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
            <span className="text-slate-700 dark:text-zinc-300">
              <strong className="text-slate-900 dark:text-white">Profilinizde Tam Kontrol:</strong> Yayınladığınız veya aldığınız kartvizitleri profilinizden dilediğiniz zaman yönetebilir, düzenleyebilir veya silebilirsiniz.
            </span>
          </div>
        </div>

        {/* Butonlar */}
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link
              href={`/giris?next=/referans&action=${contentMap.actionParam}`}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 text-xs sm:text-sm font-black transition-all shadow-md text-center"
            >
              <span>Giriş Yap</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href={`/kayit?next=/referans&action=${contentMap.actionParam}`}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-black transition-all shadow-md text-center"
            >
              <UserCheck className="w-4 h-4" />
              <span>Ücretsiz Kayıt Ol</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
export default MerchantAuthRequiredModal;
