const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#referans-section', { timeout: 15000 });
  
  const details = await page.evaluate(() => {
    const sec = document.querySelector('#referans-section');
    const container = sec.querySelector('.rounded-3xl');
    const grid = container.querySelector('.grid');
    const cols = Array.from(grid.children);

    const getChildrenHeights = (el) => {
      if (!el) return [];
      return Array.from(el.children).map(c => ({
        tag: c.tagName,
        className: c.className.slice(0, 40),
        offsetHeight: c.offsetHeight,
        scrollHeight: c.scrollHeight
      }));
    };

    return {
      leftChildren: getChildrenHeights(cols[0]),
      midChildren: getChildrenHeights(cols[1]),
      rightChildren: getChildrenHeights(cols[2])
    };
  });
  
  console.log(JSON.stringify(details, null, 2));
  await browser.close();
})();
