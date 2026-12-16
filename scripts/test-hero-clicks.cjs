const { chromium } = require('playwright');

async function main() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  // Click "İş Kurma Asistanı" pill on Hero right sidebar
  console.log('Clicking "İş Kurma Asistanı" on Hero...');
  const asistanPill = page.locator('aside a, ul li a').filter({ hasText: 'İş Kurma Asistanı' }).first();
  await asistanPill.click();
  await page.waitForTimeout(1000);

  // Check which tab is active in Cockpit
  const activeTab = await page.evaluate(() => {
    const activeBtn = document.querySelector('#cockpit-container button[class*="shadow-"]');
    return activeBtn ? activeBtn.textContent.trim().replace(/\s+/g, ' ') : 'NONE';
  });
  console.log('Active Cockpit Tab after clicking İş Kurma Asistanı:', activeTab);

  // Check scroll position
  const scrollY = await page.evaluate(() => window.scrollY);
  console.log('Window scrollY after click:', scrollY);

  await browser.close();
}

main().catch(console.error);
