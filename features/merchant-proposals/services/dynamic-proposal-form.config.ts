export interface ScopeOption {
  id: string;
  label: string;
  warrantyMonths: number;
}

export interface IncludedServicePreset {
  id: string;
  label: string;
  defaultChecked: boolean;
}

export interface DynamicProposalFormConfig {
  badgeTitle: string;
  availabilityLabel: string;
  availabilityPlaceholder: string;
  defaultAvailability: string;
  scopeLabel: string;
  scopeOptions: ScopeOption[];
  includedServicesLabel: string;
  includedServicesPresets: IncludedServicePreset[];
  noteLabel: string;
  notePlaceholder: string;
  defaultNote: string;
}

export function getDynamicProposalFormConfig(professionId?: string): DynamicProposalFormConfig {
  switch (professionId) {
    // 1. AVUKATLIK ve HUKUKİ DANIŞMANLIK
    case 'avukat':
      return {
        badgeTitle: '⚖️ TBB 2026 AAÜT ve Resmi Vekaletname Düzeni',
        availabilityLabel: 'Dosya İnceleme ve İlk Görüşme Başlangıcı',
        availabilityPlaceholder: 'Örn: 2 iş günü içinde dosya fotokopisi temini ve tensip incelemesi',
        defaultAvailability: '2 iş günü içinde dosya incelemesi ve yetki belgesi tanzimi',
        scopeLabel: 'Vekalet ve Duruşma Temsil Kapsamı',
        scopeOptions: [
          {
            id: 'first_instance',
            label: 'İlk Derece Mahkemesi Kararına Kadar Tam Temsil',
            warrantyMonths: 24,
          },
          {
            id: 'investigation_and_trial',
            label: 'Soruşturma + Kovuşturma (Duruşmalar Dahil)',
            warrantyMonths: 18,
          },
          {
            id: 'appeal_included',
            label: 'İlk Derece + İstinaf / Yargıtay Kanun Yolu Dahil',
            warrantyMonths: 36,
          },
          {
            id: 'single_hearing',
            label: 'Duruşma Başına Yetki Belgesi ile Temsil',
            warrantyMonths: 6,
          },
        ],
        includedServicesLabel: 'Vekalet Ücretine Dahil Edilen Hukuki Hizmetler',
        includedServicesPresets: [
          {
            id: 'hearings',
            label: 'Duruşma Temsili ve Duruşma Zabıtları Takibi',
            defaultChecked: true,
          },
          {
            id: 'petitions',
            label: 'Savunma, Esasa İlişkin Beyan ve Delil Dilekçeleri',
            defaultChecked: true,
          },
          {
            id: 'uyap',
            label: 'UYAP Portal Üzerinden 7/24 Dosya Evrak Takibi',
            defaultChecked: true,
          },
          {
            id: 'jail_visit',
            label: 'Cezaevi / Karakol Müvekkil Görüşmesi (Varsa)',
            defaultChecked: true,
          },
        ],
        noteLabel: 'Müvekkile İletilecek Vekalet ve Masraf Bilgisi',
        notePlaceholder: 'Örn: Baro pulu, tebligat giderleri ve duruşma yol masrafları hakkında bilgi...',
        defaultNote:
          'Girişimbee güvencesiyle TBB 2026 AAÜT resmi asgari tarifesine tam uyumlu, resmi vekalet sözleşmeli hukuki danışmanlık ve dava takibi sunuyoruz.',
      };

    // 2. MALİ MÜŞAVİR (SMMM)
    case 'mali-musavir':
      return {
        badgeTitle: '📊 TÜRMOB 2026 Asgari Müşavirlik Tarifesi',
        availabilityLabel: 'MERSİS ve Vergi Dairesi Başvuru Süresi',
        availabilityPlaceholder: 'Örn: Ana sözleşme aynı gün onaylanır, 3 günde vergi levhası teslim',
        defaultAvailability: '24 saat içinde MERSİS başvurusu ve sözleşme tanzimi',
        scopeLabel: 'Müşavirlik Sözleşmesi ve Hizmet Süresi',
        scopeOptions: [
          {
            id: 'annual_contract',
            label: '12 Aylık Yıllık Defter Tutma ve Beyanname Sözleşmesi',
            warrantyMonths: 12,
          },
          {
            id: 'setup_plus_3m',
            label: 'Şirket Kuruluşu + İlk 3 Ay Ücretsiz Ön Muhasebe',
            warrantyMonths: 6,
          },
          {
            id: 'regular_monthly',
            label: 'Aylık Düzenli Beyanname ve Bordrolama Danışmanlığı',
            warrantyMonths: 12,
          },
        ],
        includedServicesLabel: 'Müşavirlik Kapsamına Dahil Hizmetler',
        includedServicesPresets: [
          {
            id: 'tax_returns',
            label: 'KDV, Muhtasar ve Geçici Vergi Beyannameleri Düzenleme',
            defaultChecked: true,
          },
          {
            id: 'sgk_payroll',
            label: 'SGK Aylık Prim Bildirgeleri ve Personel Bordroları',
            defaultChecked: true,
          },
          {
            id: 'e_invoice',
            label: 'E-Fatura ve E-Defter Entegrasyon ve Kurulum Desteği',
            defaultChecked: true,
          },
          {
            id: 'tax_office',
            label: 'Vergi Dairesi, SGK ve Ticaret Odası Kurum Temsili',
            defaultChecked: true,
          },
        ],
        noteLabel: 'Mükellefe İletilecek Müşavirlik ve Fatura Notu',
        notePlaceholder: 'Örn: İlk 2 ay e-fatura entegrasyonu ve beyanname takibi dahil fiyatımızdır.',
        defaultNote:
          'TÜRMOB 2026 resmi asgari ücret tarifesine tam uyumlu, resmi sözleşmeli SMMM danışmanlık hizmeti sunuyoruz.',
      };

    // 3. EVDEN EVE NAKLİYAT ve LOJİSTİK
    case 'nakliyat':
      return {
        badgeTitle: '🚚 Sigortalı Taşıma ve Asansörlü Lojistik Standardı',
        availabilityLabel: 'Taşıma Tarihi ve Araç Planlaması',
        availabilityPlaceholder: 'Örn: Cumartesi sabah 08:30 araç ve personel kapıda',
        defaultAvailability: 'Cumartesi sabah 08:30 araç ve ekip adreste hazır',
        scopeLabel: 'Taşıma Güvencesi ve Sigorta Kapsamı',
        scopeOptions: [
          {
            id: 'axa_insurance',
            label: 'Tam Kapsamlı Emtia Nakliyat Sigortası (Axa / Allianz)',
            warrantyMonths: 12,
          },
          {
            id: 'lift_included',
            label: 'Hidrolik Dış Cephe Asansörlü Güvenli Taşıma',
            warrantyMonths: 12,
          },
          {
            id: 'std_transport',
            label: 'Standart Araç ve Taşıma Güvencesi',
            warrantyMonths: 6,
          },
        ],
        includedServicesLabel: 'Taşıma Paketine Dahil Edilen Hizmetler',
        includedServicesPresets: [
          {
            id: 'carpenter',
            label: 'Uzman Marangoz ile Gardırop ve Mobilya Montaj-Demontaj',
            defaultChecked: true,
          },
          {
            id: 'bubble_wrap',
            label: 'Çift Kat Havalı Patpat Naylon ile Hijyenik Ambalajlama',
            defaultChecked: true,
          },
          {
            id: 'free_boxes',
            label: '10 Adet Kalın Mukavva Koli Ücretsiz Hediye',
            defaultChecked: true,
          },
          {
            id: 'wardrobe_box',
            label: 'Askılı Tekstil Kıyafet Taşıma Dolapları Tahsisi',
            defaultChecked: true,
          },
        ],
        noteLabel: 'Müşteriye İletilecek Nakliyat Sefer Notu',
        notePlaceholder: 'Örn: Kat durumu, bina yanaşma mesafesi ve paketleme...',
        defaultNote:
          'Tüm mobilyalar patpat naylonla paketlenecek, uzman marangozumuz montajı eksiksiz yapacaktır. Emtia sigortalı taşıma garantisi.',
      };

    // 4. VETERİNER HEKİM ve KLİNİK
    case 'veteriner':
      return {
        badgeTitle: '🐾 VHO Resmi Asgari Tarife ve Klinik Protokolü',
        availabilityLabel: 'Klinik Randevu / Acil Kabul Saati',
        availabilityPlaceholder: 'Örn: Bugün 15:30 klinik muayenesi veya acil nöbetçi kabul',
        defaultAvailability: 'Bugün mesai saatleri içinde veya 7/24 nöbetçi kabul',
        scopeLabel: 'Tedavi ve Klinik Takip Protokolü',
        scopeOptions: [
          {
            id: 'full_clinic',
            label: 'Tam Klinik Muayene + Laboratuvar Tahlil Takibi',
            warrantyMonths: 12,
          },
          {
            id: 'vaccine_chip',
            label: 'Aşı Takvimi ve Bakanlık PETVET Mikroçip Kaydı Dahil',
            warrantyMonths: 12,
          },
          {
            id: 'post_op_care',
            label: 'Operasyon Sonrası 7 Gün Ücretsiz Kontrol Muayenesi',
            warrantyMonths: 3,
          },
        ],
        includedServicesLabel: 'Veteriner Hizmetine Dahil Kalemler',
        includedServicesPresets: [
          {
            id: 'xray_blood',
            label: 'Dijital Röntgen ve Hemogram Kan Sayımı Sonucu',
            defaultChecked: true,
          },
          {
            id: 'vet_vaccine',
            label: 'Orijinal İthal Aşı ve Parazit Uygulaması',
            defaultChecked: true,
          },
          {
            id: 'petvet',
            label: 'Tarım Bakanlığı PETVET Çip Entegrasyonu ve Karne',
            defaultChecked: true,
          },
        ],
        noteLabel: 'Hasta Sahibine İletilecek Klinik Notu',
        notePlaceholder: 'Örn: Açlık durumu, taşıma çantası gereksinimi...',
        defaultNote:
          'Veteriner Hekimler Odası 2026 taban tarifesine tam uyumlu, steril klinik ortamında uzman teşhis ve tedavi protokolü.',
      };

    // 5. OTO EKSPERTİZ ve SANAYİ
    case 'oto-ekspertiz':
      return {
        badgeTitle: '🚗 TSE-HYB Onaylı Resmi Ekspertiz Standardı',
        availabilityLabel: 'Ekspertiz Randevu Saati ve Peron Kabul',
        availabilityPlaceholder: 'Örn: Randevu saati 30 dk içinde veya aynı gün randevusuz kabul',
        defaultAvailability: 'Aynı gün randevusuz kabul veya 1 saat içinde peron hazır',
        scopeLabel: 'Ekspertiz Paketi ve Garanti Kapsamı',
        scopeOptions: [
          {
            id: 'full_plus',
            label: 'Full Plus Paket (Dyno, Mekanik, Kaporta/Boya, Airbag)',
            warrantyMonths: 12,
          },
          {
            id: 'warranty_cert',
            label: '1 Yıl / 10.000 KM Mekanik Garanti Sertifikalı',
            warrantyMonths: 12,
          },
          {
            id: 'standard_body',
            label: 'Standart Boya ve Kaporta Kontrol Paketi',
            warrantyMonths: 3,
          },
        ],
        includedServicesLabel: 'Ekspertiz Raporuna Dahil Testler',
        includedServicesPresets: [
          {
            id: 'dyno_test',
            label: '4x4 Dyno Motor Güç ve Tork Testi',
            defaultChecked: true,
          },
          {
            id: 'airbag_check',
            label: 'Airbag ve Emniyet Kemeri Direnç Kontrolü',
            defaultChecked: true,
          },
          {
            id: 'obd_scan',
            label: 'OBD Beyin Diagnostik Elektronik Arıza Taraması',
            defaultChecked: true,
          },
          {
            id: 'notary_report',
            label: 'TSE-HYB Barkodlu Resmi Noter Satış Raporu',
            defaultChecked: true,
          },
        ],
        noteLabel: 'Alıcı/Satıcıya İletilecek Not',
        notePlaceholder: 'Örn: Test süresi ortalama 45 dakikadır...',
        defaultNote:
          'TSE-HYB onaylı test cihazlarıyla bağımsız, tarafsız ve garantili ekspertiz raporu sunuyoruz.',
      };

    // 6. USTA ve ZANAAT (Sıhhi Tesisatçı, Elektrikçi, Çilingir, Kombi, Boyacı vb.)
    case 'tesisatci':
    case 'elektrikci':
    case 'cilingir-anahtar':
    case 'kombi-klima':
    case 'boya-badana':
    default:
      return {
        badgeTitle: '🔧 Usta Güvencesi ve TSE Kalite Standardı',
        availabilityLabel: 'Adrese Ulaşım ve Keşif Zamanı',
        availabilityPlaceholder: 'Örn: Bugün 1-2 saat içinde veya Cumartesi sabahı',
        defaultAvailability: 'En geç 24 saat içinde adrese ulaşım ve yerinde keşif',
        scopeLabel: 'İşçilik ve Malzeme Garanti Süresi',
        scopeOptions: [
          {
            id: 'warranty_12',
            label: '12 Ay (1 Yıl) Girişimbee İşçilik Güvencesi',
            warrantyMonths: 12,
          },
          {
            id: 'warranty_24',
            label: '24 Ay (2 Yıl) Kapsamlı Parça ve İşçilik Garantisi',
            warrantyMonths: 24,
          },
          {
            id: 'warranty_6',
            label: '6 Ay Standart Servis Garantisi',
            warrantyMonths: 6,
          },
          {
            id: 'warranty_std',
            label: 'Standart Yasal Garanti',
            warrantyMonths: 0,
          },
        ],
        includedServicesLabel: 'Teklife Dahil Edilen Usta Hizmetleri',
        includedServicesPresets: [
          {
            id: 'tse_parts',
            label: 'TSE Belgeli Orijinal Malzeme ve Parça Kullanımı',
            defaultChecked: true,
          },
          {
            id: 'camera_leak',
            label: 'Cihazla Noktasal Kaçak / Arıza Tespiti (Kırmadan)',
            defaultChecked: true,
          },
          {
            id: 'clean_finish',
            label: 'İş Sonu Kaçak/Çalışma Testi ve Temiz Teslimat',
            defaultChecked: true,
          },
          {
            id: 'warranty_slip',
            label: 'Kaşeli Garanti Belgesi ve Servis Fişi',
            defaultChecked: true,
          },
        ],
        noteLabel: 'Müşteriye İletilecek Usta Teklif Notu',
        notePlaceholder: 'Örn: Kullanılacak malzeme markası, montaj şartları...',
        defaultNote:
          'Girişimbee onaylı kartvizit güvencesiyle temiz, garantili ve TSE standartlarında usta işçiliği sunuyoruz.',
      };
  }
}
