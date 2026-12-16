const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  await page.goto('http://localhost:3000/#radar-section', { waitUntil: 'domcontentloaded' });
  
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    // Remove cookie banners
    document.querySelectorAll('*').forEach(el => {
      if (el.textContent && (el.textContent.includes('Çerezler') || el.textContent.includes('Kabul Et'))) {
        const fixed = el.closest('.fixed');
        if (fixed) fixed.remove();
      }
    });
  });
  await page.waitForTimeout(1000);

  // 1. Lokasyon Radarı
  await page.waitForSelector('#radar-section', { timeout: 15000 });
  const radarSection = await page.$('#radar-section');
  if (radarSection) {
    await radarSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    
    await radarSection.screenshot({
      path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/radar_ambient_full.png'
    });
    console.log('Saved radar_ambient_full.png');

    const container = await radarSection.$('.rounded-3xl');
    if (container) {
      const cols = await container.$$('.grid > div');
      const rightCol = cols[2];
      if (rightCol) {
        await rightCol.screenshot({
          path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/radar_ambient_zoomed.png'
        });
        console.log('Saved radar_ambient_zoomed.png');
      }
    }
  }

  await browser.close();
})();
