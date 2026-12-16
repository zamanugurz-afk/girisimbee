const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  
  // Accept cookies if banner present
  try {
    const btn = await page.$('button:has-text("Kabul Et")') || await page.$('button:has-text("Tümünü Kabul Et")');
    if (btn) await btn.click();
    await page.waitForTimeout(500);
  } catch (e) {}

  await page.waitForSelector('#home-referans-heading', { timeout: 15000 });

  const heading = await page.$('#home-referans-heading');
  const midColTop = await heading.evaluateHandle(el => el.closest('.flex-col'));
  if (midColTop) {
    await midColTop.asElement().screenshot({
      path: 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/header_zoomed.png'
    });
    console.log('Saved header_zoomed.png');
  }

  await browser.close();
})();
