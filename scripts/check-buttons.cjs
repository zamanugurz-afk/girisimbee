const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/ilan/olustur?category=ortak-bul&intent=seeking');
  await page.waitForTimeout(2000);
  const buttons = await page.locator('button, a').all();
  for (const b of buttons) {
    const text = (await b.innerText()).trim();
    if (text) console.log('BUTTON/LINK:', text);
  }
  await browser.close();
})();
