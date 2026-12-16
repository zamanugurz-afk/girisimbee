const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
  await page.goto('http://localhost:3000/#referans-section', { waitUntil: 'domcontentloaded' });
  
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    // Remove cookie banner
    document.querySelectorAll('*').forEach(el => {
      if (el.textContent && (el.textContent.includes('Çerezler') || el.textContent.includes('Kabul Et'))) {
        const fixed = el.closest('.fixed');
        if (fixed) fixed.remove();
      }
    });
  });
  await page.waitForTimeout(1000);

  // Check initial popup is open
  await page.waitForSelector('.referans-leaflet-popup', { timeout: 10000 });
  console.log('1. Initial popup is OPEN: YES');

  // Take screenshot before click
  await page.screenshot({
    path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/popup_open.png'
  });

  // Now click on an empty space on the map (outside any markers or popups)
  const mapEl = await page.$('#referans-section .leaflet-container');
  if (mapEl) {
    const box = await mapEl.boundingBox();
    // click near top-right of map canvas
    await page.mouse.click(box.x + 50, box.y + 50);
    console.log('Clicked empty spot on map');
  }

  // Wait 500ms to ensure no re-opening timer fires
  await page.waitForTimeout(500);

  const isPopupStillOpen = await page.evaluate(() => {
    const pop = document.querySelector('.referans-leaflet-popup');
    if (!pop) return false;
    // Check if style has display none or is detached
    return pop.style.display !== 'none' && pop.parentElement !== null;
  });

  console.log('2. Popup after clicking empty space on map is OPEN:', isPopupStillOpen);

  // Take screenshot after click
  const sec = await page.$('#referans-section');
  if (sec) {
    await sec.screenshot({
      path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/popup_closed.png'
    });
    console.log('Saved popup_closed.png');
  }

  await browser.close();
})();
