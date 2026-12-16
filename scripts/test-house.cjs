const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c';

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });

  const house = page.locator('div[aria-label="Modern Konut ve DASK"]');
  const box = await house.boundingBox();
  console.log('House bounding box:', box);

  const elementAtCenter = await page.evaluate((b) => {
    const el = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
    return {
      tagName: el ? el.tagName : null,
      outerHTML: el ? el.outerHTML.slice(0, 300) : null,
      isTarget: el === document.querySelector('div[aria-label="Modern Konut ve DASK"]')
    };
  }, box);
  console.log('Element at center of house box:', elementAtCenter);

  // Let's test clicking with page.evaluate click
  await page.evaluate(() => {
    const h = document.querySelector('div[aria-label="Modern Konut ve DASK"]');
    if (h) h.click();
  });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'modal_house_dask.png') });
  console.log('Saved modal_house_dask.png after JS click');

  await browser.close();
})();
