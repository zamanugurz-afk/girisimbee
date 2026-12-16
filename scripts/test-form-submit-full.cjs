const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c';

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });

  console.log('Navigating to http://localhost:3000/zamansigorta/kasko ...');
  await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Fill in inputs
  await page.fill('input[placeholder*="Kimlik"]', '12345678901');
  await page.fill('input[placeholder*="GG/AA/YYYY"]', '15051990');
  await page.fill('input[placeholder*="5XX"]', '5551234567');
  await page.fill('input[placeholder*="34 ZMN 01"]', '34 ABC 789');

  // Check 'Tümünü İşaretle'
  const tumunuCheckbox = page.locator('input[type="checkbox"]').first();
  await tumunuCheckbox.check();

  // Click Submit
  const submitBtn = page.locator('button:has-text("DEVAM ET")').first();
  await submitBtn.click();

  // Wait for success screen
  await page.waitForSelector('text=Talebiniz Başarıyla İletildi', { timeout: 8000 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_form_success_verified.png'), fullPage: false });
  console.log('Saved audit_form_success_verified.png');

  await browser.close();
})();
