const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle' });

  const masterCard = await page.locator('main > div').first().boundingBox();
  const leftCol = await page.locator('main > div > div.grid > div').first().boundingBox();
  const rightCol = await page.locator('main > div > div.grid > div').nth(1).boundingBox();

  console.log('Master Card:', masterCard);
  console.log('Left Col:', leftCol);
  console.log('Right Col:', rightCol);

  await browser.close();
})();
