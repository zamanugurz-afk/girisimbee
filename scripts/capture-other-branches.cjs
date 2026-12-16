const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  const branches = ['dask', 'trafik', 'konut', 'bes', 'pati'];
  for (const b of branches) {
    await page.goto(`http://localhost:3000/zamansigorta/${b}`, { waitUntil: 'networkidle' });
    await page.screenshot({
      path: `C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/insurtech_${b}.png`,
      fullPage: false,
    });
    console.log(`Saved insurtech_${b}.png`);
  }

  await browser.close();
})();
