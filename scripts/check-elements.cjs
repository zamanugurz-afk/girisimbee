const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, extraHTTPHeaders: { 'x-test-session': '1' } });
  await context.addCookies([{ name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' }]);
  const page = await context.newPage();
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);

  await page.locator('button:has-text("Kartvizitimi Bırak")').first().click();
  await page.waitForTimeout(600);

  await page.locator('input[placeholder*="Kadıköy Güven Sigorta"]').first().fill('Moda Marina');
  await page.locator('input[placeholder*="Ahmet Yılmaz"]').first().fill('Süleyman Kaptan');
  await page.locator('input[placeholder*="Kasko ve Sigorta"]').first().fill('Yat Kiralama');
  await page.locator('input[placeholder*="0532 123 45 67"]').first().fill('05325556677');
  await page.locator('textarea').first().fill('Yat kiralama ve deniz turları.');
  await page.locator('input[placeholder*="Emlakçılar, Oto Galeriler"]').first().fill('Oteller');
  await page.waitForTimeout(300);

  await page.evaluate(() => {
    ['consent-kvkk', 'consent-privacy', 'consent-truth'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.click();
    });
  });
  await page.waitForTimeout(300);

  const elementStates = await page.evaluate(() => {
    const form = document.querySelector('form');
    return Array.from(form.elements).map(e => ({
      tag: e.tagName,
      id: e.id,
      valid: e.checkValidity(),
      msg: e.validationMessage,
      value: e.value,
      checked: e.checked
    }));
  });
  console.log('Form elements check:', JSON.stringify(elementStates, null, 2));

  await browser.close();
})();
