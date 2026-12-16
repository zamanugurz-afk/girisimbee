const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle' });

  const leftCol = await page.locator('main > div > div').first().boundingBox();
  const rightCol = await page.locator('main > div > div').nth(1).boundingBox();
  console.log('Left Col:', leftCol);
  console.log('Right Col:', rightCol);

  const header = await page.locator('header').boundingBox();
  console.log('Header:', header);

  await browser.close();
})();
