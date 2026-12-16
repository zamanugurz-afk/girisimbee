const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });

  // 1. Kasko view
  await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/perfect_kasko_view.png', fullPage: false });
  console.log('Saved perfect_kasko_view.png');

  // 2. Click on #3 pill (7/24 Çekici & İkame)
  const pill3 = page.locator('main button:has-text("#3")').first();
  if (await pill3.count() > 0) {
    await pill3.click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/perfect_kasko_pill3_active.png', fullPage: false });
    console.log('Saved perfect_kasko_pill3_active.png');
  }

  // 3. TSS view
  await page.goto('http://localhost:3000/zamansigorta/tamamlayici-saglik', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/perfect_tss_view.png', fullPage: false });
  console.log('Saved perfect_tss_view.png');

  // 4. DASK view
  await page.goto('http://localhost:3000/zamansigorta/dask', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/perfect_dask_view.png', fullPage: false });
  console.log('Saved perfect_dask_view.png');

  await browser.close();
})();
