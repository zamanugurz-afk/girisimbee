'use client';

import React, { useState } from 'react';
import {
  X,
  Send,
  Building2,
  Phone,
  Briefcase,
  DollarSign,
  Gift,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Clock,
  MapPin,
  AlertCircle,
} from 'lucide-react';
import {
  MerchantCard,
  JobReferralInput,
} from '@/features/merchant-referral/types/merchant-referral.types';

interface ReferWorkModalProps {
  card: MerchantCard | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (lead: JobReferralInput) => void;
}

const QUICK_JOB_TEMPLATES = [
  '🎨 Boya Badana ve Alçıpan İşi',
  '🚗 Filo Mekanik Bakımı ve Onarım',
  '⚡ Elektrik ve Tesisat Kurulumu',
  '📦 Ev / Ofis Taşıma İşi',
  '⚖️ Şirket Kuruluşu ve Danışmanlık',
  '🔑 Kilit Değişimi ve Güvenlik Sistemi',
];

export function ReferWorkModal({
  card,
  isOpen,
  onClose,
  onSubmit,
}: ReferWorkModalProps) {
  const [formData, setFormData] = useState({
    senderBusinessName: '',
    senderPhone: '',
    jobTitle: '',
    jobDescription: '',
    estimatedBudget: '',
    urgency: 'normal' as 'normal' | 'urgent',
    locationNotice: '',
  });

  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen || !card) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.jobTitle.trim() || !formData.jobDescription.trim()) return;

    onSubmit({
      targetCardId: card.id,
      senderBusinessName: formData.senderBusinessName.trim() || 'Komşu Esnaf',
      senderPhone: formData.senderPhone.trim() || 'İşletme Kartviziti Kayıtlı',
      jobTitle: formData.jobTitle.trim(),
      jobDescription: formData.jobDescription.trim(),
      estimatedBudget: formData.estimatedBudget.trim() || undefined,
      urgency: formData.urgency,
      locationNotice: formData.locationNotice.trim() || `${card.district}, ${card.city}`,
    });

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-slate-950/45 dark:bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-[2rem] bg-white/95 dark:bg-zinc-900/95 border border-slate-200/90 dark:border-zinc-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.18)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] backdrop-blur-xl ring-1 ring-black/5 dark:ring-white/10 p-5 sm:p-6 text-slate-900 dark:text-white">
        
        {/* Kapat Butonu */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 h-8 w-8 rounded-full bg-slate-100/80 hover:bg-slate-200/90 dark:bg-zinc-800/80 dark:hover:bg-zinc-700 text-slate-400 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 flex items-center justify-center transition-all cursor-pointer z-20"
          aria-label="Kapat"
        >
          <X className="w-4 h-4" />
        </button>

        {isSuccess ? (
          <div className="py-10 flex flex-col items-center justify-center text-center space-y-4 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="font-display text-2xl font-black text-slate-900 dark:text-white">
              İş Başarıyla Paslandı! 🤝
            </h3>
            <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-md leading-relaxed">
              İş detayları <strong className="text-slate-900 dark:text-white">{card.ownerName}</strong> ({card.businessName}) tarafına güvenli bildirim olarak iletildi. Komşunuz işin koordinasyonu için doğrudan sizinle irtibata geçecektir.
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300 font-bold bg-amber-500/15 border border-amber-500/30 px-3.5 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>+1 Esnaf Lonca Puanı Kazandınız</span>
            </div>
          </div>
        ) : (
          <div>
            {/* Modal Başlığı */}
            <div className="mb-4 pr-8">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Esnaflar Arası B2B İş Paslama</span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Komşu Esnafa İş Pasla
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                Kendi uzmanlığınız dışındaki veya yoğunluk nedeniyle alamadığınız bir işi güvenilir meslektaşınıza paslayın; esnaf dayanışmasıyla birlikte kazanın.
              </p>
            </div>

            {/* Hedef Esnaf Kartı Özeti */}
            <div className="mb-3.5 p-3 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/80 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block">
                  İş Paslanacak Esnaf
                </span>
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                  {card.businessName}
                </h4>
                <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                  {card.ownerName} • {card.profession} ({card.district}, {card.city})
                </p>
              </div>

              {card.specialNeighborOffer && (
                <div className="shrink-0 text-right">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                    <Gift className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Komşu Jesti Var</span>
                  </span>
                </div>
              )}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3 text-xs sm:text-sm">
              
              {/* Gönderen Esnaf Bilgisi (2 Sütun) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-800 dark:text-zinc-200 block mb-1">
                    İşletme / Yetkili Adınız (İşi Paslayan)
                  </label>
                  <input
                    type="text"
                    placeholder="Örn: Öztürk Emlak (Ali Bey)"
                    value={formData.senderBusinessName}
                    onChange={(e) => setFormData({ ...formData, senderBusinessName: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-800 dark:text-zinc-200 block mb-1">
                    İletişim Numaranız
                  </label>
                  <input
                    type="text"
                    placeholder="0532 ••• •• ••"
                    value={formData.senderPhone}
                    onChange={(e) => setFormData({ ...formData, senderPhone: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs"
                  />
                </div>
              </div>

              {/* İş / Proje Başlığı */}
              <div>
                <label className="font-bold text-slate-800 dark:text-zinc-200 block mb-1">
                  Paslanacak İş / Proje Başlığı <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Örn: 3+1 Daire Komple Boya Badana ve Alçıpan İşi"
                    value={formData.jobTitle}
                    onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800 text-slate-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs sm:text-sm"
                  />
                </div>
                {/* Hızlı Şablonlar */}
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Hızlı Başlıklar:</span>
                  {QUICK_JOB_TEMPLATES.map((tmpl) => (
                    <button
                      key={tmpl}
                      type="button"
                      onClick={() => setFormData({ ...formData, jobTitle: tmpl })}
                      className="px-2 py-0.5 rounded-lg text-[10.5px] font-medium bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 hover:bg-amber-500/10 hover:text-amber-600 transition-colors cursor-pointer"
                    >
                      {tmpl}
                    </button>
                  ))}
                </div>
              </div>

              {/* İş Kapsamı ve Beklentiler */}
              <div>
                <label className="font-bold text-slate-800 dark:text-zinc-200 block mb-1">
                  İşin Kapsamı, Detayları ve Beklentiler <span className="text-amber-500">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="İşin nerede olduğu, neleri kapsadığı, varsa özel malzeme veya zamanlama beklentileri..."
                  value={formData.jobDescription}
                  onChange={(e) => setFormData({ ...formData, jobDescription: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs sm:text-sm leading-relaxed"
                />
              </div>

              {/* Bütçe, Aciliyet ve Lokasyon */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="font-bold text-slate-800 dark:text-zinc-200 block mb-1">
                    Tahmini Bütçe (Opsiyonel)
                  </label>
                  <div className="relative">
                    <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="₺20.000 - ₺35.000"
                      value={formData.estimatedBudget}
                      onChange={(e) => setFormData({ ...formData, estimatedBudget: e.target.value })}
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-800 dark:text-zinc-200 block mb-1">
                    Aciliyet Durumu
                  </label>
                  <select
                    value={formData.urgency}
                    onChange={(e) => setFormData({ ...formData, urgency: e.target.value as 'normal' | 'urgent' })}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs"
                  >
                    <option value="normal">🟢 Normal Zamanlı</option>
                    <option value="urgent">🔥 Acil İş (24-48 Saat)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-800 dark:text-zinc-200 block mb-1">
                    İş Lokasyonu (Opsiyonel)
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Örn: Moda / Kadıköy"
                      value={formData.locationNotice}
                      onChange={(e) => setFormData({ ...formData, locationNotice: e.target.value })}
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50/50 dark:bg-zinc-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Güvenlik & KVKK Bilgilendirme Kutusu (MÜŞTERİ VERİSİ ALINMAZ) */}
              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-950 dark:text-emerald-200 text-[11px] leading-snug">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  <strong>KVKK ve Gizlilik Güvencesi:</strong> Üçüncü şahıs (müşteri) kişisel verisi toplanmaz ve aktarılmaz. Komşunuz işin koordinasyonu için doğrudan sizinle iletişim kurar.
                </span>
              </div>

              {/* Butonlar */}
              <div className="pt-1 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-slate-600 dark:text-zinc-400 font-bold hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer text-xs sm:text-sm"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer text-xs sm:text-sm"
                >
                  <Send className="w-4 h-4" />
                  <span>İşi Komşuya Pasla</span>
                </button>
              </div>

            </form>
          </div>
        )}

      </div>
    </div>
  );
}

export default ReferWorkModal;
