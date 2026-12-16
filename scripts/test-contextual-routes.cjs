const { chromium } = require('playwright');
const path = require('path');

async function testRoutes() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  console.log('Testing /ilan/olustur?hub=venture ...');
  await page.goto('http://localhost:3000/ilan/olustur?hub=venture', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join('C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89', 'test_venture_hub.png') });

  console.log('Testing /ilan/olustur?category=is-bul&test_session=1 ...');
  await page.goto('http://localhost:3000/ilan/olustur?category=is-bul&test_session=1', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join('C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89', 'test_is_bul_form.png') });

  await browser.close();
  console.log('Finished testing.');
}

testRoutes().catch(console.error);
