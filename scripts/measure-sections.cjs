const { chromium } = require('playwright');

async function main() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  const data = await page.evaluate(() => {
    const list = [];
    const add = (name, selector) => {
      const el = document.querySelector(selector);
      if (el) {
        const rect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        list.push({
          name,
          width: rect.width,
          height: rect.height,
          maxWidth: style.maxWidth,
          paddingLeft: style.paddingLeft,
          paddingRight: style.paddingRight,
          borderRadius: style.borderRadius,
        });
      } else {
        list.push({ name, error: 'NOT FOUND' });
      }
    };

    add('Hero Outer Card', '.group\\/hero-card');
    add('Bento Outer Container', 'div.mx-auto.w-full.max-w-\\[1280px\\].px-5.lg\\:px-8.shrink-0');
    add('Market Section Container', '#market-section > div');
    add('Cockpit Section Container', '#cockpit-container > div');
    add('Cockpit Inner Card', '#radar-section');
    add('Trend Ideas Container', '#trend-ideas-section > div');
    add('Trend Ideas Inner Card', '#trend-ideas-section div.relative.overflow-hidden.rounded-\\[2\\.25rem\\]');
    add('Referans Cockpit Container', '#referans-cockpit-container > div');
    add('Referans Inner Card', '#referans-section');

    return list;
  });

  console.log(JSON.stringify(data, null, 2));
  await browser.close();
}

main().catch(console.error);
