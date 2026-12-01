'use client';

import React, { useState } from 'react';
import {
  X,
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Globe,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { MerchantCard, JobReferralInput } from '@/features/merchant-referral/types/merchant-referral.types';

interface DirectContactModalProps {
  card: MerchantCard | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmitMessage?: (lead: JobReferralInput) => void;
}

export function DirectContactModal({
  card,
  isOpen,
  onClose,
  onSubmitMessage,
}: DirectContactModalProps) {
  const [message, setMessage] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [isSent, setIsSent] = useState(false);

  if (!isOpen || !card) return null;

  const phone = card.phoneUnmasked || card.phoneMasked || '0532 543 21 09';
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const email = card.emailUnmasked || card.emailMasked || `iletisim@${card.businessName.split(' ')[0].toLowerCase()}.com`;
  const website = card.website || `www.${card.businessName.split(' ')[0].toLowerCase()}.com.tr`;
  const address = card.addressFull || `${card.district}, ${card.city}`;

  const whatsappMessage = encodeURIComponent(
    `Merhaba ${card.ownerName}, Girişimbee Referansım üzerinden (${card.businessName}) kartvizitinize ulaştım. Hizmetleriniz ve iş birliği hakkında görüşmek istiyorum.`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmitMessage) {
      onSubmitMessage({
        targetCardId: card.id,
        senderBusinessName: senderName || 'Girişimbee Kullanıcısı',
        senderPhone: senderPhone || phone,
        jobTitle: jobTitle || 'İş Birliği ve Hizmet Talebi',
        jobDescription: message || 'Girişimbee Referansım üzerinden doğrudan iletişim talebi.',
        urgency: 'normal',
      });
    }
    setIsSent(true);
    setTimeout(() => {
      setIsSent(false);
      setMessage('');
      setJobTitle('');
      onClose();
    }, 1600);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/45 dark:bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg rounded-[2rem] bg-white/95 dark:bg-zinc-900/95 border border-slate-200/90 dark:border-zinc-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.18)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] backdrop-blur-xl ring-1 ring-black/5 dark:ring-white/10 p-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-zinc-800">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 rounded-full mb-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Açık İletişim Kartı</span>
            </span>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              {card.businessName}
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {card.ownerName} • {card.ownerTitle || card.profession}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-slate-100/80 hover:bg-slate-200/90 dark:bg-zinc-800/80 dark:hover:bg-zinc-700 text-slate-400 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        {isSent ? (
          <div className="py-10 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              Talebiniz Esnafa İletildi!
            </h4>
            <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-xs mx-auto">
              {card.businessName} yetkilisi {card.ownerName} en kısa sürede sizinle iletişime geçecektir.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Hızlı Butonlar */}
            <div className="grid grid-cols-1 gap-2.5">
              <a
                href={`tel:${cleanPhone}`}
                className="w-full flex items-center justify-center gap-2.5 p-3 sm:py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-98 whitespace-nowrap cursor-pointer"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap font-bold">Hemen Ara: {phone}</span>
              </a>

              <a
                href={`https://wa.me/${cleanPhone.startsWith('90') ? cleanPhone : '90' + cleanPhone.replace(/^0/, '')}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2.5 p-3 sm:py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-98 whitespace-nowrap cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="whitespace-nowrap font-bold">WhatsApp'tan Yaz</span>
              </a>
            </div>

            {/* İletişim Detayları Bilgi Kutusu */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200/80 dark:border-zinc-700/80 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-700 dark:text-zinc-300">
                <Mail className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                <a href={`mailto:${email}`} className="font-semibold hover:underline truncate">
                  {email}
                </a>
              </div>
              <div className="flex items-center gap-2 text-slate-700 dark:text-zinc-300">
                <Globe className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="font-semibold truncate">{website}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700 dark:text-zinc-300">
                <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span className="truncate">{address}</span>
              </div>
            </div>

            {/* Platform İçi Hızlı Mesaj / Talep Formu */}
            <form onSubmit={handleSubmit} className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-700 dark:text-zinc-300">
                  Platform Üzerinden Mesaj veya İş Teklifi İletin
                </label>
                <span className="text-[10px] text-muted-foreground">İsteğe Bağlı</span>
              </div>
              <input
                type="text"
                placeholder="Konu / Hizmet Talebi (Örn: Dükkan Sigortası, Tadilat İşi)"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800/80 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              />
              <textarea
                rows={2}
                placeholder="Mesajınızı veya talebinizi yazın..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800/80 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              />
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-zinc-800 dark:hover:bg-zinc-700 font-bold text-xs transition-all active:scale-98 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-amber-400" />
                <span>Mesajı Gönder</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
