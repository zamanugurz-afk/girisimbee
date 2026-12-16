const { chromium } = require('playwright');
const path = require('path');

async function verifyProfessionRadar() {
  console.log('--- Referansım Radarı Meslek Odaklı Yapı Doğrulaması Başlıyor ---');
  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e) {
    browser = await chromium.launch({ headless: true });
  }

  const context = await browser.newContext({
    viewport: { width: 1440, height: 1050 },
  });

  const page = await context.newPage();

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });

    // Çerez banner'ını temizle
    await page.evaluate(() => {
      const banners = document.querySelectorAll('[class*="cookie"], [class*="cerez"]');
      banners.forEach((b) => b.remove());
    });

    const referansCockpit = page.locator('#referans-section > div > div').first();
    await referansCockpit.waitFor({ state: 'visible', timeout: 15000 });
    await referansCockpit.scrollIntoViewIfNeeded();

    await page.waitForTimeout(2000);

    const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';

    // 1. Ekran Görüntüsü 1: Meslek listesi genel görünüm
    const heading = await page.locator('#referans-section').locator('label:has-text("Hedef Meslek")').textContent();
    console.log('Sol Alan Başlığı:', heading.trim());

    const screenshot1 = path.join(artifactDir, 'referansim_radar_professions_overview.png');
    await referansCockpit.screenshot({ path: screenshot1 });
    console.log('Ekran görüntüsü 1 kaydedildi:', screenshot1);

    // 2. Meslek Arama Testi (örn: "Avukat")
    console.log('2. Arama kutusuna "Avukat" yazılıyor...');
    const searchInput = page.locator('#referans-section input[placeholder*="Meslek ara"]');
    await searchInput.fill('Avukat');
    await page.waitForTimeout(1000);

    const screenshot2 = path.join(artifactDir, 'referansim_radar_profession_searched.png');
    await referansCockpit.screenshot({ path: screenshot2 });
    console.log('Ekran görüntüsü 2 (Arama filtresi) kaydedildi:', screenshot2);

    // 3. Avukat & Hukuk Bürosu mesleğine tıkla
    console.log('3. "Avukat & Hukuk Bürosu" mesleğine tıklanıyor...');
    const avukatBtn = page.locator('#referans-section button:has-text("Avukat")').first();
    await avukatBtn.click();
    await page.waitForTimeout(1000);

    const pinCount = await page.locator('.referans-custom-pin').count();
    console.log(`Avukat mesleği seçildiğinde haritadaki pin sayısı: ${pinCount}`);

    const cardOwner = await page.locator('#referans-section').locator('h3, p').filter({ hasText: 'Bozkurt' }).first().textContent().catch(() => '');
    console.log('Sağ sütundaki kartvizit:', cardOwner);

    const screenshot3 = path.join(artifactDir, 'referansim_radar_profession_selected.png');
    await referansCockpit.screenshot({ path: screenshot3 });
    console.log('Ekran görüntüsü 3 (Avukat seçili) kaydedildi:', screenshot3);

    console.log('✅ TÜM DOĞRULAMA ADIMLARI BAŞARIYLA TAMAMLANDI!');
  } catch (err) {
    console.error('Doğrulama hatası:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

verifyProfessionRadar();
