const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    // Remove any cookie consent banners or fixed overlays at the bottom
    document.querySelectorAll('*').forEach(el => {
      if (el.textContent && (el.textContent.includes('Çerezler') || el.textContent.includes('Kabul Et'))) {
        const fixed = el.closest('.fixed');
        if (fixed) fixed.remove();
      }
    });
  });
  await page.waitForTimeout(500);

  await page.waitForSelector('#home-referans-heading', { timeout: 15000 });

  const heading = await page.$('#home-referans-heading');
  const rightCol = await heading.evaluateHandle(el => el.closest('.grid').children[2]);
  if (rightCol) {
    await rightCol.asElement().screenshot({
      path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/right_col_zoomed.png'
    });
    console.log('Saved right_col_zoomed.png');
  }
  
  const sec = await page.$('#referans-section');
  if (sec) {
    await sec.screenshot({
      path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/referans_full_section.png'
    });
    console.log('Saved referans_full_section.png');
  }
  
  await browser.close();
})();
