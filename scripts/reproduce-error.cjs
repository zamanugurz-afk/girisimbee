const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/ilan/olustur?category=yatirim-ara&test_session=1', { waitUntil: 'networkidle' });
  const selector = '#core-title';
  await page.fill(selector, 'AI Botlarıyla Çalışan Borsa Programıdsadsa');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'test_reproduce_error.png' });
  const text = await page.innerText('body');
  console.log('Contains error:', text.includes('Anlamsız veya hatalı yazılmış kelime tespit edildi'));
  console.log('Contains Programıdsadsa:', text.includes('Programıdsadsa'));
  await browser.close();
})();
