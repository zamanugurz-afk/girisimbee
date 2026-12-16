const { chromium } = require('playwright');
const path = require('path');

async function testCleanAllStates() {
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

    // 1. Overview
    await referansCockpit.screenshot({ path: path.join(artifactDir, 'referansim_radar_overview_clean.png') });

    // 2. Click Oto & Sanayi
    const otoBtn = page.locator('#referans-section button:has-text("Oto & Sanayi")').first();
    if (await otoBtn.isVisible()) {
      await otoBtn.click();
      await page.waitForTimeout(1000);
      await referansCockpit.screenshot({ path: path.join(artifactDir, 'referansim_radar_oto_clean.png') });
    }

    // 3. Click second pin on map
    const pins = page.locator('.referans-custom-pin');
    if ((await pins.count()) > 1) {
      await pins.nth(1).click({ force: true });
      await page.waitForTimeout(1000);
      await referansCockpit.screenshot({ path: path.join(artifactDir, 'referansim_radar_card_selected_clean.png') });
    }

    console.log('✅ Tüm temiz durum ekran görüntüleri başarıyla alındı!');
  } finally {
    await browser.close();
  }
}

testCleanAllStates();
