const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c';

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });

  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Scroll to Showcase
  const showcase = page.locator('#sigorta-urun-studyo');
  await showcase.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_showcase_clean.png'), fullPage: false });
  console.log('Saved audit_showcase_clean.png');

  // Also test clicking 'Hemen Teklif Al' inside showcase
  const quoteBtn = page.locator('#sigorta-urun-studyo button:has-text("Hemen Teklif Al")').first();
  if (await quoteBtn.count() > 0) {
    await quoteBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_showcase_modal_opened.png'), fullPage: false });
    console.log('Saved audit_showcase_modal_opened.png');
  }

  await browser.close();
})();
