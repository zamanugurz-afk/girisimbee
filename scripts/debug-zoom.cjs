const { chromium } = require('playwright');

async function debugZoom() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  const referansSection = page.locator('#referans-section');
  await referansSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);

  const districtSelect = referansSection.locator('select[aria-label="İlçe Seçimi"]');
  await districtSelect.selectOption('all');
  await page.waitForTimeout(2000);

  await browser.close();
}

debugZoom();
