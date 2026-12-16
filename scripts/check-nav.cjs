const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });
  const nav = await page.locator('nav').first().boundingBox();
  const saglikBtn = await page.locator('nav button:has-text("Sağlık")').first();
  await saglikBtn.click();
  await page.waitForTimeout(300);
  const popover = await page.locator('nav > div.absolute').first().boundingBox();
  console.log('Nav:', nav);
  console.log('Popover:', popover);
  if (nav && popover) {
    const navCenter = nav.x + nav.width / 2;
    const popoverCenter = popover.x + popover.width / 2;
    console.log('Nav Center:', navCenter, 'Popover Center:', popoverCenter, 'Difference:', popoverCenter - navCenter);
  }
  await browser.close();
})();
