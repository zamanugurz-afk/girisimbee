const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  const slugs = ['kasko', 'tamamlayici-saglik', 'dask', 'pati'];

  for (const slug of slugs) {
    await page.goto(`http://localhost:3000/zamansigorta/${slug}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    const path = `C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/revised_${slug}.png`;
    await page.screenshot({ path, fullPage: false });
    console.log(`Saved revised_${slug}.png`);
  }

  await browser.close();
})();
