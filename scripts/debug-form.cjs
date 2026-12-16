const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 },
    extraHTTPHeaders: { 'x-test-session': '1' },
  });
  await context.addCookies([{ name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' }]);
  const page = await context.newPage();
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  // Scroll to referans section
  const referansSection = page.locator('#referans-section').first();
  await referansSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);

  await page.locator('button:has-text("Kartvizitimi Bırak")').first().click({ force: true });
  await page.waitForTimeout(800);

  await page.locator('input[placeholder*="Kadıköy Güven Sigorta"]').first().fill('Moda Marina & Yatçılık');
  await page.locator('input[placeholder*="Ahmet Yılmaz"]').first().fill('Süleyman Kaptan');
  await page.locator('input[placeholder*="Kasko ve Sigorta"]').first().fill('Yat Kiralama');
  await page.locator('input[placeholder*="0532 123 45 67"]').first().fill('05325556677');
  await page.locator('textarea').first().fill('Yat kiralama ve deniz turları.');
  await page.locator('input[placeholder*="Emlakçılar, Oto Galeriler"]').first().fill('Oteller');
  await page.waitForTimeout(300);

  // Click checkboxes via evaluate
  await page.evaluate(() => {
    ['consent-kvkk', 'consent-privacy', 'consent-truth'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && !el.checked) el.click();
    });
  });
  await page.waitForTimeout(300);

  // Submit via evaluate
  console.log('Submitting form...');
  await page.evaluate(() => {
    const form = document.querySelector('form');
    if (form) form.requestSubmit();
  });
  await page.waitForTimeout(800);

  const hasCelebration = await page.evaluate(() => {
    return document.body.innerText.includes('Kartvizitiniz Bölge Masasına Bırakıldı');
  });
  console.log('Celebration screen visible:', hasCelebration);

  const successShot = path.join(artifactDir, 'leave_card_submission_success.png');
  await page.screenshot({ path: successShot });
  console.log('Saved success screenshot:', successShot);

  await browser.close();
  console.log('All done!');
})();
