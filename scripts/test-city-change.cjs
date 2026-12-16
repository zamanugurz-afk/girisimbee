const { chromium } = require('playwright');
const path = require('path');

async function testCityChange() {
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

    await page.waitForTimeout(1000);

    // Şehir dropdown'ından Ankara'yı seç
    const citySelect = page.locator('#referans-section select[aria-label="İl Seçimi"]');
    await citySelect.selectOption('Ankara');
    await page.waitForTimeout(1500);

    const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
    await referansCockpit.screenshot({ path: path.join(artifactDir, 'referansim_radar_ankara.png') });
    console.log('Ankara ekran görüntüsü başarıyla alındı!');
  } finally {
    await browser.close();
  }
}

testCityChange();
