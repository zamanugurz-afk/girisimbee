import { LEGAL_DOCUMENT_VERSIONS } from '@/features/legal/config/legal-documents.config';
import type { LegalDocumentBody } from '@/features/legal/lib/legal-document.utils';

/**
 * 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") m. 10 uyarınca hazırlanan
 * ve 7499 sayılı Kanun ile yürürlüğe giren güncel reformlara (m.6 özel nitelikli veri,
 * m.9 yurt dışı aktarımı ve standart sözleşmeler rejimi) tam uyumlu Aydınlatma Metni.
 * Bilgilendirme amaçlıdır; açık rıza yerine geçmez.
 */
export function buildKvkkClarificationDocument(): LegalDocumentBody {
  return {
    meta: LEGAL_DOCUMENT_VERSIONS.kvkk_clarification,
    intro:
      '6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) md. 10 ve Aydınlatma Yükümlülüğünün Yerine Getirilmesinde Uyulacak Usul ve Esaslar Hakkında Tebliğ uyarınca, veri sorumlusu sıfatıyla {{tradeName}} (“Platform”) tarafından kişisel verilerinizin toplanma yöntemleri, işlenme amaçları, hukuki sebepleri, aktarım alıcıları ve kanuni haklarınız konusunda şeffaf şekilde bilgilendirilmeniz amacıyla işbu Aydınlatma Metni hazırlanmıştır. İşbu metin bilgilendirme amaçlı olup, açık rıza gerektiren işlemler ayrı rıza metinleri ve bağımsız onay kutucukları üzerinden yürütülür.',
    sections: [
      {
        id: 'controller',
        title: '1. Veri Sorumlusunun Kimliği',
        paragraphs: [
          'Veri Sorumlusu: {{legalName}} (Ticari Unvan / Marka: {{tradeName}})',
          'Adres: {{address}}',
          'Telefon: {{phone}}',
          'Resmi İletişim E-Posta: {{email}}',
          'KVKK Başvuru E-Posta: {{kvkkEmail}}',
          'KEP Adresi: {{kepAddress}}',
          'Fiziki Başvuru Adresi: {{kvkkApplicationAddress}}',
        ],
      },
      {
        id: 'categories',
        title: '2. İşlenen Kişisel Veri Kategorileri',
        paragraphs: [
          'Platform faaliyetleri kapsamında aşağıdaki veri kategorileri işlenmektedir:',
          '• Kimlik Bilgileri: Ad, soyad, kullanıcı adı, TCKN / Vergi Kimlik Numarası (fatura, doğrulama ve rozet süreçlerinde).',
          '• İletişim Bilgileri: E-posta adresi, cep telefonu numarası, fatura adresi, şirket/iş yeri adresi.',
          '• Hesap ve Kullanıcı Profili: Hesap rolü, profil biyografisi, avatar/fotoğraf, unvan, bağlı şirket bilgisi, görünürlük tercihleri.',
          '• İlan ve Girişim İçerikleri: İlan başlığı, detaylı açıklamalar, sektör/kategori verileri, lokasyon (il, ilçe, mahalle), ilan fotoğrafları, sermaye/ciro/kâr beklentileri, ortaklık ve franchise şartları.',
          '• Kariyer ve İstihdam Verileri: İş arayan ve yetenek havuzu süreçlerinde adayın yüklediği özgeçmiş (CV), iş tecrübeleri, eğitim bilgisi, yabancı dil seviyeleri, sertifikalar, uzmanlık alanları ve adayın serbest iradesiyle eklediği belgeler.',
          '• Finansal ve Ödeme Meta Verileri: Sipariş numarası, ödeme işlem ID’si, faturalandırma bilgileri, paket/hizmet geçmişi. (NOT: Kredi kartı ve banka kartı bilgileri PCI-DSS Seviye 1 uyumlu BDDK lisanslı ödeme kuruluşu altyapısında doğrudan işlenir; Platform kart numarası, CVV veya son kullanma tarihi verilerini ASLA saklamaz ve işlemez).',
          '• İşlem Güvenliği ve Teknik Veriler: IP adresi, port bilgileri, tarayıcı ve işletim sistemi (User-Agent), oturum çerezleri, sistem ve güvenlik logları, zaman damgalı açık rıza ve sözleşme kabul kayıtları.',
          '• Müşteri İşlem ve Destek Kayıtları: İletişim talepleri, kullanıcı destek mesajları, çağrı/yazışma kayıtları, şikayet ve moderasyon geçmişi.',
        ],
      },
      {
        id: 'purposes',
        title: '3. Kişisel Verilerin İşlenme Amaçları',
        paragraphs: [
          'Toplanan kişisel verileriniz aşağıdaki amaçlarla işlenmektedir:',
          '• Kullanıcı hesabı oluşturulması, kimlik doğrulamasının yapılması ve üyelik sözleşmesinin ifası,',
          '• İlanların yayınlanması, pazaryerinde kategorize edilmesi, arama ve filtreleme motorlarında listelenmesi,',
          '• Girişimci, yatırımcı, kurucu ortak, devir ve franchise tarafları arasında güvenli iletişim köprüsünün kurulması,',
          '• İş ve kariyer fırsatlarının ilan sahipleri ile yetenekler arasında eşleştirilmesi,',
          '• Girişim İş Radarı ve Lokasyon Analitiği kapsamında mekânsal yoğunluk ve sektör istatistiklerinin anonimleştirilerek üretilmesi,',
          '• 5651 sayılı Kanun, 6563 sayılı ETK, Türk Ticaret Kanunu ve Vergi Usul Kanunu kapsamındaki yasal yükümlülüklerin yerine getirilmesi,',
          '• Platformun siber güvenliğinin sağlanması, şüpheli işlemlerin, sahte ilanların ve dolandırıcılık girişimlerinin önlenmesi,',
          '• Faturalandırma, muhasebe ve finansal süreçlerin yürütülmesi,',
          '• Müşteri destek ve şikayet yönetim süreçlerinin yürütülmesi,',
          '• İlgili kişinin ayrıca ve açıkça izin vermiş olması kaydıyla (ETK / İYS uyumlu) ticari elektronik ileti ve bülten gönderilmesi.',
        ],
      },
      {
        id: 'legal-bases',
        title: '4. Kişisel Veri İşlemenin Hukuki Sebepleri (KVKK m. 5 ve m. 6)',
        paragraphs: [
          'Kişisel verileriniz, KVKK’nın 5. ve 6. maddelerinde belirtilen aşağıdaki hukuki sebeplere dayanılarak işlenmektedir:',
          'A) Genel Nitelikli Kişisel Veriler Bakımından (KVKK m. 5/2):',
          '1. Bir sözleşmenin kurulması veya ifasıyla doğrudan doğruya ilgili olması (m. 5/2-c): Üyelik kaydının oluşturulması, Kullanıcı Sözleşmesi şartlarının yerine getirilmesi, ilan verilmesi ve hizmetlerin sunulması.',
          '2. Veri sorumlusunun hukuki yükümlülüğünü yerine getirebilmesi için zorunlu olması (m. 5/2-ç): 5651 sayılı Kanun gereği trafik loglarının tutulması, vergi mevzuatı gereği faturalandırma yapılması, yetkili adli/idari mercilerin taleplerinin karşılanması.',
          '3. Bir hakkın tesisi, kullanılması veya korunması için veri işlemenin zorunlu olması (m. 5/2-e): Muhtemel hukuki uyuşmazlıklarda ispat külfetinin yerine getirilmesi, yasal savunma haklarının kullanılması.',
          '4. Veri sorumlusunun meşru menfaatleri için veri işlenmesinin zorunlu olması (m. 5/2-f): İlgili kişinin temel hak ve özgürlüklerine zarar vermemek kaydıyla Platform güvenliğinin sağlanması, kötüye kullanım ve spam tespiti, hizmet kalitesinin artırılması.',
          '5. İlgili kişinin kendisi tarafından alenileştirilmiş olması (m. 5/2-d): İlan sahiplerinin kamuya açık ilan detayında kendi iradesiyle paylaştığı bilgiler.',
          '6. Açık Rıza (m. 5/1): Yukarıdaki şartların bulunmadığı durumlarda, ticari elektronik ileti (pazarlama/SMS/e-posta) ve telefon numarasının ilanda doğrudan gösterilmesi gibi işlemler ilgili kişinin özgür iradeyle açıkladığı açık rızasına dayanır.',
          'B) Özel Nitelikli Kişisel Veriler Bakımından (7499 sayılı Kanun ile Değişik KVKK m. 6/3):',
          'Platformumuz kullanıcılarından kural olarak özel nitelikli kişisel veri (sağlık, biyometrik veri, dernek/vakıf üyeliği, din vb.) talep etmemektedir. Ancak adayların ve kullanıcıların yükledikleri özgeçmiş (CV) veya serbest metin alanlarında kendi inisiyatifleriyle bu tür verileri paylaşması durumunda; 7499 sayılı Kanun ile değişik KVKK m. 6/3 uyarınca:',
          '• İlgili kişinin alenileştirdiği kişisel verilere ilişkin ve alenileştirme iradesine uygun olması (m. 6/3-ç),',
          '• İstihdam, iş sağlığı ve güvenliği, sosyal güvenlik alanlarındaki hukuki hak ve yükümlülüklerin yerine getirilmesi için zorunlu olması (m. 6/3-f),',
          '• Bir hakkın tesisi, kullanılması veya korunması için zorunlu olması (m. 6/3-d),',
          've bu istisnaların kapsamına girmeyen hallerde ilgili kişinin açık rızası (m. 6/3-a) çerçevesinde sınırlı olarak işlenir.',
        ],
      },
      {
        id: 'collection',
        title: '5. Kişisel Veri Toplama Yöntemleri',
        paragraphs: [
          'Kişisel verileriniz; Platform’a üye olurken doldurulan formlar, ilan oluşturma adımları, CV ve belge yükleme modülü, profil güncelleme ekranları, iletişim ve destek formları, çerezler ve analitik araçlar ile (tercih edildiği takdirde) Google OAuth kimlik sağlayıcısı üzerinden elektronik ortamda, otomatik veya kısmen otomatik yöntemlerle toplanmaktadır.',
        ],
      },
      {
        id: 'transfers',
        title: '6. Kişisel Verilerin Yurt İçi Aktarımı',
        paragraphs: [
          'Kişisel verileriniz, KVKK’nın 8. maddesinde düzenlenen şartlar dahilinde yalnızca aşağıdaki taraflara ve belirtilen amaçlarla aktarılabilir:',
          '• İlan Sahipleri ve Kullanıcılar: İlan iletişim talebinin kabul edilmesi veya açık rıza verilmesi halinde ilgililer arasında paylaşılan iletişim verileri,',
          '• Lisanslı Ödeme Kuruluşu: Ödemelerin güvenle tahsil edilmesi ve BDDK/TCMB mevzuatına uyum amacıyla,',
          '• Hukuk ve Mali Müşavirler: Hukuki hakların korunması, denetim ve muhasebe süreçleri için,',
          '• Yetkili Kamu Kurum ve Kuruluşları: Yasal zorunluluklar gereği (BTK, Gelir İdaresi, Savcılıklar, Mahkemeler, Tüketici Hakem Heyetleri) talep edilen resmi bildirimler kapsamında.',
        ],
      },
      {
        id: 'abroad',
        title: '7. Kişisel Verilerin Yurt Dışına Aktarımı (7499 Sayılı Kanun Uyumlu Yeni Rejim)',
        paragraphs: [
          '7499 sayılı Kanun ile değişik KVKK’nın 9. maddesi gereğince, kişisel verileriniz yurt dışına ancak aşağıdaki hukuki güvencelerden birinin mevcudiyeti halinde aktarılmaktadır:',
          '1. Yeterlilik Kararı (KVKK m. 9/1): Kişisel Verileri Koruma Kurulu tarafından güvenli ülke veya sektör olarak ilan edilen bir yeterlilik kararının bulunması,',
          '2. Uygun Güvenceler (KVKK m. 9/2): Yeterlilik kararının bulunmadığı hallerde;',
          '   a) Kurul tarafından ilan edilen ve taraflar arasında akdedilen Standart Sözleşme (Standart Sözleşme Metinleri - SCCs) imzalanarak imzalandığı tarihten itibaren 5 (beş) iş günü içinde Kişisel Verileri Koruma Kurumu’na bildirilmesi (m. 9/2-c),',
          '   b) Kurul tarafından onaylanmış Bağlayıcı Şirket Kuralları’nın (BCR) bulunması (m. 9/2-b),',
          '   c) Yeterli korumayı taahhüt eden taahhütnamenin imzalanması ve Kurul izninin alınması (m. 9/2-d).',
          '3. İstisnai ve Arızi Aktarım Halleri (KVKK m. 9/6): Süreklilik arz etmeyen ve tek seferlik/arızi nitelikteki aktarımlarda;',
          '   • İlgili kişinin aktarımın muhtemel riskleri hakkında açıkça bilgilendirilerek açık rıza vermesi (m. 9/6-a),',
          '   • İlgili kişi ile veri sorumlusu arasındaki bir sözleşmenin ifası veya sözleşme öncesi tedbirlerin uygulanması için aktarımın zorunlu olması (m. 9/6-b).',
          'Platformumuz; e-posta iletimi, sunucu barındırma (Cloud / PaaS) ve kimlik doğrulama (Google OAuth) altyapılarında küresel teknoloji sağlayıcılarından yararlanmakta olup, bu aktarımlar yürürlükteki mevzuata uygun standart sözleşme veya açık rıza mekanizmaları güvencesinde yürütülmektedir.',
        ],
      },
      {
        id: 'retention',
        title: '8. Kişisel Verilerin Saklanması ve İmhası',
        paragraphs: [
          'Kişisel verileriniz, işleme amacının gerektirdiği süre boyunca ve ilgili mevzuatta öngörülen yasal saklama süreleri (5651 sayılı Kanun uyarınca trafik logları 2 yıl; TTK ve VUK uyarınca muhasebe kayıtları 10 yıl; 6563 sayılı ETK uyarınca ticari ileti onay kayıtları onayın geri alındığı tarihten itibaren 3 yıl; genel zamanaşımı süreleri 10 yıl) saklanır.',
          'Saklama süresinin sona ermesi veya işleme amacının ortadan kalkması halinde verileriniz Kişisel Verilerin Silinmesi, Yok Edilmesi veya Anonim Hale Getirilmesi Hakkında Yönetmelik hükümlerine uygun olarak ilk periyodik imha döneminde güvenli şekilde imha edilir veya anonim hale getirilir.',
        ],
      },
      {
        id: 'rights',
        title: '9. İlgili Kişinin Hakları (KVKK md. 11)',
        paragraphs: [
          'KVKK’nın 11. maddesi uyarınca veri sahibi olarak aşağıdaki haklara sahipsiniz:',
          'a) Kişisel verilerinizin işlenip işlenmediğini öğrenme,',
          'b) Kişisel verileriniz işlenmişse buna ilişkin bilgi talep etme,',
          'c) Kişisel verilerinizin işlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme,',
          'ç) Yurt içinde veya yurt dışında kişisel verilerinizin aktarıldığı üçüncü kişileri bilme,',
          'd) Kişisel verilerinizin eksik veya yanlış işlenmiş olması hâlinde bunların düzeltilmesini isteme,',
          'e) KVKK’nın 7. maddesinde öngörülen şartlar çerçevesinde kişisel verilerin silinmesini veya yok edilmesini isteme,',
          'f) Düzeltme, silme ve yok edilme işlemlerinin, verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme,',
          'g) İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme,',
          'ğ) Kişisel verilerin kanuna aykırı olarak işlenmesi sebebiyle zarara uğramanız hâlinde zararın giderilmesini talep etme.',
        ],
      },
      {
        id: 'application',
        title: '10. Başvuru Usulü ve Kanalları',
        paragraphs: [
          'Haklarınıza ilişkin taleplerinizi, Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ uyarınca:',
          '1. Sistemimizde kayıtlı doğrulanmış e-posta adresinizden {{kvkkEmail}} adresine ileterek,',
          '2. Güvenli elektronik imza veya mobil imza kullanarak KEP adresimize ({{kepAddress}}) ileterek,',
          '3. Islak imzalı yazılı dilekçe ile şahsen veya noter kanalıyla {{kvkkApplicationAddress}} adresine tebliğ ederek iletebilirsiniz.',
          'Başvurunuzda ad, soyad, imza (yazılı başvurularda), T.C. kimlik numarası (yabancılar için pasaport no), tebligata esas yerleşim yeri veya iş yeri adresi, e-posta adresi ve talep konusunun bulunması zorunludur. Başvurularınız en geç 30 (otuz) gün içinde ücretsiz olarak sonuçlandırılacaktır. İşlemin ayrıca bir maliyet gerektirmesi hâlinde Kurulca belirlenen tarifedeki ücret alınabilir.',
          'Başvurunuzun reddedilmesi, verilen cevabın yetersiz bulunması veya süresinde cevap verilmemesi hallerinde; 7499 sayılı Kanun ile değişik KVKK hükümleri uyarınca cevabı öğrendiğiniz tarihten itibaren 30 gün ve her halde başvuru tarihinden itibaren 60 gün içinde Kişisel Verileri Koruma Kurulu’na şikayette bulunabilir veya yetkili İdare Mahkemelerine dava açabilirsiniz.',
        ],
      },
    ],
  };
}
