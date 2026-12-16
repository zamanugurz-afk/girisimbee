const { chromium } = require('playwright');

async function testH2() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  const h2Info = await page.evaluate(() => {
    const el = document.getElementById('home-market-heading');
    return {
      fontSize: window.getComputedStyle(el).fontSize,
      lineHeight: window.getComputedStyle(el).lineHeight,
      className: el.className,
    };
  });

  console.log('H2 info:', h2Info);
  await browser.close();
}

testH2();
