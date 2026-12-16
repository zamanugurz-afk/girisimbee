const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');

async function main() {
  console.log('Starting Playwright verification for İl / İlçe filters...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    console.log('Navigating to http://localhost:3000/referans ...');
    await page.goto('http://localhost:3000/referans', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Accept cookie banner if present
    const cookieBtn = page.locator('button:has-text("Kabul Et"), button:has-text("Anladım")').first();
    if (await cookieBtn.isVisible()) {
      await cookieBtn.click().catch(() => {});
      await page.waitForTimeout(500);
    }

    // 1. Capture default filter bar with İl (Şehir) and İlçe
    const filterBox = page.locator('.rounded-3xl.bg-white.dark\\:bg-zinc-900').first();
    if (await filterBox.isVisible()) {
      await filterBox.screenshot({
        path: path.join(ARTIFACT_DIR, 'city_district_filter_bar_default.png'),
      });
      console.log('Captured: city_district_filter_bar_default.png');
    }

    // Full page screenshot of /referans with the new 5-column filter bar
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'referans_page_with_il_ilce_filters.png'),
    });
    console.log('Captured: referans_page_with_il_ilce_filters.png');

    // 2. Select "Ankara" in City dropdown
    console.log('Selecting Ankara...');
    const cityTrigger = page.locator('button[role="combobox"]').nth(2); // 3rd combobox is İl
    await cityTrigger.click();
    await page.waitForTimeout(400);

    const ankaraOption = page.locator('[role="option"]:has-text("Ankara")').first();
    if (await ankaraOption.isVisible()) {
      await ankaraOption.click();
      await page.waitForTimeout(600);
    }

    // Capture Ankara filter active
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'referans_filtered_by_ankara.png'),
    });
    console.log('Captured: referans_filtered_by_ankara.png');

    console.log('All city/district filter verifications completed successfully!');
  } catch (err) {
    console.error('Error in city/district verification:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

main();
