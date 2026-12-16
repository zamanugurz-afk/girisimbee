const { chromium } = require('playwright');
const path = require('path');

async function verifyOtherSections() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  try {
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(2000);

    // 1. Bento section (right below hero)
    const bentoSection = page.locator('.grid.grid-cols-1.gap-4.sm\\:grid-cols-2').first();
    if (await bentoSection.count() > 0) {
      await bentoSection.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      const bentoPath = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/verified_bento_with_ve.png');
      await bentoSection.screenshot({ path: bentoPath });
      console.log('Bento screenshot saved to:', bentoPath);
    }

    // 2. Tariffs / Proposals section
    const tariffsSection = page.locator('#referans-cockpit-container').first();
    if (await tariffsSection.count() > 0) {
      await tariffsSection.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      const tariffsPath = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/verified_tariffs_with_ve.png');
      await tariffsSection.screenshot({ path: tariffsPath });
      console.log('Tariffs screenshot saved to:', tariffsPath);
    }

    // 3. Header
    const header = page.locator('header').first();
    if (await header.count() > 0) {
      const headerPath = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89/verified_header_with_ve.png');
      await header.screenshot({ path: headerPath });
      console.log('Header screenshot saved to:', headerPath);
    }

  } catch (err) {
    console.error('Error during other sections verification:', err);
  } finally {
    await browser.close();
  }
}

verifyOtherSections();
