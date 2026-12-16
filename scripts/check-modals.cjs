const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });

  // In ZamanSigortaHomeView, let's see how CallbackModal or QuickQuoteModal can be opened
  // Let's find any button that opens CallbackModal or QuickQuoteModal
  const callbackBtn = page.getByRole('button', { name: /Sizi Arayalım|Hemen Arayalım|Canlı Yardım|Danışman/i }).first();
  if (await callbackBtn.count() > 0) {
    await callbackBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c/modal_callback.png' });
    console.log('Saved modal_callback.png');
  }

  await browser.close();
})();
