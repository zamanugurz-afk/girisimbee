const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle' });

  // Check scroll height vs client height
  const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const clientHeight = await page.evaluate(() => document.documentElement.clientHeight);
  console.log(`ScrollHeight: ${scrollHeight}, ClientHeight: ${clientHeight}`);

  // Check if any element overflows viewport width
  const overflowX = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });
  console.log('Has horizontal overflow:', overflowX);

  await browser.close();
})();
