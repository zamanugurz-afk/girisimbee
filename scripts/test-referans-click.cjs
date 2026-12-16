const { chromium } = require('playwright');

async function testClick() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.message));

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  const referans = page.locator('#referans-cockpit-container');
  console.log('Before scroll count:', await referans.count());
  await referans.scrollIntoViewIfNeeded();
  console.log('After scroll count:', await referans.count());

  const btn = page.locator('#referans-cockpit-container button:has-text("Ortalama Mesleki Ücretler")').first();
  console.log('Btn count:', await btn.count());
  await btn.click();
  await page.waitForTimeout(1000);

  console.log('After click count:', await page.locator('#referans-cockpit-container').count());
  console.log('Page URL:', page.url());

  const tariffsCount = await page.locator('#mesleki-ucretler-radar-section').count();
  console.log('Tariffs section count:', tariffsCount);

  await browser.close();
}

testClick();
