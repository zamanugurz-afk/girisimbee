const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });

  await page.goto('http://localhost:3000/#referans-cockpit-container', { waitUntil: 'networkidle' });
  
  await page.evaluate(() => {
    document.querySelectorAll('*').forEach(el => {
      if (el.textContent && (el.textContent.includes('Çerezler') || el.textContent.includes('Kabul Et'))) {
        const fixed = el.closest('.fixed');
        if (fixed) fixed.remove();
      }
    });
  });

  // Click Tab 2
  const tabButtons = await page.$$('#referans-cockpit-container button');
  if (tabButtons[1]) {
    await tabButtons[1].click();
    await page.waitForTimeout(600);
  }

  // Scroll into view
  const cockpit = await page.$('#referans-cockpit-container');
  if (cockpit) {
    await cockpit.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await cockpit.screenshot({
      path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/tariffs_cockpit_view.png'
    });
  }

  await browser.close();
  console.log('Saved tariffs_cockpit_view.png');
})();
