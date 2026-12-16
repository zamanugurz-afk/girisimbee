const { chromium } = require('playwright');

async function findH2s() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  const h2s = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('h2')).map(el => ({
      text: el.innerText.trim(),
      className: el.className,
      id: el.id,
      outerHTML: el.outerHTML.slice(0, 150),
    }));
  });

  console.log('All H2s on page:', JSON.stringify(h2s, null, 2));
  await browser.close();
}

findH2s();
