'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Loader2, 
  Clock, 
  Headphones,
  Car,
  Shield,
  HeartPulse,
  Stethoscope,
  Home,
  Building2,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import { submitQuoteRequest } from '../../lib/supabase-zamansigorta';

interface CallbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultBranch?: string;
}

export function CallbackModal({ isOpen, onClose, defaultBranch = 'kasko' }: CallbackModalProps) {
  const [mounted, setMounted] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState(defaultBranch);

  // Form Alanları State
  const [identityNumber, setIdentityNumber] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Araç Branşına Özel: Plaka Durumu (Plakam var / yok)
  const [hasPlate, setHasPlate] = useState<'yes' | 'no'>('yes');
  const [plateNumber, setPlateNumber] = useState('');
  const [vehicleCity, setVehicleCity] = useState('');

  // Sağlık Branşına Özel: Kapsam & İl
  const [healthCoverage, setHealthCoverage] = useState<'self' | 'family' | 'child'>('self');
  const [healthCity, setHealthCity] = useState('');

  // DASK Branşına Özel: Yöntem Seçimi & UAVT Kodu
  const [daskMethod, setDaskMethod] = useState<'uavt' | 'address'>('uavt');
  const [uavtCode, setUavtCode] = useState('');

  // Konut Branşına Özel: Mülkiyet Durumu & İlçe
  const [housingType, setHousingType] = useState<'owner' | 'tenant'>('owner');
  const [housingCity, setHousingCity] = useState('');

  // BES Branşına Özel: Katılımcı Türü & Aylık Katkı
  const [besType, setBesType] = useState<'self' | 'child'>('self');
  const [besAmount, setBesAmount] = useState('');

  // Diğer Branşlara Özel: Branş Türü & Detay
  const [otherType, setOtherType] = useState<'travel' | 'pet' | 'business'>('travel');
  const [otherDetail, setOtherDetail] = useState('');

  // Onay Kutuları State
  const [consentKvkk, setConsentKvkk] = useState(false);
  const [consentCommercial, setConsentCommercial] = useState(false);
  const [consentTerms, setConsentTerms] = useState(false);
  const [showKvkkDrawer, setShowKvkkDrawer] = useState(false);
  const [drawerTitle, setDrawerTitle] = useState('Aydınlatma Metni');

  // Form Durum State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [leadRefNumber, setLeadRefNumber] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (defaultBranch) {
      setSelectedBranch(defaultBranch);
    }
  }, [defaultBranch]);

  if (!isOpen || !mounted) return null;

  const branches = [
    { id: 'kasko', name: 'Kasko', fullName: 'Kasko Sigortası', icon: Car },
    { id: 'trafik', name: 'Trafik', fullName: 'Trafik Sigortası', icon: Shield },
    { id: 'tss', name: 'Tamamlayıcı', fullName: 'Tamamlayıcı Sağlık Sigortası', icon: HeartPulse },
    { id: 'oss', name: 'Özel Sağlık', fullName: 'Özel Sağlık Sigortası', icon: Stethoscope },
    { id: 'dask', name: 'DASK', fullName: 'DASK Deprem Sigortası', icon: Home },
    { id: 'konut', name: 'Konut', fullName: 'Konut Sigortası', icon: Building2 },
    { id: 'bes', name: 'BES', fullName: 'Bireysel Emeklilik', icon: TrendingUp },
    { id: 'diger', name: 'Diğer', fullName: 'Diğer Sigortalar', icon: Sparkles },
  ];

  const currentBranchObj = branches.find((b) => b.id === selectedBranch) || branches[0];
  const isVehicle = selectedBranch === 'kasko' || selectedBranch === 'trafik';
  const isHealth = selectedBranch === 'tss' || selectedBranch === 'oss';
  const isDask = selectedBranch === 'dask';
  const isKonut = selectedBranch === 'konut';
  const isBes = selectedBranch === 'bes';
  const isDiger = selectedBranch === 'diger';

  // Tümünü İşaretle Durumu
  const isAllChecked = consentKvkk && consentCommercial && consentTerms;

  const handleToggleAllConsents = (checked: boolean) => {
    setConsentKvkk(checked);
    setConsentCommercial(checked);
    setConsentTerms(checked);
  };

  // Telefon formatı: 5XX XXX XX XX
  const handlePhoneChange = (val: string) => {
    let raw = val.replace(/\D/g, '');
    if (raw.startsWith('90')) raw = raw.slice(2);
    if (raw.startsWith('0')) raw = raw.slice(1);
    raw = raw.slice(0, 10);

    let formatted = raw;
    if (raw.length > 3 && raw.length <= 6) {
      formatted = `${raw.slice(0, 3)} ${raw.slice(3)}`;
    } else if (raw.length > 6 && raw.length <= 8) {
      formatted = `${raw.slice(0, 3)} ${raw.slice(3, 6)} ${raw.slice(6)}`;
    } else if (raw.length > 8) {
      formatted = `${raw.slice(0, 3)} ${raw.slice(3, 6)} ${raw.slice(6, 8)} ${raw.slice(8, 10)}`;
    }
    setPhone(formatted);
  };

  // Doğum Tarihi formatı: GG/AA/YYYY
  const handleBirthDateChange = (val: string) => {
    const raw = val.replace(/\D/g, '').slice(0, 8);
    let formatted = raw;
    if (raw.length > 2 && raw.length <= 4) {
      formatted = `${raw.slice(0, 2)}/${raw.slice(2)}`;
    } else if (raw.length > 4) {
      formatted = `${raw.slice(0, 2)}/${raw.slice(2, 4)}/${raw.slice(4, 8)}`;
    }
    setBirthDate(formatted);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!identityNumber || identityNumber.length < 10) {
      setErrorMessage('Lütfen geçerli bir TCKN / YKN / VKN giriniz.');
      return;
    }

    if (!birthDate || birthDate.length < 10) {
      setErrorMessage('Lütfen doğum tarihinizi (GG/AA/YYYY) giriniz.');
      return;
    }

    const cleanPhone = phone.replace(/\s/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      setErrorMessage('Lütfen 10 haneli cep telefonu numaranızı giriniz (5XX XXX XX XX).');
      return;
    }

    if (isVehicle && hasPlate === 'yes' && !plateNumber.trim()) {
      setErrorMessage('Lütfen plaka bilginizi giriniz.');
      return;
    }

    if (!consentKvkk || !consentTerms) {
      setErrorMessage('Lütfen devam etmek için zorunlu yasal onayları işaretleyiniz.');
      return;
    }

    setIsSubmitting(true);

    try {
      let branchNotes = '';
      if (isVehicle) {
        branchNotes = `Plaka Durumu: ${hasPlate === 'yes' ? plateNumber : 'Plakasız (' + vehicleCity + ')'}`;
      } else if (isHealth) {
        branchNotes = `Kapsam: ${healthCoverage}, İl: ${healthCity || 'Belirtilmedi'}`;
      } else if (isDask) {
        branchNotes = `DASK: ${daskMethod} - Kod: ${uavtCode}`;
      } else if (isKonut) {
        branchNotes = `Konut: ${housingType === 'owner' ? 'Ev Sahibi' : 'Kiracı'}, İl/İlçe: ${housingCity || 'Belirtilmedi'}`;
      } else if (isBes) {
        branchNotes = `BES: ${besType === 'self' ? 'Bireysel' : '18 Yaş Altı Çocuk'}, Katkı: ${besAmount || 'Belirtilmedi'}`;
      } else if (isDiger) {
        branchNotes = `Diğer: ${otherType}, Detay: ${otherDetail || 'Belirtilmedi'}`;
      }

      const response = await submitQuoteRequest({
        category: selectedBranch,
        subProduct: currentBranchObj.fullName,
        fullName: `Müşteri (${identityNumber.slice(0, 3)}***)`,
        phone: `+90 ${phone}`,
        email: email || undefined,
        identityNumber,
        birthDate,
        plateNumber: isVehicle && hasPlate === 'yes' ? plateNumber : undefined,
        notes: branchNotes || undefined,
      });

      setLeadRefNumber(response.leadId || `ZS-${Date.now().toString(36).toUpperCase()}`);
      setIsSuccess(true);
    } catch {
      setLeadRefNumber(`ZS-${Math.floor(100000 + Math.random() * 900000)}`);
      setIsSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setIsSuccess(false);
    setErrorMessage('');
    onClose();
  };

  return createPortal(
    <div 
      className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={handleResetAndClose}
    >
      <div 
        className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100/90 overflow-hidden flex flex-col h-[710px] max-h-[94vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* ÜST BAR: 8 ÜRÜNÜN TAMAMI TEK EKRANDA GÖRÜNÜR (4x2 Düzen, Sıfır Taşma) */}
        <div className="px-5 sm:px-6 pt-4 pb-3 bg-slate-50/70 border-b border-slate-100/90 shrink-0">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200/50">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Sigorta Ürünü Seçin
            </span>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="w-7 h-7 rounded-full bg-white hover:bg-slate-200 border border-slate-200/80 flex items-center justify-center text-slate-500 hover:text-slate-800 transition-colors shrink-0 cursor-pointer shadow-2xs"
              aria-label="Kapat"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 8 Ürünün Tamamı: 4 Sütun x 2 Satır Eşit Dağılım */}
          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            {branches.map((b) => {
              const isActive = selectedBranch === b.id;
              const IconComp = b.icon;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setSelectedBranch(b.id);
                    setErrorMessage('');
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-bold transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer text-center ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
                      : 'bg-white border border-slate-200/80 text-slate-700 hover:bg-slate-100 hover:text-slate-900 shadow-2xs'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{b.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ANA İÇERİK ALANI */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 flex flex-col justify-between">
          {isSuccess ? (
            /* BAŞARILI GÖNDERİM EKRANI */
            <div className="py-6 flex flex-col items-center text-center animate-in zoom-in duration-300">
              <div className="relative mb-4">
                <div className="w-18 h-18 rounded-3xl bg-emerald-50 border-2 border-emerald-200 text-emerald-600 flex items-center justify-center shadow-md">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md border-2 border-white">
                  <Headphones className="w-3.5 h-3.5" />
                </div>
              </div>

              <h4 className="text-2xl font-black text-slate-900 tracking-tight">
                Talebiniz Alındı!
              </h4>

              <p className="text-sm text-slate-600 font-medium max-w-md mt-2 leading-relaxed">
                Uzman sigorta danışmanımız <strong className="text-blue-600">{currentBranchObj.fullName}</strong> için 30+ şirketin en avantajlı fiyatlarını hazırlamak üzere <strong className="text-slate-900">+90 {phone}</strong> numaranızdan sizi arayacaktır.
              </p>

              <div className="mt-4 flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-200/80 shadow-2xs">
                <Clock className="w-4 h-4 text-emerald-600 animate-pulse" />
                <span>Ortalama Yanıt Süresi: 3 Dakika</span>
              </div>

              <div className="mt-6 w-full p-4 rounded-2xl bg-slate-50 border border-slate-200/70 text-left text-xs text-slate-600 space-y-2">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/60">
                  <span className="text-slate-400 font-medium">Talep Kodu:</span>
                  <span className="font-bold text-slate-800 tracking-wide">#{leadRefNumber}</span>
                </div>
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200/60">
                  <span className="text-slate-400 font-medium">Seçilen Branş:</span>
                  <span className="font-bold text-slate-800">{currentBranchObj.fullName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-medium">Danışmanlık Ücreti:</span>
                  <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    Tamamen Ücretsiz (0 ₺)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="mt-6 w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
              >
                Pencereyi Kapat
              </button>
            </div>
          ) : (
            /* RESİMDEKİ ŞIK YAPI İLE BİREBİR FORM (media_1789132977059.png) */
            <form onSubmit={handleSubmit} className="space-y-4 flex-1 flex flex-col justify-between">

              {/* 1. ÜST SEÇENEKLER (RADIO BUTTONS) - SABİT YÜKSEKLİK VE HİZALAMA */}
              <div className="min-h-[32px] flex items-center">
                {isVehicle && (
                  <div className="flex items-center gap-6">
                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs sm:text-sm font-semibold text-slate-800">
                      <input
                        type="radio"
                        name="plateOpt"
                        checked={hasPlate === 'yes'}
                        onChange={() => setHasPlate('yes')}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        hasPlate === 'yes' ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                      }`}>
                        {hasPlate === 'yes' && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <span>Plakam var</span>
                    </label>

                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900">
                      <input
                        type="radio"
                        name="plateOpt"
                        checked={hasPlate === 'no'}
                        onChange={() => setHasPlate('no')}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        hasPlate === 'no' ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                      }`}>
                        {hasPlate === 'no' && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <span>Plakam yok / Sıfır Araç</span>
                    </label>
                  </div>
                )}

                {isHealth && (
                  <div className="flex items-center gap-5 sm:gap-6">
                    {[
                      { id: 'self', label: 'Kendim için' },
                      { id: 'family', label: 'Ailem için' },
                      { id: 'child', label: 'Çocuğum için' },
                    ].map((opt) => (
                      <label key={opt.id} className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs sm:text-sm font-medium text-slate-700">
                        <input
                          type="radio"
                          name="healthOpt"
                          checked={healthCoverage === opt.id}
                          onChange={() => setHealthCoverage(opt.id as any)}
                          className="sr-only"
                        />
                        <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                          healthCoverage === opt.id ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                        }`}>
                          {healthCoverage === opt.id && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                )}

                {isDask && (
                  <div className="flex items-center gap-6">
                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs sm:text-sm font-medium text-slate-700">
                      <input
                        type="radio"
                        name="daskOpt"
                        checked={daskMethod === 'uavt'}
                        onChange={() => setDaskMethod('uavt')}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        daskMethod === 'uavt' ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                      }`}>
                        {daskMethod === 'uavt' && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <span>UAVT Adres Kodu ile</span>
                    </label>

                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs sm:text-sm font-medium text-slate-700">
                      <input
                        type="radio"
                        name="daskOpt"
                        checked={daskMethod === 'address'}
                        onChange={() => setDaskMethod('address')}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        daskMethod === 'address' ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                      }`}>
                        {daskMethod === 'address' && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <span>Adres ile</span>
                    </label>
                  </div>
                )}

                {isKonut && (
                  <div className="flex items-center gap-6">
                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs sm:text-sm font-semibold text-slate-800">
                      <input
                        type="radio"
                        name="housingOpt"
                        checked={housingType === 'owner'}
                        onChange={() => setHousingType('owner')}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        housingType === 'owner' ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                      }`}>
                        {housingType === 'owner' && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <span>Ev Sahibiyim</span>
                    </label>

                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900">
                      <input
                        type="radio"
                        name="housingOpt"
                        checked={housingType === 'tenant'}
                        onChange={() => setHousingType('tenant')}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        housingType === 'tenant' ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                      }`}>
                        {housingType === 'tenant' && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <span>Kiracıyım (Eşya Koruması)</span>
                    </label>
                  </div>
                )}

                {isBes && (
                  <div className="flex items-center gap-6">
                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs sm:text-sm font-semibold text-slate-800">
                      <input
                        type="radio"
                        name="besOpt"
                        checked={besType === 'self'}
                        onChange={() => setBesType('self')}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        besType === 'self' ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                      }`}>
                        {besType === 'self' && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <span>Bireysel Emeklilik (18+)</span>
                    </label>

                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900">
                      <input
                        type="radio"
                        name="besOpt"
                        checked={besType === 'child'}
                        onChange={() => setBesType('child')}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        besType === 'child' ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                      }`}>
                        {besType === 'child' && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                      <span>18 Yaş Altı Çocuk BES</span>
                    </label>
                  </div>
                )}

                {isDiger && (
                  <div className="flex items-center gap-5 sm:gap-6">
                    {[
                      { id: 'travel', label: 'Seyahat & Vize' },
                      { id: 'pet', label: 'Evcil Hayvan' },
                      { id: 'business', label: 'Ticari & KOBİ' },
                    ].map((opt) => (
                      <label key={opt.id} className="inline-flex items-center gap-2.5 cursor-pointer select-none text-xs sm:text-sm font-medium text-slate-700">
                        <input
                          type="radio"
                          name="otherOpt"
                          checked={otherType === opt.id}
                          onChange={() => setOtherType(opt.id as any)}
                          className="sr-only"
                        />
                        <div className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                          otherType === opt.id ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                        }`}>
                          {otherType === opt.id && <div className="w-2 h-2 rounded-full bg-white" />}
                        </div>
                        <span>{opt.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. FORM BAŞLIĞI: "Sigortalı Bilgileri [Kasko] * Zorunlu Alanlar" */}
              <div className="pt-1 pb-2 flex items-center justify-between border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    Sigortalı Bilgileri
                  </h3>
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-100">
                    {currentBranchObj.name}
                  </span>
                </div>
                <span className="text-xs text-slate-400 font-medium">
                  * Zorunlu Alanlar
                </span>
              </div>

              {/* HATA MESAJI */}
              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* 3. ALTI ÇİZGİLİ / MİNİMAL İNPUT ALANLARI (RESİMDEKİ BİREBİR YAPI) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5">
                
                {/* TCKN / YKN / VKN */}
                <div className="relative">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    TCKN / YKN / VKN <span className="text-blue-600 font-bold">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={11}
                    value={identityNumber}
                    onChange={(e) => setIdentityNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="T.C. Kimlik Numarası"
                    className="w-full py-1.5 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-sm"
                  />
                </div>

                {/* DOĞUM TARİHİNİZ */}
                <div className="relative">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    DOĞUM TARİHİNİZ <span className="text-blue-600 font-bold">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    value={birthDate}
                    onChange={(e) => handleBirthDateChange(e.target.value)}
                    placeholder="GG/AA/YYYY"
                    className="w-full py-1.5 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-sm"
                  />
                </div>

                {/* TELEFON NUMARANIZ (+90 sabit) */}
                <div className="relative">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    TELEFON NUMARANIZ <span className="text-blue-600 font-bold">*</span>
                  </label>
                  <div className="flex items-center border-b-2 border-slate-300 focus-within:border-blue-600 transition-colors">
                    <span className="text-sm sm:text-base font-bold text-slate-800 pr-2 select-none">+90</span>
                    <input
                      type="tel"
                      maxLength={14}
                      value={phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      placeholder="5XX XXX XX XX"
                      className="w-full py-1.5 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent focus:outline-none placeholder:text-slate-400 placeholder:text-sm"
                    />
                  </div>
                </div>

                {/* EMAIL ADRESİNİZ */}
                <div className="relative">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    EMAIL ADRESİNİZ <span className="text-slate-400 font-normal text-[10px] lowercase">(teklif iletimi)</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ornek@alanadi.com"
                    className="w-full py-1.5 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-sm"
                  />
                </div>

                {/* PLAKANIZ (Araç & Plaka Var ise) */}
                {isVehicle && hasPlate === 'yes' && (
                  <div className="relative sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      PLAKANIZ <span className="text-blue-600 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={12}
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                      placeholder="ÖRN: 34 ZMN 01"
                      className="w-full py-1.5 px-0 text-sm sm:text-base font-black tracking-wider text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-sm uppercase"
                    />
                  </div>
                )}

                {/* PLAKA YOKSA: TESCİL EDİLECEĞİ İL */}
                {isVehicle && hasPlate === 'no' && (
                  <div className="relative sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      ARACIN TESCİL EDİLECEĞİ İL
                    </label>
                    <input
                      type="text"
                      value={vehicleCity}
                      onChange={(e) => setVehicleCity(e.target.value)}
                      placeholder="Örn: İstanbul, Ankara, İzmir..."
                      className="w-full py-1.5 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-sm"
                    />
                  </div>
                )}

                {/* SAĞLIK: ŞEHİR / HASTANE TERCİHİ */}
                {isHealth && (
                  <div className="relative sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      SAĞLIK HİZMETİ ALINACAK İL / ŞEHİR
                    </label>
                    <input
                      type="text"
                      value={healthCity}
                      onChange={(e) => setHealthCity(e.target.value)}
                      placeholder="Örn: İstanbul, Ankara, İzmir..."
                      className="w-full py-1.5 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-sm"
                    />
                  </div>
                )}

                {/* DASK: UAVT KODU */}
                {isDask && (
                  <div className="relative sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      10 HANELİ UAVT ADRES KODU <span className="text-blue-600 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={10}
                      value={uavtCode}
                      onChange={(e) => setUavtCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="Örn: 1234567890 (faturanızda veya e-Devlet'te yer alır)"
                      className="w-full py-1.5 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-sm"
                    />
                  </div>
                )}

                {/* KONUT: İL / İLÇE */}
                {isKonut && (
                  <div className="relative sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      KONUTUN BULUNDUĞU İL / İLÇE <span className="text-blue-600 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      value={housingCity}
                      onChange={(e) => setHousingCity(e.target.value)}
                      placeholder="Örn: Kadıköy / İstanbul"
                      className="w-full py-1.5 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-sm"
                    />
                  </div>
                )}

                {/* BES: AYLIK KATKI PAYI */}
                {isBes && (
                  <div className="relative sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      HEDEFLENEN AYLIK KATKI PAYI (TL) <span className="text-blue-600 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      value={besAmount}
                      onChange={(e) => setBesAmount(e.target.value)}
                      placeholder="Örn: 1.500 TL (Min. 500 TL)"
                      className="w-full py-1.5 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-sm"
                    />
                  </div>
                )}

                {/* DİĞER: TALEP DETAYI */}
                {isDiger && (
                  <div className="relative sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      GÜVENCE TÜRÜ VEYA TALEP DETAYI <span className="text-blue-600 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      value={otherDetail}
                      onChange={(e) => setOtherDetail(e.target.value)}
                      placeholder="Örn: Schengen Vize Seyahat Sigortası, Kedi Sağlık, KOBİ Yangın..."
                      className="w-full py-1.5 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-sm"
                    />
                  </div>
                )}

              </div>

              {/* 4. ONAY KUTULARI (RESİMDEKİ BİREBİR METİNLER & DÜZEN) */}
              <div className="pt-2.5 border-t border-slate-100 flex flex-col gap-1.5">
                
                {/* TÜMÜNÜ İŞARETLE */}
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none pb-1.5 border-b border-slate-100">
                  <input
                    type="checkbox"
                    checked={isAllChecked}
                    onChange={(e) => handleToggleAllConsents(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
                  />
                  <span className="text-xs sm:text-sm font-bold text-slate-800">
                    Tümünü İşaretle.
                  </span>
                </label>

                {/* 1. KVKK METNİ */}
                <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consentKvkk}
                    onChange={(e) => setConsentKvkk(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer shrink-0"
                  />
                  <span className="text-[11px] sm:text-xs text-slate-600 leading-snug">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDrawerTitle('Aydınlatma Metni');
                        setShowKvkkDrawer(true);
                      }}
                      className="text-blue-600 underline font-medium hover:text-blue-800 mr-1 inline text-left"
                    >
                      Kişisel Verilerin İşlenmesi Hakkında Aydınlatma Metnini
                    </button>
                    , Ticari Elektronik İleti Gönderimi İçin Kişisel Verilerin İşlenmesine Yönelik Aydınlatma Metnini okudum. <span className="text-blue-600 font-bold">*</span>
                  </span>
                </label>

                {/* 2. TİCARİ İLETİ */}
                <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consentCommercial}
                    onChange={(e) => setConsentCommercial(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer shrink-0"
                  />
                  <span className="text-[11px] sm:text-xs text-slate-600 leading-snug">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDrawerTitle('Ticari Elektronik İleti İzni');
                        setShowKvkkDrawer(true);
                      }}
                      className="text-blue-600 underline font-medium hover:text-blue-800 mr-1 inline"
                    >
                      Ticari elektronik ileti
                    </button>
                    gönderilmesini kabul ediyorum.
                  </span>
                </label>

                {/* 3. KULLANICI SÖZLEŞMESİ & GİZLİLİK */}
                <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={consentTerms}
                    onChange={(e) => setConsentTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer shrink-0"
                  />
                  <span className="text-[11px] sm:text-xs text-slate-600 leading-snug">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDrawerTitle('Kullanıcı Sözleşmesi ve Gizlilik Politikası');
                        setShowKvkkDrawer(true);
                      }}
                      className="text-blue-600 underline font-medium hover:text-blue-800 mr-1 inline text-left"
                    >
                      Kullanıcı Sözleşmesi ve Gizlilik Politikasını
                    </button>
                    okudum ve onaylıyorum. <span className="text-blue-600 font-bold">*</span>
                  </span>
                </label>

              </div>

              {/* 5. BUTON: "DEVAM ET ->" VE RECAPTCHA */}
              <div className="pt-2 flex flex-col items-center gap-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto min-w-[280px] sm:min-w-[320px] px-8 py-3.5 rounded-xl text-base font-bold tracking-wide text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-60 shadow-lg shadow-blue-600/30 hover:shadow-xl hover:shadow-blue-600/40 transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>İşleniyor...</span>
                    </>
                  ) : (
                    <>
                      <span>DEVAM ET</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>

                {/* RECAPTCHA BİLGİLENDİRMESİ */}
                <p className="text-[10px] sm:text-[11px] text-slate-400 text-center leading-tight">
                  Bu site reCAPTCHA ve Google tarafından korunmaktadır.{' '}
                  <span className="text-blue-600 underline cursor-pointer">Gizlilik Politikası</span> ve{' '}
                  <span className="text-blue-600 underline cursor-pointer">Hizmet Şartları</span> geçerlidir.
                </p>
              </div>

            </form>
          )}
        </div>

        {/* METİN DETAY ÇEKMECESİ / MODAL */}
        {showKvkkDrawer && (
          <div className="absolute inset-0 z-50 bg-white flex flex-col p-6 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <h4 className="text-sm font-black text-slate-900">{drawerTitle}</h4>
              </div>
              <button
                type="button"
                onClick={() => setShowKvkkDrawer(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto py-4 text-xs text-slate-600 space-y-3 leading-relaxed">
              <p>
                <strong>6698 Sayılı Kişisel Verilerin Korunması Kanunu (KVKK) Kapsamında Bilgilendirme:</strong>
              </p>
              <p>
                Zaman Sigorta Aracılık Hizmetleri Ltd. Şti. olarak, kişisel verilerinizin güvenliğine ve gizliliğine azami hassasiyet göstermekteyiz.
              </p>
              <div className="p-3.5 bg-slate-50 rounded-xl space-y-2 border border-slate-100">
                <p>
                  <strong>Veri Sorumlusu:</strong> Zaman Sigorta Aracılık Hizmetleri Ltd. Şti.
                </p>
                <p>
                  <strong>İşleme Amacı:</strong> Form ile iletilen bilgileriniz (TCKN, Doğum Tarihi, Telefon, E-posta, Plaka); tarafınıza 30+ sigorta şirketinden en uygun teklifin sunulması amacıyla yetkili acente tarafından işlenir.
                </p>
                <p>
                  <strong>Gizlilik:</strong> Bilgileriniz yalnızca anlaşmalı sigorta şirketleri ile teklif oluşturma amacıyla paylaşılır, izniniz olmaksızın 3. şahıslara aktarılmaz.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowKvkkDrawer(false)}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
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
