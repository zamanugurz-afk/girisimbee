const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  await page.addInitScript(() => {
    localStorage.setItem('gc.legal.cookie_prefs.v1', JSON.stringify({
      necessary: true,
      analytics: true,
      marketing: true,
      timestamp: Date.now()
    }));
  });

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(2000);

  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';

  // 1. Lokasyon Section
  const cockpit = page.locator('#cockpit-container');
  await cockpit.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const lokasyon = page.locator('#radar-section');
  await lokasyon.screenshot({ path: path.join(artifactDir, 'lokasyon_radar_full_extended.png') });

  // 2. Referans Section
  const referans = page.locator('#referans-section');
  await referans.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await referans.screenshot({ path: path.join(artifactDir, 'referansim_radar_full_extended.png') });

  await browser.close();
  console.log('Full screenshots saved!');
})();
