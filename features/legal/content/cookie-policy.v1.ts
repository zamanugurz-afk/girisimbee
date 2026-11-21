import { LEGAL_COOKIE_INVENTORY } from '@/features/legal/config/legal-cookie-inventory.config';
import { LEGAL_DOCUMENT_VERSIONS } from '@/features/legal/config/legal-documents.config';
import type { LegalDocumentBody } from '@/features/legal/lib/legal-document.utils';

/**
 * KVKK Çerez ve Takip Teknolojileri Rehberi ile AB e-Privacy direktiflerine tam uyumlu
 * teknik envantere dayalı Çerez Politikası.
 */
export function buildCookiePolicyDocument(): LegalDocumentBody {
  const rows = LEGAL_COOKIE_INVENTORY.map(
    (c) =>
      `• ${c.name}: ${c.purpose} (Kategori: ${c.category === 'necessary' ? 'Zorunlu / Gerekli' : c.category === 'functional' ? 'İşlevsel' : c.category}; Süre: ${c.duration}; Sağlayıcı: ${c.party}; Zorunluluk Durumu: ${c.required ? 'Zorunlu (Açık rıza aranmaz)' : 'İsteğe Bağlı (Kullanıcı onayına tabi)'}).`,
  );

  return {
    meta: LEGAL_DOCUMENT_VERSIONS.cookie_policy,
    intro:
      'İşbu Çerez Politikası, {{tradeName}} Platformu’nda (“Platform”) kullanılan çerezler (cookies) ve benzeri izleme teknolojileri hakkında kullanıcıları bilgilendirmek, çerezlerin kullanım amaçlarını, kategorilerini, hukuki sebeplerini ve çerez tercihlerinin nasıl yönetileceğini KVKK Çerez Rehberi’ne uygun olarak açıklamak amacıyla hazırlanmıştır.',
    sections: [
      {
        id: 'what',
        title: '1. Çerez (Cookie) Nedir ve Nasıl Çalışır?',
        paragraphs: [
          'Çerezler; ziyaret ettiğiniz web siteleri tarafından tarayıcınız veya cihazınızın hafızasına yerleştirilen küçük metin dosyalarıdır. Çerezler sayesinde web sitesi oturumunuzu hatırlar, güvenlik kontrollerini yürütür, tercihlerinizi saklar ve platformun teknik olarak stabil çalışmasını sağlar.',
        ],
      },
      {
        id: 'categories-legal-bases',
        title: '2. Çerez Türleri ve Hukuki İşleme Sebepleri',
        paragraphs: [
          'Platformumuzda kullanılan çerezler fonksiyonlarına ve hukuki sebeplerine göre şu kategorilere ayrılır:',
          'A) Zorunlu / Kesinlikle Gerekli Çerezler: Web sitesinin temel fonksiyonlarının (oturum açma, güvenli gezinme, CSRF güvenliği, çerez tercihlerinin kaydedilmesi) çalışması için elzemdir. Bu çerezler olmadan Platform düzgün çalışamaz. KVKK m. 5/2-c (sözleşmenin kurulması ve ifası) ve m. 5/2-f (meşru menfaat) hukuki sebeplerine dayalı olarak açık rızanız aranmaksızın kullanılır.',
          'B) İşlevsel Çerezler: Web sitesinin kişiselleştirilmiş özellikler (karanlık/aydınlık tema tercihi, dil seçimi vb.) sunmasını sağlar. Varsayılan olarak KAPALIDIR; kullanıcı tercihler ekranından onay vermedikçe devreye alınmaz. Hukuki sebebi KVKK m. 5/1 uyarınca açık rızanızdır.',
          'C) Analitik ve Performans Çerezleri: Ziyaretçi sayıları, sayfa görüntülemeleri, tıklama davranışları gibi anonim veya takma adlı istatistiki ölçümler yaparak sitenin performansını artırmaya yarar. Varsayılan olarak KAPALIDIR; açık rıza verilmedikçe çalıştırılmaz.',
          'D) Pazarlama ve Hedefleme Çerezleri: Kullanıcıların ilgi alanlarına göre özelleştirilmiş reklam ve kampanya sunmak amacıyla kullanılır. Platformumuzda şu an üçüncü taraf reklam izleme pikselleri (Meta Pixel, TikTok Pixel vb.) bulunmamaktadır; ileride entegre edilmesi halinde ayrı açık rıza ile yönetilecektir.',
        ],
      },
      {
        id: 'inventory',
        title: '3. Platformda Kullanılan Çerez Envanteri',
        paragraphs: [
          'Platformumuzda kod seviyesinde doğrulanmış güncel çerez envanteri aşağıdaki gibidir:',
          ...rows,
          'Platformumuzda üçüncü taraf analitik izleme araçları (Google Analytics, GTM, Clarity, Hotjar, Sentry vb.) varsayılan olarak entegre edilmemiştir. Eklenecek her yeni çerez türü için işbu envanter ve tercih paneli eşzamanlı olarak güncellenir.',
        ],
      },
      {
        id: 'manage',
        title: '4. Çerez Tercihlerini Yönetme ve Geri Alma',
        paragraphs: [
          'Çerez tercihlerinizi dilediğiniz her an;',
          '1. Web sayfamızın altındaki (footer) veya ayarlar menüsündeki “Çerez Tercihleri” bağlantısına tıklayarak açılan panelden değiştirebilir veya geri alabilirsiniz.',
          '2. Kullandığınız internet tarayıcısının (Google Chrome, Safari, Mozilla Firefox, Microsoft Edge vb.) “Ayarlar > Gizlilik ve Güvenlik > Çerezler” menüsünden daha önce kaydedilmiş tüm çerezleri silebilir veya engelleyebilirsiniz.',
          'Zorunlu çerezlerin tarayıcı üzerinden tamamen engellenmesi durumunda Platform’a giriş yapma, oturum açma veya form doldurma gibi temel işlevlerde aksamalar yaşanabileceğini hatırlatırız.',
        ],
      },
      {
        id: 'contact',
        title: '5. İletişim',
        paragraphs: [
          'Çerez kullanımımıza ilişkin her türlü soru ve taleplerinizi {{email}} veya {{kvkkEmail}} adreslerine iletebilirsiniz.',
        ],
      },
    ],
  };
}
