const { chromium } = require('playwright');

async function measure() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log('1. Loading Category Page (http://localhost:3000/kategori/yatirim-ara) ...');
  let t0 = Date.now();
  await page.goto('http://localhost:3000/kategori/yatirim-ara', { waitUntil: 'networkidle' });
  console.log(`Category page loaded in ${Date.now() - t0}ms`);

  // Dismiss cookie banner
  try {
    const btn = page.locator('button:has-text("Kabul Et")');
    if (await btn.isVisible()) await btn.click();
  } catch (e) {}

  // Find the first listing link on the page
  const firstLink = await page.locator('a[href*="/ilan/"]').first();
  const href = await firstLink.getAttribute('href');
  console.log(`Found listing link: ${href}`);

  console.log(`2. Clicking listing link (${href}) and measuring navigation time ...`);
  const navStart = Date.now();
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'load' }),
    firstLink.click(),
  ]);
  const navEnd = Date.now();
  console.log(`Navigation completed in ${navEnd - navStart}ms`);

  // Measure time until content is interactive
  await page.waitForSelector('h1', { timeout: 15000 });
  const h1Text = await page.locator('h1').innerText();
  console.log(`H1 rendered: "${h1Text}" (Total from click: ${Date.now() - navStart}ms)`);

  // Also test direct navigation to `/ilan/ai-crm-platform`
  console.log('\n3. Direct navigation to http://localhost:3000/ilan/ai-crm-platform ...');
  t0 = Date.now();
  const res = await page.goto('http://localhost:3000/ilan/ai-crm-platform', { waitUntil: 'load' });
  console.log(`Direct load completed in ${Date.now() - t0}ms, status: ${res.status()}`);

  await browser.close();
}

measure().catch(err => {
  console.error('Measurement error:', err);
  process.exit(1);
});
