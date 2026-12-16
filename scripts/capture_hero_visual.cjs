const { chromium } = require('playwright');

async function testHeroVisual() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);
  const page = await context.newPage();
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  const heroVisual = page.locator('.aspect-square.w-full').first();
  await heroVisual.screenshot({ path: 'current_hero_visual_capture.png' });
  console.log('Saved current_hero_visual_capture.png');

  await browser.close();
}

testHeroVisual().catch(console.error);
