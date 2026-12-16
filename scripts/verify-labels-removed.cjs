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

  console.log('Navigating to http://localhost:3000...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(2000);

  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';

  // 1. Scroll to Cockpit (Lokasyon Radar)
  console.log('1. Scrolling to #cockpit-container...');
  const cockpit = page.locator('#cockpit-container');
  await cockpit.waitFor({ state: 'attached', timeout: 10000 });
  await cockpit.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);

  const lokasyonSection = page.locator('#radar-section');
  await lokasyonSection.waitFor({ state: 'visible', timeout: 15000 });
  const lokasyonLeftCol = lokasyonSection.locator('.lg\\:col-span-3').first();
  await lokasyonLeftCol.screenshot({
    path: path.join(artifactDir, 'lokasyon_left_col_clean.png')
  });
  console.log('Saved lokasyon_left_col_clean.png');

  // 2. Scroll to Referansim Radar
  console.log('2. Scrolling to #referans-section...');
  const referansSection = page.locator('#referans-section');
  await referansSection.waitFor({ state: 'visible', timeout: 15000 });
  await referansSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);

  const referansLeftCol = referansSection.locator('.lg\\:col-span-3').first();
  await referansLeftCol.screenshot({
    path: path.join(artifactDir, 'referansim_left_col_clean.png')
  });
  console.log('Saved referansim_left_col_clean.png');

  await browser.close();
  console.log('Done!');
})();
