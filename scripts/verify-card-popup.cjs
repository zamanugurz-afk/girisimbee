const { chromium } = require('playwright');
const path = require('path');

async function verifyCardPopup() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    console.log('Navigating to http://localhost:3000...');
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2500);

    const referansSection = page.locator('#referans-section');
    await referansSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);

    const pinCount = await page.locator('.referans-custom-pin').count();
    console.log(`Found ${pinCount} pins on map.`);

    if (pinCount > 0) {
      console.log('Triggering click on pin via evaluate...');
      await page.locator('.referans-custom-pin').nth(1).evaluate(el => {
        el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
      await page.waitForTimeout(1500);
    }

    // Check if the popup contains "Açık Kartvizit"
    const popupBadge = page.locator('.referans-leaflet-popup').locator('text=Açık Kartvizit');
    const badgeCount = await popupBadge.count();
    console.log(`Card popup with "Açık Kartvizit" badge count: ${badgeCount}`);

    const screenshotPath = path.join(
      'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89',
      'referansim_map_card_popup.png'
    );
    await referansSection.screenshot({ path: screenshotPath });
    console.log(`Screenshot saved to ${screenshotPath}`);

    const mapEl = referansSection.locator('.leaflet-container').first();
    const mapScreenshotPath = path.join(
      'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89',
      'referansim_map_card_closeup.png'
    );
    await mapEl.screenshot({ path: mapScreenshotPath });
    console.log(`Closeup map screenshot saved to ${mapScreenshotPath}`);

    if (badgeCount > 0) {
      console.log('SUCCESS: Realistic Business Card is rendered inside the map popup!');
    }
  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
  }
}

verifyCardPopup();
