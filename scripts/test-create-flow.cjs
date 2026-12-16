const { chromium } = require('playwright');

async function testCreateListingFlow() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
  ]);
  const page = await context.newPage();

  page.on('console', msg => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      console.log(`[BROWSER ${msg.type().toUpperCase()}]:`, msg.text());
    }
  });

  console.log('1. Navigating to /ilan/olustur...');
  let start = Date.now();
  await page.goto('http://localhost:3000/ilan/olustur', { waitUntil: 'domcontentloaded' });
  console.log('DOM Content Loaded:', Date.now() - start, 'ms');

  start = Date.now();
  await page.waitForSelector('h1, h2, form, button', { timeout: 15000 });
  console.log('Initial elements ready:', Date.now() - start, 'ms');

  // Check categories on the page
  const categoryButtons = page.locator('button').filter({ hasText: 'Yatırım' });
  const catCount = await categoryButtons.count();
  console.log('Found category buttons:', catCount);

  // Measure selecting a category
  if (catCount > 0) {
    console.log('2. Clicking Yatırım category...');
    start = Date.now();
    await categoryButtons.first().click();
    await page.waitForTimeout(1000);
    console.log('Category click processed in:', Date.now() - start, 'ms');
  }

  // Measure selecting another category
  const franchiseBtn = page.locator('button').filter({ hasText: 'Bayilik' }).first();
  if (await franchiseBtn.isVisible()) {
    console.log('3. Clicking Bayilik category...');
    start = Date.now();
    await franchiseBtn.click();
    await page.waitForTimeout(1000);
    console.log('Bayilik category click processed in:', Date.now() - start, 'ms');
  }

  await browser.close();
  console.log('Done testCreateListingFlow');
}

testCreateListingFlow();
