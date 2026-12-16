const { chromium } = require('playwright');
const path = require('path');

async function captureCleanScreenshots() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 },
  });
  const page = await context.newPage();
  const artifactDir = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');

  try {
    // Pre-set exact cookie prefs in localStorage
    await page.addInitScript(() => {
      try {
        localStorage.setItem('gc.legal.cookie_prefs.v1', JSON.stringify({
          necessary: true,
          functional: true,
          analytics: true,
          marketing: true,
          updatedAt: new Date().toISOString(),
        }));
      } catch (e) {}
    });

    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Scroll to "Benim Referansım" section
    const radarSection = page.locator('section').filter({ hasText: 'Benim Referansım' }).first();
    await radarSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);

    const mapContainer = radarSection.locator('.leaflet-container').first();
    const mapBox = await mapContainer.boundingBox();
    if (!mapBox) throw new Error('Could not get map bounding box');

    // 1. First capture initially selected state (or reselected)
    const initialSelectedPath = path.join(artifactDir, 'verified_map_selected_clean.png');
    await radarSection.screenshot({ path: initialSelectedPath });
    console.log('Saved clean selected screenshot:', initialSelectedPath);

    // 2. Click on empty space of map to deselect
    await page.mouse.click(mapBox.x + 35, mapBox.y + 35);
    await page.waitForTimeout(1000);

    // Screenshot of deselected empty state
    const deselectedPath = path.join(artifactDir, 'verified_map_empty_clean.png');
    await radarSection.screenshot({ path: deselectedPath });
    console.log('Saved clean deselected screenshot:', deselectedPath);

    console.log('SUCCESS');
  } finally {
    await browser.close();
  }
}

captureCleanScreenshots();
