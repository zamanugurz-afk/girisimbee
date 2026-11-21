'use client';

import React, { useState } from 'react';
import { Check, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

interface LemonadeBundleCardsProps {
  onSelectQuote?: (branchId: string) => void;
}

interface BundleCardItem {
  id: string;
  title: string;
  priceLabel: string;
  description: string;
  branchKey: string;
}

export function LemonadeBundleCards({ onSelectQuote }: LemonadeBundleCardsProps) {
  // Varsayılan olarak Ev ve Kasko seçili
  const [selectedCards, setSelectedCards] = useState<string[]>(['kasko', 'konut']);

  const cards: BundleCardItem[] = [
    {
      id: 'konut',
      title: 'Ev & Konut',
      priceLabel: "AYDA 180 TL'DEN",
      description: 'Allianz Yuvam, DASK & Eşya güvencesi',
      branchKey: 'konut',
    },
    {
      id: 'kasko',
      title: 'Kapsamlı Kasko',
      priceLabel: "AYDA 490 TL'DEN",
      description: 'Genişletilmiş Kasko, İMM & Yol Yardım',
      branchKey: 'arac',
    },
    {
      id: 'saglik',
      title: 'Tamamlayıcı Sağlık',
      priceLabel: "AYDA 350 TL'DEN",
      description: 'Özel hastanelerde 0 TL fark ücreti',
      branchKey: 'saglik',
    },
    {
      id: 'pati',
      title: 'Sevimli Dostum',
      priceLabel: "AYDA 120 TL'DEN",
      description: 'Kedi & Köpek acil tedavi ve aşı kalkanı',
      branchKey: 'pati',
    },
    {
      id: 'hayat',
      title: 'BES & Hayat',
      priceLabel: "AYDA 250 TL'DEN",
      description: '%30 Devlet katkılı emeklilik & güvence',
      branchKey: 'hayat',
    },
  ];

  const toggleCard = (id: string) => {
    setSelectedCards((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const discountRate =
    selectedCards.length >= 3
      ? 15
      : selectedCards.length === 2
      ? 10
      : 0;

  const handleCheckout = () => {
    const firstSelected = cards.find((c) => selectedCards.includes(c.id));
    onSelectQuote?.(firstSelected?.branchKey || 'arac');
  };

  return (
    <section className="relative w-full py-12 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-[#0c101b] transition-colors duration-300">
      <div className="max-w-[1400px] mx-auto">
        
        {/* ============================================================= */}
        {/* BÖLÜM BAŞLIĞI (LEMONADE BİREBİR TİPOGRAFİSİ)                   */}
        {/* ============================================================= */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            İnanılmaz Fiyatlar. Aylık Ödeme.
            <span className="block mt-1 text-slate-900 dark:text-white">Paket İndirimleri.</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-500 dark:text-slate-400 font-normal">
            Poliçelerinizi birleştirdikçe ekstra paket tasarrufu kazanın
          </p>

          {/* Dinamik Paket İndirimi Rozeti */}
          {discountRate > 0 && (
            <div className="inline-flex items-center gap-2 mt-4 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm font-bold animate-in fade-in duration-200">
              <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                🎉 {selectedCards.length} Branş Seçildi: %{discountRate} Çoklu Poliçe İndirimi Kazandınız!
              </span>
            </div>
          )}
        </div>

        {/* ============================================================= */}
        {/* 5 ADET İNTERAKTİF SEÇİLEBİLİR KART (2. GÖRSEL İLE BİREBİR)     */}
        {/* ============================================================= */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          {cards.map((card) => {
            const isSelected = selectedCards.includes(card.id);

            return (
              <div
                key={card.id}
                onClick={() => toggleCard(card.id)}
                className={`relative group rounded-2xl sm:rounded-3xl p-4 sm:p-5 transition-all duration-300 cursor-pointer flex flex-col justify-between select-none border ${
                  isSelected
                    ? 'bg-white dark:bg-zinc-900 border-[#FF007A] shadow-[0_14px_32px_rgba(255,0,122,0.18)] -translate-y-1.5'
                    : 'bg-white/90 dark:bg-zinc-900/70 border-slate-200/90 dark:border-zinc-800 hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5'
                }`}
              >
                {/* SOL ÜST ONAY KUTUCUĞU (CHECKBOX) */}
                <div className="flex items-center justify-between w-full mb-2">
                  <div
                    className={`w-6 h-6 rounded-md flex items-center justify-center transition-all duration-200 border ${
                      isSelected
                        ? 'bg-[#FF007A] border-[#FF007A] text-white shadow-xs scale-105'
                        : 'border-slate-300 dark:border-zinc-600 bg-white dark:bg-zinc-800 group-hover:border-slate-400'
                    }`}
                  >
                    {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                  </div>

                  {isSelected && (
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-pink-500/10 text-[#FF007A]">
                      Seçildi
                    </span>
                  )}
                </div>

                {/* YÜKSEK KALİTELİ VEKTÖREL İLLÜSTRASYON */}
                <div className="w-full h-34 sm:h-40 flex items-center justify-center my-2 sm:my-3">
                  {card.id === 'konut' && <CardHomeIllustration isSelected={isSelected} />}
                  {card.id === 'kasko' && <CardCarIllustration isSelected={isSelected} />}
                  {card.id === 'saglik' && <CardHealthIllustration isSelected={isSelected} />}
                  {card.id === 'pati' && <CardPetIllustration isSelected={isSelected} />}
                  {card.id === 'hayat' && <CardLifeIllustration isSelected={isSelected} />}
                </div>

                {/* BAŞLIK VE FİYAT */}
                <div className="text-center pt-3 border-t border-slate-100 dark:border-zinc-800/80">
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white tracking-tight">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-zinc-400">
                    {card.priceLabel}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ============================================================= */}
        {/* BÜYÜK PEMBE CTA BUTONU (LEMONADE 'CHECK OUR PRICES')           */}
        {/* ============================================================= */}
        <div className="mt-10 sm:mt-16 flex flex-col items-center justify-center">
          <button
            type="button"
            onClick={handleCheckout}
            className="group relative inline-flex items-center justify-center px-10 sm:px-14 py-4 sm:py-5 rounded-md bg-[#FF007A] hover:bg-[#E0006C] text-white text-sm sm:text-base font-extrabold uppercase tracking-wider shadow-[0_12px_30px_rgba(255,0,122,0.4)] hover:shadow-[0_16px_40px_rgba(255,0,122,0.6)] transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
          >
            <span>Fiyatları Görün</span>
            <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
          </button>

          <p className="mt-3 text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>
              {selectedCards.length} branş için kişiselleştirilmiş teklif anında oluşturulur
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

{/* ========================================================================= */}
{/* 5 ADET YÜKSEK ÇÖZÜNÜRLÜKLÜ, DETAYLI VEKTÖREL İLLÜSTRASYON                 */}
{/* ========================================================================= */}

// 1. EV & KONUT (Müstakil Konut & Apartman)
function CardHomeIllustration({ isSelected }: { isSelected: boolean }) {
  return (
    <svg
      viewBox="0 0 170 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full transition-transform duration-300 ${isSelected ? 'scale-105' : 'group-hover:scale-105'}`}
    >
      {/* Güneş Işıması */}
      <circle cx="140" cy="28" r="15" fill="#FEF08A" opacity="0.85" />
      <circle cx="140" cy="28" r="9" fill="#FDE047" />

      {/* Zemin Çizgisi */}
      <line x1="8" y1="124" x2="162" y2="124" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />

      {/* Ev Gövdesi */}
      <rect x="42" y="58" width="86" height="66" rx="4" fill="#FFFDF7" stroke="#1E293B" strokeWidth="2.5" />

      {/* Taş Tabanlık */}
      <rect x="40" y="116" width="90" height="8" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />

      {/* Baca */}
      <rect x="102" y="32" width="14" height="28" fill="#EA580C" stroke="#1E293B" strokeWidth="2" />
      <rect x="100" y="30" width="18" height="5" rx="1.5" fill="#C2410C" stroke="#1E293B" strokeWidth="1.5" />
      {/* Minik Duman */}
      <path d="M109 25 C 105 20, 114 15, 110 10" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" fill="none" strokeDasharray="3 3" />

      {/* Eğimli Renkli Kiremit Çatı */}
      <polygon points="32,62 85,22 138,62" fill="#F97316" stroke="#1E293B" strokeWidth="3" strokeLinejoin="round" />
      <line x1="58" y1="44" x2="112" y2="44" stroke="#FDBA74" strokeWidth="2" strokeLinecap="round" />

      {/* Tavan Arası Yuvarlak Pencere */}
      <circle cx="85" cy="42" r="10" fill="#FEF08A" stroke="#1E293B" strokeWidth="2" />
      <line x1="85" y1="32" x2="85" y2="52" stroke="#1E293B" strokeWidth="1.5" />
      <line x1="75" y1="42" x2="95" y2="42" stroke="#1E293B" strokeWidth="1.5" />

      {/* Sol Pencere (Cam Mavisi) */}
      <rect x="52" y="72" width="24" height="26" rx="3" fill="#BAE6FD" stroke="#1E293B" strokeWidth="2" />
      <line x1="64" y1="72" x2="64" y2="98" stroke="#1E293B" strokeWidth="1.5" />
      <line x1="52" y1="85" x2="76" y2="85" stroke="#1E293B" strokeWidth="1.5" />
      {/* Cam Yansıması */}
      <line x1="55" y1="75" x2="61" y2="81" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />

      {/* Çiçek Kutusu */}
      <rect x="49" y="98" width="30" height="6" rx="2" fill="#D97706" stroke="#1E293B" strokeWidth="1.5" />
      <circle cx="56" cy="97" r="3" fill="#EC4899" />
      <circle cx="64" cy="96" r="3" fill="#F59E0B" />
      <circle cx="72" cy="97" r="3" fill="#10B981" />

      {/* Giriş Kapısı (Mavi Ahşap) */}
      <rect x="92" y="80" width="24" height="44" rx="2" fill="#0284C7" stroke="#1E293B" strokeWidth="2.5" />
      <rect x="96" y="84" width="16" height="15" rx="1.5" fill="#E0F2FE" stroke="#1E293B" strokeWidth="1.5" />
      <circle cx="111" cy="104" r="2.5" fill="#F59E0B" />

      {/* Bahçe Ağacı */}
      <rect x="22" y="92" width="7" height="32" fill="#78350F" />
      <circle cx="25" cy="80" r="18" fill="#10B981" stroke="#047857" strokeWidth="2.5" />
      <circle cx="21" cy="74" r="11" fill="#34D399" />
    </svg>
  );
}

// 2. KAPSAMLI KASKO (Önden Görünüm Modern Otomobil)
function CardCarIllustration({ isSelected }: { isSelected: boolean }) {
  return (
    <svg
      viewBox="0 0 170 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full transition-transform duration-300 ${isSelected ? 'scale-105' : 'group-hover:scale-105'}`}
    >
      {/* Zemin Çizgisi */}
      <line x1="12" y1="124" x2="158" y2="124" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />

      {/* Geniş Tekerlekler */}
      <rect x="26" y="90" width="18" height="34" rx="5" fill="#0F172A" stroke="#1E293B" strokeWidth="2.5" />
      <rect x="126" y="90" width="18" height="34" rx="5" fill="#0F172A" stroke="#1E293B" strokeWidth="2.5" />

      {/* Üst Tavan ve Ön Cam */}
      <path
        d="M48 62 L 62 34 C 64 30, 72 28, 85 28 C 98 28, 106 30, 108 34 L 122 62 Z"
        fill="#0284C7"
        stroke="#1E293B"
        strokeWidth="3"
      />
      {/* Ön Cam */}
      <path
        d="M52 59 L 64 36 C 65 33, 72 32, 85 32 C 98 32, 105 33, 106 36 L 118 59 Z"
        fill="#BAE6FD"
        stroke="#1E293B"
        strokeWidth="2"
      />
      {/* Dikiz Aynası */}
      <rect x="81" y="35" width="8" height="5" rx="1.5" fill="#1E293B" />
      {/* Cam Yansımaları */}
      <line x1="70" y1="38" x2="60" y2="54" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="100" y1="38" x2="90" y2="54" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />

      {/* Yan Dikiz Aynaları */}
      <rect x="18" y="60" width="12" height="8" rx="3" fill="#0284C7" stroke="#1E293B" strokeWidth="2" />
      <rect x="140" y="60" width="12" height="8" rx="3" fill="#0284C7" stroke="#1E293B" strokeWidth="2" />

      {/* Araba Ön Gövdesi (Kaput & Tampon) */}
      <path
        d="M30 68 C 30 62, 42 58, 85 58 C 128 58, 140 62, 140 68 L 144 95 C 144 104, 138 108, 130 109 H 40 C 32 108, 26 104, 26 95 Z"
        fill="#38BDF8"
        stroke="#1E293B"
        strokeWidth="3"
      />

      {/* Projektör LED Farlar */}
      <circle cx="44" cy="78" r="9" fill="#FEF08A" stroke="#1E293B" strokeWidth="2" />
      <circle cx="44" cy="78" r="5" fill="#FFFFFF" />
      <circle cx="126" cy="78" r="9" fill="#FEF08A" stroke="#1E293B" strokeWidth="2" />
      <circle cx="126" cy="78" r="5" fill="#FFFFFF" />

      {/* Ön Izgara & Radyatör */}
      <rect x="64" y="75" width="42" height="18" rx="4" fill="#0F172A" stroke="#1E293B" strokeWidth="2" />
      <line x1="68" y1="81" x2="102" y2="81" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="68" y1="87" x2="102" y2="87" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" />

      {/* Plaka */}
      <rect x="70" y="97" width="30" height="9" rx="2" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
      <text x="85" y="104" textAnchor="middle" fill="#0284C7" fontSize="6.5" fontWeight="900">34 ZMN 01</text>
    </svg>
  );
}

// 3. TAMAMLAYICI SAĞLIK (Tıp Merkezi & Medikal Haç)
function CardHealthIllustration({ isSelected }: { isSelected: boolean }) {
  return (
    <svg
      viewBox="0 0 170 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full transition-transform duration-300 ${isSelected ? 'scale-105' : 'group-hover:scale-105'}`}
    >
      {/* Zemin Çizgisi */}
      <line x1="12" y1="124" x2="158" y2="124" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />

      {/* Klinik Binası */}
      <rect x="46" y="48" width="82" height="76" rx="4" fill="#F0FDF4" stroke="#1E293B" strokeWidth="3" />
      <rect x="42" y="42" width="90" height="8" rx="2" fill="#10B981" stroke="#1E293B" strokeWidth="2.5" />

      {/* Çatı Üstü Büyük Kırmızı Sağlık Haçı */}
      <g id="CardRedCross">
        <rect x="80" y="14" width="16" height="28" rx="3" fill="#EF4444" stroke="#1E293B" strokeWidth="2" />
        <rect x="74" y="20" width="28" height="16" rx="3" fill="#EF4444" stroke="#1E293B" strokeWidth="2" />
        {/* Halesi */}
        <circle cx="88" cy="28" r="20" stroke="#EF4444" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
      </g>

      {/* Klinik Cam Pencereleri (Modern Tint) */}
      <rect x="56" y="58" width="18" height="18" rx="2.5" fill="#CCFBF1" stroke="#1E293B" strokeWidth="2" />
      <rect x="100" y="58" width="18" height="18" rx="2.5" fill="#CCFBF1" stroke="#1E293B" strokeWidth="2" />
      <rect x="56" y="86" width="18" height="18" rx="2.5" fill="#CCFBF1" stroke="#1E293B" strokeWidth="2" />
      <rect x="100" y="86" width="18" height="18" rx="2.5" fill="#CCFBF1" stroke="#1E293B" strokeWidth="2" />

      {/* Acil Giriş Kapısı */}
      <rect x="78" y="84" width="20" height="40" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2.5" />
      <line x1="88" y1="84" x2="88" y2="124" stroke="#1E293B" strokeWidth="1.5" />
      <circle cx="88" cy="98" r="4" fill="#FFFFFF" stroke="#EF4444" strokeWidth="1.5" />

      {/* Yan Sağlık Ağacı */}
      <rect x="134" y="96" width="6" height="28" fill="#78350F" />
      <circle cx="137" cy="84" r="16" fill="#34D399" stroke="#047857" strokeWidth="2.5" />

      {/* Kalp Atışı Nabız Çizgisi */}
      <path
        d="M20 75 H32 L36 62 L40 86 L44 75 H50"
        stroke="#10B981"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// 4. SEVİMLİ DOSTUM PATİ (Köpek ve Kedi)
function CardPetIllustration({ isSelected }: { isSelected: boolean }) {
  return (
    <svg
      viewBox="0 0 170 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full transition-transform duration-300 ${isSelected ? 'scale-105' : 'group-hover:scale-105'}`}
    >
      {/* Zemin Çizgisi */}
      <line x1="12" y1="124" x2="158" y2="124" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />

      {/* Köpek (Sol Taraf) */}
      <g id="CardDog">
        {/* Gövde */}
        <ellipse cx="64" cy="92" rx="26" ry="30" fill="#FDE68A" stroke="#1E293B" strokeWidth="3" />
        {/* Kafa */}
        <circle cx="60" cy="54" r="22" fill="#FDE68A" stroke="#1E293B" strokeWidth="3" />
        {/* Kulaklar */}
        <path d="M42 45 C 34 55, 38 70, 45 68 Z" fill="#D97706" stroke="#1E293B" strokeWidth="2.5" />
        <path d="M78 45 C 86 55, 82 70, 75 68 Z" fill="#D97706" stroke="#1E293B" strokeWidth="2.5" />
        {/* Gözler */}
        <circle cx="53" cy="52" r="3" fill="#1E293B" />
        <circle cx="67" cy="52" r="3" fill="#1E293B" />
        <circle cx="54" cy="51" r="1" fill="#FFFFFF" />
        <circle cx="68" cy="51" r="1" fill="#FFFFFF" />
        {/* Burun & Sevimli Ağız */}
        <ellipse cx="60" cy="61" rx="4.5" ry="3.5" fill="#1E293B" />
        <path d="M57 66 Q 60 70 63 66" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
        {/* Kırmızı Tasma */}
        <rect x="47" y="72" width="26" height="6" rx="2.5" fill="#EF4444" stroke="#1E293B" strokeWidth="1.5" />
        <circle cx="60" cy="80" r="3.5" fill="#F59E0B" />
        {/* Ön Patiler */}
        <ellipse cx="53" cy="119" rx="7" ry="5.5" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.5" />
        <ellipse cx="71" cy="119" rx="7" ry="5.5" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.5" />
      </g>

      {/* Kedi (Sağ Taraf) */}
      <g id="CardCat">
        {/* Kuyruk */}
        <path d="M136 114 C 146 104, 146 80, 138 75" stroke="#94A3B8" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        {/* Gövde */}
        <ellipse cx="114" cy="98" rx="20" ry="24" fill="#CBD5E1" stroke="#1E293B" strokeWidth="3" />
        {/* Kafa */}
        <circle cx="114" cy="67" r="18" fill="#CBD5E1" stroke="#1E293B" strokeWidth="3" />
        {/* Sivri Kulaklar */}
        <polygon points="98,58 102,40 110,54" fill="#FDA4AF" stroke="#1E293B" strokeWidth="2.5" />
        <polygon points="130,58 126,40 118,54" fill="#FDA4AF" stroke="#1E293B" strokeWidth="2.5" />
        {/* Zümrüt Gözler */}
        <circle cx="107" cy="65" r="2.5" fill="#10B981" />
        <circle cx="121" cy="65" r="2.5" fill="#10B981" />
        {/* Burun & Bıyıklar */}
        <polygon points="112,71 116,71 114,73" fill="#F43F5E" />
        <line x1="101" y1="71" x2="94" y2="70" stroke="#1E293B" strokeWidth="1.5" />
        <line x1="101" y1="74" x2="94" y2="76" stroke="#1E293B" strokeWidth="1.5" />
        <line x1="127" y1="71" x2="134" y2="70" stroke="#1E293B" strokeWidth="1.5" />
        <line x1="127" y1="74" x2="134" y2="76" stroke="#1E293B" strokeWidth="1.5" />
        {/* Mavi Tasma */}
        <rect x="105" y="81" width="18" height="4.5" rx="2" fill="#38BDF8" stroke="#1E293B" strokeWidth="1.5" />
        {/* Patiler */}
        <ellipse cx="107" cy="119" rx="6" ry="5" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.5" />
        <ellipse cx="121" cy="119" rx="6" ry="5" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.5" />
      </g>
    </svg>
  );
}

// 5. BES & HAYAT (Çerçeveli Aile Portresi)
function CardLifeIllustration({ isSelected }: { isSelected: boolean }) {
  return (
    <svg
      viewBox="0 0 170 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full transition-transform duration-300 ${isSelected ? 'scale-105' : 'group-hover:scale-105'}`}
    >
      {/* Zemin Çizgisi */}
      <line x1="12" y1="124" x2="158" y2="124" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />

      {/* Çerçeve Destek Ayakları */}
      <polygon points="44,124 53,75 58,75 49,124" fill="#94A3B8" />
      <polygon points="126,124 117,75 112,75 121,124" fill="#94A3B8" />

      {/* Ahşap Resim Çerçevesi */}
      <rect x="38" y="24" width="94" height="92" rx="6" fill="#D97706" stroke="#1E293B" strokeWidth="3.5" />
      <rect x="46" y="32" width="78" height="76" rx="4" fill="#FFFDF7" stroke="#1E293B" strokeWidth="2.5" />

      {/* Baba */}
      <circle cx="66" cy="54" r="11" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
      <path d="M55 51 C 55 44, 66 41, 77 46" fill="#78350F" stroke="#1E293B" strokeWidth="2" />
      <path d="M53 87 C 53 71, 79 71, 79 87 Z" fill="#0284C7" stroke="#1E293B" strokeWidth="2" />

      {/* Anne */}
      <circle cx="104" cy="54" r="11" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
      <path d="M93 58 C 91 43, 115 43, 115 58 C 117 68, 91 68, 93 58 Z" fill="#B45309" stroke="#1E293B" strokeWidth="2" />
      <path d="M91 87 C 91 71, 117 71, 117 87 Z" fill="#EC4899" stroke="#1E293B" strokeWidth="2" />

      {/* Çocuk */}
      <circle cx="85" cy="68" r="8" fill="#FDE68A" stroke="#1E293B" strokeWidth="2" />
      <path d="M76 87 C 76 77, 94 77, 94 87 Z" fill="#F59E0B" stroke="#1E293B" strokeWidth="2" />

      {/* Sevgi Kalbi */}
      <path
        d="M85 39 C 85 35, 81 32, 78 35 C 75 32, 71 35, 71 39 C 71 45, 78 49, 78 49 C 78 49, 85 45, 85 39 Z"
        fill="#EF4444"
        className="animate-pulse"
      />
    </svg>
  );
}
