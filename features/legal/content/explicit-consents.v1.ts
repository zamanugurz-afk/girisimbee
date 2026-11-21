import { LEGAL_DOCUMENT_VERSIONS } from '@/features/legal/config/legal-documents.config';
import type { LegalDocumentBody } from '@/features/legal/lib/legal-document.utils';

/**
 * Belirli bir konuya ilişkin, bilgilendirilmeye dayanan ve özgür iradeyle açıklanan
 * amaca özgü açık rıza metinleri bütünü (Purpose-based Explicit Consent Hub).
 * KVKK m. 5/1 ve m. 9/6 uyarınca hizmet şartına bağlanmamış, geri alınabilir rızalar.
 */
export function buildExplicitConsentHubDocument(): LegalDocumentBody {
  return {
    meta: LEGAL_DOCUMENT_VERSIONS.explicit_consent_phone,
    intro:
      'İşbu Açık Rıza Metni, {{tradeName}} Platformu’nda sunulan hizmetlerin ifası sırasında 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca yalnızca açık rıza gerektiren belirli işleme ve aktarım faaliyetlerine ilişkin rızanızı özgür iradenizle beyan etmeniz amacıyla hazırlanmıştır. KVKK m. 10 kapsamındaki Aydınlatma Metni bilgilendirme mahiyetindedir; aşağıdaki rızalar ise hizmet şartına bağlanmamış olup dilediğiniz zaman Kullanıcı Paneli üzerinden tek tıkla geri alınabilir.',
    sections: [
      {
        id: 'phone',
        title: 'A) Telefon Numarasının İlanda Kamuya / Alıcılara Gösterilmesi Açık Rızası',
        paragraphs: [
          `Versiyon: ${LEGAL_DOCUMENT_VERSIONS.explicit_consent_phone.version}`,
          'Platform üzerinde oluşturduğum ilanın niteliği gereği (yatırım, ortaklık, devir, franchise, hizmet vb.), ilgilenen potansiyel yatırımcıların, ortakların veya alıcıların benimle doğrudan iletişime geçebilmesi amacıyla doğrulanmış cep telefonu numaramın ilgili ilan detay sayfasında ve ilan kartında gösterilmesine özgür irademle açık rıza veriyorum.',
          'Telefon numaramın ilanda gösterilmesini istemediğim takdirde ilan oluşturma esnasında bu onayı vermeme veya dilediğim zaman ilanı düzenleyerek ya da Kullanıcı Paneli > Gizlilik Ayarları alanından bu rızayı geri çekme hakkımın bulunduğunu biliyorum.',
        ],
      },
      {
        id: 'cv',
        title: 'B) Özgeçmiş (CV) ve Belgelerin İlan Sahipleri ile Paylaşılması Açık Rızası',
        paragraphs: [
          `Versiyon: ${LEGAL_DOCUMENT_VERSIONS.explicit_consent_cv.version}`,
          'İş ve kariyer fırsatları (“İş Arıyorum” / Yetenek Havuzu) kapsamında Platform’a yüklediğim özgeçmişimin (CV), eğitim ve çalışma geçmişimin, sertifikalarımın ve eklediğim belgelerin, kariyer fırsatlarının değerlendirilmesi ve uygun pozisyonlarla eşleştirilmem amacıyla ilgili işverenler ve ilan sahipleri tarafından görüntülenmesine ve incelenmesine açık rıza veriyorum.',
          'Özgeçmişim içerisinde sağlık, ceza mahkumiyeti, dernek/vakıf üyeliği gibi özel nitelikli kişisel verileri kendi irademle paylaşmam durumunda; bu verilerin istihdam süreçleri ve alenileştirme iradem kapsamında 7499 sayılı Kanun ile değişik KVKK m. 6/3 uyarınca işlenmesine ve görüntülenmesine muvafakat ettiğimi beyan ederim.',
        ],
      },
      {
        id: 'third-party-hr',
        title: 'C) Üçüncü Taraf İK Profesyonelleri ve İstihdam Danışmanları ile Paylaşım Açık Rızası',
        paragraphs: [
          `Versiyon: ${LEGAL_DOCUMENT_VERSIONS.explicit_consent_third_party.version}`,
          'Kariyer profilimin, uzmanlık alanlarımın ve özgeçmiş detaylarımın; niteliklerime uygun açık iş pozisyonları ve profesyonel kariyer fırsatlarının tarafıma sunulabilmesi amacıyla kurumsal insan kaynakları profesyonelleri, yetkili istihdam danışmanları ve iş ortakları ile paylaşılmasına açık rıza veriyorum.',
        ],
      },
      {
        id: 'abroad-transfer',
        title: 'D) Küresel Bulut ve Doğrulama Altyapıları Aracılığıyla Yurt Dışına Veri Aktarımı Açık Rızası',
        paragraphs: [
          'Platformun kesintisiz ve yüksek güvenlik standartlarında işletilmesi amacıyla kullanılan küresel altyapılar (Google OAuth kimlik doğrulama, e-posta iletimi ve bulut barındırma teknolojileri) kapsamında, 7499 sayılı Kanun ile değişik KVKK m. 9/6 uyarınca aktarımın muhtemel riskleri ve teknik güvenlik önlemleri hakkında bilgilendirilmiş olarak, kimlik doğrulama ve hesap güvenliği verilerimin yurt dışında mukim sunucularda güvenli şifreleme protokolleriyle işlenmesine ve aktarılmasına açık rıza veriyorum.',
        ],
      },
      {
        id: 'marketing-etk',
        title: 'E) Ticari Elektronik İleti Onayı (6563 Sayılı ETK ve İYS Uyumlu)',
        paragraphs: [
          '{{tradeName}} tarafından; yeni girişim ve yatırım fırsatları, haftalık/aylık trend iş fikirleri bültenleri, sektör raporları, platform duyuruları, indirim ve kampanyalardan haberdar edilmek üzere tarafıma e-posta ve/veya SMS kanallarıyla ticari elektronik ileti gönderilmesine onay veriyorum.',
          'İşbu iznin 6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun ve İleti Yönetim Sistemi (İYS) mevzuatına tabi olduğunu; dilediğim zaman hiçbir gerekçe göstermeksizin ve tamamen ücretsiz olarak Kullanıcı Paneli > Ayarlar sekmesinden veya iletilerdeki çıkış bağlantısından iznimi geri alabileceğimi biliyorum. (İşlemsel, hesap güvenliği ve doğrulama bildirimleri bu izne tabi değildir).',
        ],
      },
      {
        id: 'withdrawal',
        title: 'F) Açık Rızanın Geri Alınması Yöntemi ve Hukuki Sonuçları',
        paragraphs: [
          'Vermiş olduğunuz açık rızaları dilediğiniz her an;',
          '1. Kullanıcı Paneli > Hesap Ayarları > “İzinler ve Gizlilik Tercihleri” bölümünden ilgili butonu pasif hale getirerek,',
          '2. İlanlarım menüsünden ilgili ilanın telefon görünürlük ayarını kapatılarak,',
          '3. {{kvkkEmail}} adresine kayıtlı e-posta adresinizden bildirimde bulunarak geri alabilirsiniz.',
          'Açık rızanın geri alınması, geri alma beyanının Platform’a ulaştığı andan itibaren ileriye etkili olarak sonuç doğurur; geri alma anından önce açık rızaya dayalı olarak gerçekleştirilmiş hukuka uygun işleme faaliyetlerini geçersiz kılmaz.',
        ],
      },
    ],
  };
}
