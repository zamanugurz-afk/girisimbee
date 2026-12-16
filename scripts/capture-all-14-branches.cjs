const { chromium } = require('playwright');
const fs = require('fs');

const branches = [
  'kasko',
  'trafik',
  'tamamlayici-saglik',
  'ozel-saglik',
  'dask',
  'konut',
  'hayat',
  'bireysel-emeklilik',
  'seyahat',
  'pati',
  'isyeri',
  'siber',
  'ferdi-kaza',
  'sorumluluk',
];

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  for (const slug of branches) {
    try {
      await page.goto(`http://localhost:3000/zamansigorta/${slug}`, { waitUntil: 'networkidle' });
      await page.screenshot({
        path: `C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/branch_${slug}.png`,
        fullPage: false,
      });
      console.log(`Captured branch_${slug}.png`);
    } catch (e) {
      console.error(`Failed on ${slug}:`, e.message);
    }
  }

  await browser.close();
})();
