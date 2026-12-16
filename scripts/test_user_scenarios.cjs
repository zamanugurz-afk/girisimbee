const { chromium } = require('playwright');

async function testComma() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);
  const page = await context.newPage();
  await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  await page.locator('button:has-text("Hızlı Teklif Ver")').first().click();
  await page.waitForTimeout(500);

  const input = page.locator('input[type="number"]').first();
  await input.fill('156,000');
  console.log('Value after 156,000:', await input.inputValue());
  console.log('Valid?:', await page.locator('form').first().evaluate(el => el.checkValidity()));

  await browser.close();
}

testComma().catch(console.error);
