const { chromium } = require('playwright');

async function measure() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000/is-kurma-asistani', { waitUntil: 'networkidle' });

  const header = await page.locator('header').boundingBox();
  const breadcrumb = await page.locator('text=Ana Sayfaya Dön').boundingBox();
  const cockpitCard = await page.locator('#assistant-section > div').first().boundingBox();

  console.log('Header:', header);
  console.log('Breadcrumb:', breadcrumb);
  console.log('Cockpit card:', cockpitCard);

  await browser.close();
}

measure().catch(e => { console.error(e); process.exit(1); });
