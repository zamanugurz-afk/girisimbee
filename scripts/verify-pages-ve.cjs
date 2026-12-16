const { chromium } = require('playwright');
const path = require('path');

async function verifyMultiplePages() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  const pagesToTest = [
    { url: 'http://localhost:3000/mesleki-ucretler', name: 'verified_page_mesleki_ucretler.png' },
    { url: 'http://localhost:3000/resmi-basvuru', name: 'verified_page_resmi_basvuru.png' },
    { url: 'http://localhost:3000/is-kurma-asistani', name: 'verified_page_is_kurma_asistani.png' }
  ];

  for (const item of pagesToTest) {
    try {
      console.log(`Navigating to ${item.url}...`);
      await page.goto(item.url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(1500);

      const filePath = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/', item.name);
      await page.screenshot({ path: filePath });
      console.log(`Saved screenshot to ${filePath}`);
    } catch (e) {
      console.error(`Error on ${item.url}:`, e.message);
    }
  }

  await browser.close();
}

verifyMultiplePages();
