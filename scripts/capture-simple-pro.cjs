const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });

  await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/clean_pro_kasko.png', fullPage: false });
  console.log('Saved clean_pro_kasko.png');

  await page.goto('http://localhost:3000/zamansigorta/tamamlayici-saglik', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/clean_pro_tss.png', fullPage: false });
  console.log('Saved clean_pro_tss.png');

  await browser.close();
})();
