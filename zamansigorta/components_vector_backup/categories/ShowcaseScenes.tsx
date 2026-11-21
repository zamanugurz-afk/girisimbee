'use client';

import React from 'react';
import {
  Sparkles,
  ShieldCheck,
  Plane,
  HeartPulse,
  Building2,
  Users,
  GraduationCap,
  TrendingUp,
  Store,
  Briefcase,
  Activity,
  CheckCircle2,
  Truck,
  Home,
} from 'lucide-react';

/* ========================================================================= */
/* 1. OTO SİGORTALARI VİTRİN SAHNELERİ (4 FARKLI ÜRÜN İÇİN 4 FARKLI GÖRSEL)   */
/* ========================================================================= */

/**
 * 1.0 Genişletilmiş Kasko Sahnesi (Kırmızı Togg T10X, Şarj İstasyonu, Uçak, LED Far)
 */
function OtoSceneKasko() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      {/* Gökyüzü ve Şehir Gradyanı */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#E0F2FE] via-[#F0F9FF] to-[#FAF5EB]" />

      {/* Süzülen Yolcu Uçağı */}
      <div className="absolute top-1 right-8 z-10 opacity-75">
        <svg width="115" height="38" viewBox="0 0 120 40" fill="none">
          <line x1="0" y1="20" x2="45" y2="20" stroke="#FFFFFF" strokeWidth="2.5" strokeDasharray="5 3" opacity="0.9" />
          <path d="M45 20 C60 14, 90 14, 110 14 C118 14, 122 18, 115 22 L52 26 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
          <polygon points="52,20 44,8 58,18" fill="#EF4444" stroke="#0F172A" strokeWidth="1.2" />
          <polygon points="75,20 65,33 82,22" fill="#DC2626" stroke="#0F172A" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Arka Plan: Gökdelen Silüetleri */}
      <div className="absolute inset-x-0 bottom-4 h-40 z-0 opacity-40 flex items-end justify-between px-8 pointer-events-none">
        <div className="w-16 h-36 bg-slate-200/80 border border-slate-300 rounded-t-lg" />
        <div className="w-20 h-40 bg-slate-100/90 border border-slate-300 rounded-t-lg" />
        <div className="w-14 h-32 bg-slate-200/70 border border-slate-300 rounded-t-lg" />
        <div className="w-24 h-38 bg-slate-100/90 border border-slate-300 rounded-t-lg" />
        <div className="w-16 h-28 bg-slate-200/80 border border-slate-300 rounded-t-lg" />
      </div>

      {/* Asfalt Yol ve Zemin */}
      <div className="absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-slate-300/80 to-slate-200/60 border-t border-slate-300/90">
        <div className="absolute bottom-3.5 left-0 right-0 h-0.5 border-b-2 border-dashed border-slate-400/60" />
      </div>

      {/* Akıllı Şarj İstasyonu (EV Wallbox) */}
      <div className="absolute left-4 sm:left-10 bottom-3.5 z-10 flex flex-col items-center">
        <div className="w-3.5 h-16 bg-slate-800 rounded-t-md relative flex items-center justify-center">
          <div
            className="w-2 h-2 rounded-full bg-emerald-400"
            style={{ boxShadow: '0 0 8px #10B981', animation: 'pulse 2s infinite' }}
          />
        </div>
        <div className="w-7 h-1.5 bg-slate-900 rounded-sm" />
      </div>

      {/* Orijinal Detaylı Togg T10X */}
      <div className="relative z-10 w-[84%] sm:w-[78%] max-w-[520px] flex items-center justify-center translate-y-1">
        <img
          src="/images/car-togg-red.svg"
          alt="Togg T10X Kasko Güvencesi"
          className="w-full h-auto drop-shadow-2xl block"
          width={680}
          height={245}
        />
        {/* Far Işığı */}
        <div className="absolute -bottom-2 -right-8 w-36 h-14 bg-gradient-to-r from-sky-200/50 via-sky-100/20 to-transparent rounded-full blur-md -rotate-6 pointer-events-none" />
      </div>

      {/* Ürün Vurgu Rozeti */}
      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-sky-200 text-sky-900 text-xs font-black shadow-md">
          <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
          <span>Genişletilmiş Kasko & İkame Araç</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 1.1 Zorunlu Trafik Sigortası Sahnesi (İki Araç: Mavi Sedan + Kırmızı Togg, Trafik Işığı, Güvenli Mesafe)
 */
function OtoSceneTrafik() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      {/* Gökyüzü */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#E0F2FE] via-[#F8FAFC] to-[#FAF5EB]" />

      {/* Şehir Silüeti */}
      <div className="absolute inset-x-0 bottom-4 h-36 z-0 opacity-30 flex items-end justify-around px-4 pointer-events-none">
        <div className="w-16 h-32 bg-slate-300/70 border border-slate-300 rounded-t-md" />
        <div className="w-20 h-44 bg-slate-200/80 border border-slate-300 rounded-t-md" />
        <div className="w-14 h-28 bg-slate-300/60 border border-slate-300 rounded-t-md" />
        <div className="w-28 h-36 bg-slate-200/70 border border-slate-300 rounded-t-md" />
      </div>

      {/* Asfalt Çift Şeritli Yol */}
      <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-slate-400/90 to-slate-300/80 border-t border-slate-300">
        <div className="absolute bottom-4 left-0 right-0 h-0.5 border-b-2 border-dashed border-white/80" />
      </div>

      {/* Sol Alan: Akıllı Trafik Işığı (Yeşil Yanıyor) */}
      <div className="absolute left-6 sm:left-12 bottom-5 z-10 flex flex-col items-center">
        <div className="w-6 h-18 bg-slate-900 rounded-md p-1 flex flex-col items-center justify-between border border-slate-700 shadow-md">
          <div className="w-3.5 h-3.5 rounded-full bg-red-950/80 border border-red-900" />
          <div className="w-3.5 h-3.5 rounded-full bg-amber-950/80 border border-amber-900" />
          <div
            className="w-3.5 h-3.5 rounded-full bg-emerald-400"
            style={{ boxShadow: '0 0 10px #10B981', animation: 'pulse 1.5s infinite' }}
          />
        </div>
        <div className="w-1.5 h-16 bg-slate-700" />
        <div className="w-7 h-2 bg-slate-900 rounded-xs" />
      </div>

      {/* Karayolunda İki Araç (Önde Mavi Sedan, Arkada Kırmızı Togg Takip Mesafesinde) */}
      <div className="relative z-10 w-full h-full flex items-center justify-center px-4 translate-y-1">
        {/* Öndeki Araç: Orijinal Mavi Sedan */}
        <div className="absolute right-4 sm:right-10 bottom-3 w-[52%] max-w-[340px] drop-shadow-xl">
          <img
            src="/images/car-colored.svg"
            alt="Karşı Taraf Güvencesi"
            className="w-full h-auto block"
            width={680}
            height={245}
          />
        </div>

        {/* Arkadaki Araç: Kırmızı Togg T10X */}
        <div className="absolute left-14 sm:left-24 bottom-3 w-[46%] max-w-[290px] drop-shadow-2xl">
          <img
            src="/images/car-togg-red.svg"
            alt="Zorunlu Trafik Sigortası"
            className="w-full h-auto block"
            width={680}
            height={245}
          />
        </div>

        {/* Emniyetli Takip Mesafesi Göstergesi */}
        <div className="absolute bottom-9 left-[44%] -translate-x-1/2 z-20 hidden sm:flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-600/90 text-white text-[10px] font-black tracking-wider shadow-md">
          <span>◀ Güvenli Takip ▶</span>
        </div>
      </div>

      {/* Vurgu Rozeti */}
      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-emerald-200 text-emerald-900 text-xs font-black shadow-md">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Yasal Zorunlu Trafik & Karşı Taraf Güvencesi</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 1.2 Sınırsız İMM Sahnesi (Premium Araç, 360° Koruyucu Aura, Altın Kalkan ve "∞ ₺" Teminat)
 */
function OtoSceneImm() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      {/* Mavi / Lacivert Gradyan */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#E0F2FE] via-[#DBEAFE]/60 to-[#FAF5EB]" />

      {/* 360 Derece Konsantrik Koruma Halkaları */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30">
        <div className="w-[320px] h-[320px] rounded-full border-2 border-dashed border-sky-400 animate-spin" style={{ animationDuration: '40s' }} />
        <div className="absolute w-[440px] h-[440px] rounded-full border border-sky-300/60" />
        <div className="absolute w-[560px] h-[560px] rounded-full border border-sky-200/40" />
      </div>

      {/* Asfalt Yol */}
      <div className="absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-slate-300/80 to-slate-200/60 border-t border-slate-300/90">
        <div className="absolute bottom-3.5 left-0 right-0 h-0.5 border-b-2 border-dashed border-slate-400/60" />
      </div>

      {/* Premium Araç */}
      <div className="relative z-10 w-[78%] sm:w-[70%] max-w-[480px] flex items-center justify-center translate-y-2">
        <img
          src="/images/car-togg-red.svg"
          alt="Sınırsız İMM Koruması"
          className="w-full h-auto drop-shadow-2xl block"
          width={680}
          height={245}
        />
      </div>

      {/* Ortada Süzülen Sınırsız İMM Güvence Rozeti */}
      <div className="absolute top-[26%] right-8 sm:right-16 z-20 drop-shadow-xl">
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-sky-950 to-blue-950 text-white border border-sky-400/50 shadow-2xl">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center text-slate-950 font-black text-base shadow-sm">
            ∞
          </div>
          <div className="text-left">
            <div className="text-[10px] uppercase font-extrabold tracking-wider text-sky-300">İMM Teminatı</div>
            <div className="text-xs font-black text-amber-300">Sınırsız ₺ Koruma</div>
          </div>
        </div>
      </div>

      {/* Vurgu Rozeti */}
      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-sky-300 text-sky-950 text-xs font-black shadow-md">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span>Lüks Araç Hasarlarına Karşı Sınırsız Bütçe Kalkanı</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 1.3 Mini Kasko & Çekici Sahnesi (7/24 Sarı Asistans Çekici Kamyonu, Reflektörlü Koniler, Kurtarma Sahnesi)
 */
function OtoSceneCekici() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      {/* Gün Işığı ve Yol Gradyanı */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#FEF3C7]/40 via-[#F0F9FF] to-[#FAF5EB]" />

      {/* Arka Plan Yol Kenarı Silüeti */}
      <div className="absolute inset-x-0 bottom-4 h-32 z-0 opacity-30 flex items-end justify-between px-10 pointer-events-none">
        <div className="w-12 h-24 bg-slate-300/60 rounded-t-md" />
        <div className="w-16 h-30 bg-slate-200/70 rounded-t-md" />
        <div className="w-14 h-22 bg-slate-300/50 rounded-t-md" />
      </div>

      {/* Asfalt Yol */}
      <div className="absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-slate-400/80 to-slate-300/70 border-t border-slate-300">
        <div className="absolute bottom-3.5 left-0 right-0 h-0.5 border-b-2 border-dashed border-white/70" />
      </div>

      {/* Vektörel 7/24 Acil Yol Yardım Çekici Kamyonu + Binek Araç */}
      <div className="relative z-10 w-full h-full flex items-center justify-center px-4 translate-y-1">
        <svg className="w-[88%] sm:w-[80%] max-w-[520px] h-auto drop-shadow-xl" viewBox="0 0 540 220" fill="none">
          {/* Çekici Platformu & Şasi */}
          <rect x="70" y="145" width="220" height="14" rx="3" fill="#1E293B" />
          <rect x="80" y="132" width="200" height="14" rx="2" fill="#F59E0B" />
          <line x1="80" y1="139" x2="280" y2="139" stroke="#D97706" strokeWidth="2" strokeDasharray="6 4" />

          {/* Çekici Vinci & Kaldırma Kolu */}
          <polygon points="170,132 150,85 162,85 185,132" fill="#475569" />
          <polygon points="160,85 175,85 240,115 235,122" fill="#64748B" />
          {/* Çelik Çekme Halatı */}
          <line x1="238" y1="118" x2="285" y2="148" stroke="#334155" strokeWidth="2.5" strokeDasharray="3 2" />

          {/* Çekici Kabini (Sarı Modern Asistans Kamyonu) */}
          <path d="M280 159 H385 V122 C385 110, 375 100, 362 100 H328 L308 122 H280 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="2.5" />
          {/* Kabin Camı */}
          <polygon points="325,106 358,106 372,124 325,124" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.8" />
          {/* Kapı Çizgisi */}
          <rect x="315" y="124" width="45" height="32" fill="none" stroke="#B45309" strokeWidth="1.5" />
          {/* 7/24 Asistans Yazısı */}
          <text x="323" y="142" fill="#78350F" fontSize="10" fontWeight="900" fontFamily="sans-serif">7/24</text>
          <text x="320" y="152" fill="#78350F" fontSize="8" fontWeight="700" fontFamily="sans-serif">YOL YARDIM</text>

          {/* Tepe Döner Lambası (Flashing Amber Beacon) */}
          <rect x="340" y="94" width="16" height="6" rx="2" fill="#EF4444" className="animate-pulse" />
          <circle cx="348" cy="97" r="10" fill="#F59E0B" opacity="0.35" className="animate-ping" />

          {/* Çekici Tekerlekleri */}
          <g>
            <circle cx="120" cy="165" r="16" fill="#0F172A" stroke="#475569" strokeWidth="3" />
            <circle cx="120" cy="165" r="7" fill="#94A3B8" />
            <circle cx="160" cy="165" r="16" fill="#0F172A" stroke="#475569" strokeWidth="3" />
            <circle cx="160" cy="165" r="7" fill="#94A3B8" />
            <circle cx="345" cy="165" r="16" fill="#0F172A" stroke="#475569" strokeWidth="3" />
            <circle cx="345" cy="165" r="7" fill="#94A3B8" />
          </g>

          {/* Platformdaki Mini Koruma Altındaki Binek Araç */}
          <g transform="translate(60, 48) scale(0.65)">
            <path d="M70 120 C85 100, 115 90, 145 90 H195 C220 90, 245 100, 260 120 L275 125 C282 128, 285 135, 280 142 H60 C55 135, 58 128, 65 125 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="3" />
            <polygon points="120,96 185,96 210,118 100,118" fill="#E0F2FE" />
            <circle cx="95" cy="142" r="14" fill="#1E293B" />
            <circle cx="95" cy="142" r="6" fill="#CBD5E1" />
            <circle cx="240" cy="142" r="14" fill="#1E293B" />
            <circle cx="240" cy="142" r="6" fill="#CBD5E1" />
          </g>

          {/* Trafik Güvenlik Konileri */}
          <g transform="translate(425, 140)">
            <polygon points="12,0 0,26 24,26" fill="#EA580C" />
            <rect x="3" y="10" width="18" height="4" fill="#FFFFFF" />
            <rect x="0" y="24" width="24" height="4" fill="#C2410C" />
          </g>
          <g transform="translate(460, 144)">
            <polygon points="10,0 0,22 20,22" fill="#EA580C" />
            <rect x="2.5" y="8" width="15" height="3.5" fill="#FFFFFF" />
            <rect x="0" y="20" width="20" height="3.5" fill="#C2410C" />
          </g>
        </svg>
      </div>

      {/* Vurgu Rozeti */}
      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-amber-300 text-amber-950 text-xs font-black shadow-md">
          <Truck className="w-3.5 h-3.5 text-amber-600" />
          <span>7/24 Acil Yol Yardım, Çekici & İkame Araç Hizmeti</span>
        </div>
      </div>
    </div>
  );
}

export function ModernOtoShowcaseScene({ activeIndex }: { activeIndex: number }) {
  if (activeIndex === 1) return <OtoSceneTrafik />;
  if (activeIndex === 2) return <OtoSceneImm />;
  if (activeIndex === 3) return <OtoSceneCekici />;
  return <OtoSceneKasko />;
}

/* ========================================================================= */
/* 2. SAĞLIK SİGORTALARI VİTRİN SAHNELERİ (4 FARKLI ÜRÜN İÇİN 4 FARKLI GÖRSEL)*/
/* ========================================================================= */

/**
 * 2.0 Tamamlayıcı Sağlık (TSS) Sahnesi (Özel Klinik, VIP Ambulans, EKG Dalgaları)
 */
function SaglikSceneTss() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-b from-[#DCFCE7]/60 via-[#F0FDF4]/50 to-[#FAF8F5]" />

      {/* EKG Nabız Çizgisi */}
      <div className="absolute top-2 left-0 right-0 z-10 opacity-35 px-6">
        <svg className="w-full h-6" viewBox="0 0 600 30" fill="none">
          <path d="M0 15 H200 L212 4 L224 26 L236 15 L250 15 L258 9 L266 21 L274 15 H600" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* Orijinal Klinik & Ambulans Vektör Sanatı */}
      <div className="relative z-10 w-full h-full max-w-[560px] flex items-center justify-center px-4 translate-y-1">
        <img
          src="/images/clinic-right-unified.svg"
          alt="Tamamlayıcı Sağlık ve Özel Hastane Konforu"
          className="w-full h-auto max-h-[100%] object-contain drop-shadow-xl block"
          width={616}
          height={472}
        />
        {/* Canlı Duman */}
        <div className="absolute top-[8%] right-[22%] pointer-events-none">
          <svg width="40" height="60" viewBox="0 0 50 70" fill="none">
            <circle cx="24" cy="55" r="5" fill="#CBD5E1" opacity="0.6" className="animate-pulse" />
            <circle cx="21" cy="40" r="7" fill="#E2E8F0" opacity="0.5" />
            <circle cx="18" cy="25" r="9" fill="#F1F5F9" opacity="0.4" />
          </svg>
        </div>
      </div>

      {/* Vurgu Rozeti */}
      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-emerald-200 text-emerald-950 text-xs font-black shadow-md">
          <HeartPulse className="w-3.5 h-3.5 text-emerald-600" />
          <span>SGK Anlaşmalı Seçkin Özel Hastanelerde Ek Ücret Ödemeden Tedavi</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 2.1 Özel Sağlık Sigortası (ÖSS) Sahnesi (A+ VIP Medikal Kule, Helikopter Pisti, Uzman Hekim)
 */
function SaglikSceneOss() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-b from-[#DCFCE7]/70 via-[#E0F2FE]/40 to-[#FAF8F5]" />

      {/* Arka Plan Modern A+ VIP Hastane Binası */}
      <div className="relative z-10 w-full h-full flex items-center justify-center px-4">
        <svg className="w-[84%] sm:w-[78%] max-w-[500px] h-auto drop-shadow-2xl" viewBox="0 0 500 240" fill="none">
          {/* Hastane Kulesi */}
          <rect x="180" y="30" width="170" height="190" rx="8" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="195" y="45" width="140" height="15" rx="3" fill="#E2E8F0" />
          {/* Çatı Helikopter Pisti (H) */}
          <rect x="230" y="16" width="70" height="14" rx="3" fill="#334155" />
          <circle cx="265" cy="23" r="5" fill="#EF4444" />
          <text x="261" y="27" fill="#FFFFFF" fontSize="9" fontWeight="900">H</text>

          {/* Kırmızı Hilal / Medikal Artı Rozeti */}
          <circle cx="265" cy="80" r="18" fill="#10B981" />
          <rect x="262" y="70" width="6" height="20" rx="1.5" fill="#FFFFFF" />
          <rect x="255" y="77" width="20" height="6" rx="1.5" fill="#FFFFFF" />

          {/* Cam Pencereler Grid */}
          <g fill="#BAE6FD" opacity="0.8">
            <rect x="200" y="110" width="22" height="16" rx="2" />
            <rect x="230" y="110" width="22" height="16" rx="2" />
            <rect x="278" y="110" width="22" height="16" rx="2" />
            <rect x="308" y="110" width="22" height="16" rx="2" />

            <rect x="200" y="135" width="22" height="16" rx="2" />
            <rect x="230" y="135" width="22" height="16" rx="2" />
            <rect x="278" y="135" width="22" height="16" rx="2" />
            <rect x="308" y="135" width="22" height="16" rx="2" />

            <rect x="200" y="160" width="22" height="16" rx="2" />
            <rect x="230" y="160" width="22" height="16" rx="2" />
            <rect x="278" y="160" width="22" height="16" rx="2" />
            <rect x="308" y="160" width="22" height="16" rx="2" />
          </g>

          {/* Giriş Kapısı */}
          <rect x="245" y="185" width="40" height="35" rx="3" fill="#38BDF8" opacity="0.9" />

          {/* Sol: Doktor / Cerrah Figürü */}
          <g transform="translate(100, 105)">
            <circle cx="30" cy="20" r="12" fill="#FED7AA" stroke="#475569" strokeWidth="2" />
            <path d="M18 18 C18 10, 42 10, 42 18 Z" fill="#0F172A" />
            {/* Beyaz Önlük */}
            <path d="M15 45 C15 32, 45 32, 45 45 L48 100 H12 Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
            {/* Steteskop */}
            <path d="M24 38 C24 50, 36 50, 36 38" fill="none" stroke="#0284C7" strokeWidth="2" />
            <circle cx="30" cy="52" r="3" fill="#0284C7" />
          </g>

          {/* Sağ: VIP Sağlık Yıldızları */}
          <g transform="translate(370, 70)">
            <rect x="0" y="0" width="95" height="75" rx="10" fill="#0F172A" opacity="0.92" />
            <text x="12" y="24" fill="#38BDF8" fontSize="10" fontWeight="900">A+ VIP HASTANE</text>
            <text x="12" y="42" fill="#E2E8F0" fontSize="9" fontWeight="700">★ ★ ★ ★ ★</text>
            <text x="12" y="60" fill="#34D399" fontSize="9" fontWeight="800">Sınırsız Yatarak</text>
          </g>
        </svg>
      </div>

      {/* Vurgu Rozeti */}
      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-emerald-300 text-emerald-950 text-xs font-black shadow-md">
          <Building2 className="w-3.5 h-3.5 text-teal-600" />
          <span>A+ VIP Özel Hastane Zincirlerinde Sınırsız Teminat</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 2.2 Aile Sağlık Paketi Sahnesi (Mutlu Aile, Koruyucu Zümrüt Sağlık Kubbesi, İndirim Rozeti)
 */
function SaglikSceneAile() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-b from-[#DCFCE7]/70 via-[#F0FDF4] to-[#FAF8F5]" />

      {/* Koruyucu Yeşil Enerji Kubbesi */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
        <div className="w-[360px] h-[360px] rounded-full border-2 border-dashed border-emerald-400" />
        <div className="absolute w-[460px] h-[460px] rounded-full border border-emerald-300/60" />
      </div>

      {/* Modern Çizgisel Aile Kompozisyonu */}
      <div className="relative z-10 w-full h-full flex items-center justify-center px-4">
        <svg className="w-[82%] sm:w-[76%] max-w-[480px] h-auto drop-shadow-xl" viewBox="0 0 460 220" fill="none">
          {/* Baba Figürü */}
          <g transform="translate(130, 45)">
            <circle cx="30" cy="22" r="14" fill="#FED7AA" stroke="#334155" strokeWidth="2.5" />
            <path d="M16 18 C16 8, 44 8, 44 18 Z" fill="#0F172A" />
            <path d="M12 48 C12 36, 48 36, 48 48 L52 140 H8 Z" fill="#0284C7" stroke="#0369A1" strokeWidth="2.5" />
          </g>

          {/* Anne Figürü */}
          <g transform="translate(260, 52)">
            <circle cx="28" cy="20" r="13" fill="#FED7AA" stroke="#334155" strokeWidth="2.5" />
            <path d="M12 25 C12 8, 44 8, 44 25 Z" fill="#92400E" />
            <path d="M10 44 C10 34, 46 34, 46 44 L52 135 H4 Z" fill="#EC4899" stroke="#BE185D" strokeWidth="2.5" />
          </g>

          {/* Çocuk Figürü */}
          <g transform="translate(200, 95)">
            <circle cx="24" cy="16" r="11" fill="#FED7AA" stroke="#334155" strokeWidth="2.5" />
            <path d="M13 14 C13 5, 35 5, 35 14 Z" fill="#D97706" />
            <path d="M12 34 C12 26, 36 26, 36 34 L40 90 H8 Z" fill="#10B981" stroke="#047857" strokeWidth="2.5" />
          </g>

          {/* Zümrüt Kalp */}
          <g transform="translate(205, 10)">
            <path d="M25 38 C10 24, 0 14, 8 4 C16 -4, 25 6, 25 6 C25 6, 34 -4, 42 4 C50 14, 40 24, 25 38 Z" fill="#10B981" stroke="#059669" strokeWidth="2" className="animate-pulse" />
            <rect x="23" y="12" width="4" height="12" fill="#FFFFFF" />
            <rect x="19" y="16" width="12" height="4" fill="#FFFFFF" />
          </g>
        </svg>
      </div>

      {/* Aile İndirimi Rozeti */}
      <div className="absolute top-[28%] right-8 sm:right-16 z-20 drop-shadow-xl">
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-emerald-950 text-white border border-emerald-400/50 shadow-2xl">
          <Users className="w-4 h-4 text-emerald-400" />
          <div className="text-left">
            <div className="text-[10px] uppercase font-extrabold text-emerald-300">Özel Aile Paketi</div>
            <div className="text-xs font-black text-amber-300">%20 Bütçe İndirimi</div>
          </div>
        </div>
      </div>

      {/* Vurgu Rozeti */}
      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-emerald-300 text-emerald-950 text-xs font-black shadow-md">
          <Users className="w-3.5 h-3.5 text-emerald-600" />
          <span>Tek Poliçede Anne, Baba ve Çocuklara Kapsamlı Güvence</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 2.3 Check-Up & Diş Paketi Sahnesi (Gleaming Diş Vektörü, Steteskop, Onaylı Sağlık Listesi)
 */
function SaglikSceneCheckup() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-b from-[#DCFCE7]/60 via-[#F0FDF4] to-[#FAF8F5]" />

      <div className="relative z-10 w-full h-full flex items-center justify-center px-4">
        <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-10">
          <div className="relative flex items-center justify-center">
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-white shadow-xl border border-emerald-100 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/10 to-teal-500/5" />
              <svg className="w-18 h-18 sm:w-22 sm:h-22 text-emerald-600 drop-shadow-md" viewBox="0 0 100 100" fill="none">
                <path
                  d="M25 25 C20 40, 20 65, 35 85 C42 75, 45 60, 50 60 C55 60, 58 75, 65 85 C80 65, 80 40, 75 25 C70 12, 58 16, 50 20 C42 16, 30 12, 25 25 Z"
                  fill="#FFFFFF"
                  stroke="#059669"
                  strokeWidth="4"
                />
                <circle cx="38" cy="35" r="3" fill="#6EE7B7" />
                <circle cx="62" cy="35" r="3" fill="#6EE7B7" />
              </svg>
              <Sparkles className="w-5 h-5 text-amber-400 absolute top-2 right-2 animate-pulse fill-amber-400" />
            </div>
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg text-left space-y-2">
            <div className="text-[11px] font-black uppercase text-slate-400 tracking-wider">Poliçeye Dahil Ayrıcalıklar</div>
            <div className="space-y-1.5 text-xs sm:text-sm font-bold text-slate-800">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Yıllık Tam Kan & Biyokimya Check-Up</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Diş Taşı Temizliği & Rutin Bakım</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Rutin Göz ve Görme Muayenesi</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>7/24 Canlı Online Doktor Danışmanlığı</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-emerald-300 text-emerald-950 text-xs font-black shadow-md">
          <Activity className="w-3.5 h-3.5 text-emerald-600" />
          <span>Yıllık Ücretsiz Check-Up ve Diş Paketi Avantajı</span>
        </div>
      </div>
    </div>
  );
}

export function ModernSaglikShowcaseScene({ activeIndex }: { activeIndex: number }) {
  if (activeIndex === 1) return <SaglikSceneOss />;
  if (activeIndex === 2) return <SaglikSceneAile />;
  if (activeIndex === 3) return <SaglikSceneCheckup />;
  return <SaglikSceneTss />;
}

/* ========================================================================= */
/* 3. HAYAT & FERDİ KAZA VİTRİN SAHNELERİ (4 FARKLI ÜRÜN İÇİN 4 FARKLI GÖRSEL)*/
/* ========================================================================= */

/**
 * 3.0 Ferdi Kaza Sigortası Sahnesi (Orijinal Huzurlu Yaşam Figürü, Köpek, 1.000.000 TL Rozet)
 */
function HayatSceneFerdiKaza() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-b from-[#EEF2FF] via-[#F5F3FF] to-[#FAF8F5]" />

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
        <div className="w-[300px] h-[300px] rounded-full border border-indigo-400/40" />
        <div className="absolute w-[400px] h-[400px] rounded-full border border-indigo-400/20" />
      </div>

      <div className="relative z-10 w-full h-full max-w-[560px] flex items-center justify-center px-4">
        <img
          src="/images/guy.921bc398.svg"
          alt="Huzurlu Yaşam ve Hayat Güvencesi"
          className="w-full h-auto max-h-[96%] object-contain drop-shadow-xl block"
          width={778}
          height={475}
        />
        <div className="absolute top-[28%] right-[8%] sm:right-[14%] pointer-events-none drop-shadow-xl">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-indigo-950/90 backdrop-blur-md border border-indigo-400/40 text-white shadow-2xl">
            <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400" />
            <div className="text-left">
              <div className="text-[10px] font-medium text-indigo-200">Yaşam Teminatı</div>
              <div className="text-[12px] font-black text-amber-400">1.000.000 ₺</div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-indigo-200 text-indigo-950 text-xs font-black shadow-md">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
          <span>Kapsamlı Ferdi Kaza ve Acil Tedavi Teminatı</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 3.1 Hayat Sigortası Sahnesi (Sevdiklerinizi Saran Koruyucu Altın & Mor Yaşam Kalkanı)
 */
function HayatSceneHayat() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-b from-[#EEF2FF] via-[#EDE9FE] to-[#FAF8F5]" />

      <div className="relative z-10 w-full h-full flex items-center justify-center px-4">
        <svg className="w-[82%] sm:w-[75%] max-w-[480px] h-auto drop-shadow-2xl" viewBox="0 0 460 220" fill="none">
          <path
            d="M230 18 L340 55 C340 130, 290 185, 230 205 C170 185, 120 130, 120 55 Z"
            fill="url(#hayatShieldGrad)"
            stroke="#6366F1"
            strokeWidth="3"
          />
          <defs>
            <linearGradient id="hayatShieldGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#818CF8" stopOpacity="0.35" />
            </linearGradient>
          </defs>

          <g transform="translate(195, 75)">
            <polygon points="35,15 10,38 60,38" fill="#F59E0B" />
            <rect x="18" y="38" width="34" height="30" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
            <rect x="30" y="50" width="10" height="18" fill="#D97706" />
            <circle cx="35" cy="18" r="8" fill="#EF4444" />
          </g>

          <path d="M150 160 C180 180, 210 190, 230 190 C250 190, 280 180, 310 160" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>

      <div className="absolute top-[26%] right-8 sm:right-14 z-20 drop-shadow-xl">
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-indigo-950 text-white border border-indigo-400/50 shadow-2xl">
          <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400" />
          <div className="text-left">
            <div className="text-[10px] uppercase font-extrabold text-indigo-300">Miras & Yaşam</div>
            <div className="text-xs font-black text-amber-300">Sarsılmaz Koruma</div>
          </div>
        </div>
      </div>

      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-indigo-300 text-indigo-950 text-xs font-black shadow-md">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
          <span>Ailenizin Geleceği ve Yaşam Standartları Kesintisiz Güvencede</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 3.2 Bireysel Emeklilik (BES) Sahnesi (%30 Devlet Katkısı, Fon Büyüme Eğrisi, Altın Birikim)
 */
function HayatSceneBes() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-b from-[#EEF2FF] via-[#FAF5FF] to-[#FAF8F5]" />

      <div className="relative z-10 w-full h-full flex items-center justify-center px-4">
        <svg className="w-[84%] sm:w-[78%] max-w-[500px] h-auto drop-shadow-xl" viewBox="0 0 480 220" fill="none">
          <rect x="80" y="140" width="34" height="50" rx="4" fill="#C7D2FE" />
          <rect x="130" y="115" width="34" height="75" rx="4" fill="#A5B4FC" />
          <rect x="180" y="85" width="34" height="105" rx="4" fill="#818CF8" />
          <rect x="230" y="55" width="34" height="135" rx="4" fill="#6366F1" />
          <rect x="280" y="25" width="34" height="165" rx="4" fill="#4F46E5" />

          <path d="M75 155 Q 180 110, 295 30" fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          <circle cx="295" cy="30" r="7" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />

          <g transform="translate(345, 60)">
            <rect x="0" y="0" width="105" height="95" rx="16" fill="#0F172A" />
            <text x="14" y="28" fill="#FCD34D" fontSize="11" fontWeight="900">DEVLET KATKISI</text>
            <text x="24" y="58" fill="#38BDF8" fontSize="22" fontWeight="900">+%30</text>
            <text x="14" y="78" fill="#E2E8F0" fontSize="9" fontWeight="700">Her Ay Net Nakit</text>
          </g>
        </svg>
      </div>

      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-indigo-300 text-indigo-950 text-xs font-black shadow-md">
          <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
          <span>Her Ay Yatırdığınız Birikime Devletten Net %30 Nakit Destek</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 3.3 Eğitim Güvencesi Sahnesi (Mezuniyet Kebi, Kitaplar, Kampüs Eğitimi)
 */
function HayatSceneEgitim() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-b from-[#EEF2FF] via-[#EDE9FE] to-[#FAF8F5]" />

      <div className="relative z-10 w-full h-full flex items-center justify-center px-4">
        <svg className="w-[82%] sm:w-[75%] max-w-[480px] h-auto drop-shadow-xl" viewBox="0 0 460 220" fill="none">
          <g transform="translate(180, 25)">
            <polygon points="50,0 100,20 50,40 0,20" fill="#1E1B4B" stroke="#4338CA" strokeWidth="2.5" />
            <rect x="30" y="30" width="40" height="20" rx="3" fill="#312E81" />
            <line x1="50" y1="20" x2="88" y2="38" stroke="#F59E0B" strokeWidth="3" />
            <circle cx="88" cy="42" r="4" fill="#F59E0B" />
          </g>

          <g transform="translate(160, 110)">
            <rect x="0" y="55" width="140" height="18" rx="3" fill="#0284C7" stroke="#0369A1" strokeWidth="2" />
            <rect x="15" y="33" width="115" height="18" rx="3" fill="#EC4899" stroke="#BE185D" strokeWidth="2" />
            <rect x="25" y="12" width="95" height="18" rx="3" fill="#10B981" stroke="#047857" strokeWidth="2" />
          </g>
        </svg>
      </div>

      <div className="absolute top-[26%] right-8 sm:right-14 z-20 drop-shadow-xl">
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-indigo-950 text-white border border-indigo-400/50 shadow-2xl">
          <GraduationCap className="w-4 h-4 text-amber-400" />
          <div className="text-left">
            <div className="text-[10px] uppercase font-extrabold text-indigo-300">Eğitim Fonu</div>
            <div className="text-xs font-black text-amber-300">Anaokulundan Üniversiteye</div>
          </div>
        </div>
      </div>

      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-indigo-300 text-indigo-950 text-xs font-black shadow-md">
          <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
          <span>Çocuğunuzun Eğitim Hayatını Her Koşulda Güvenceye Alan Özel Fon</span>
        </div>
      </div>
    </div>
  );
}

export function ModernHayatShowcaseScene({ activeIndex }: { activeIndex: number }) {
  if (activeIndex === 1) return <HayatSceneHayat />;
  if (activeIndex === 2) return <HayatSceneBes />;
  if (activeIndex === 3) return <HayatSceneEgitim />;
  return <HayatSceneFerdiKaza />;
}

/* ========================================================================= */
/* 4. KONUT VE DİĞER SİGORTALAR VİTRİN SAHNELERİ (4 FARKLI ÜRÜN İÇİN 4 GÖRSEL)*/
/* ========================================================================= */

/**
 * 4.0 DASK Zorunlu Deprem Sahnesi (Orijinal Modern Villa, Tüten Baca, Yaşlı Çift)
 */
function DigerSceneDask() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-b from-[#FEF3C7]/60 via-[#FFFBEB]/50 to-[#FAF8F5]" />

      <div className="relative z-10 w-full h-full max-w-[560px] flex items-center justify-center px-4 translate-y-1">
        <img
          src="/images/home-left-colored.svg"
          alt="Modern Konut, Deprem Güvencesi ve Huzurlu Yuva"
          className="w-full h-auto max-h-[100%] object-contain drop-shadow-xl block"
          width={616}
          height={472}
        />
        <div className="absolute top-[8%] left-[24%] pointer-events-none">
          <svg width="40" height="60" viewBox="0 0 50 70" fill="none">
            <circle cx="20" cy="55" r="5" fill="#CBD5E1" opacity="0.6" className="animate-pulse" />
            <circle cx="24" cy="40" r="7" fill="#E2E8F0" opacity="0.5" />
            <circle cx="28" cy="25" r="9" fill="#F1F5F9" opacity="0.4" />
          </svg>
        </div>
      </div>

      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-amber-300 text-amber-950 text-xs font-black shadow-md">
          <Home className="w-3.5 h-3.5 text-amber-600" />
          <span>DASK Zorunlu Deprem Sigortası ile Yasal Güvence</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 4.1 Konut & Eşya Paketi Sahnesi (Rezidans Mimarisi, Yangın & Hırsızlık Altın Kalkanı)
 */
function DigerSceneKonutEsya() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-b from-[#FEF3C7]/70 via-[#FFF7ED] to-[#FAF8F5]" />

      <div className="relative z-10 w-full h-full max-w-[560px] flex items-center justify-center px-4 translate-y-1">
        <img
          src="/images/home-right.2fe2559b.svg"
          alt="Konut ve Eşya Sigortası"
          className="w-full h-auto max-h-[95%] object-contain drop-shadow-xl block opacity-90"
          width={616}
          height={472}
        />
      </div>

      <div className="absolute top-[26%] right-8 sm:right-14 z-20 drop-shadow-xl">
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-amber-950 text-white border border-amber-400/50 shadow-2xl">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <div className="text-left">
            <div className="text-[10px] uppercase font-extrabold text-amber-300">Eşya & Konut</div>
            <div className="text-xs font-black text-amber-200">Yangın & Hırsızlık Koruması</div>
          </div>
        </div>
      </div>

      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-amber-300 text-amber-950 text-xs font-black shadow-md">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
          <span>Evinizi, Elektronik Eşyalarınızı ve Bütçenizi Koruyan Tam Paket</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 4.2 Yurt Dışı Seyahat Sahnesi (Süzülen Uçak, Tekerlekli Bavul, Pasaport & Schengen Vize)
 */
function DigerSceneSeyahat() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-b from-[#E0F2FE]/70 via-[#FEF3C7]/40 to-[#FAF8F5]" />

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
        <div className="w-[340px] h-[340px] rounded-full border border-sky-400" />
        <ellipse cx="50%" cy="50%" rx="170" ry="60" fill="none" stroke="#0284C7" strokeWidth="1.5" />
      </div>

      <div className="absolute top-8 right-12 z-10 opacity-90 drop-shadow-lg">
        <svg width="130" height="42" viewBox="0 0 120 40" fill="none">
          <line x1="0" y1="20" x2="45" y2="20" stroke="#FFFFFF" strokeWidth="3" strokeDasharray="5 3" opacity="0.9" />
          <path d="M45 20 C60 14, 90 14, 110 14 C118 14, 122 18, 115 22 L52 26 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.6" />
          <polygon points="52,20 44,8 58,18" fill="#EF4444" stroke="#0F172A" strokeWidth="1.2" />
          <polygon points="75,20 65,33 82,22" fill="#DC2626" stroke="#0F172A" strokeWidth="1.2" />
        </svg>
      </div>

      <div className="relative z-10 w-full h-full flex items-center justify-center px-4">
        <svg className="w-[75%] sm:w-[65%] max-w-[420px] h-auto drop-shadow-2xl" viewBox="0 0 420 220" fill="none">
          <g transform="translate(140, 45)">
            <rect x="35" y="0" width="30" height="30" rx="3" fill="none" stroke="#64748B" strokeWidth="3" />
            <rect x="15" y="25" width="70" height="105" rx="12" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
            <line x1="30" y1="40" x2="30" y2="115" stroke="#D97706" strokeWidth="2.5" />
            <line x1="50" y1="40" x2="50" y2="115" stroke="#D97706" strokeWidth="2.5" />
            <line x1="70" y1="40" x2="70" y2="115" stroke="#D97706" strokeWidth="2.5" />
            <circle cx="28" cy="133" r="5" fill="#0F172A" />
            <circle cx="72" cy="133" r="5" fill="#0F172A" />
          </g>

          <g transform="translate(235, 90) rotate(12)">
            <rect x="0" y="0" width="55" height="75" rx="5" fill="#1E3A8A" stroke="#172554" strokeWidth="2" />
            <circle cx="27" cy="30" r="12" fill="none" stroke="#FCD34D" strokeWidth="1.5" />
            <text x="13" y="55" fill="#FCD34D" fontSize="7" fontWeight="900">PASAPORT</text>
          </g>
        </svg>
      </div>

      <div className="absolute top-[26%] right-8 sm:right-14 z-20 drop-shadow-xl">
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-slate-950 text-white border border-amber-400/50 shadow-2xl">
          <Plane className="w-4 h-4 text-amber-400" />
          <div className="text-left">
            <div className="text-[10px] uppercase font-extrabold text-amber-300">Schengen & Dünya</div>
            <div className="text-xs font-black text-white">30.000 € Vize Teminatı</div>
          </div>
        </div>
      </div>

      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-amber-300 text-amber-950 text-xs font-black shadow-md">
          <Plane className="w-3.5 h-3.5 text-amber-600" />
          <span>Konsolosluk ve Vize Onaylı 30.000 € Seyahat Sağlık Poliçesi</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 4.3 İşyeri & KOBİ Paket Sahnesi (Modern Mağaza Vitrini, "OPEN" Neon Tabelası, Kasa & Stok)
 */
function DigerSceneIsyeri() {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden select-none pointer-events-none animate-in fade-in zoom-in-95 duration-300">
      <div className="absolute inset-0 bg-gradient-to-b from-[#FEF3C7]/70 via-[#FFFBEB] to-[#FAF8F5]" />

      <div className="relative z-10 w-full h-full flex items-center justify-center px-4">
        <svg className="w-[82%] sm:w-[75%] max-w-[480px] h-auto drop-shadow-2xl" viewBox="0 0 460 220" fill="none">
          <rect x="90" y="55" width="280" height="135" rx="6" fill="#FFFFFF" stroke="#64748B" strokeWidth="3" />

          <g>
            <polygon points="75,55 385,55 375,30 85,30" fill="#EA580C" />
            <polygon points="105,55 135,55 130,30 100,30" fill="#FFFFFF" opacity="0.9" />
            <polygon points="165,55 195,55 190,30 160,30" fill="#FFFFFF" opacity="0.9" />
            <polygon points="225,55 255,55 250,30 220,30" fill="#FFFFFF" opacity="0.9" />
            <polygon points="285,55 315,55 310,30 280,30" fill="#FFFFFF" opacity="0.9" />
            <polygon points="345,55 375,55 370,30 340,30" fill="#FFFFFF" opacity="0.9" />
          </g>

          <rect x="110" y="75" width="135" height="95" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" opacity="0.85" />
          <g transform="translate(145, 95)">
            <rect x="0" y="0" width="65" height="26" rx="4" fill="#0F172A" />
            <text x="12" y="18" fill="#10B981" fontSize="13" fontWeight="900" fontFamily="sans-serif">AÇIK</text>
          </g>

          <rect x="265" y="75" width="85" height="115" rx="3" fill="#F8FAFC" stroke="#475569" strokeWidth="2" />
          <circle cx="280" cy="135" r="4" fill="#D97706" />
        </svg>
      </div>

      <div className="absolute top-[26%] right-8 sm:right-14 z-20 drop-shadow-xl">
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-amber-950 text-white border border-amber-400/50 shadow-2xl">
          <Store className="w-4 h-4 text-amber-400" />
          <div className="text-left">
            <div className="text-[10px] uppercase font-extrabold text-amber-300">KOBİ Güvencesi</div>
            <div className="text-xs font-black text-white">Kasa & Demirbaş Koruması</div>
          </div>
        </div>
      </div>

      <div className="absolute top-[17%] left-6 z-20">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/90 backdrop-blur-md border border-amber-300 text-amber-950 text-xs font-black shadow-md">
          <Briefcase className="w-3.5 h-3.5 text-amber-600" />
          <span>İşletmenizi, Ticari Mallarınızı ve Kasanızı 7/24 Koruma Altına Alın</span>
        </div>
      </div>
    </div>
  );
}

export function ModernDigerShowcaseScene({ activeIndex }: { activeIndex: number }) {
  if (activeIndex === 1) return <DigerSceneKonutEsya />;
  if (activeIndex === 2) return <DigerSceneSeyahat />;
  if (activeIndex === 3) return <DigerSceneIsyeri />;
  return <DigerSceneDask />;
}
