const { chromium } = require('playwright');
const path = require('path');

async function testScreenshotWithoutCookieBanner() {
  console.log('--- Cookie Banner Kapatılarak Ekran Görüntüsü Alınıyor ---');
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

    // Çerez banner'ını kabul et ya da gizle
    const cookieAcceptBtn = page.locator('button:has-text("Kabul Et"), button:has-text("Tümünü Kabul Et"), button:has-text("Reddet")').first();
    if (await cookieAcceptBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await cookieAcceptBtn.click();
      await page.waitForTimeout(500);
      console.log('Çerez banner kapatıldı.');
    } else {
      // DOM'dan kaldır
      await page.evaluate(() => {
        const banners = document.querySelectorAll('[class*="cookie"], [class*="cerez"]');
        banners.forEach((b) => b.remove());
      });
    }

    const referansCockpit = page.locator('#referans-section > div > div').first();
    await referansCockpit.waitFor({ state: 'visible', timeout: 15000 });
    await referansCockpit.scrollIntoViewIfNeeded();

    await page.waitForTimeout(2000);

    const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
    const screenshotPath = path.join(artifactDir, 'referansim_radar_clean_card.png');
    await referansCockpit.screenshot({ path: screenshotPath });
    console.log('Temiz ekran görüntüsü kaydedildi:', screenshotPath);
  } finally {
    await browser.close();
  }
}

testScreenshotWithoutCookieBanner();
