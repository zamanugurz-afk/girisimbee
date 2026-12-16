const { chromium } = require('playwright');

async function findParents() {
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
          class: el.className ? el.className.toString() : '',
          parentTag: el.parentElement ? el.parentElement.tagName : null,
          parentClass: el.parentElement ? el.parentElement.className.toString() : null,
          grandParentTag: el.parentElement && el.parentElement.parentElement ? el.parentElement.parentElement.tagName : null,
          grandParentClass: el.parentElement && el.parentElement.parentElement ? el.parentElement.parentElement.className.toString() : null,
        });
      }
    }
    return list;
  });

  console.log(JSON.stringify(culprits, null, 2));
  await browser.close();
}

findParents().catch(console.error);
