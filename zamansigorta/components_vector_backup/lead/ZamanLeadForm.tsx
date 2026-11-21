'use client';

import React, { useState, useEffect } from 'react';
import { BranchKey, BRANCH_LIST } from './ZamanProductCards';
import { submitQuoteRequest } from '../../lib/supabase-zamansigorta';
import { CheckCircle2, ShieldCheck, ArrowRight, Loader2, Info } from 'lucide-react';

interface ZamanLeadFormProps {
  selectedBranch: BranchKey;
  onBranchChange?: (branch: BranchKey) => void;
}

export function ZamanLeadForm({ selectedBranch, onBranchChange }: ZamanLeadFormProps) {
  // Form Alanları State
  const [identityNumber, setIdentityNumber] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Sağlık Branşına Özel (2. Görsel): Kapsam Seçimi
  const [healthCoverage, setHealthCoverage] = useState<'self' | 'family' | 'child'>('self');

  // Araç Branşına Özel (3. Görsel): Plaka Durumu
  const [hasPlate, setHasPlate] = useState<'yes' | 'no'>('yes');
  const [plateNumber, setPlateNumber] = useState('');
  const [vehicleCity, setVehicleCity] = useState('');

  // DASK Branşına Özel: Adres Yöntemi
  const [daskMethod, setDaskMethod] = useState<'uavt' | 'address'>('uavt');
  const [uavtCode, setUavtCode] = useState('');
  const [daskCity, setDaskCity] = useState('');
  const [daskDistrict, setDaskDistrict] = useState('');

  // KVKK ve Onay Kutucukları (2. ve 3. Görsellerle Birebir)
  const [consentKvkk, setConsentKvkk] = useState(false);
  const [consentCommercial, setConsentCommercial] = useState(false);
  const [consentTerms, setConsentTerms] = useState(false);

  // Form Gönderim & Durum State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [leadRefNumber, setLeadRefNumber] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Tümünü İşaretle Durumu
  const isAllChecked = consentKvkk && consentCommercial && consentTerms;

  const handleToggleAllConsents = (checked: boolean) => {
    setConsentKvkk(checked);
    setConsentCommercial(checked);
    setConsentTerms(checked);
  };

  // Branş değiştiğinde hata ve başarı durumunu sıfırla
  useEffect(() => {
    setErrorMessage('');
    setIsSuccess(false);
  }, [selectedBranch]);

  // Telefon Numarası Formatlama: 5XX XXX XX XX
  const handlePhoneChange = (val: string) => {
    const raw = val.replace(/\D/g, '').slice(0, 10);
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

  // Doğum Tarihi Formatlama: GG/AA/YYYY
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

  // Aktif Branş Bilgisi
  const currentBranchInfo = BRANCH_LIST.find((b) => b.id === selectedBranch) || BRANCH_LIST[0];
  const isHealth = selectedBranch === 'tss' || selectedBranch === 'oss';
  const isVehicle = selectedBranch === 'kasko' || selectedBranch === 'trafik';
  const isDask = selectedBranch === 'dask';

  // Form Gönderim İşlemi (Lead Oluşturma)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Temel Doğrulamalar
    if (!identityNumber || identityNumber.length < 10) {
      setErrorMessage('Lütfen geçerli bir TCKN / VKN giriniz.');
      return;
    }
    if (!phone || phone.replace(/\s/g, '').length < 10) {
      setErrorMessage('Lütfen 10 haneli cep telefonu numaranızı giriniz.');
      return;
    }
    if (isVehicle && hasPlate === 'yes' && !plateNumber) {
      setErrorMessage('Lütfen plaka numaranızı giriniz.');
      return;
    }
    if (!consentKvkk || !consentTerms) {
      setErrorMessage('Lütfen devam etmek için zorunlu yasal onayları işaretleyiniz.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await submitQuoteRequest({
        category: selectedBranch,
        subProduct: currentBranchInfo.title,
        fullName: `Müşteri (${identityNumber.slice(0, 3)}***)`,
        phone: `+90 ${phone}`,
        email: email || undefined,
        identityNumber,
        birthDate: birthDate || undefined,
        plateNumber: isVehicle && hasPlate === 'yes' ? plateNumber : undefined,
        city: isDask ? daskCity : vehicleCity || undefined,
        notes: isHealth
          ? `Kapsam: ${healthCoverage}`
          : isDask
          ? `Dask Yöntemi: ${daskMethod} - Kod/Adres: ${uavtCode || daskDistrict}`
          : undefined,
      });

      setLeadRefNumber(response.leadId || `ZS-${Date.now().toString(36).toUpperCase()}`);
      setIsSuccess(true);
    } catch (err) {
      console.error(err);
      setErrorMessage('Bir bağlantı sorunu oluştu, lütfen tekrar deneyiniz.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-xl">
      {/* BAŞARILI GÖNDERİM EKRANI */}
      {isSuccess ? (
        <div className="flex flex-col items-center justify-center text-center py-6 sm:py-8 animate-in fade-in zoom-in-95 duration-300">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 shadow-inner">
            <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10" />
          </div>

          <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100 mb-2">
            {currentBranchInfo.title} Teklif Talebi Alındı
          </span>

          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Talebiniz Başarıyla İletildi!
          </h3>

          <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">
            Uzman sigorta danışmanımız anlaşmalı <strong className="text-slate-900">20+ sigorta şirketinden</strong> en uygun fiyat ve teminatları hazırlayarak <strong className="text-blue-600">3 dakika içinde</strong> sizi arayacaktır.
          </p>

          <div className="mt-5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-500 flex flex-col sm:flex-row items-center gap-3">
            <span>Talep Referans Kodu: <strong className="text-slate-900 font-mono text-sm">{leadRefNumber}</strong></span>
            <span className="hidden sm:inline text-slate-300">|</span>
            <span>İletişim: <strong className="text-slate-900">+90 {phone}</strong></span>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsSuccess(false);
              setIdentityNumber('');
              setPhone('');
              setBirthDate('');
              setEmail('');
              setPlateNumber('');
            }}
            className="mt-6 px-5 py-2 rounded-xl text-xs sm:text-sm font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 transition-colors"
          >
            Farklı Bir Branş İçin Teklif Al
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:gap-5">
          
          {/* ============================================================= */}
          {/* 1. ÜST SEÇİM VE KAPSAM SEKMELERİ                               */}
          {/* ============================================================= */}

          {/* SAĞLIK MODU (2. GÖRSEL İLE BİREBİR) */}
          {isHealth && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 p-1 rounded-2xl bg-slate-50 border border-slate-200/80">
              {[
                { id: 'self', label: 'Yalnızca kendim' },
                { id: 'family', label: 'Kendime ve Çocuğuma/Çocuklarıma' },
                { id: 'child', label: 'Yalnızca Çocuğuma/Çocuklarıma' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setHealthCoverage(opt.id as any)}
                  className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 text-left cursor-pointer ${
                    healthCoverage === opt.id
                      ? 'bg-white text-slate-900 shadow-xs border border-slate-200/90 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                      healthCoverage === opt.id
                        ? 'border-blue-600 bg-blue-600'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {healthCoverage === opt.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <span className="leading-tight">{opt.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* ARAÇ & KASKO / TRAFİK MODU: Plakam Var / Yok (3. GÖRSEL İLE BİREBİR) */}
          {isVehicle && (
            <div className="flex items-center gap-6 py-2 px-1">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-sm font-semibold text-slate-800">
                <input
                  type="radio"
                  name="plateOption"
                  checked={hasPlate === 'yes'}
                  onChange={() => setHasPlate('yes')}
                  className="sr-only"
                />
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                    hasPlate === 'yes' ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                  }`}
                >
                  {hasPlate === 'yes' && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
                <span>Plakam var</span>
              </label>

              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-sm font-medium text-slate-600">
                <input
                  type="radio"
                  name="plateOption"
                  checked={hasPlate === 'no'}
                  onChange={() => setHasPlate('no')}
                  className="sr-only"
                />
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                    hasPlate === 'no' ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                  }`}
                >
                  {hasPlate === 'no' && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
                <span>Plakam yok / Sıfır Araç</span>
              </label>
            </div>
          )}

          {/* DASK MODU: UAVT / Adres Seçimi */}
          {isDask && (
            <div className="flex items-center gap-6 py-2 px-1">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-sm font-semibold text-slate-800">
                <input
                  type="radio"
                  name="daskOption"
                  checked={daskMethod === 'uavt'}
                  onChange={() => setDaskMethod('uavt')}
                  className="sr-only"
                />
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                    daskMethod === 'uavt' ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                  }`}
                >
                  {daskMethod === 'uavt' && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
                <span>UAVT Adres Kodu ile</span>
              </label>

              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-sm font-medium text-slate-600">
                <input
                  type="radio"
                  name="daskOption"
                  checked={daskMethod === 'address'}
                  onChange={() => setDaskMethod('address')}
                  className="sr-only"
                />
                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                    daskMethod === 'address' ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'
                  }`}
                >
                  {daskMethod === 'address' && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
                <span>İl / İlçe / Mahalle ile</span>
              </label>
            </div>
          )}

          {/* FORM BAŞLIĞI (2. Görsel: "Sigortalı Bilgileri") */}
          <div className="pt-2 border-b border-slate-100 pb-3 flex items-center justify-between">
            <h4 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>Sigortalı Bilgileri</span>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-100/60">
                {currentBranchInfo.title}
              </span>
            </h4>
            <span className="text-xs text-slate-400 font-medium">* Zorunlu Alanlar</span>
          </div>

          {/* ============================================================= */}
          {/* 2. ALTI ÇİZGİLİ / MİNİMAL MODERN İNPUT ALANLARI                 */}
          {/* ============================================================= */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 sm:gap-y-3.5 pt-1">
            
            {/* TCKN / YKN / VKN */}
            <div className="relative group">
              <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                TCKN / YKN {isVehicle && '/ VKN'} <span className="text-blue-600">*</span>
              </label>
              <input
                type="text"
                maxLength={11}
                value={identityNumber}
                onChange={(e) => setIdentityNumber(e.target.value.replace(/\D/g, ''))}
                placeholder="T.C. Kimlik Numarası"
                className="w-full py-1.5 sm:py-2 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-xs sm:placeholder:text-sm"
              />
            </div>

            {/* Doğum Tarihi */}
            <div className="relative group">
              <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                Doğum Tarihiniz <span className="text-blue-600">*</span>
              </label>
              <input
                type="text"
                maxLength={10}
                value={birthDate}
                onChange={(e) => handleBirthDateChange(e.target.value)}
                placeholder="GG/AA/YYYY"
                className="w-full py-1.5 sm:py-2 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-xs sm:placeholder:text-sm font-mono"
              />
            </div>

            {/* Telefon Numarası (+90 Sabitli Minimal Tasarım) */}
            <div className="relative group">
              <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                Telefon Numaranız <span className="text-blue-600">*</span>
              </label>
              <div className="flex items-center border-b-2 border-slate-300 focus-within:border-blue-600 transition-colors">
                <span className="text-sm sm:text-base font-bold text-slate-600 pr-2 select-none">+90</span>
                <input
                  type="tel"
                  maxLength={14}
                  value={phone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  placeholder="5XX XXX XX XX"
                  className="w-full py-1.5 sm:py-2 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent focus:outline-none placeholder:text-slate-400 placeholder:text-xs sm:placeholder:text-sm font-mono"
                />
              </div>
            </div>

            {/* E-posta Adresi */}
            <div className="relative group">
              <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                Email Adresiniz <span className="text-slate-400 font-normal text-[10px]">(Teklif İletimi)</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@alanadi.com"
                className="w-full py-1.5 sm:py-2 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-xs sm:placeholder:text-sm"
              />
            </div>

            {/* BRANŞA ÖZEL EK ALAN: ARAÇ PLAKASI (3. Görseldeki gibi) */}
            {isVehicle && hasPlate === 'yes' && (
              <div className="relative group md:col-span-2">
                <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                  Plakanız <span className="text-blue-600">*</span>
                </label>
                <input
                  type="text"
                  maxLength={12}
                  value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                  placeholder="Örn: 34 ZMN 01"
                  className="w-full py-1.5 sm:py-2 px-0 text-sm sm:text-base font-black tracking-wider text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-xs sm:placeholder:text-sm uppercase font-mono"
                />
              </div>
            )}

            {/* BRANŞA ÖZEL EK ALAN: ARAÇ ŞEHİR (Plakam yoksa) */}
            {isVehicle && hasPlate === 'no' && (
              <div className="relative group md:col-span-2">
                <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                  Aracın Tescil Edileceği İl
                </label>
                <input
                  type="text"
                  value={vehicleCity}
                  onChange={(e) => setVehicleCity(e.target.value)}
                  placeholder="Örn: İstanbul, Ankara, İzmir..."
                  className="w-full py-1.5 sm:py-2 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-xs sm:placeholder:text-sm"
                />
              </div>
            )}

            {/* BRANŞA ÖZEL EK ALAN: DASK UAVT KODU VEYA ŞEHİR */}
            {isDask && daskMethod === 'uavt' && (
              <div className="relative group md:col-span-2">
                <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                  10 Haneli UAVT Adres Kodu <span className="text-blue-600">*</span>
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={uavtCode}
                  onChange={(e) => setUavtCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Örn: 1234567890 (e-Devlet veya faturanızda yer alır)"
                  className="w-full py-1.5 sm:py-2 px-0 text-sm sm:text-base font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-xs sm:placeholder:text-sm font-mono"
                />
              </div>
            )}

            {isDask && daskMethod === 'address' && (
              <>
                <div className="relative group">
                  <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                    İl / İlçe
                  </label>
                  <input
                    type="text"
                    value={daskCity}
                    onChange={(e) => setDaskCity(e.target.value)}
                    placeholder="Örn: İstanbul / Kadıköy"
                    className="w-full py-1.5 sm:py-2 px-0 text-sm font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-xs"
                  />
                </div>
                <div className="relative group">
                  <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-0.5">
                    Mahalle / Bina No / Daire
                  </label>
                  <input
                    type="text"
                    value={daskDistrict}
                    onChange={(e) => setDaskDistrict(e.target.value)}
                    placeholder="Örn: Moda Mah. No: 12 D: 4"
                    className="w-full py-1.5 sm:py-2 px-0 text-sm font-medium text-slate-900 bg-transparent border-b-2 border-slate-300 focus:border-blue-600 focus:outline-none transition-colors placeholder:text-slate-400 placeholder:text-xs"
                  />
                </div>
              </>
            )}

          </div>

          {/* ============================================================= */}
          {/* 3. KVKK VE YASAL ONAY KUTUCUKLARI (2. ve 3. GÖRSEL BİREBİR)     */}
          {/* ============================================================= */}
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-col gap-1.5 sm:gap-2">
            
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

            {/* 1. KVKK AYDINLATMA METNİ */}
            <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={consentKvkk}
                onChange={(e) => setConsentKvkk(e.target.checked)}
                className="w-3.5 h-3.5 mt-0.5 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer shrink-0"
              />
              <span className="text-[11px] sm:text-xs text-slate-600 leading-tight">
                <span className="text-blue-600 underline font-medium">Kişisel Verilerin İşlenmesi Hakkında Aydınlatma Metnini</span>, Ticari Elektronik İleti Gönderimi İçin Kişisel Verilerin İşlenmesine Yönelik Aydınlatma Metnini okudum. <span className="text-blue-600">*</span>
              </span>
            </label>

            {/* 2. TİCARİ ELEKTRONİK İLETİ */}
            <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={consentCommercial}
                onChange={(e) => setConsentCommercial(e.target.checked)}
                className="w-3.5 h-3.5 mt-0.5 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer shrink-0"
              />
              <span className="text-[11px] sm:text-xs text-slate-600 leading-tight">
                <span className="text-blue-600 underline font-medium">Ticari elektronik ileti</span> gönderilmesini kabul ediyorum.
              </span>
            </label>

            {/* 3. KULLANICI SÖZLEŞMESİ & GİZLİLİK POLİTİKASI */}
            <label className="inline-flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={consentTerms}
                onChange={(e) => setConsentTerms(e.target.checked)}
                className="w-3.5 h-3.5 mt-0.5 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer shrink-0"
              />
              <span className="text-[11px] sm:text-xs text-slate-600 leading-tight">
                <span className="text-blue-600 underline font-medium">Kullanıcı Sözleşmesi ve Gizlilik Politikasını</span> okudum ve onaylıyorum. <span className="text-blue-600">*</span>
              </span>
            </label>

          </div>

          {/* HATA MESAJI */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2 animate-in fade-in">
              <Info className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* ============================================================= */}
          {/* 4. CTA BUTONU VE RECAPTCHA BİLGİSİ                              */}
          {/* ============================================================= */}
          <div className="mt-2 sm:mt-2.5 flex flex-col items-stretch sm:items-center gap-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto min-w-[260px] sm:min-w-[320px] px-8 py-3 sm:py-3.5 rounded-xl text-sm sm:text-base font-black tracking-wide text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-60 shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Teklifler Hazırlanıyor...</span>
                </>
              ) : (
                <>
                  <span>DEVAM ET</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* ALT GÜVEN & RECAPTCHA BİLGİSİ (2. ve 3. Görsellerdekiyle Birebir) */}
            <p className="text-[10px] sm:text-[11px] text-slate-400 text-center leading-tight">
              Bu site reCAPTCHA ve Google tarafından korunmaktadır.{' '}
              <span className="text-blue-600 underline">Gizlilik Politikası</span> ve{' '}
              <span className="text-blue-600 underline">Hizmet Şartları</span> geçerlidir.
            </p>
          </div>

        </form>
      )}
    </div>
  );
}
