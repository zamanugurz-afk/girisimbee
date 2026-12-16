import type {
  ApplicationStep,
  RequiredDocumentItem,
} from '../types/legal-assistant.types';

export interface DocumentApplicationStepCard {
  stepNumber: number;
  tag: string;
  title: string;
  description: string;
  authority: string;
  channel: string;
}

function normalizeTr(value: string): string {
  return value.toLocaleLowerCase('tr-TR');
}

/**
 * Seçili resmi başvuru evrakına özel 3 adımlı başvuru rehberi döndürür.
 * Her evrak kartına tıklandığında alt satırdaki 3 adım sadece o evraka özel olarak güncellenir.
 */
export function getDocumentApplicationSteps(
  doc: RequiredDocumentItem,
  step: ApplicationStep,
  sectorName: string,
  companyTypeLabel: string,
): DocumentApplicationStepCard[] {
  const n = normalizeTr(doc.name);

  if (n.includes('ana sözleşme') || n.includes('kuruluş beyannamesi')) {
    return [
      {
        stepNumber: 1,
        tag: 'MERSİS',
        title: 'MERSİS Girişi ve Unvan Tanımı',
        description: `e-Devlet üzerinden MERSİS'e girip ${companyTypeLabel} unvanını, ${sectorName} NACE kodunu ve ortaklık yapısını girin.`,
        authority: 'Ticaret Bakanlığı MERSİS',
        channel: 'Online Portal',
      },
      {
        stepNumber: 2,
        tag: 'Onay No',
        title: 'Sermaye ve Sözleşme Onayı',
        description: 'Sermaye tutarı, temsil yetkisi ve faaliyet maddelerini tamamlayıp MERSİS talep numarasını oluşturun.',
        authority: step.institution,
        channel: 'E-İmza',
      },
      {
        stepNumber: 3,
        tag: 'Tescil',
        title: 'Sicil Müdürlüğünde İmza ve Tescil',
        description: 'Ticaret veya Esnaf Sicil randevusunda kurucu ortaklarla sözleşmeyi imzalayıp tescil işlemini tamamlayın.',
        authority: step.institution,
        channel: step.durationDays,
      },
    ];
  }

  if (n.includes('imza beyan') || n.includes('imza sirkü')) {
    return [
      {
        stepNumber: 1,
        tag: 'MERSİS No',
        title: 'Talep Numarası ile Noter Başvurusu',
        description: 'MERSİS talep numarası ve kurucu ortak kimlik belgeleriyle herhangi bir notere şahsen başvurun.',
        authority: 'Türkiye Noterler Birliği',
        channel: 'Noter',
      },
      {
        stepNumber: 2,
        tag: 'Tasdik',
        title: 'Tatbiki İmza Beyanı Düzenleme',
        description: `${companyTypeLabel} yetkilisi sıfatıyla noter huzurunda tatbiki imza beyannamesini düzenletip onaylatın.`,
        authority: 'Noterlik Makamı',
        channel: 'Noter Onaylı',
      },
      {
        stepNumber: 3,
        tag: 'İbraz',
        title: 'Sicil Başvuru Dosyasına Ekleme',
        description: 'Onaylı imza beyannamesini Ticaret veya Esnaf Sicil tescil başvuru dosyasına ekleyip teslim edin.',
        authority: step.institution,
        channel: 'Tescil Dosyası',
      },
    ];
  }

  if (n.includes('damga vergisi')) {
    return [
      {
        stepNumber: 1,
        tag: 'Kontrat',
        title: 'Kira Sözleşmesi Tutarının Belirlenmesi',
        description: 'Mülk sahibiyle imzalanan işyeri kira kontratındaki toplam kira bedeli ve süreyi kontrol edin.',
        authority: 'İşletme / Mülk Sahibi',
        channel: 'PDF',
      },
      {
        stepNumber: 2,
        tag: 'Dijital VD',
        title: 'Damga Vergisi Beyanı ve Ödeme',
        description: 'Dijital Vergi Dairesi üzerinden sözleşme damga vergisi beyannamesini verip tahakkuk fişini ödeyin.',
        authority: 'Gelir İdaresi Başkanlığı',
        channel: 'Online Portal',
      },
      {
        stepNumber: 3,
        tag: 'Makbuz',
        title: 'Tahakkuk Fişini Dosyaya Ekleme',
        description: 'Ödeme makbuzunu ve imzalı kira sözleşmesini vergi dairesi yoklama başvuru dosyasına ekleyin.',
        authority: step.institution,
        channel: 'Yoklama Dosyası',
      },
    ];
  }

  if (n.includes('kira')) {
    return [
      {
        stepNumber: 1,
        tag: 'Kontrat',
        title: 'Ticari Kira Kontratı İmzalama',
        description: 'Mülk sahibiyle işyerinin ticari kullanım amacını, aylık kira tutarını ve süresini belirten kontratı imzalayın.',
        authority: 'İşletme / Mülk Sahibi',
        channel: 'Islak İmza',
      },
      {
        stepNumber: 2,
        tag: 'Adres Teyidi',
        title: 'Tapu ve UAVT Adres Eşleştirme',
        description: 'Tapu fotokopisi ve kapı numarasının kira sözleşmesindeki açık adresle birebir uyumlu olduğunu teyit edin.',
        authority: 'UAVT / Belediye',
        channel: 'Kontrol',
      },
      {
        stepNumber: 3,
        tag: 'PDF Yükleme',
        title: 'Sicil ve Vergi Başvurusuna İbraz',
        description: 'İmzalı kira sözleşmesinin taratılmış PDF kopyasını MERSİS ve vergi dairesi başvuru dosyasına ekleyin.',
        authority: step.institution,
        channel: 'PDF',
      },
    ];
  }

  if (n.includes('işe başlama')) {
    return [
      {
        stepNumber: 1,
        tag: 'Dijital VD',
        title: 'İşe Başlama Formu Oluşturma',
        description: `Dijital Vergi Dairesi'ne e-Devlet ile girip ${sectorName} NACE kodunu seçerek İşe Başlama Bildirimini doldurun.`,
        authority: 'Gelir İdaresi Başkanlığı',
        channel: 'Online Portal',
      },
      {
        stepNumber: 2,
        tag: 'e-Tebligat',
        title: 'Ek Belgeler ve e-Tebligat Onayı',
        description: 'Kira kontratı ve sicil bilgilerini sisteme yükleyip zorunlu e-Tebligat aktivasyonunu tamamlayın.',
        authority: 'İnteraktif Vergi Dairesi',
        channel: 'E-İmza',
      },
      {
        stepNumber: 3,
        tag: 'Yoklama',
        title: 'Fiili Yoklama ve Vergi Levhası',
        description: 'Vergi memurunun işyerinde e-yoklama tutanağını onaylaması sonrası vergi levhanızı dijital olarak oluşturun.',
        authority: 'İlçe Vergi Dairesi',
        channel: step.durationDays,
      },
    ];
  }

  if (n.includes('poliçe') || n.includes('sigorta')) {
    return [
      {
        stepNumber: 1,
        tag: 'Teminat',
        title: 'Mevzuat Limitine Uygun Teklif',
        description: 'Yönetmelikte zorunlu tutulan asgari teminat limitine göre yetkili sigorta şirketinden poliçe teklifi alın.',
        authority: 'Sigorta Şirketleri',
        channel: 'Teklif',
      },
      {
        stepNumber: 2,
        tag: 'Poliçe',
        title: 'Şirket Adına Poliçe Tanzimi',
        description: 'Poliçeyi şirket unvanı ve vergi kimlik numarası üzerine düzenletip prim ödeme dekontunu temin edin.',
        authority: 'Sigorta Acentesi / Şirketi',
        channel: 'Asıl Poliçe',
      },
      {
        stepNumber: 3,
        tag: 'Bildirim',
        title: 'Yetkili Kuruma Online Yükleme',
        description: `Onaylı mesleki sorumluluk poliçesini ${step.institution} başvuru portalına yükleyerek tescili tamamlayın.`,
        authority: step.institution,
        channel: step.applicationChannel,
      },
    ];
  }

  if (n.includes('blokaj') || n.includes('sermaye')) {
    return [
      {
        stepNumber: 1,
        tag: 'Banka Hesabı',
        title: 'Potansiyel Vergi No ile Hesap Açma',
        description: 'MERSİS potansiyel vergi numarası ve ana sözleşme ile bankada kuruluş sermaye hesabını açtırın.',
        authority: 'Yetkili Banka Şubesi',
        channel: 'Fiziki Başvuru',
      },
      {
        stepNumber: 2,
        tag: 'Blokaj',
        title: 'Asgari Sermaye Tutarının Bloke Edilmesi',
        description: 'Mevzuat gereği ödenmesi zorunlu sermaye tutarını hesaba yatırıp şirket tesciline kadar bloke ettirin.',
        authority: 'Banka Şubesi',
        channel: 'Dekont',
      },
      {
        stepNumber: 3,
        tag: 'Mektup',
        title: 'Blokaj Mektubunun Kuruma İbrazı',
        description: `Bankadan alınan ıslak imzalı blokaj yazısını ${step.institution} ve sicil dosyasına teslim edin.`,
        authority: step.institution,
        channel: 'Asıl Belge',
      },
    ];
  }

  if (n.includes('ustalık') || n.includes('segem') || n.includes('diploma') || n.includes('mesul müdür')) {
    return [
      {
        stepNumber: 1,
        tag: 'e-Devlet',
        title: 'Yeterlilik Belgesinin Temini',
        description: 'e-Devlet üzerinden barkodlu ustalık belgesi, diploma veya ilgili mesleki sertifika suretini indirin.',
        authority: 'MEB / İlgili Kurum',
        channel: 'Online Portal',
      },
      {
        stepNumber: 2,
        tag: 'Sözleşme',
        title: 'Mesul Müdür Görevlendirme Evrakı',
        description: 'Belge işletme sahibine ait değilse noter onaylı mesul müdür veya tam zamanlı çalışma sözleşmesi hazırlayın.',
        authority: 'Noter / İşletme',
        channel: 'Noter Onaylı',
      },
      {
        stepNumber: 3,
        tag: 'Kurum Onayı',
        title: 'Kurum ve Ruhsat Dosyasına İbraz',
        description: `Onaylı yeterlilik evrakını ${step.institution} başvuru sistemine ve belediye ruhsat dosyasına ekleyin.`,
        authority: step.institution,
        channel: step.applicationChannel,
      },
    ];
  }

  if (n.includes('cihaz') || n.includes('ce/tse') || n.includes('sertifika')) {
    return [
      {
        stepNumber: 1,
        tag: 'ÜTS / CE',
        title: 'CE ve ÜTS Belgelerinin Alınması',
        description: 'Tedarikçi firmadan tüm cihazların CE tip onay sertifikalarını ve ÜTS kayıt numaralarını temin edin.',
        authority: 'Üretici / Tedarikçi',
        channel: 'PDF',
      },
      {
        stepNumber: 2,
        tag: 'Fatura',
        title: 'Cihaz Fatura ve Seri No Eşleştirme',
        description: 'Şirket adına kesilen cihaz faturalarını seri numaralarıyla eşleştirip teknik envanter listesi oluşturun.',
        authority: 'İşletme Dosyası',
        channel: 'Evrak Hazırlık',
      },
      {
        stepNumber: 3,
        tag: 'Denetim',
        title: 'Kurum ve Belediye Denetimine İbraz',
        description: `Teknik cihaz dosyasını ${step.institution} incelemesinde ve belediye ruhsat denetiminde ibraz edin.`,
        authority: step.institution,
        channel: 'Yerinde Kontrol',
      },
    ];
  }

  if (n.includes('tıbbi atık') || n.includes('bertaraf')) {
    return [
      {
        stepNumber: 1,
        tag: 'Başvuru',
        title: 'Çevre Birimine Kayıt Talebi',
        description: 'Büyükşehir Belediyesi Çevre Koruma Dairesi veya lisanslı tıbbi atık bertaraf firmasına başvurun.',
        authority: 'Büyükşehir Belediyesi',
        channel: 'Online / Fiziki',
      },
      {
        stepNumber: 2,
        tag: 'Sözleşme',
        title: 'Yıllık Bertaraf Sözleşmesi İmzalama',
        description: 'İşletme adresini ve atık türünü beyan edip yıllık tıbbi atık toplama sözleşmesini imzalayıp ücretini ödeyin.',
        authority: 'Lisanslı Bertaraf Kurumu',
        channel: 'Sözleşme',
      },
      {
        stepNumber: 3,
        tag: 'İbraz',
        title: 'Ruhsat Başvuru Dosyasına Ekleme',
        description: 'İmzalı tıbbi atık sözleşmesi ve ödeme makbuzunu ilçe belediyesi ruhsat dosyasına ekleyin.',
        authority: 'İlçe Belediyesi',
        channel: 'Ruhsat Dosyası',
      },
    ];
  }

  if (n.includes('oda') && (n.includes('kayıt') || n.includes('sicil'))) {
    return [
      {
        stepNumber: 1,
        tag: 'Evraklar',
        title: 'Oda Kayıt Dosyasının Hazırlanması',
        description: 'Vergi levhası, sicil tescil yazısı, imza beyannamesi, kimlik fotokopisi ve kira kontratını hazırlayın.',
        authority: 'İşletme Hazırlık',
        channel: 'Asıl Belge',
      },
      {
        stepNumber: 2,
        tag: 'Başvuru',
        title: 'Oda Sicil Servisine Başvuru',
        description: `${step.institution} sicil biriminden üyelik beyannamesini doldurup meslek komitesi grubunuzu tescil ettirin.`,
        authority: step.institution,
        channel: step.applicationChannel,
      },
      {
        stepNumber: 3,
        tag: 'Tescil',
        title: 'Kayıt Harcı ve Sicil Belgesi Teslimi',
        description: 'Oda kayıt ücretini ödeyerek resmi oda sicil numaranızı ve üyelik kayıt belgenizi teslim alın.',
        authority: step.institution,
        channel: step.durationDays,
      },
    ];
  }

  if (n.includes('faaliyet belgesi')) {
    return [
      {
        stepNumber: 1,
        tag: 'Üyelik',
        title: 'Aktif Sicil ve Aidat Kontrolü',
        description: `${step.institution} üyeliğinizin aktif olduğunu ve kayıt/aidat ödemesinin tamamlandığını doğrulayın.`,
        authority: step.institution,
        channel: 'Kontrol',
      },
      {
        stepNumber: 2,
        tag: 'e-Belge',
        title: 'Portal veya Gişeden Belge Talebi',
        description: 'e-Oda / TOBB online sistemi veya oda hizmet gişesinden barkodlu güncel faaliyet belgesi talep edin.',
        authority: step.institution,
        channel: 'Online / Gişe',
      },
      {
        stepNumber: 3,
        tag: 'Ruhsat',
        title: 'Belediye Dosyasına İbraz',
        description: 'Son 30 gün içinde düzenlenmiş güncel faaliyet belgesini ilçe belediyesi ruhsat başvurusuna ekleyin.',
        authority: 'İlçe Belediyesi',
        channel: 'PDF',
      },
    ];
  }

  if (n.includes('itfaiye') || n.includes('yangın')) {
    return [
      {
        stepNumber: 1,
        tag: 'Donanım',
        title: 'Yangın Güvenlik Tedbirlerini Tamamlama',
        description: 'TSE onaylı yangın söndürme tüplerini (dolum faturalı), acil çıkış yönlendirmelerini ve tesisatı hazır edin.',
        authority: 'İşletme Hazırlık',
        channel: 'Fiziki Kontrol',
      },
      {
        stepNumber: 2,
        tag: 'Başvuru',
        title: 'İtfaiye Müdürlüğünden Denetim Randevusu',
        description: 'İlçe/Büyükşehir İtfaiye Dairesi\'ne işyeri krokisiyle başvurup muayene harcını yatırarak keşif talep edin.',
        authority: 'İtfaiye Dairesi Başkanlığı',
        channel: 'Fiziki Başvuru',
      },
      {
        stepNumber: 3,
        tag: 'Rapor',
        title: 'Yerinde Muayene ve Rapor Teslimi',
        description: 'İtfaiye ekiplerinin yerinde denetimi sonrası verilen Yangın Önlem Raporu\'nu belediye ruhsat dosyasına ekleyin.',
        authority: 'İtfaiye Denetim Ekibi',
        channel: 'Asıl Belge',
      },
    ];
  }

  if (n.includes('iskan') || n.includes('numarataj')) {
    return [
      {
        stepNumber: 1,
        tag: 'İskan',
        title: 'Yapı Kullanım İzin Belgesi Temini',
        description: 'Mülk sahibinden veya ilçe belediyesi İmar Müdürlüğü arşivinden işyerine ait İskan belgesini temin edin.',
        authority: 'Belediye İmar Müd.',
        channel: 'Resmi Kayıt',
      },
      {
        stepNumber: 2,
        tag: 'Numarataj',
        title: 'Adres Numarataj Krokisi Çıkarma',
        description: 'Belediye Numarataj Servisi\'nden işyerinin bağımsız bölüm ve dış kapı numarasını gösteren belgeyi alın.',
        authority: 'Numarataj Servisi',
        channel: 'PDF',
      },
      {
        stepNumber: 3,
        tag: 'İbraz',
        title: 'Ruhsat Dosyasına Ekleme',
        description: 'İskan belgesi ve numarataj yazısını vergi levhası ve kira kontratı ile birlikte ruhsat dosyasına koyun.',
        authority: 'Ruhsat Müdürlüğü',
        channel: 'Ruhsat Dosyası',
      },
    ];
  }

  if (n.includes('belediye') || n.includes('ruhsat') || n.includes('sıhhi müessese')) {
    return [
      {
        stepNumber: 1,
        tag: 'Dosya',
        title: 'Ruhsat Evraklarının Birleştirilmesi',
        description: 'Vergi levhası, kira kontratı, oda faaliyet belgesi, itfaiye raporu ve iskan belgelerini tek dosyada toplayın.',
        authority: 'İşletme Hazırlık',
        channel: 'PDF / Dosya',
      },
      {
        stepNumber: 2,
        tag: 'Harç & Teslim',
        title: 'Ruhsat Müdürlüğüne Dosya Teslimi',
        description: 'İlçe Belediyesi Ruhsat ve Denetim Müdürlüğü\'ne başvuru beyannamesini teslim edip metrekare harcını ödeyin.',
        authority: 'İlçe Belediyesi Ruhsat Müd.',
        channel: 'Fiziki Başvuru',
      },
      {
        stepNumber: 3,
        tag: 'Denetim',
        title: 'Zabıta Kontrolü ve Ruhsat Teslimi',
        description: 'Zabıta ve sağlık ekiplerinin işyerini yerinde inceleyip onaylamasının ardından çalışma ruhsatınızı alın.',
        authority: 'Zabıta / Ruhsat Müd.',
        channel: step.durationDays,
      },
    ];
  }

  if (n.includes('vergi levhası') || n.includes('ökc') || n.includes('yazar kasa')) {
    return [
      {
        stepNumber: 1,
        tag: 'Yoklama',
        title: 'e-Yoklama Onayının Takibi',
        description: 'Vergi dairesi yoklama memurunun işyerinde tuttuğu fiili yoklama tutanağının sisteme işlenmesini doğrulayın.',
        authority: 'İlçe Vergi Dairesi',
        channel: 'Dijital VD',
      },
      {
        stepNumber: 2,
        tag: 'Vergi Levhası',
        title: 'Dijital Vergi Levhası Oluşturma',
        description: 'Dijital Vergi Dairesi üzerinden barkodlu vergi levhanızı üretip PDF olarak kaydedin ve işletmede bulundurun.',
        authority: 'Gelir İdaresi Başkanlığı',
        channel: 'E-İmza',
      },
      {
        stepNumber: 3,
        tag: 'ÖKC / POS',
        title: 'Yeni Nesil Yazar Kasa POS Aktivasyonu',
        description: 'Yetkili ÖKC servisinden yeni nesil yazar kasa POS cihazını vergi numaranızla eşleştirip mali belleği açtırın.',
        authority: 'Yetkili ÖKC Servisi',
        channel: 'Aktivasyon',
      },
    ];
  }

  if (n.includes('prim ödeme dekont') || n.includes('lehdar teminat')) {
    return [
      {
        stepNumber: 1,
        tag: 'Ödeme',
        title: 'Şirket Hesabından Prim Ödemesi',
        description: 'Mesleki sorumluluk poliçesi primini şirket ticari banka hesabından sigorta şirketine havale/EFT ile ödeyin.',
        authority: 'Ticari Banka',
        channel: 'Dekont',
      },
      {
        stepNumber: 2,
        tag: 'Lehdar',
        title: 'TOBB / SAİK Lehdar Zeyilnamesi',
        description: 'Poliçede asgari teminat tutarı ve TOBB / SAİK lehdar kaydının yer aldığını sigorta şirketine onaylatın.',
        authority: 'Sigorta Şirketi',
        channel: 'PDF',
      },
      {
        stepNumber: 3,
        tag: 'Yükleme',
        title: 'SEDDK / TOBB Portalına İbraz',
        description: 'Prim ödeme dekontu ve onaylı teminat zeyilnamesini TOBB acente levha başvuru ekranına yükleyin.',
        authority: step.institution,
        channel: 'Online Portal',
      },
    ];
  }

  if (n.includes('levha kayıt')) {
    return [
      {
        stepNumber: 1,
        tag: 'TOBB Portal',
        title: 'sigorta.tobb.org.tr Ön Başvurusu',
        description: 'TOBB Sigorta Acenteleri portalına giriş yapıp şirket unvanı, müdür SEGEM ve sermaye belgelerini yükleyin.',
        authority: 'TOBB / SAİK',
        channel: 'Online Portal',
      },
      {
        stepNumber: 2,
        tag: 'İnceleme',
        title: 'Oda Fiziki Kontrol ve SAİK Onayı',
        description: 'Ticaret Odası ekiplerinin ofis teknik kontrolünün ardından dosyanız SAİK inceleme kuruluna sevk edilir.',
        authority: 'SAİK Kurulu',
        channel: '10 - 15 Gün',
      },
      {
        stepNumber: 3,
        tag: 'Levha No',
        title: 'Levha Kayıt Ücreti ve Tescil',
        description: 'TOBB levha kayıt ücretini yatırarak resmi Acente Levha Kayıt Numaranızı ve uygunluk belgenizi alın.',
        authority: 'TOBB / SEDDK',
        channel: 'E-İmza',
      },
    ];
  }

  if (n.includes('hijyen') || n.includes('sterilizasyon') || n.includes('eğitim sertifikası')) {
    return [
      {
        stepNumber: 1,
        tag: 'e-Yaygın',
        title: 'MEB Hijyen Eğitim Başvurusu',
        description: 'İşletmede görev alacak personel için Halk Eğitim Merkezi veya e-Yaygın üzerinden 8 saatlik Hijyen Eğitimine başvurun.',
        authority: 'MEB / Halk Eğitim',
        channel: 'Online / Kurs',
      },
      {
        stepNumber: 2,
        tag: 'Sertifika',
        title: 'e-Devlet Hijyen Belgesi Çıkarma',
        description: 'Eğitimi tamamlayan her çalışanın barkodlu Hijyen Eğitim Belgesini e-Devlet üzerinden PDF olarak indirin.',
        authority: 'e-Devlet Kapısı',
        channel: 'PDF',
      },
      {
        stepNumber: 3,
        tag: 'Dosya',
        title: 'İşyeri Denetim Dosyasına Ekleme',
        description: 'Personel hijyen belgelerini ve sterilizasyon kayıtlarını denetimlerde ibraz edilmek üzere işletme dosyasına koyun.',
        authority: step.institution,
        channel: 'Denetim Dosyası',
      },
    ];
  }

  if (n.includes('kalibrasyon') || n.includes('çevre atık')) {
    return [
      {
        stepNumber: 1,
        tag: 'Kalibrasyon',
        title: 'TSE / Akredite Cihaz Kalibrasyonu',
        description: 'Atölye ve servis ekipmanlarının TSE veya TÜRKAK akredite kuruluşlarca periyodik kalibrasyon raporunu alın.',
        authority: 'TSE / Akredite Kurum',
        channel: 'Teknik Rapor',
      },
      {
        stepNumber: 2,
        tag: 'Atık Sözleşmesi',
        title: 'Atık Yağ / Atıksu Bertaraf Anlaşması',
        description: 'Lisanslı atık toplama firması veya il su idaresi (İSKİ vb.) ile atıksu/yağ tutucu bertaraf sözleşmesi imzalayın.',
        authority: 'Çevre / Su İdaresi',
        channel: 'Sözleşme',
      },
      {
        stepNumber: 3,
        tag: 'İbraz',
        title: 'Teknik Dosyanın Kuruma Teslimi',
        description: `Kalibrasyon sertifikaları ve atık anlaşmasını ${step.institution} teknik uygunluk başvurusuna ekleyin.`,
        authority: step.institution,
        channel: 'PDF',
      },
    ];
  }

  if (n.includes('yerinde denetim') || n.includes('uygunluk raporu')) {
    return [
      {
        stepNumber: 1,
        tag: 'Başvuru',
        title: 'Kurum Denetim Randevusu Talebi',
        description: `${step.institution} birimine teknik evraklarınızı teslim edip yerinde inceleme randevusu oluşturun.`,
        authority: step.institution,
        channel: step.applicationChannel,
      },
      {
        stepNumber: 2,
        tag: 'Keşif',
        title: 'Uzman Ekibin Yerinde Kontrolü',
        description: 'Kurum müfettişlerinin işyerindeki mekansal, hijyenik ve teknik donanım standartlarını yerinde kontrol etmesini sağlayın.',
        authority: step.institution,
        channel: step.durationDays,
      },
      {
        stepNumber: 3,
        tag: 'Onay Raporu',
        title: 'Resmi Uygunluk Raporunu Teslim Alma',
        description: 'Denetim sonrası düzenlenen imzalı Uygunluk Raporu\'nu belediye ruhsat başvuru dosyasına ekleyin.',
        authority: step.institution,
        channel: 'Asıl Belge',
      },
    ];
  }

  if (n.includes('tasdikname') || n.includes('tarife panosu') || n.includes('kayıt makbuzu')) {
    return [
      {
        stepNumber: 1,
        tag: 'Harç Ödeme',
        title: 'Oda Kayıt Ücretinin Ödenmesi',
        description: `${step.institution} veznesine veya online ödeme ekranına giriş kayıt ücretini yatırıp makbuzunuzu alın.`,
        authority: step.institution,
        channel: 'Vezne / Online',
      },
      {
        stepNumber: 2,
        tag: 'Tasdikname',
        title: 'Sicil Tasdiknamesi Teslim Alma',
        description: 'Oda sicil müdürlüğünden işyerinizin tescil numarasını ve faaliyet konusunu gösteren tasdiknameyi alın.',
        authority: step.institution,
        channel: 'Asıl Belge',
      },
      {
        stepNumber: 3,
        tag: 'İbraz',
        title: 'Tarife Panosu ve Ruhsat Dosyası',
        description: 'Varsa onaylı fiyat tarife panosunu işyerinde görünür alana asın, tasdiknameyi belediye dosyasına ekleyin.',
        authority: 'İşletme / Belediye',
        channel: 'Ruhsat Dosyası',
      },
    ];
  }

  // Mesleki yeterlilik / bakanlık izni ve diğer tüm özel belgeler için akıllı 3 adım
  return [
    {
      stepNumber: 1,
      tag: 'Hazırlık',
      title: 'Evrak ve Teknik Dosya Hazırlığı',
      description: `${sectorName} faaliyeti kapsamında "${doc.name}" için gerekli kimlik, adres ve teknik uygunluk belgelerini hazırlayın.`,
      authority: step.institution,
      channel: doc.format,
    },
    {
      stepNumber: 2,
      tag: step.applicationChannel,
      title: 'Yetkili Kuruma Resmi Başvuru',
      description: `${step.institution} birimine ${step.applicationChannel.toLowerCase()} üzerinden başvuruyu iletip işlem harcını yatırın.`,
      authority: step.institution,
      channel: step.applicationChannel,
    },
    {
      stepNumber: 3,
      tag: step.durationDays,
      title: 'Kurum İncelemesi ve Belge Onayı',
      description: `Yetkili kurumun inceleme ve denetimi sonrası onaylanan "${doc.name}" belgesini resmi dosyanıza ekleyin.`,
      authority: step.institution,
      channel: 'Resmi Onay',
    },
  ];
}
