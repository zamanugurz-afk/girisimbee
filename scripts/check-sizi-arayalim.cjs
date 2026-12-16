const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });

  // Click on the center circle "SİZİ ARAYALIM"
  const siziArayalim = page.locator('text=SİZİ ARAYALIM').first();
  if (await siziArayalim.count() > 0) {
    await siziArayalim.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/modal_sizi_arayalim.png' });
    console.log('Saved modal_sizi_arayalim.png');
  }

  await browser.close();
})();
