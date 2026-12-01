'use client';

import React, { useState } from 'react';
import {
  X,
  Send,
  Sparkles,
  Building2,
  User,
  Phone,
  CheckCircle2,
  MessageSquare,
  ShieldCheck,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { MerchantCard } from '@/features/merchant-referral/types/merchant-referral.types';

interface LeaveCardToMerchantModalProps {
  isOpen: boolean;
  targetCard: MerchantCard | null;
  userCard: MerchantCard | null;
  onClose: () => void;
  onSubmit: (targetCardId: string, note: string) => void;
  onCreateCardClick?: () => void;
}

export function LeaveCardToMerchantModal({
  isOpen,
  targetCard,
  userCard,
  onClose,
  onSubmit,
  onCreateCardClick,
}: LeaveCardToMerchantModalProps) {
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen || !targetCard) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userCard) return;

    setIsSubmitting(true);

    setTimeout(() => {
      onSubmit(targetCard.id, note || 'Komşuluk ve iş paslaşması için kartvizitimi bırakıyorum.');
      setIsSubmitting(false);
      setIsSuccess(true);

      setTimeout(() => {
        setIsSuccess(false);
        setNote('');
        onClose();
      }, 1500);
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/45 dark:bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg rounded-[2rem] bg-white/95 dark:bg-zinc-900/95 border border-slate-200/90 dark:border-zinc-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.18)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] backdrop-blur-xl ring-1 ring-black/5 dark:ring-white/10 p-6 sm:p-7 overflow-hidden">
        
        {/* Kapat Butonu */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 h-8 w-8 rounded-full bg-slate-100/80 hover:bg-slate-200/90 dark:bg-zinc-800/80 dark:hover:bg-zinc-700 text-slate-400 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 flex items-center justify-center transition-all cursor-pointer z-20"
          title="Kapat"
        >
          <X className="w-4 h-4" />
        </button>

        {isSuccess ? (
          <div className="py-10 flex flex-col items-center justify-center text-center space-y-3 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="font-display text-2xl font-black text-slate-900 dark:text-white">
              Kartvizitiniz İletildi!
            </h3>
            <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-sm">
              <strong>{targetCard.businessName}</strong> yetkilisine bilginiz ve kartvizitiniz gönderildi. Karşı taraf kabul ettiğinde iletişim bilgileri açılacak ve profilinizdeki kartvizitler listesine eklenecektir.
            </p>
          </div>
        ) : (
          <div>
            {/* Başlık */}
            <div className="mb-5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Esnaf Tanışma ve Kartvizit Bırakma</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                İşletmeye Kartvizit Bırak
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1">
                Kartvizit sahibine bildirim gidecek; kabul ettiğinde karşılıklı iletişim bilgileriniz açılacak ve profilinizde listelenecektir.
              </p>
            </div>

            {/* Hedef Esnaf Özeti */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/90 dark:border-zinc-700/80 mb-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Kime Bırakılıyor?</span>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">{targetCard.businessName}</h4>
                <p className="text-xs text-slate-500 dark:text-zinc-400">{targetCard.ownerName} • {targetCard.profession}</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400">{targetCard.district}, {targetCard.city}</span>
              </div>
            </div>

            {/* Form veya Kart Oluşturma Uyarısı */}
            {userCard ? (
              <form onSubmit={handleSubmit} className="space-y-3.5 text-xs sm:text-sm">
                
                {/* Bırakılacak Kartvizitiniz */}
                <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-500/25 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-amber-900 dark:text-amber-300">
                    <span className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-amber-500" />
                      <span>Bırakılacak Kartvizitiniz (Aktif Profil)</span>
                    </span>
                    <span className="text-[10px] bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full font-black">
                      Yayında
                    </span>
                  </div>
                  <div className="text-xs text-slate-700 dark:text-zinc-300">
                    <div className="font-bold text-slate-900 dark:text-white text-sm">{userCard.businessName}</div>
                    <div className="text-[11px] text-slate-500">{userCard.ownerName} ({userCard.profession}) • {userCard.district}, {userCard.city}</div>
                  </div>
                </div>

                {/* Tanışma & Paslaşma Notu */}
                <div>
                  <label className="font-bold text-slate-800 dark:text-zinc-200 block mb-1 flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                    <span>Komşuluk / Paslaşma Notunuz (İsteğe Bağlı)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Örn: Hayırlı işler komşum, bölgedeki müşterilerimize karşılıklı birbirimizi önerelim ve iş paslaşalım."
                    className="w-full p-3 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs sm:text-sm resize-none"
                  />
                </div>

                {/* Bilgilendirme Notu */}
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400 text-[11px]">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Kartvizitiniz iletildiğinde karşı taraf onaylayana kadar kişisel cep numaraları çift taraflı körleme ile maskeli kalır.
                  </span>
                </div>

                {/* Gönder Butonu */}
                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Vazgeç
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-black transition-all shadow-md cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'İletiliyor...' : 'Kartvizitimi Bölge Esnafına Bırak'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-500/30 text-amber-900 dark:text-amber-200 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-xs sm:text-sm">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Önce Kendi Kartvizitinizi Oluşturmalısınız</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                    Komşu esnafla kartvizit tokuşturabilmek ve iş paslaşabilmek için sistemde yayınlanmış en az 1 işletme kartvizitinizin bulunması gerekir.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 text-xs font-bold text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Kapat
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      if (onCreateCardClick) onCreateCardClick();
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-black transition-all shadow-md cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Kendi Kartvizitimi Oluştur</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
export default LeaveCardToMerchantModal;
