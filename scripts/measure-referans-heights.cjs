const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#referans-section', { timeout: 15000 });
  
  const metrics = await page.evaluate(() => {
    const sec = document.querySelector('#referans-section');
    const container = sec.querySelector('.rounded-3xl');
    const grid = container.querySelector('.grid');
    const cols = Array.from(grid.children);
    return {
      container: { offsetHeight: container.offsetHeight, scrollHeight: container.scrollHeight },
      grid: { offsetHeight: grid.offsetHeight, scrollHeight: grid.scrollHeight },
      leftCol: { offsetHeight: cols[0]?.offsetHeight, scrollHeight: cols[0]?.scrollHeight },
      midCol: { offsetHeight: cols[1]?.offsetHeight, scrollHeight: cols[1]?.scrollHeight },
      rightCol: { offsetHeight: cols[2]?.offsetHeight, scrollHeight: cols[2]?.scrollHeight }
    };
  });
  
  console.log(JSON.stringify(metrics, null, 2));
  await browser.close();
})();
