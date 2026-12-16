const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  await page.goto('http://localhost:3000/#referans-section', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  const clickResult = await page.evaluate(() => {
    // Find all pins
    const pins = Array.from(document.querySelectorAll('.referans-custom-pin'));
    const info = pins.map((p, idx) => {
      const child = p.firstElementChild;
      const rect = child ? child.getBoundingClientRect() : p.getBoundingClientRect();
      return {
        idx,
        rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
        text: p.textContent.trim().slice(0, 30)
      };
    });
    return info;
  });

  console.log(JSON.stringify(clickResult.slice(0, 4), null, 2));
  await browser.close();
})();
