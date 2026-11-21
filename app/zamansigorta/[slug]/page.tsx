'use client';

import React from 'react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import {
  BRANCH_LIST,
  ALL_BRANCHES_LIST,
  BranchKey,
  KaskoIllustration,
  TrafikIllustration,
  TssIllustration,
  OssIllustration,
  DaskIllustration,
  BesIllustration,
  SeyahatIllustration,
  FerdiKazaIllustration,
  KonutIllustration,
  HayatIllustration,
  PatiIllustration,
  IsyeriIllustration,
  SiberIllustration,
  SorumlulukIllustration,
} from '@/zamansigorta/components/lead/ZamanProductCards';
import { ZamanLeadForm } from '@/zamansigorta/components/lead/ZamanLeadForm';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Sparkles,
  Zap,
  PhoneCall,
  Headphones,
} from 'lucide-react';

// Desteklenen slug eşleştirmeleri
const SLUG_TO_BRANCH: Record<string, BranchKey> = {
  kasko: 'kasko',
  trafik: 'trafik',
  'tamamlayici-saglik': 'tss',
  tss: 'tss',
  'ozel-saglik': 'oss',
  oss: 'oss',
  dask: 'dask',
  konut: 'konut',
  'ev-konut': 'konut',
  yuvam: 'konut',
  bes: 'bes',
  'bireysel-emeklilik': 'bes',
  hayat: 'hayat',
  'hayat-sigortasi': 'hayat',
  seyahat: 'seyahat',
  'seyahat-saglik': 'seyahat',
  pati: 'pati',
  'evcil-hayvan': 'pati',
  isyeri: 'isyeri',
  ticari: 'isyeri',
  kobi: 'isyeri',
  siber: 'siber',
  'siber-guvence': 'siber',
  'ferdi-kaza': 'ferdi-kaza',
  sorumluluk: 'sorumluluk',
  'mesleki-sorumluluk': 'sorumluluk',
  kefalet: 'sorumluluk',
};

// Branş başlık ve detay bilgileri
const PRODUCT_DETAILS: Record<
  BranchKey,
  {
    title: string;
    badge: string;
    headline: string;
    description: string;
    benefits: string[];
    partnerNote: string;
  }
> = {
  kasko: {
    title: 'Kasko Sigortası',
    badge: 'GENİŞLETİLMİŞ KAPSAM',
    headline: 'Aracınız İçin En Uygun Kasko Teklifini 2 Dakikada Alın',
    description:
      'Kaza, hırsızlık, dolu, sel ve anahtar kaybı gibi tüm risklere karşı aracınızı güvence altına alın. İkame araç ve sınırsız İMM avantajından yararlanın.',
    benefits: [
      '20+ Sigorta şirketinden tek formla anında fiyat karşılaştırması',
      'Sıfır ek ücret: Net acente indirimleri ve özel taksit imkanları',
      '7/24 Kesintisiz çekici, yol yardım ve ikame araç teminatı',
      'Anında resmi poliçe onayı ve Sigorta Bilgi Merkezi (SBM) kaydı',
    ],
    partnerNote: 'Anadolu, Türkiye Sigorta, Aksigorta ve Sompo güvencesiyle',
  },
  trafik: {
    title: 'Zorunlu Trafik Sigortası',
    badge: 'YASAL ZORUNLU GÜVENCE',
    headline: 'Zorunlu Trafik Sigortanızı En İyi Fiyat Garantisiyle Yenileyin',
    description:
      'Trafikte karşılaşabileceğiniz üçüncü şahıs hasarlarına karşı yasal güvencenizi en hesaplı fiyat ve tavan fiyat avantajıyla saniyeler içinde tamamlayın.',
    benefits: [
      'Tavan fiyat garantisi ve şirketler arası anlık taban fiyat sorgusu',
      'Ceza ve gecikme zammı olmadan 3 dakikada poliçe tanzimi',
      'Yüksek limitli İhtiyari Mali Mesuliyet (İMM) ek teminat fırsatı',
      'Poliçeniz kesildiği an e-Devlet ve EGM sistemine otomatik işlenir',
    ],
    partnerNote: 'Türkiye Sigorta, Anadolu, HDI, Sompo ve Quick Sigorta karşılaştırması',
  },
  tss: {
    title: 'Tamamlayıcı Sağlık Sigortası (TSS)',
    badge: '0 TL SGK FARKI',
    headline: 'Özel Hastanelerde 0 TL Fark ile Sağlığınız Güvende',
    description:
      'SGK anlaşmalı seçkin özel hastanelerde muayene, tahlil, görüntüleme ve yatış işlemlerinizde hiçbir fark ücreti ödemeden en kaliteli sağlık hizmetini alın.',
    benefits: [
      'Özel hastanelerde sadece 15 TL devlet katılım payı ile muayene',
      'Yatarak ve ayakta tedavi seçenekleri, sınırsız ameliyat teminatı',
      'Yılda 1 kez ücretsiz check-up, diş bakım paketi ve mamografi hediyesi',
      'Aileniz ve çocuklarınız için %10 aile indirim avantajı',
    ],
    partnerNote: 'Acıbadem Sigorta, Anadolu, Türkiye Sigorta ve Aksigorta anlaşmalı',
  },
  oss: {
    title: 'Özel Sağlık Sigortası (ÖSS)',
    badge: 'A+ HASTANE AĞI',
    headline: 'Dünya Standardında Sağlık Hizmeti ve Kişiye Özel Limitler',
    description:
      'Türkiye’nin ve dünyanın en prestijli sağlık kuruluşlarında, SGK şartı aranmaksızın A+ hastane ağında sınırsız tedavi ayrıcalığı.',
    benefits: [
      'Acıbadem, Memorial, Amerikan Hastanesi ve Koç Sağlık dahil elit hastane ağı',
      'Yurt içi ve yurt dışı tedavi masraflarında tam güvence',
      'Doğum, tüp bebek ve rutin kontrol paketleri ekleme esnekliği',
      'Kişisel sağlık asistanı ve 7/24 VIP doktor danışma hattı',
    ],
    partnerNote: 'Bupa Acıbadem, Mapfre, Türkiye Sigorta ve Anadolu Sigorta elit ağı',
  },
  dask: {
    title: 'DASK Zorunlu Deprem Sigortası',
    badge: 'DEVLET AFET GÜVENCESİ',
    headline: 'Evinizi Deprem ve Doğal Afetlere Karşı Güvenceye Alın',
    description:
      'Doğal Afet Sigortaları Kurumu (DASK) kapsamında konutunuzu deprem, yangın, infilak ve tsunami risklerine karşı en güncel metrekare teminatlarıyla koruyun.',
    benefits: [
      'Elektrik, su ve doğalgaz abonelikleri için zorunlu yasal DASK poliçesi',
      'UAVT adres kodu ile 1 dakikada adres doğrulaması ve teklif hesabı',
      'Enflasyona endeksli güncel bina inşaat bedeli üzerinden tam teminat',
      'Yenileme indirimleri ve anında poliçe PDF iletimi',
    ],
    partnerNote: 'T.C. Hazine ve Maliye Bakanlığı DASK Resmi Acente Entegrasyonu',
  },
  bes: {
    title: 'Bireysel Emeklilik Sistemi (BES)',
    badge: '%30 DEVLET KATKISI',
    headline: 'Geleceğinizi Güvenceye Alın, %30 Devlet Katkısı Kazanın',
    description:
      'Düzenli birikimlerle emeklilikte rahat edin, nakit devlet katkısı ve profesyonel fon yönetimi avantajlarından yararlanın.',
    benefits: [
      '%30 Doğrudan Nakit Devlet Katkısı Desteği',
      'Uzman portföy yöneticileriyle fon getirisi potansiyeli',
      'Esnek ödeme planı ve istendiğinde dondurma imkanı',
      'Biriken tutarı dilediğiniz an online şeffaf takip',
    ],
    partnerNote: "Türkiye'nin en köklü emeklilik ve hayat sigorta şirketleri",
  },
  seyahat: {
    title: 'Seyahat Sağlık Sigortası',
    badge: 'SCHENGEN & VİZE UYUMLU',
    headline: 'Yurt Dışı ve Yurt İçi Seyahatlerinizde Kesintisiz Güvence',
    description:
      'Vize başvuruları (Schengen uyumlu), ani sağlık sorunları, bagaj kaybı ve acil tıbbi tahliye teminatları tek poliçede.',
    benefits: [
      'Tüm dünya konsoloslukları ve Schengen vizesi ile %100 uyumlu',
      '30.000 € Acil Tıbbi Tedavi ve Hastane Teminatı',
      'Kayıp bagaj, rötar ve seyahat iptali tazminatı',
      '7/24 Türkçe Asistans ve Acil Tıbbi Nakil Desteği',
    ],
    partnerNote: 'Konsolosluklar tarafından yetkilendirilmiş resmi sigorta şirketleri',
  },
  'ferdi-kaza': {
    title: 'Ferdi Kaza Sigortası',
    badge: '7/24 YAŞAM GÜVENCESİ',
    headline: 'Beklenmedik Kazalara Karşı Siz ve Sevdikleriniz Güvende',
    description:
      'Gündelik yaşam ve iş kazalarında vefat, daimi sakatlık ve tedavi masraflarını karşılayan kapsamlı kaza teminatı.',
    benefits: [
      'Yüksek vefat ve daimi sakatlık teminat limitleri',
      'Kaza sonucu tedavi masrafları ve hastane gündelik tazminatı',
      'Dünya genelinde 7/24 geçerli kaza koruması',
      'Ödenen primleri gelir vergisi matrahından indirme avantajı',
    ],
    partnerNote: 'Anlaşmalı 20+ sigorta şirketinden en uygun ferdi kaza teklifleri',
  },
  konut: {
    title: 'Konut & Eşya Sigortası',
    badge: 'EV & EŞYA TAM GÜVENCE',
    headline: 'Eviniz ve Değerli Eşyalarınız Tam Kapsamlı Güvence Altında',
    description:
      'Yangın, su baskını, hırsızlık, cam kırılması ve komşuluk mali mesuliyetine karşı hem evinizi hem de eşyalarınızı tek poliçeyle koruyun.',
    benefits: [
      'Ev sahibi veya kiracılara özel avantajlı bina & eşya teminatı',
      'Çilingir, su tesisatı, elektrik tamiri gibi 7/24 ücretsiz konut asistans desteği',
      'Elektronik cihaz ve beyaz eşya koruma paketi',
      'Komşulara ve üçüncü şahıslara verilebilecek hasarlara karşı hukuki koruma',
    ],
    partnerNote: 'Türkiye Sigorta, Anadolu, Sompo ve Aksigorta konut poliçeleri',
  },
  hayat: {
    title: 'Hayat & Yaşam Sigortası',
    badge: 'AİLE VE GELECEK GÜVENCESİ',
    headline: 'Beklenmedik Risklerde Ailenizin Finansal Geleceğini Güvenceye Alın',
    description:
      'Vefat, kritik hastalıklar, kaza sonucu sakatlık ve banka kredi borçlarınızı sıfırlayan kapsamlı teminatlarla sevdiklerinize güvenli bir gelecek sunun.',
    benefits: [
      'Yüksek vefat ve maluliyet tazminat limitleri',
      'Bankalara olan konut ve ihtiyaç kredi borçlarını otomatik kapatma güvencesi',
      'Kanser ve kritik hastalıklar durumunda toplu nakit ödeme desteği',
      'Ödenen primleri gelir vergisi matrahından %15 ila %40 oranında indirme imkanı',
    ],
    partnerNote: 'NN Hayat, Türkiye Hayat Emeklilik, Garanti BBVA ve AgeSA güvencesiyle',
  },
  pati: {
    title: 'Sevimli Dostum Pati Sigortası',
    badge: 'PATİLİ DOSTLARIMIZA ÖZEL',
    headline: 'Kedi ve Köpeğinizin Tüm Sağlık İhtiyaçlarında Yanınızdayız',
    description:
      'Sevimli kedi ve köpek dostlarımızın acil sağlık müdahaleleri, operasyonları, muayene, aşı ve mikroçip ihtiyaçlarını seçkin veteriner ağında güvenceye alın.',
    benefits: [
      'Tüm anlaşmalı veteriner kliniklerinde anında geçerli acil müdahale ve tedavi',
      'Kaza, kırık, yabancı cisim yutma ve zehirlenmelerde %100 masraf karşılama',
      'Yılda 1 kez ücretsiz mikroçip, tırnak kesimi, göz ve kulak temizliği hediyesi',
      'Üçüncü şahıslara ve evcil hayvanlara verilebilecek zararlara karşı hukuki teminat',
    ],
    partnerNote: 'Aksigorta Pati, Sompo Sevimli Dostum ve Ray Sigorta anlaşmalı veteriner ağı',
  },
  isyeri: {
    title: 'İş Yeri & Ticari Paket Sigortası',
    badge: 'KOBİ & ESNAF KALKANI',
    headline: 'İş Yerinizi, Demirbaşlarınızı ve Kazancınızı Risklere Karşı Koruyun',
    description:
      'Yangın, hırsızlık, sel, dahili su, cam kırılması, iş durması ve çalışan sorumluluğuna karşı KOBİ ve ticarethanenizi 360 derece zırhla donatın.',
    benefits: [
      'Bina, dekorasyon, demirbaş, makine ve emtia için tam değer koruması',
      'Olası bir hasarda iş durması ve ciro kaybına karşı nakit gelir desteği',
      'İşveren mali mesuliyet ve 3. şahıs mali mesuliyet teminatları',
      'Cam kırılması, kasa hırsızlığı ve taşınan para güvencesi',
    ],
    partnerNote: 'Anadolu Sigorta, Türkiye Sigorta, Sompo ve Aksigorta KOBİ paketleri',
  },
  siber: {
    title: 'Siber Güvence Sigortası',
    badge: 'DİJİTAL KALKAN & KVKK',
    headline: 'Bireysel ve Kurumsal Dijital Varlıklarınızı Siber Tehditlerden Koruyun',
    description:
      'Banka/kredi kartı dolandırıcılığı, kimlik hırsızlığı, fidye yazılımları (ransomware), veri ihlalleri ve KVKK idari para cezalarına karşı tam finansal kalkan.',
    benefits: [
      'Online alışveriş ve sahte web sitelerinden kaynaklı kart dolandırıcılığı tazminatı',
      'Kimlik sahteciliği, e-Devlet ve dijital hesap ihlallerinde uzman hukuki destek',
      'KOBİ’ler için veri kurtarma masrafları ve sistem kesinti zararı karşılama',
      'Siber şantaj ve fidye yazılımlarında 7/24 siber olay müdahale ekibi desteği',
    ],
    partnerNote: 'HDI Siber Risk, Türkiye Sigorta ve Quick Dijital Güvence',
  },
  sorumluluk: {
    title: 'Mesleki Sorumluluk & Kefalet Sigortası',
    badge: 'PROFESYONEL VE TİCARİ TEMİNAT',
    headline: 'Mesleki Hatalara ve İhale Süreçlerine Karşı Yasal Güvence Sağlayın',
    description:
      'Hekimler (malpraktis), mali müşavirler, mimar-mühendisler ve kamu/özel ihale süreçlerinde banka teminat mektubu yerine geçen kefalet senetleri tek adreste.',
    benefits: [
      'Banka kredi limitlerinizi tüketmeyen, bilançoyu etkilemeyen İhale Kefalet Senedi',
      'Hekimler için zorunlu tıbbi kötü uygulama (malpraktis) tam güvencesi',
      'Mali müşavir ve bağımsız denetçilere yönelik SGK ve vergi ceza koruması',
      'Mimar ve mühendisler için proje hata ve kusurlarına karşı mesleki sorumluluk',
    ],
    partnerNote: 'Türkiye Sigorta, Sompo, HDI ve Quick Kefalet Sigortası ortaklığıyla',
  },
};

export default function ZamanProductQuotePage() {
  const params = useParams();
  const rawSlug = Array.isArray(params?.slug) ? params.slug[0] : (params?.slug as string) || 'kasko';

  const branchKey = SLUG_TO_BRANCH[rawSlug];

  if (!branchKey) {
    notFound();
  }

  const details = PRODUCT_DETAILS[branchKey];
  const currentBranchItem = ALL_BRANCHES_LIST.find((b) => b.id === branchKey) || ALL_BRANCHES_LIST[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      
      {/* ============================================================= */}
      {/* ÜST BAR: LOGO, GERİ DÖNÜŞ VE DESTEK BİLGİSİ                    */}
      {/* ============================================================= */}
      <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-40 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          
          {/* Sol: Geri Dön Butonu & Logo */}
          <div className="flex items-center gap-3 sm:gap-6">
            <Link
              href="/zamansigorta"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-slate-700 hover:text-blue-600 bg-slate-100 hover:bg-blue-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Ana Sayfaya Dön</span>
            </Link>

            <div className="hidden sm:block w-px h-6 bg-slate-200" />

            <Link href="/zamansigorta" className="flex items-center gap-2 group">
              <span className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-sm shadow-xs group-hover:bg-blue-700 transition-colors">
                Z
              </span>
              <div className="flex flex-col">
                <span className="text-base sm:text-lg font-black tracking-tight text-slate-900 leading-none">
                  ZMN <span className="text-blue-600">SİGORTA</span>
                </span>
                <span className="text-[10px] font-bold text-slate-400 tracking-wider">zmnsigorta.com</span>
              </div>
            </Link>
          </div>

          {/* Sağ: 0850 Telefon Destek Butonu ve Canlı Yardım Butonu */}
          <div className="flex items-center gap-2.5">
            <a
              href="tel:08503000000"
              className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(37,99,235,0.25)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.35)] transition-all hover:scale-102 flex items-center gap-2 cursor-pointer"
            >
              <PhoneCall className="w-3.5 h-3.5 text-blue-100" />
              <span>0850 300 00 00</span>
            </a>

            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  window.dispatchEvent(new CustomEvent('zmn:open-live-support'));
                }
              }}
              aria-label="Canlı Yardım Masası"
              className="px-4 sm:px-4.5 py-2 sm:py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white text-xs font-extrabold shadow-[0_4px_14px_rgba(16,185,129,0.35)] hover:shadow-[0_6px_20px_rgba(16,185,129,0.45)] transition-all flex items-center gap-2 cursor-pointer animate-zmn-slow-blink border border-emerald-400/40"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
              </span>
              <Headphones className="w-3.5 h-3.5 text-white" />
              <span>Canlı Yardım</span>
            </button>
          </div>

        </div>
      </header>

      {/* ============================================================= */}
      {/* ANA İÇERİK: TEK SAYFA BÜTÜNLÜĞÜNDE İKİ SÜTUNLU DÜZEN          */}
      {/* ============================================================= */}
      <main className="w-full flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-5 lg:py-6 flex items-center">
        
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          
          {/* =========================================================== */}
          {/* SOL SÜTUN: ÜRÜN TANITIMI, İLLÜSTRASYON & GÜVENCELER         */}
          {/* =========================================================== */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            
            {/* Başlık */}
            <h1 className="text-xl sm:text-2xl lg:text-[28px] font-black text-slate-900 tracking-tight leading-tight">
              {details.headline}
            </h1>

            {/* Açıklama */}
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              {details.description}
            </p>

            {/* Özel İllüstrasyon Kutusu (Kompakt ve Dengeli) */}
            <div className="my-3 sm:my-4 p-3 sm:p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-center h-28 sm:h-32">
              {branchKey === 'kasko' && <KaskoIllustration isSelected={true} />}
              {branchKey === 'trafik' && <TrafikIllustration isSelected={true} />}
              {branchKey === 'tss' && <TssIllustration isSelected={true} />}
              {branchKey === 'oss' && <OssIllustration isSelected={true} />}
              {branchKey === 'dask' && <DaskIllustration isSelected={true} />}
              {branchKey === 'konut' && <KonutIllustration isSelected={true} />}
              {branchKey === 'hayat' && <HayatIllustration isSelected={true} />}
              {branchKey === 'bes' && <BesIllustration isSelected={true} />}
              {branchKey === 'seyahat' && <SeyahatIllustration isSelected={true} />}
              {branchKey === 'pati' && <PatiIllustration isSelected={true} />}
              {branchKey === 'isyeri' && <IsyeriIllustration isSelected={true} />}
              {branchKey === 'siber' && <SiberIllustration isSelected={true} />}
              {branchKey === 'ferdi-kaza' && <FerdiKazaIllustration isSelected={true} />}
              {branchKey === 'sorumluluk' && <SorumlulukIllustration isSelected={true} />}
            </div>

            {/* Avantaj Maddeleri */}
            <div className="space-y-2 pt-0.5">
              {details.benefits.map((benefit, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <div className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3 h-3" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-slate-700 leading-snug">
                    {benefit}
                  </span>
                </div>
              ))}
            </div>

            {/* Şirketler Güven Notu */}
            <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex items-center gap-2 text-[11px] sm:text-xs text-slate-500">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>{details.partnerNote}</span>
            </div>

          </div>

          {/* =========================================================== */}
          {/* SAĞ SÜTUN: MİNİMALİST VE YÜKSEK DÖNÜŞÜMLÜ LEAD FORMU        */}
          {/* =========================================================== */}
          <div className="lg:col-span-7 w-full flex items-center">
            <ZamanLeadForm selectedBranch={branchKey} />
          </div>

        </div>

      </main>

    </div>
  );
}
