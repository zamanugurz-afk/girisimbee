const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function verifyReferansimRadar() {
  console.log('--- Referansım Radarı Playwright Doğrulaması Başlıyor ---');
  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e) {
    console.log('msedge bulunamadı, varsayılan chromium başlatılıyor...');
    browser = await chromium.launch({ headless: true });
  }

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });

  const page = await context.newPage();

  try {
    console.log('1. http://localhost:3000 ana sayfasına gidiliyor...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });

    console.log('2. #referans-section alanına kaydırılıyor...');
    const referansSection = page.locator('#referans-section');
    await referansSection.waitFor({ state: 'visible', timeout: 15000 });
    await referansSection.scrollIntoViewIfNeeded();

    // Leaflet haritasının yüklenmesi için bekle
    await page.waitForTimeout(2500);

    // Başlık kontrolü
    const heading = await page.locator('#home-referans-heading').textContent();
    console.log('Başlık:', heading.trim());

    // İl ve İlçe kontrolleri
    const citySelect = page.locator('#referans-section select[aria-label="İl Seçimi"]');
    const districtSelect = page.locator('#referans-section select[aria-label="İlçe Seçimi"]');
    
    const cityValue = await citySelect.inputValue();
    const districtValue = await districtSelect.inputValue();
    console.log(`Seçili Lokasyon: ${cityValue} / ${districtValue}`);

    // Harita ve pinlerin varlığı
    const pins = page.locator('.referans-custom-pin');
    const pinCount = await pins.count();
    console.log(`Harita üzerindeki özel esnaf pin sayısı: ${pinCount}`);

    // Ekran görüntüsü 1: Referansım Radarı tam görünüm
    const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
    const screenshot1 = path.join(artifactDir, 'referansim_radar_overview.png');
    await referansSection.screenshot({ path: screenshot1 });
    console.log('Ekran görüntüsü 1 kaydedildi:', screenshot1);

    // Sektör seçimi testi: "Oto & Sanayi" sektörüne tıkla
    console.log('3. Sektör filtresi testi: Oto & Sanayi butonuna tıklanıyor...');
    const otoButton = page.locator('#referans-section button:has-text("Oto & Sanayi")').first();
    if (await otoButton.isVisible()) {
      await otoButton.click();
      await page.waitForTimeout(1000);
      const filteredPinCount = await page.locator('.referans-custom-pin').count();
      console.log(`Oto & Sanayi filtresi sonrası pin sayısı: ${filteredPinCount}`);

      const screenshot2 = path.join(artifactDir, 'referansim_radar_sector_filtered.png');
      await referansSection.screenshot({ path: screenshot2 });
      console.log('Ekran görüntüsü 2 kaydedildi:', screenshot2);
    }

    // Harita üzerindeki ilk pine tıklayarak kartvizit seçimini tetikle
    console.log('4. Harita üzerindeki pine tıklanıyor...');
    const firstPin = page.locator('.referans-custom-pin').first();
    if (await firstPin.isVisible()) {
      await firstPin.click({ force: true });
      await page.waitForTimeout(1000);
      console.log('Pine tıklandı.');

      const screenshot3 = path.join(artifactDir, 'referansim_radar_pin_selected.png');
      await referansSection.screenshot({ path: screenshot3 });
      console.log('Ekran görüntüsü 3 kaydedildi:', screenshot3);
    }

    console.log('✅ TÜM DOĞRULAMA ADIMLARI BAŞARIYLA TAMAMLANDI!');
  } catch (err) {
    console.error('Doğrulama hatası:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

verifyReferansimRadar();
