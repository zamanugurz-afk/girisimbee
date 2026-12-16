const { chromium } = require('playwright');
const path = require('path');

async function verifyEmptyRightColumn() {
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

    // Verify right column contents are gone
    const sinerjiCount = await page.locator('text="Bölgesel Paslaşma Sinerjisi"').count();
    const addCardBtnCount = await page.locator('text="Kendi Kartvizitimi Haritaya Ekle"').count();
    console.log(`Bölgesel Paslaşma Sinerjisi count: ${sinerjiCount} (expected 0)`);
    console.log(`Kendi Kartvizitimi Haritaya Ekle count: ${addCardBtnCount} (expected 0)`);

    const screenshotPath = path.join(
      'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89',
      'referansim_right_column_emptied.png'
    );
    await referansSection.screenshot({ path: screenshotPath });
    console.log(`Screenshot saved to ${screenshotPath}`);

    if (sinerjiCount === 0 && addCardBtnCount === 0) {
      console.log('SUCCESS: Right column contents completely emptied!');
    } else {
      console.error('FAILURE: Some elements are still visible.');
    }
  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    await browser.close();
  }
}

verifyEmptyRightColumn();
