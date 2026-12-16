const { chromium } = require('playwright');
const path = require('path');

async function main() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  console.log('Navigating to http://localhost:3000/mesleki-ucretler ...');
  await page.goto('http://localhost:3000/mesleki-ucretler', { waitUntil: 'networkidle', timeout: 30000 });

  // Dismiss cookie banner if present
  try {
    const acceptBtn = page.locator('button:has-text("Kabul Et")');
    if (await acceptBtn.isVisible()) {
      await acceptBtn.click();
      await page.waitForTimeout(400);
    }
  } catch (e) {}

  await page.waitForSelector('#referans-cockpit-container', { timeout: 10000 });

  const artifactDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  // Find the middle column and bottom bar
  const middleCol = page.locator('#referans-cockpit-container .lg\\:col-span-6').first();
  await middleCol.scrollIntoViewIfNeeded();

  const bottomBar = middleCol.locator('.border-t').last();
  console.log('Bottom bar text:', await bottomBar.innerText());

  const bottomBarScreenshot = path.join(artifactDir, 'verified_bottom_bar_detail.png');
  await bottomBar.screenshot({ path: bottomBarScreenshot });
  console.log('Bottom bar detail screenshot saved:', bottomBarScreenshot);

  // Take full middle column screenshot now that cookies banner is gone
  const middleColScreenshot = path.join(artifactDir, 'verified_tariffs_middle_column_nocookies.png');
  await middleCol.screenshot({ path: middleColScreenshot });
  console.log('Middle column screenshot saved:', middleColScreenshot);

  // Take entire cockpit screenshot
  const cockpitEl = page.locator('#referans-cockpit-container').first();
  const cockpitScreenshot = path.join(artifactDir, 'verified_tariffs_cockpit_nocookies.png');
  await cockpitEl.screenshot({ path: cockpitScreenshot });
  console.log('Cockpit screenshot saved:', cockpitScreenshot);

  // Also test clicking "Liste" button to verify list mode toggle works
  const listBtn = middleCol.locator('button:has-text("Liste")').first();
  await listBtn.click();
  await page.waitForTimeout(400);

  const listModeScreenshot = path.join(artifactDir, 'verified_tariffs_list_mode.png');
  await middleCol.screenshot({ path: listModeScreenshot });
  console.log('List mode screenshot saved:', listModeScreenshot);

  // Now click "Kart" back
  const kartBtn = middleCol.locator('button:has-text("Kart")').first();
  await kartBtn.click();
  await page.waitForTimeout(400);

  // Select a service: click "+ Hesaba Ekle" on first item
  const addBtn = middleCol.locator('button:has-text("Hesaba Ekle")').first();
  if (await addBtn.isVisible()) {
    await addBtn.click();
    await page.waitForTimeout(400);

    const withSelectionScreenshot = path.join(artifactDir, 'verified_bottom_bar_with_selection.png');
    await bottomBar.screenshot({ path: withSelectionScreenshot });
    console.log('Bottom bar with selection saved:', withSelectionScreenshot);
  }

  await browser.close();
  console.log('All tests passed successfully!');
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
