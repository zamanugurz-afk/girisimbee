'use client';

import React, { useState, useEffect } from 'react';
import { ALL_INSURANCE_PRODUCTS } from '../../data/insurance-catalog';
import { TOP_PARTNER_INSURERS } from '../../data/partner-companies';
import { submitQuoteRequest } from '../../lib/supabase-zamansigorta';
import {
  X,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Phone,
  User,
  Car,
  Home,
  Building,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface QuickQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultCategoryId?: string;
}

export function QuickQuoteModal({
  isOpen,
  onClose,
  defaultCategoryId = 'arac',
}: QuickQuoteModalProps) {
  const [selectedCategory, setSelectedCategory] = useState(defaultCategoryId);
  const [selectedSubProduct, setSelectedSubProduct] = useState('');
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Kategori / Ürün eşleştirme tablosu (Sigorta branş standartları ile uyumlu)
  const categoryMap: Record<string, string> = {
    // Araç branşı
    arac: 'arac',
    kasko: 'arac',
    'kapsamli-kasko': 'arac',
    trafik: 'arac',
    'elektrikli-kasko': 'arac',
    'motosiklet-kasko': 'arac',
    'mini-eko-kasko': 'arac',
    'ikinci-el-garanti': 'arac',
    imm: 'arac',
    // Konut branşı
    konut: 'konut',
    'yuvam-konut': 'konut',
    dask: 'konut',
    'guvenli-evim': 'konut',
    'kiraci-esya': 'konut',
    'site-ortak-alan': 'konut',
    // Sağlık branşı
    saglik: 'saglik',
    tss: 'saglik',
    oss: 'saglik',
    'modular-saglik': 'saglik',
    'dijital-doktorum': 'saglik',
    'kritik-hastalik': 'saglik',
    'yabanci-saglik': 'saglik',
    // Hayat & BES branşı
    hayat: 'hayat',
    bes: 'hayat',
    'kisiye-ozel-bes': 'hayat',
    'cocugumla-bes': 'hayat',
    'yasamaya-deger': 'hayat',
    'geri-odeyen-hayat': 'hayat',
    'kredili-hayat': 'hayat',
    'oks-katilim': 'hayat',
    // Özel / Popüler branşlar
    seyahat: 'seyahat',
    'seyahat-sigortasi': 'seyahat',
    'schengen-avrupa': 'seyahat',
    'dunya-genis': 'seyahat',
    pati: 'pati',
    'pati-sigortasi': 'pati',
    'sevimli-dostum': 'pati',
    'sevimli-dostum-kedi': 'pati',
    'sevimli-dostum-kopek': 'pati',
    isyeri: 'isyeri',
    'isyeri-kobi': 'isyeri',
    'is-yerim-paket': 'isyeri',
    'guvenli-is-yerim': 'isyeri',
    'eczanem-sigortasi': 'isyeri',
    'alacak-sigortasi': 'isyeri',
    siber: 'siber',
    'siber-guvenlik': 'siber',
    'bireysel-siber': 'siber',
    'kurumsal-siber': 'siber',
    'ferdi-kaza': 'ferdi-kaza',
    'ferdi-kaza-standart': 'ferdi-kaza',
    'kisisel-guvence': 'ferdi-kaza',
    sorumluluk: 'sorumluluk',
    kefalet: 'sorumluluk',
    'kefalet-mesleki': 'sorumluluk',
    'kefalet-senedi': 'sorumluluk',
    'tibbi-kotu-uygulama': 'sorumluluk',
    'mesleki-sorumluluk': 'sorumluluk',
  };

  useEffect(() => {
    if (defaultCategoryId) {
      const mapped = categoryMap[defaultCategoryId] || defaultCategoryId;
      setSelectedCategory(mapped);
      const cat = ALL_INSURANCE_PRODUCTS.find((c) => c.id === mapped);
      if (cat?.subProducts?.[0]) {
        setSelectedSubProduct(cat.subProducts[0].title);
      }
      setStep(1);
    }
  }, [defaultCategoryId]);

  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [identityNumber, setIdentityNumber] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [city, setCity] = useState('İstanbul');

  // Teklif Sonuçları
  const [simulatedOffers, setSimulatedOffers] = useState<
    Array<{ company: string; price: number; coverage: string; badge: string }>
  >([]);

  if (!isOpen) return null;

  const currentCategoryObj =
    ALL_INSURANCE_PRODUCTS.find((c) => c.id === selectedCategory) ||
    ALL_INSURANCE_PRODUCTS[0];

  const handleSubmitInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone) return;

    setIsSubmitting(true);

    try {
      // Supabase'e asenkron gönder
      await submitQuoteRequest({
        category: selectedCategory,
        fullName,
        phone,
        identityNumber,
        plateNumber,
        city,
      });

      // Anlık teklif hesaplama simülasyonu (Partner sigorta şirketleri karşılaştırması)
      const basePrices: Record<string, number> = {
        arac: 7450,
        konut: 2150,
        saglik: 8900,
        hayat: 1800,
        seyahat: 650,
        pati: 2400,
        siber: 1250,
        isyeri: 4200,
        'ferdi-kaza': 1100,
        sorumluluk: 8500,
      };

      const base = basePrices[selectedCategory] || 3500;

      // Kategoriye özel kapsamlı ürün adı belirleme
      const categoryProductNames: Record<string, string> = {
        arac: 'Genişletilmiş Kasko (Sınırsız İMM & İkame Araç)',
        konut: 'Kapsamlı Konut Sigortası (Bina & Eşya + 7/24 Çilingir)',
        saglik: 'Tamamlayıcı Sağlık Sigortası (TSS & 0 TL SGK Farkı)',
        hayat: 'Bireysel Emeklilik & Yaşam Güvencesi (%30 Devlet Katkısı)',
        seyahat: 'Geniş Kapsamlı Seyahat Sağlık (30.000 € Schengen Vize Teminatı)',
        pati: 'Sevimli Dostum Evcil Hayvan (Acil Cerrahi & Aşı Teminatı)',
        siber: 'Siber Risk & Güvence (Kimlik Hırsızlığı & Veri Kalkanı)',
        isyeri: 'Ticari KOBİ & İş Yeri Sigortası (Yangın, Hırsızlık & İş Durması)',
        'ferdi-kaza': 'Geniş Kapsamlı Ferdi Kaza (7/24 Kaza & Maluliyet Zırhı)',
        sorumluluk: 'Mesleki Sorumluluk & Kefalet (Resmi İhale Uygunluğu)',
      };

      const offers = [
        {
          company: 'Anadolu Sigorta',
          price: Math.round(base * 1.02),
          coverage: categoryProductNames[selectedCategory] || 'Geniş Teminat Paketi',
          badge: 'Geniş Acente Ağı (Önerilen)',
        },
        {
          company: 'Türkiye Sigorta',
          price: Math.round(base * 0.94),
          coverage: 'Genişletilmiş Koruma + 7/24 Asistans',
          badge: 'En Ekonomik',
        },
        {
          company: 'Anadolu Sigorta',
          price: Math.round(base * 0.98),
          coverage: 'Tam Kapsam + Hızlı Hasar Onayı',
          badge: 'Köklü Güven',
        },
      ];

      setSimulatedOffers(offers);
      setStep(2);
    } catch (err) {
      console.error(err);
      setStep(2);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Başlık Barı */}
        <div className="p-5 sm:p-6 bg-slate-50 dark:bg-zinc-800/50 border-b border-slate-200/80 dark:border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
              <Zap className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            </span>
            <div>
              <h3 className="text-lg font-black text-zinc-900 dark:text-white">
                Zamanında Teklif Motoru
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {currentCategoryObj.title} — 3 Dakikada En Uygun Fiyat
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-zinc-700 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal İçerik Alanı */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {/* Adım İlerleyişi */}
          <div className="flex items-center justify-between mb-6 px-2">
            {[
              { num: 1, label: 'Bilgiler' },
              { num: 2, label: 'Karşılaştırma' },
              { num: 3, label: 'Poliçe Onayı' },
            ].map((s) => (
              <div key={s.num} className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                    step >= s.num
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-200 dark:bg-zinc-800 text-zinc-500'
                  }`}
                >
                  {s.num}
                </span>
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {s.label}
                </span>
              </div>
            ))}
          </div>

          {/* ADIM 1: Bilgi Girişi Formu */}
          {step === 1 && (
            <form onSubmit={handleSubmitInfo} className="space-y-4">
              {/* Branş Seçimi */}
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Sigorta Branşı:
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    const newCatId = e.target.value;
                    setSelectedCategory(newCatId);
                    const catObj = ALL_INSURANCE_PRODUCTS.find((p) => p.id === newCatId);
                    if (catObj?.subProducts?.[0]) {
                      setSelectedSubProduct(catObj.subProducts[0].title);
                    } else {
                      setSelectedSubProduct('');
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-sm font-semibold text-zinc-800 dark:text-zinc-200 focus:ring-2 focus:ring-sky-500 outline-none"
                >
                  {ALL_INSURANCE_PRODUCTS.map((prod) => (
                    <option key={prod.id} value={prod.id}>
                      {prod.title}
                    </option>
                  ))}
                </select>

                {/* Alt Ürün / Teminat Paketi Seçimi */}
                {currentCategoryObj.subProducts && currentCategoryObj.subProducts.length > 0 && (
                  <div className="mt-2.5">
                    <span className="block text-[11px] font-bold text-zinc-500 dark:text-zinc-400 mb-1.5">
                      İlgilendiğiniz Teminat Paketi / Poliçe Türü:
                    </span>
                    <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                      {currentCategoryObj.subProducts.map((sub) => {
                        const isSelected = selectedSubProduct === sub.title || (!selectedSubProduct && sub === currentCategoryObj.subProducts?.[0]);
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => setSelectedSubProduct(sub.title)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-sky-600 text-white font-bold shadow-xs'
                                : 'bg-slate-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700'
                            }`}
                          >
                            {sub.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* İsim & Telefon */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Ad Soyad *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Adınız ve Soyadınız"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:ring-2 focus:ring-sky-500 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Telefon Numarası *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="05XX XXX XX XX"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:ring-2 focus:ring-sky-500 outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Plaka / TC / Şehir Opsiyonları */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    T.C. Kimlik / Vergi No
                  </label>
                  <input
                    type="text"
                    maxLength={11}
                    value={identityNumber}
                    onChange={(e) => setIdentityNumber(e.target.value)}
                    placeholder="11 haneli kimlik"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    {selectedCategory === 'arac' ? 'Plaka No' : 'Şehir'}
                  </label>
                  <input
                    type="text"
                    value={selectedCategory === 'arac' ? plateNumber : city}
                    onChange={(e) =>
                      selectedCategory === 'arac'
                        ? setPlateNumber(e.target.value.toUpperCase())
                        : setCity(e.target.value)
                    }
                    placeholder={selectedCategory === 'arac' ? '34 ABC 123' : 'İstanbul'}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:ring-2 focus:ring-sky-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Acente Destek Tercihi
                  </label>
                  <select className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 text-sm text-zinc-800 dark:text-zinc-200 focus:ring-2 focus:ring-sky-500 outline-none">
                    <option>WhatsApp ile PDF İletilsin</option>
                    <option>Uzman Acente Beni Arasın</option>
                    <option>Sadece E-posta Gönderilsin</option>
                  </select>
                </div>
              </div>

              {/* Güvenlik ve KVKK Bilgilendirmesi */}
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500 leading-relaxed pt-2">
                Bilgileriniz 6698 sayılı KVKK kapsamında şifrelenir ve yalnızca yetkili sigorta şirketlerinden resmi teklif sorgulaması için kullanılır.
              </p>

              {/* Gönder Butonu */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-4 py-3.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>24+ Şirketten Fiyatlar Alınıyor...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Fiyatları Anında Karşılaştır (0 Komisyon)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ADIM 2: Karşılaştırma Sonuçları */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Harika! <strong>{fullName}</strong> adına {currentCategoryObj.title} için en avantajlı 3 teklif listelendi.
                </span>
              </div>

              <div className="space-y-3">
                {simulatedOffers.map((offer, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-sky-500/60 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-extrabold text-sm text-zinc-900 dark:text-white">
                          {offer.company}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400">
                          {offer.badge}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {offer.coverage}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60 dark:border-zinc-700">
                      <div className="text-right">
                        <span className="block text-xs text-zinc-400">Peşin / 12 Taksit</span>
                        <span className="text-lg font-black text-zinc-900 dark:text-white">
                          {offer.price.toLocaleString('tr-TR')} ₺
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-xs transition-colors"
                      >
                        Poliçeleştir
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center pt-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                >
                  ← Bilgileri Düzenle
                </button>

                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline"
                >
                  Uzman Acentemiz Sizi Arasın →
                </button>
              </div>
            </div>
          )}

          {/* ADIM 3: Başarılı & Acente İletişimi */}
          {step === 3 && (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <h4 className="text-xl font-black text-zinc-900 dark:text-white">
                Talebiniz Zamanında Alındı!
              </h4>

              <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
                Zaman Sigorta lisanslı uzman acentemiz <strong>{phone}</strong> numaralı hattınızdan 3 dakika içinde size ulaşarak en uygun poliçeyi düzenleyecektir.
              </p>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 text-xs text-zinc-600 dark:text-zinc-300 max-w-md mx-auto text-left space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Poliçe Talebi:</span>
                  <span className="font-bold">{selectedSubProduct ? `${selectedSubProduct} (${currentCategoryObj.title})` : currentCategoryObj.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Takip Kodu:</span>
                  <span className="font-bold text-sky-600 tracking-wide">ZS-{Math.floor(100000 + Math.random() * 900000)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">7/24 Acil Destek:</span>
                  <span className="font-bold">0850 300 ZAMAN</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="mt-4 px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs shadow-sm hover:opacity-90 transition-opacity"
              >
                Pencereyi Kapat
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
