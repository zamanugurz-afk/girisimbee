const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/ilan/olustur?kategori=yatirim-ara', { waitUntil: 'networkidle' });
  const inputs = await page.$$eval('input', els => els.map(el => ({ id: el.id, placeholder: el.placeholder, value: el.value })));
  console.log('Inputs:', JSON.stringify(inputs, null, 2));
  await browser.close();
})();
