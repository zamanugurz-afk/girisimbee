const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const outDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';
  const banner = page.locator('aside[aria-label="Çerez ve Gizlilik Tercihleri"]');
  const isVis = await banner.isVisible();
  console.log('Banner visible:', isVis);

  if (isVis) {
    await page.screenshot({ path: path.join(outDir, 'verified_popup_cookie_banner.png') });
    console.log('Captured verified_popup_cookie_banner.png!');

    // Toggle preferences
    await banner.locator('button:has-text("Tercihler")').click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(outDir, 'verified_popup_cookie_banner_expanded.png') });
    console.log('Captured verified_popup_cookie_banner_expanded.png!');
  }
  await browser.close();
})();
