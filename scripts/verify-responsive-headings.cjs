const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  
  for (const vp of [{ name: 'mobile', width: 390, height: 844 }, { name: 'tablet', width: 768, height: 1024 }]) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(1000);
    await page.evaluate(() => window.scrollTo(0, 1500));
    await page.waitForTimeout(1000);

    console.log(`\n--- ${vp.name.toUpperCase()} (${vp.width}px) HEADINGS ---`);
    for (const id of ['#home-market-heading', '#home-radar-heading', '#home-trend-ideas-heading', '#home-referans-heading']) {
      const el = page.locator(id);
      if (await el.count() > 0) {
        const data = await el.first().evaluate((node) => {
          const comp = window.getComputedStyle(node);
          return {
            text: node.textContent.trim(),
            fontSize: comp.fontSize,
            fontWeight: comp.fontWeight,
            width: node.getBoundingClientRect().width,
          };
        });
        console.log(`[${id}]: text="${data.text}", size=${data.fontSize}, weight=${data.fontWeight}, width=${Math.round(data.width)}px`);
      }
    }

    // Check for document horizontal scrollbar (body scrollWidth > viewport width)
    const hasHorizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    console.log(`Horizontal overflow on ${vp.name}: ${hasHorizontalOverflow ? 'YES (BUG!)' : 'NO (PERFECT)'}`);

    // Take mobile screenshot of Benim Referansım
    if (vp.name === 'mobile') {
      const artifactDir = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');
      const refEl = page.locator('#home-referans-heading');
      if (await refEl.count() > 0) {
        await refEl.scrollIntoViewIfNeeded();
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(artifactDir, 'verified_referans_mobile.png') });
        console.log('Saved verified_referans_mobile.png');
      }
    }

    await context.close();
  }

  await browser.close();
})();
