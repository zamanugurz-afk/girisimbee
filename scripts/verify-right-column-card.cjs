const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });

  try {
    await page.goto('http://localhost:3000/#referans-cockpit-container', { waitUntil: 'networkidle' });

    // Dismiss any cookie banners
    await page.evaluate(() => {
      document.querySelectorAll('*').forEach(el => {
        if (el.textContent && (el.textContent.includes('Çerezler') || el.textContent.includes('Kabul Et') || el.textContent.includes('Reddet'))) {
          const fixed = el.closest('.fixed');
          if (fixed) fixed.remove();
        }
      });
    });

    // Click specifically the "Ortalama Mesleki Ücretler" tab
    const tariffsTabBtn = page.locator('button').filter({ hasText: 'Ortalama Mesleki Ücretler' }).first();
    await tariffsTabBtn.click();
    await page.waitForTimeout(1000);

    const cockpit = await page.$('#referans-cockpit-container');
    if (cockpit) {
      await cockpit.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);

      // Screenshot 1: Whole Cockpit
      const cockpitPath = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/unified_right_card_full_cockpit.png';
      await cockpit.screenshot({ path: cockpitPath });
      console.log('Saved whole cockpit to:', cockpitPath);

      // Screenshot 2: Right Column Card Specifically
      const rightCol = await page.$('.lg\\:col-span-3:has-text("AI Tarife Skoru")');
      if (rightCol) {
        const rightColPath = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/unified_right_card_zoomed.png';
        await rightCol.screenshot({ path: rightColPath });
        console.log('Saved zoomed right column to:', rightColPath);
      }
    }
  } catch (err) {
    console.error('Error during capture:', err);
  } finally {
    await browser.close();
  }
})();
