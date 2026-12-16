const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  // Set cookie preferences to avoid cookie popup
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
  await page.waitForTimeout(1500);

  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';

  // Scroll to Referansim Radar Section
  console.log('Scrolling to #referans-section...');
  const referansSection = page.locator('#referans-section');
  await referansSection.waitFor({ state: 'visible', timeout: 15000 });
  await referansSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);

  // Full section screenshot
  await referansSection.screenshot({
    path: path.join(artifactDir, 'referansim_radar_without_header.png')
  });
  console.log('Saved referansim_radar_without_header.png');

  // Right column screenshot
  const rightCol = referansSection.locator('.lg\\:col-span-3').nth(1);
  if (await rightCol.count() > 0) {
    await rightCol.screenshot({
      path: path.join(artifactDir, 'referansim_right_col_without_header.png')
    });
    console.log('Saved referansim_right_col_without_header.png');
  }

  await browser.close();
  console.log('Done screenshot verification!');
})();
