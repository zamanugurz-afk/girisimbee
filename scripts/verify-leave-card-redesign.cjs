const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  console.log('Testing LeaveCardModal complete flow...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 },
    extraHTTPHeaders: { 'x-test-session': '1' },
  });

  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1000);

  // Remove cookie banner
  await page.evaluate(() => {
    document.querySelectorAll('[aria-label="Çerez tercihleri"], [role="dialog"]').forEach((b) => b.remove());
  });

  // Open LeaveCardModal
  await page.locator('button:has-text("Kartvizitimi Bırak")').first().click({ force: true });
  await page.waitForTimeout(800);

  // Fill in required fields
  await page.locator('input[placeholder*="Kadıköy Güven Sigorta"]').first().fill('Moda Marina & Yatçılık');
  await page.locator('input[placeholder*="Ahmet Yılmaz"]').first().fill('Süleyman Kaptan');
  await page.locator('input[placeholder*="Kasko ve Sigorta"]').first().fill('Yat Kiralama & Deniz Turizmi');
  await page.locator('input[placeholder*="0532 123 45 67"]').first().fill('05325556677');
  await page.locator('textarea').first().fill('Yat kiralama, marina transfer ve VIP deniz turları.');
  await page.locator('input[placeholder*="Emlakçılar, Oto Galeriler"]').first().fill('Butik Oteller, VIP Transfer Şirketleri');
  await page.waitForTimeout(300);

  // Check the 3 required consent checkboxes directly by clicking the inputs with force: true
  await page.locator('#consent-kvkk').click({ force: true });
  await page.locator('#consent-privacy').click({ force: true });
  await page.locator('#consent-truth').click({ force: true });
  await page.waitForTimeout(300);

  // Check validity
  const validity = await page.evaluate(() => {
    const form = document.querySelector('form');
    return form ? form.checkValidity() : false;
  });
  console.log('Form validity:', validity);

  // Click Submit button
  const submitBtn = page.locator('button[type="submit"]:has-text("Kartvizitimi Bölge Esnafına Bırak")').first();
  await submitBtn.click({ force: true });
  await page.waitForTimeout(600);

  const successShot = path.join(artifactDir, 'leave_card_submission_success.png');
  await page.screenshot({ path: successShot });
  console.log('Saved success screenshot:', successShot);

  await browser.close();
  console.log('All done successfully!');
})();
