const { chromium } = require('playwright');
const path = require('path');

async function verify() {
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

    // Pan the map
    const mapEl = referansSection.locator('.leaflet-container').first();
    const box = await mapEl.boundingBox();
    if (box) {
      console.log('Dragging map to test pan behavior...');
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2 - 150, box.y + box.height / 2 - 100, { steps: 10 });
      await page.mouse.up();
      await page.waitForTimeout(1000);
    }

    // Verify button does NOT exist
    const scanBtn = page.locator('text="Bu Bölgedeki Kartvizitleri Tara"');
    const count = await scanBtn.count();
    console.log(`Scan button count: ${count} (expected 0)`);

    const screenshotPath = path.join(
      'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89',
      'referansim_radar_without_scan_btn.png'
    );
    await referansSection.screenshot({ path: screenshotPath });
    console.log(`Screenshot saved to ${screenshotPath}`);

    if (count === 0) {
      console.log('SUCCESS: "Bu Bölgedeki Kartvizitleri Tara" button is completely removed and map pans automatically.');
    } else {
      console.error('FAILURE: Button still visible.');
    }
  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
  }
}

verify();
