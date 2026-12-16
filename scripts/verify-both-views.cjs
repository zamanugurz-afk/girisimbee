const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });

  try {
    // 1. Visit /mesleki-ucretler directly
    console.log('Visiting /mesleki-ucretler...');
    await page.goto('http://localhost:3000/mesleki-ucretler', { waitUntil: 'networkidle', timeout: 30000 });
    
    // Remove cookie banner
    await page.evaluate(() => {
      document.querySelectorAll('*').forEach(el => {
        if (el.textContent && (el.textContent.includes('Çerezler') || el.textContent.includes('Kabul Et') || el.textContent.includes('Reddet'))) {
          const fixed = el.closest('.fixed');
          if (fixed) fixed.remove();
        }
      });
    });
    await page.waitForTimeout(1000);

    // Screenshot of whole cockpit on /mesleki-ucretler
    const cockpit = await page.$('section.relative');
    if (cockpit) {
      await cockpit.screenshot({
        path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/mesleki_ucretler_full_cockpit.png'
      });
      console.log('Saved mesleki_ucretler_full_cockpit.png');
    }

    // Zoomed screenshot of the right column
    const rightCol = await page.$('.lg\\:col-span-3:has-text("AI Tarife Skoru")');
    if (rightCol) {
      await rightCol.screenshot({
        path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/mesleki_ucretler_right_column.png'
      });
      console.log('Saved mesleki_ucretler_right_column.png');
    }

  } catch (err) {
    console.error('Error:', err);
  } finally {
    await browser.close();
  }
})();
