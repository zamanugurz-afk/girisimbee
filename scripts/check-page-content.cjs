const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await page.goto('http://localhost:3000/ilan/olustur?category=ortak-bul&intent=seeking');
  await page.waitForTimeout(3000);
  console.log('Current URL:', page.url());
  const bodyText = await page.locator('body').innerText();
  console.log('Body start:', bodyText.substring(0, 300));
  await browser.close();
})();
