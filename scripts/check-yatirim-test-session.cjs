const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/ilan/olustur?category=yatirim-ara&test_session=1', { waitUntil: 'networkidle' });
  console.log('Final URL:', page.url());
  const inputs = await page.$$eval('input', els => els.map(el => ({ id: el.id, placeholder: el.placeholder, value: el.value })));
  console.log('Inputs count:', inputs.length);
  console.log('Inputs:', JSON.stringify(inputs.slice(0, 10), null, 2));
  await page.screenshot({ path: 'test_yatirim_session_cat.png' });
  await browser.close();
})();
