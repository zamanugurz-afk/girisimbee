const { chromium } = require('playwright');
const path = require('path');

async function captureAdmin() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  console.log('Navigating to admin hesaplamalar with test_session=1...');
  await page.goto('http://localhost:3000/admin/hesaplamalar?test_session=1', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  const screenshotPath = path.join('C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89\\night_audit', '14_admin_hesaplamalar_real.png');
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log('Screenshot saved to:', screenshotPath);

  await browser.close();
}

captureAdmin().catch(console.error);
