const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#home-referans-heading', { timeout: 15000 });
  
  const minHeights = await page.evaluate(() => {
    const heading = document.querySelector('#home-referans-heading');
    const grid = heading.closest('.grid');
    const cols = Array.from(grid.children);
    const rightCol = cols[2];
    
    return {
      gridHeight: grid.offsetHeight,
      gridParentHeight: grid.parentElement.offsetHeight,
      card1: rightCol.children[0]?.offsetHeight,
      card2: rightCol.children[1]?.offsetHeight,
      card2ContentHeight: rightCol.children[1]?.scrollHeight,
      card3: rightCol.children[2]?.offsetHeight,
      leftColHeight: cols[0]?.offsetHeight,
      midColHeight: cols[1]?.offsetHeight,
      rightColHeight: cols[2]?.offsetHeight
    };
  });

  console.log(JSON.stringify(minHeights, null, 2));
  await browser.close();
})();
