const { chromium } = require('playwright');
const path = require('path');

async function verifyDropdowns() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Hover or click "İlanları Keşfet"
    const exploreBtn = page.locator('button:has-text("İlanları Keşfet")').first();
    await exploreBtn.hover();
    await page.waitForTimeout(600);

    const dropdownPath = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/verified_header_dropdown_ve.png');
    await page.screenshot({ path: dropdownPath });
    console.log('Dropdown screenshot saved to:', dropdownPath);

  } catch (err) {
    console.error('Error during dropdown verification:', err);
  } finally {
    await browser.close();
  }
}

verifyDropdowns();
