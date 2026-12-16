const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/ilan/olustur?category=ise-al&test_session=1', { waitUntil: 'networkidle' });
  const inputs = await page.$$eval('input', els => els.map(el => ({ id: el.id, placeholder: el.placeholder, value: el.value })));
  console.log('Inputs in ise-al:', JSON.stringify(inputs, null, 2));
  await page.screenshot({ path: 'test_ise_al.png' });
  await browser.close();
})();
