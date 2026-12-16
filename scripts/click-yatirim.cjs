const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/ilan/olustur', { waitUntil: 'networkidle' });
  const card = await page.getByText('Girişim Yatırımı').first();
  await card.click();
  await page.waitForTimeout(1000);
  console.log('URL after click:', page.url());
  const inputs = await page.$$eval('input', els => els.map(el => ({ id: el.id, placeholder: el.placeholder, value: el.value })));
  console.log('Inputs count:', inputs.length);
  console.log('Inputs:', JSON.stringify(inputs.slice(0, 10), null, 2));
  await page.screenshot({ path: 'test_yatirim_form.png' });
  await browser.close();
})();
