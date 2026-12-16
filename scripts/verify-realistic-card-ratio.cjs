const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');

async function main() {
  console.log('Starting Playwright verification for realistic card aspect ratio & scale...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    // 1. Visit /referans
    console.log('Navigating to http://localhost:3000/referans ...');
    await page.goto('http://localhost:3000/referans', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Accept cookies if present
    const cookieBtn = page.locator('button:has-text("Kabul Et"), button:has-text("Anladım")').first();
    if (await cookieBtn.isVisible()) {
      await cookieBtn.click().catch(() => {});
      await page.waitForTimeout(500);
    }

    // Capture grid cards on /referans
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'realistic_card_browse_grid.png'),
    });
    console.log('Captured: realistic_card_browse_grid.png');

    // Take element screenshot of the first card
    const firstCard = page.locator('.group.relative.w-full.max-w-\\[420px\\]').first();
    if (await firstCard.isVisible()) {
      await firstCard.screenshot({
        path: path.join(ARTIFACT_DIR, 'realistic_card_single_closeup.png'),
      });
      console.log('Captured: realistic_card_single_closeup.png');
    }

    // 2. Visit home page #referans-section
    console.log('Navigating to home page #referans-section ...');
    await page.goto('http://localhost:3000/#referans-section', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const referansSection = page.locator('#referans-section');
    if (await referansSection.isVisible()) {
      await referansSection.scrollIntoViewIfNeeded();
      await page.waitForTimeout(600);

      await page.screenshot({
        path: path.join(ARTIFACT_DIR, 'realistic_card_home_showcase.png'),
      });
      console.log('Captured: realistic_card_home_showcase.png');
    }

    console.log('All screenshots captured successfully!');
  } catch (err) {
    console.error('Error during card verification:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

main();
