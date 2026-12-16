const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });

  await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/editorial_kasko_view.png', fullPage: false });
  console.log('Saved editorial_kasko_view.png');

  // Click #2 benefit pill
  const pill2 = page.locator('main button:has-text("#2")').first();
  if (await pill2.count() > 0) {
    await pill2.click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/editorial_kasko_pill2_clicked.png', fullPage: false });
    console.log('Saved editorial_kasko_pill2_clicked.png');
  }

  // Also capture health (TSS)
  await page.goto('http://localhost:3000/zamansigorta/tamamlayici-saglik', { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/editorial_tss_view.png', fullPage: false });
  console.log('Saved editorial_tss_view.png');

  await browser.close();
})();
