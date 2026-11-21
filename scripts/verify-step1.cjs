const { chromium } = require('playwright');

async function test() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  
  // Test /yatirim-radari redirects to /radar
  await page.goto('http://localhost:3000/yatirim-radari', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  console.log('Final URL after /yatirim-radari:', page.url());
  
  // Test /kategori/yatirim-ara renders without 404
  await page.goto('http://localhost:3000/kategori/yatirim-ara', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  console.log('Final URL after /kategori/yatirim-ara:', page.url());
  const has404 = await page.locator('text=Kategori Bulunamadı').isVisible().catch(() => false);
  console.log('Has 404 on yatirim-ara:', has404);
  
  // Test /kategori/ortaklik renders without 404
  await page.goto('http://localhost:3000/kategori/ortaklik', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  console.log('Final URL after /kategori/ortaklik:', page.url());
  const has404Ortaklik = await page.locator('text=Kategori Bulunamadı').isVisible().catch(() => false);
  console.log('Has 404 on ortaklik:', has404Ortaklik);

  await browser.close();
}

test().catch(err => {
  console.error(err);
  process.exit(1);
});
