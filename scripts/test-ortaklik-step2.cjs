const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/ilan/olustur?kategori=ortaklik', { waitUntil: 'networkidle' });
  
  // Fill step 1 fields if needed
  // Let's see what is on the page
  await page.screenshot({ path: 'test_step1_view.png' });
  console.log('Took test_step1_view.png');
  await browser.close();
})();
