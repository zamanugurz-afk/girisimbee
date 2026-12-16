const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  console.log('Launching browser for card visibility check...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1200 },
  });
  const page = await context.newPage();

  // 1. Visit /referans
  console.log('Opening /referans...');
  await page.goto('http://localhost:3000/referans', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1500);

  // Dismiss cookie banner if any
  try {
    const bannerBtn = page.locator('button:has-text("Kabul Et"), button:has-text("Anladım")').first();
    if (await bannerBtn.isVisible({ timeout: 2000 })) {
      await bannerBtn.click();
    }
  } catch (e) {}

  await page.waitForTimeout(600);

  // Take screenshot of the first card specifically (close-up)
  const firstCard = page.locator('.group.relative.w-full.max-w-\\[480px\\]').first();
  if (await firstCard.isVisible()) {
    const cardScreenshotPath = path.join(artifactDir, 'referans_card_closeup.png');
    await firstCard.screenshot({ path: cardScreenshotPath });
    console.log('Saved first card close-up screenshot:', cardScreenshotPath);
  }

  // Filter or search for Kale Çilingir to inspect Hüseyin Usta's card
  console.log('Searching for Çilingir...');
  const searchInput = page.locator('input[placeholder*="Esnaf adı"]').first();
  if (await searchInput.isVisible()) {
    await searchInput.fill('Çilingir');
    await page.waitForTimeout(600);

    const cilingirCard = page.locator('.group.relative.w-full.max-w-\\[480px\\]').first();
    if (await cilingirCard.isVisible()) {
      const cilingirScreenshotPath = path.join(artifactDir, 'referans_cilingir_card_closeup.png');
      await cilingirCard.screenshot({ path: cilingirScreenshotPath });
      console.log('Saved Kale Çilingir card close-up screenshot:', cilingirScreenshotPath);
    }
  }

  // Also take whole grid screenshot
  const gridScreenshotPath = path.join(artifactDir, 'referans_cards_grid_updated.png');
  await page.screenshot({ path: gridScreenshotPath });
  console.log('Saved grid screenshot:', gridScreenshotPath);

  // Now check homepage showcase
  console.log('Checking homepage referans section...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1200);

  const referansSection = page.locator('section#referans-section').first();
  if (await referansSection.isVisible()) {
    await referansSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const homeScreenshotPath = path.join(artifactDir, 'referans_home_card_updated.png');
    await referansSection.screenshot({ path: homeScreenshotPath });
    console.log('Saved homepage referans section screenshot:', homeScreenshotPath);
  }

  console.log('Card visibility verification finished successfully!');
  await browser.close();
})();
