const { chromium } = require('playwright');

async function main() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  await page.goto('http://localhost:3000');
  await page.waitForSelector('#referans-section');
  await page.locator('#referans-section').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);

  const info = await page.evaluate(() => {
    // Check all elements in the entire referans-section or page that overlap the left column bottom area
    const col = document.querySelector('#referans-section .lg\\:col-span-3');
    const colRect = col.getBoundingClientRect();
    
    // Test point in the middle of that white blur (e.g. colRect.left + 50, colRect.top + 400)
    const testX = colRect.left + 100;
    const testY = colRect.top + 400;

    const elAtPoint = document.elementFromPoint(testX, testY);
    
    // Find all parents
    const path = [];
    let curr = elAtPoint;
    while (curr && curr !== document.body) {
      path.push({
        tag: curr.tagName,
        id: curr.id,
        className: String(curr.className || ''),
        computedBg: window.getComputedStyle(curr).backgroundColor,
        computedImage: window.getComputedStyle(curr).backgroundImage,
        computedOpacity: window.getComputedStyle(curr).opacity,
      });
      curr = curr.parentElement;
    }

    return {
      colRect,
      testX,
      testY,
      elAtPoint: {
        tag: elAtPoint ? elAtPoint.tagName : null,
        className: elAtPoint ? String(elAtPoint.className || '') : null,
      },
      path,
    };
  });

  console.log(JSON.stringify(info, null, 2));
  await browser.close();
}

main().catch(console.error);
