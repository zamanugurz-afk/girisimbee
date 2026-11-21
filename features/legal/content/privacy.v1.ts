import { LEGAL_DOCUMENT_VERSIONS } from '@/features/legal/config/legal-documents.config';
import type { LegalDocumentBody } from '@/features/legal/lib/legal-document.utils';

/**
 * Platform Gizlilik Politikası — KVKK m. 10 Aydınlatma Metni ile tam entegre,
 * 7499 sayılı Kanun sonrası güncellenmiş gizlilik ve veri güvenliği bildirimi.
 */
export function buildPrivacyDocument(): LegalDocumentBody {
  return {
    meta: LEGAL_DOCUMENT_VERSIONS.privacy,
    intro:
      'İşbu Gizlilik Politikası, {{tradeName}} Platformu’nda (“Platform”) kişisel verilerin gizliliğinin, bütünlüğünün ve güvenliğinin sağlanmasına yönelik kurumsal ilkelerimizi ve taahhütlerimizi açıklamaktadır. 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) kapsamındaki yasal aydınlatma yükümlülüklerimiz ve haklarınız “KVKK Aydınlatma Metni”nde detaylandırılmış olup, işbu politika onu tamamlayıcı niteliktedir.',
    sections: [
      {
        id: 'approach',
        title: '1. Gizlilik İlkelerimiz ve Taahhütlerimiz',
        paragraphs: [
          '{{legalName}} (“Platform”), kullanıcılarının kişisel verilerinin gizliliğini temel bir anayasal hak olarak kabul eder. Verileriniz;',
          '• Hukuka ve dürüstlük kurallarına uygun,',
          '• Doğru ve gerektiğinde güncel,',
          '• Belirli, açık ve meşru amaçlar güdülerek,',
          '• İşlendikleri amaçla bağlantılı, sınırlı ve ölçülü,',
          '• İlgili mevzuatta öngörülen veya işlendikleri amaç için gerekli olan süre kadar muhafaza edilmektedir.',
        ],
      },
      {
        id: 'visibility',
        title: '2. İlan ve Profil İçeriklerinin Kamusal Görünürlüğü',
        paragraphs: [
          'Platform üzerinde yayınladığınız ilanlar (girişim ortaklığı, devren dükkan, franchise, iş pozisyonları vb.) nitelikleri gereği internet kullanıcılarına açık olarak listelenir.',
          'Telefon numaranız, yalnızca ilan oluştururken açık rıza vermeniz halinde kamuya gösterilir. Telefonunuzun gizli kalmasını tercih ederseniz, karşı taraf sizinle yalnızca Platform içi iletişim talebi ve mesajlaşma üzerinden bağlantı kurabilir.',
          'Kariyer profiliniz ve özgeçmişiniz ise yalnızca doğrulanmış işverenler ve ilan sahiplerinin incelemesine sunulur.',
        ],
      },
      {
        id: 'security',
        title: '3. Teknik ve İdari Veri Güvenliği Önlemleri',
        paragraphs: [
          'Platformumuz, kişisel verilerin hukuka aykırı işlenmesini, erişilmesini önlemek ve güvenli muhafazasını sağlamak amacıyla Kişisel Verileri Koruma Kurulu’nun Kişisel Veri Güvenliği Rehberi’ne uygun teknik ve idari tedbirleri uygular:',
          '• SSL/TLS 256-bit uçtan uca şifreli veri iletimi,',
          '• Veritabanı seviyesinde rol tabanlı yetkilendirme (RBAC) ve satır bazlı güvenlik (Row Level Security - RLS),',
          '• Kötü niyetli saldırılara, Brute Force ve DDoS girişimlerine karşı Cloudflare güvenlik kalkanı ve hız sınırlama (Rate Limiting),',
          '• Şifrelerin tek yönlü kriptografik özet (Salted Hash) algoritmalarıyla saklanması,',
          '• Oturum güvenliği, CSRF koruması ve yetkisiz erişim loglama mekanizmaları.',
        ],
      },
      {
        id: 'third-parties',
        title: '4. Üçüncü Taraf Altyapı ve Veri İşleyenler',
        paragraphs: [
          'Hizmet kalitesinin sürdürülmesi amacıyla yalnızca güvenilirliği uluslararası standartlarla tevsik edilmiş veri işleyenlerden yararlanılmaktadır. Ödeme süreçleri BDDK ve TCMB lisanslı ödeme kuruluşu altyapısında yürütülmekte olup, kart verileri Platform sunucularına asla temas etmez.',
          'Kimlik doğrulama, e-posta gönderimi ve bulut barındırma süreçleri 7499 sayılı Kanun ile değişik KVKK m. 9 hükümlerine uygun standart sözleşme veya açık rıza mekanizmaları güvencesinde yürütülür.',
        ],
      },
      {
        id: 'retention-rights',
        title: '5. Veri Saklama, Silme ve Kullanıcı Hakları',
        paragraphs: [
          'Kişisel verileriniz işleme amaçlarının gerektirdiği süre boyunca saklanır. Hesabınızı dilediğiniz an kapatabilir, Kullanıcı Paneli > Ayarlar bölümünden kişisel verilerinizi inceleyebilir, düzeltebilir veya silebilirsiniz.',
          'KVKK’nın 11. maddesi kapsamındaki tüm yasal haklarınıza ilişkin başvurularınızı {{kvkkEmail}} adresi üzerinden bize iletebilirsiniz.',
        ],
      },
      {
        id: 'changes',
        title: '6. Politika Güncellemeleri ve İletişim',
        paragraphs: [
          'İşbu Gizlilik Politikası yasal mevzuat veya teknik yenilikler doğrultusunda güncellenebilir. Değişiklikler Platform’da yayınlandığı tarihte yürürlüğe girer.',
          'İletişim: {{email}} · KVKK İrtibat: {{kvkkEmail}} · Adres: {{kvkkApplicationAddress}}',
        ],
      },
    ],
  };
}
