const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  
  const info = await page.evaluate(() => {
    const sec = document.querySelector('#referans-section');
    const container = sec.querySelector('.rounded-3xl');
    const rightCol = container.querySelector('.lg\\:col-span-3:last-child');
    const cards = Array.from(rightCol.children);
    
    return {
      containerRect: container.getBoundingClientRect(),
      rightColRect: rightCol.getBoundingClientRect(),
      rightColComputedStyle: {
        height: window.getComputedStyle(rightCol).height,
        gap: window.getComputedStyle(rightCol).gap,
        display: window.getComputedStyle(rightCol).display,
        flexDirection: window.getComputedStyle(rightCol).flexDirection,
        justifyContent: window.getComputedStyle(rightCol).justifyContent,
      },
      cards: cards.map((c, i) => ({
        index: i,
        rect: c.getBoundingClientRect(),
        offsetHeight: c.offsetHeight,
        clientHeight: c.clientHeight,
        scrollHeight: c.scrollHeight
      }))
    };
  });
  
  console.log(JSON.stringify(info, null, 2));
  await browser.close();
})();
