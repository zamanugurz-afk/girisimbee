const { chromium } = require('playwright');

async function findOverflow() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });

  await page.goto('http://localhost:3000/kesfet', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  const culprits = await page.evaluate(() => {
    const list = [];
    const elements = document.querySelectorAll('*');
    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      if (rect.right > window.innerWidth + 2) {
        list.push({
          tag: el.tagName,
          id: el.id,
          className: el.className ? el.className.toString().slice(0, 80) : '',
          right: rect.right,
          width: rect.width,
          text: el.textContent ? el.textContent.trim().slice(0, 30) : ''
        });
      }
    }
    return list;
  });

  console.log(`Found ${culprits.length} elements extending beyond window:`);
  culprits.slice(0, 10).forEach(c => console.log(JSON.stringify(c)));

  await browser.close();
}

findOverflow().catch(console.error);
