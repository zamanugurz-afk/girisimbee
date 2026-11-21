'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Phone, User, ShieldCheck, CheckCircle2, Lock, Sparkles, Clock } from 'lucide-react';

interface CallbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultBranch?: string;
}

export function CallbackModal({ isOpen, onClose, defaultBranch = 'kasko' }: CallbackModalProps) {
  const [mounted, setMounted] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedBranch, setSelectedBranch] = useState(defaultBranch);
  const [kvkkConsent, setKvkkConsent] = useState(true);
  const [marketingConsent, setMarketingConsent] = useState(true);
  const [showKvkkDetails, setShowKvkkDetails] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  const branches = [
    { id: 'kasko', name: 'Kasko' },
    { id: 'trafik', name: 'Trafik' },
    { id: 'tss', name: 'Tamamlayıcı Sağlık' },
    { id: 'oss', name: 'Özel Sağlık' },
    { id: 'dask', name: 'DASK' },
    { id: 'konut', name: 'Konut' },
    { id: 'bes', name: 'BES' },
    { id: 'diger', name: 'Diğer' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim()) {
      setErrorMsg('Lütfen adınızı ve soyadınızı giriniz.');
      return;
    }

    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Lütfen geçerli bir telefon numarası giriniz (05XX XXX XX XX).');
      return;
    }

    if (!kvkkConsent) {
      setErrorMsg('Devam etmek için KVKK Aydınlatma Metni onayını işaretlemelisiniz.');
      return;
    }

    setIsSubmitting(true);

    // Simüle edilmiş hızlı lead kaydı
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 800);
  };

  const handleResetAndClose = () => {
    setIsSuccess(false);
    setErrorMsg('');
    onClose();
  };

  return createPortal(
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* ÜST BAŞLIK BARI */}
        <div className="px-6 py-5 bg-gradient-to-r from-blue-600 via-blue-600 to-sky-600 text-white relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center shadow-inner">
                <Phone className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight leading-snug">
                  En Uygun Teklif İçin Sizi Arayalım
                </h3>
                <p className="text-xs text-blue-100 font-medium">
                  20+ Sigorta Şirketini Karşılaştıralım
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetAndClose}
              className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors"
              aria-label="Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* İÇERİK ALANI */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {isSuccess ? (
            /* BAŞARILI BİLDİRİMİ */
            <div className="py-8 flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 animate-in zoom-in duration-300">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              
              <h4 className="text-xl font-black text-slate-900 tracking-tight">
                Talebiniz Başarıyla Alındı!
              </h4>
              
              <p className="text-sm text-slate-600 font-medium max-w-sm mt-2 leading-relaxed">
                Sayın <strong className="text-slate-900">{fullName}</strong>, uzman sigorta danışmanımız en uygun teklifleri hazırlamak üzere <strong className="text-blue-600">{phone}</strong> numaranızdan 3 dakika içinde sizi arayacaktır.
              </p>

              <div className="mt-6 flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-4 py-2 rounded-full border border-emerald-200">
                <Clock className="w-4 h-4" />
                <span>Ortalama Yanıt Süresi: 3 Dakika</span>
              </div>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="mt-8 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-full shadow-lg shadow-blue-500/30 transition-all cursor-pointer"
              >
                Tamam
              </button>
            </div>
          ) : (
            /* İLETİŞİM & KVKK FORMU */
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                  {errorMsg}
                </div>
              )}

              {/* 1. Ad Soyad */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Adınız ve Soyadınız <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Örn: Ahmet Yılmaz"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-slate-900"
                  />
                </div>
              </div>

              {/* 2. Telefon Numarası */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Telefon Numaranız <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05XX XXX XX XX"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-medium text-slate-900"
                  />
                </div>
              </div>

              {/* 3. İlgilendiğiniz Sigorta Branşı */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  İlgilendiğiniz Sigorta Branşı
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {branches.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBranch(b.id)}
                      className={`py-1.5 px-1 text-center text-[11px] font-bold rounded-lg border transition-all cursor-pointer ${
                        selectedBranch === b.id
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {b.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. KVKK VE YASAL ONAY KUTULARI */}
              <div className="pt-2 pb-1 space-y-2.5 border-t border-slate-100">
                {/* Zorunlu KVKK Aydınlatma Metni Onayı */}
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    id="kvkk-checkbox"
                    checked={kvkkConsent}
                    onChange={(e) => setKvkkConsent(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer shrink-0"
                  />
                  <label htmlFor="kvkk-checkbox" className="text-[11px] text-slate-600 leading-tight select-none cursor-pointer">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setShowKvkkDetails(true);
                      }}
                      className="text-blue-600 underline font-bold hover:text-blue-800 inline-block mr-1"
                    >
                      KVKK Aydınlatma Metni
                    </button>
                    &apos;ni okudum. Kişisel verilerimin en uygun sigorta teklifinin hazırlanması ve tarafıma sunulması amacıyla işlenmesine onay veriyorum. <span className="text-rose-500 font-bold">*</span>
                  </label>
                </div>

                {/* Ticari İleti / Arama İzni */}
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    id="marketing-checkbox"
                    checked={marketingConsent}
                    onChange={(e) => setMarketingConsent(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer shrink-0"
                  />
                  <label htmlFor="marketing-checkbox" className="text-[11px] text-slate-600 leading-tight select-none cursor-pointer">
                    Avantajlı teklifler, indirimler ve poliçe bilgilendirmeleri için telefon ve SMS ile aranmayı kabul ediyorum.
                  </label>
                </div>
              </div>

              {/* GÖNDER BUTONU */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-600 via-blue-600 to-sky-600 hover:from-blue-700 hover:to-blue-600 text-white font-black text-base rounded-2xl shadow-xl shadow-blue-500/30 hover:shadow-2xl hover:shadow-blue-500/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span>Talebiniz İletiliyor...</span>
                ) : (
                  <>
                    <Phone className="w-4 h-4 fill-white" />
                    <span>En Uygun Teklif İçin Sizi Arayalım</span>
                  </>
                )}
              </button>

              {/* ALT GÜVENLİK ROZETLERİ */}
              <div className="pt-2 flex items-center justify-between text-[10px] font-semibold text-slate-500 border-t border-slate-100">
                <span className="flex items-center gap-1">
                  <Lock className="w-3 h-3 text-emerald-600" />
                  256-Bit SSL Şifreli Güvenlik
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-blue-600" />
                  SEDDK Lisanslı Sigorta Güvencesi
                </span>
              </div>

            </form>
          )}
        </div>

        {/* KVKK AYDINLATMA METNİ DETAY MODAL / ÇEKMECESİ */}
        {showKvkkDetails && (
          <div className="absolute inset-0 z-50 bg-white flex flex-col p-6 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <h4 className="text-sm font-black text-slate-900">KVKK Aydınlatma Metni</h4>
              </div>
              <button
                type="button"
                onClick={() => setShowKvkkDetails(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto py-3 text-xs text-slate-600 space-y-2.5 leading-relaxed">
              <p>
                <strong>6698 Sayılı Kişisel Verilerin Korunması Kanunu (KVKK) Kapsamında Bilgilendirme:</strong>
              </p>
              <p>
                Zaman Sigorta Aracılık Hizmetleri Ltd. Şti. (&quot;Şirket&quot;) olarak, siz değerli müşterilerimizin kişisel verilerinin güvenliğine ve gizliliğine azami önem vermekteyiz.
              </p>
              <p>
                <strong>1. Veri Sorumlusu:</strong> Kişisel verileriniz veri sorumlusu sıfatıyla Şirketimiz tarafından işlenmektedir.
              </p>
              <p>
                <strong>2. İşleme Amacı:</strong> Form aracılığıyla paylaştığınız ad, soyad ve telefon numaranız; tarafınıza en uygun sigorta tekliflerinin hazırlanması, karşılaştırılması, yetkili sigorta danışmanlarımız tarafından telefon veya SMS ile iletişime geçilmesi amacıyla işlenir.
              </p>
              <p>
                <strong>3. Veri Aktarımı:</strong> Verileriniz yalnızca teklif alınacak anlaşmalı sigorta şirketleri ve mevzuat gereği yetkili kamu kurumları ile paylaşılabilir.
              </p>
              <p>
                <strong>4. Haklarınız:</strong> KVKK&apos;nın 11. maddesi uyarınca dilediğiniz zaman kişisel verilerinizin silinmesini, düzeltilmesini veya işlenip işlenmediğini öğrenmeyi talep edebilirsiniz.
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowKvkkDetails(false)}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
              >
                Okudum, Anladım
              </button>
            </div>
          </div>
        )}

      </div>
    </div>,
    document.body
  );
}
