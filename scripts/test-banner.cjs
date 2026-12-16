const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/ilan/olustur?kategori=ortaklik', { waitUntil: 'networkidle' });
  const banner = await page.$('text=İlan Yayıncısı:');
  console.log('Banner found:', !!banner);
  await page.screenshot({ path: 'test_ortaklik_step1.png' });
  await browser.close();
})();
