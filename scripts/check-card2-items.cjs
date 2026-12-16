const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#home-referans-heading', { timeout: 15000 });
  
  const card2Items = await page.evaluate(() => {
    const heading = document.querySelector('#home-referans-heading');
    const grid = heading.closest('.grid');
    const card2 = grid.children[2].children[1];
    
    return Array.from(card2.children).map(c => ({
      tag: c.tagName,
      className: String(c.className).slice(0, 35),
      offsetHeight: c.offsetHeight,
      scrollHeight: c.scrollHeight,
      children: Array.from(c.children).map(sub => ({
        tag: sub.tagName,
        className: String(sub.className).slice(0, 35),
        offsetHeight: sub.offsetHeight,
        scrollHeight: sub.scrollHeight
      }))
    }));
  });

  console.log(JSON.stringify(card2Items, null, 2));
  await browser.close();
})();
