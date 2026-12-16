const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  // Test Kasko
  await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle' });
  await page.screenshot({
    path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/creative_kasko.png',
    fullPage: false,
  });
  console.log('Saved creative_kasko.png');

  // Test TSS
  await page.goto('http://localhost:3000/zamansigorta/tamamlayici-saglik', { waitUntil: 'networkidle' });
  await page.screenshot({
    path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/creative_tss.png',
    fullPage: false,
  });
  console.log('Saved creative_tss.png');

  // Check element sizes
  const masterCard = await page.locator('main > div').first().boundingBox();
  const leftCol = await page.locator('main > div > div.grid > div').first().boundingBox();
  const rightCol = await page.locator('main > div > div.grid > div').nth(1).boundingBox();

  console.log('Master Card:', masterCard);
  console.log('Left Col:', leftCol);
  console.log('Right Col:', rightCol);

  await browser.close();
})();
