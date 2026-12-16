const fs = require('fs');

console.log('--- Applying comprehensive ampersand and typography fixes ---');

// 1. data/radar/radar-daily-snapshot.json
const radarFile = 'data/radar/radar-daily-snapshot.json';
if (fs.existsSync(radarFile)) {
  console.log('Updating radar-daily-snapshot.json...');
  let radarContent = fs.readFileSync(radarFile, 'utf8');
  radarContent = radarContent.replace(/"categoryLabel":\s*"([^"]*)"/g, (match, p1) => {
    return '"categoryLabel": "' + p1.replace(/\s+&\s+/g, ' ve ') + '"';
  });
  fs.writeFileSync(radarFile, radarContent, 'utf8');
  console.log('radar-daily-snapshot.json updated successfully.');
}

// 2. data/zmnsigorta/leads.json
const leadsFile = 'data/zmnsigorta/leads.json';
if (fs.existsSync(leadsFile)) {
  let c = fs.readFileSync(leadsFile, 'utf8');
  c = c.replace(/Canlı Danışma & Destek Talebi/g, 'Canlı Danışma ve Destek Talebi');
  fs.writeFileSync(leadsFile, c, 'utf8');
  console.log('leads.json updated.');
}

// 3. components/girisimco/venture-builder/VentureBuilderWizard.tsx
const vbFile = 'components/girisimco/venture-builder/VentureBuilderWizard.tsx';
if (fs.existsSync(vbFile)) {
  let c = fs.readFileSync(vbFile, 'utf8');
  c = c.replace(/1\. Çalışma & Üretim Alanı/g, '1. Çalışma ve Üretim Alanı');
  fs.writeFileSync(vbFile, c, 'utf8');
  console.log('VentureBuilderWizard.tsx updated.');
}

// 4. app/api/companies/mine/route.ts
const compFile = 'app/api/companies/mine/route.ts';
if (fs.existsSync(compFile)) {
  let c = fs.readFileSync(compFile, 'utf8');
  c = c.replace(/'Hizmet & Ticaret'/g, "'Hizmet ve Ticaret'");
  fs.writeFileSync(compFile, c, 'utf8');
  console.log('app/api/companies/mine/route.ts updated.');
}

// 5. app/api/employers/listings/route.ts
const empFile = 'app/api/employers/listings/route.ts';
if (fs.existsSync(empFile)) {
  let c = fs.readFileSync(empFile, 'utf8');
  c = c.replace(/'Hizmet & Ticaret'/g, "'Hizmet ve Ticaret'");
  fs.writeFileSync(empFile, c, 'utf8');
  console.log('app/api/employers/listings/route.ts updated.');
}

// 6. app/api/cron/monthly-sync/route.ts
const cronFile = 'app/api/cron/monthly-sync/route.ts';
if (fs.existsSync(cronFile)) {
  let c = fs.readFileSync(cronFile, 'utf8');
  c = c.replace(/'Resmi Mevzuat & Harç Konfigürasyonu'/g, "'Resmi Mevzuat ve Harç Konfigürasyonu'");
  c = c.replace(/'İş Kurma Asistanı Finansal & Kira Rayiçleri'/g, "'İş Kurma Asistanı Finansal ve Kira Rayiçleri'");
  c = c.replace(/'Hukuk Asistanı Başvuru & MERSİS Harçları'/g, "'Hukuk Asistanı Başvuru ve MERSİS Harçları'");
  c = c.replace(/'Hibe & Teşvik KOSGEB \/ SGK Parametreleri'/g, "'Hibe ve Teşvik KOSGEB / SGK Parametreleri'");
  c = c.replace(/'Ortalama Mesleki Ücretler & Oda Asgari Fiyat Tarifeleri/g, "'Ortalama Mesleki Ücretler ve Oda Asgari Fiyat Tarifeleri");
  c = c.replace(/'Lokasyon Radarı Mekânsal & Demografik Önbellek Snapshot'/g, "'Lokasyon Radarı Mekânsal ve Demografik Önbellek Snapshot'");
  fs.writeFileSync(cronFile, c, 'utf8');
  console.log('app/api/cron/monthly-sync/route.ts updated.');
}

// 7. app/api/radar/spatial-query/route.ts
const sqFile = 'app/api/radar/spatial-query/route.ts';
if (fs.existsSync(sqFile)) {
  let c = fs.readFileSync(sqFile, 'utf8');
  c = c.replace(/Tüm Sektörler & İşletmeler/g, 'Tüm Sektörler ve İşletmeler');
  fs.writeFileSync(sqFile, c, 'utf8');
  console.log('app/api/radar/spatial-query/route.ts updated.');
}

// 8. features/common/master-sectors-registry.ts
const msrFile = 'features/common/master-sectors-registry.ts';
if (fs.existsSync(msrFile)) {
  let c = fs.readFileSync(msrFile, 'utf8');
  c = c.replace(/T\.C\. Ticaret Bakanlığı \(TTBS\) & Emlakçılar Odası/g, 'T.C. Ticaret Bakanlığı (TTBS) ve Emlakçılar Odası');
  c = c.replace(/Türkiye Barolar Birliği \(TBB\) & İlgili İl Barosu/g, 'Türkiye Barolar Birliği (TBB) ve İlgili İl Barosu');
  c = c.replace(/Türk Standardları Enstitüsü \(TSE 13805\) & Ticaret Bakanlığı/g, 'Türk Standardları Enstitüsü (TSE 13805) ve Ticaret Bakanlığı');
  fs.writeFileSync(msrFile, c, 'utf8');
  console.log('features/common/master-sectors-registry.ts updated.');
}

// 9. features/legal-assistant/data/legal-application-roadmap.ts
const larFile = 'features/legal-assistant/data/legal-application-roadmap.ts';
if (fs.existsSync(larFile)) {
  let c = fs.readFileSync(larFile, 'utf8');
  c = c.replace(/Hizmet İhracatçıları Birliği \(HİB\) & %80 Vergi İstisnası/g, 'Hizmet İhracatçıları Birliği (HİB) ve %80 Vergi İstisnası');
  c = c.replace(/İl Emniyet Müdürlüğü \(KABİS\) & Ticaret İl Müdürlüğü/g, 'İl Emniyet Müdürlüğü (KABİS) ve Ticaret İl Müdürlüğü');
  fs.writeFileSync(larFile, c, 'utf8');
  console.log('features/legal-assistant/data/legal-application-roadmap.ts updated.');
}

// 10. components/girisimco/grants-incentives/HomeGrantsIncentivesSection.tsx
const hgiFile = 'components/girisimco/grants-incentives/HomeGrantsIncentivesSection.tsx';
if (fs.existsSync(hgiFile)) {
  let c = fs.readFileSync(hgiFile, 'utf8');
  c = c.replace(/Gelir İdaresi \(GİB\) & SGK/g, 'Gelir İdaresi (GİB) ve SGK');
  fs.writeFileSync(hgiFile, c, 'utf8');
  console.log('HomeGrantsIncentivesSection.tsx updated.');
}

// 11. features/business-setup/data/business-setup-templates.ts
const bstFile = 'features/business-setup/data/business-setup-templates.ts';
if (fs.existsSync(bstFile)) {
  let c = fs.readFileSync(bstFile, 'utf8');
  c = c.replace(/Yangın Söndürme Tüpü \(6kg ABC\) & İlk Yardım Kiti/g, 'Yangın Söndürme Tüpü (6kg ABC) ve İlk Yardım Kiti');
  c = c.replace(/Yangın Söndürme Tüpü \(6kg ABC\) & İlk Yardım Seti/g, 'Yangın Söndürme Tüpü (6kg ABC) ve İlk Yardım Seti');
  c = c.replace(/Yangın Söndürme Tüpü \(6kg ABC\) & Yangın Battaniyesi/g, 'Yangın Söndürme Tüpü (6kg ABC) ve Yangın Battaniyesi');
  c = c.replace(/Planet Mikser \(20 Litre\) & Hamur Yoğurma Makinesi/g, 'Planet Mikser (20 Litre) ve Hamur Yoğurma Makinesi');
  c = c.replace(/Dönen Işıklı Orijinal Berber Direği \(Barber Pole\) & Dış Tabela/g, 'Dönen Işıklı Orijinal Berber Direği (Barber Pole) ve Dış Tabela');
  c = c.replace(/Çocuk Oyun Alanları Güvenlik Standardı \(TS EN 1176\/1177\) & Belediye Ruhsatı/g, 'Çocuk Oyun Alanları Güvenlik Standardı (TS EN 1176/1177) ve Belediye Ruhsatı');
  c = c.replace(/Kiralık Araç Bildirim Sistemi \(KABİS\) & Ticaret Bakanlığı Yetki Belgesi/g, 'Kiralık Araç Bildirim Sistemi (KABİS) ve Ticaret Bakanlığı Yetki Belgesi');
  c = c.replace(/Yangın Söndürme Tüpü \(6kg KKT\) & İlk Yardım Seti/g, 'Yangın Söndürme Tüpü (6kg KKT) ve İlk Yardım Seti');
  c = c.replace(/Orijinal Şasi No \(VIN\) & TecDoc Parça Arama Bilgisayar İstasyonu/g, 'Orijinal Şasi No (VIN) ve TecDoc Parça Arama Bilgisayar İstasyonu');
  c = c.replace(/Yangın Söndürme Tüpü \(6kg ABC\) & Yangın Dolabı/g, 'Yangın Söndürme Tüpü (6kg ABC) ve Yangın Dolabı');
  c = c.replace(/Dijital Boya Kalınlık Ölçüm Cihazları \(2 Adet\) & OBD Arıza Tespit Cihazı/g, 'Dijital Boya Kalınlık Ölçüm Cihazları (2 Adet) ve OBD Arıza Tespit Cihazı');
  fs.writeFileSync(bstFile, c, 'utf8');
  console.log('business-setup-templates.ts updated.');
}

// 12. components/girisimco/home/HomeInvestmentRadarSection.tsx and components/radar/InvestmentRadarClient.tsx
['components/girisimco/home/HomeInvestmentRadarSection.tsx', 'components/radar/InvestmentRadarClient.tsx'].forEach(f => {
  if (fs.existsSync(f)) {
    let c = fs.readFileSync(f, 'utf8');
    c = c.replace(/\(🔴 Kırmızı & 🔵 Mavi\)/g, '(🔴 Kırmızı ve 🔵 Mavi)');
    fs.writeFileSync(f, c, 'utf8');
    console.log(f + ' updated.');
  }
});

console.log('--- All ampersand fixes applied cleanly! ---');
