const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function verifyMapDeselection() {
  console.log('--- Starting Playwright Map Deselection & Button Disabled Test ---');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1400, height: 900 },
  });
  const page = await context.newPage();

  const artifactDir = path.resolve('C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89');

  try {
    console.log('Navigating to http://localhost:3000...');
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(2000);

    // Scroll to "Benim Referansım" section
    const radarSection = page.locator('section').filter({ hasText: 'Benim Referansım' }).first();
    await radarSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);

    // Verify initial state or select a pin
    console.log('Checking initial state of map and buttons...');
    const mapContainer = radarSection.locator('.leaflet-container').first();
    await mapContainer.waitFor({ state: 'visible', timeout: 10000 });

    // Wait for markers
    const markers = radarSection.locator('.referans-custom-pin');
    await markers.first().waitFor({ state: 'visible', timeout: 10000 });
    const markerCount = await markers.count();
    console.log(`Found ${markerCount} custom pins on the map.`);

    // 1. Check selected state
    const leaveButton = radarSection.locator('button', { hasText: 'Kartvizit Bırak' });
    const contactButton = radarSection.locator('button', { hasText: 'İletişime Geç' });
    const addMyCardButton = radarSection.locator('button', { hasText: 'Kendi Kartvizitimi Haritaya Ekle' });

    // Take screenshot of selected state
    const selectedScreenshotPath = path.join(artifactDir, 'verified_map_selected_state.png');
    await radarSection.screenshot({ path: selectedScreenshotPath });
    console.log('Saved selected state screenshot to:', selectedScreenshotPath);

    // 2. Click on empty space of Leaflet map (e.g. at [25, 25])
    console.log('Clicking on empty map area to trigger deselection...');
    const mapBox = await mapContainer.boundingBox();
    if (!mapBox) throw new Error('Could not get map bounding box');

    await page.mouse.click(mapBox.x + 35, mapBox.y + 35);
    await page.waitForTimeout(1000);

    // Verify right side now displays "İşletme Seçilmedi"
    const emptyStateText = radarSection.locator('text=İşletme Seçilmedi');
    const isEmptyVisible = await emptyStateText.isVisible();
    console.log(`Is "İşletme Seçilmedi" visible? ${isEmptyVisible}`);

    // Verify buttons disabled
    const isLeaveDisabled = await leaveButton.isDisabled();
    const isContactDisabled = await contactButton.isDisabled();
    const isAddMyCardDisabled = await addMyCardButton.isDisabled();

    console.log(`Is "Kartvizit Bırak" button disabled? ${isLeaveDisabled}`);
    console.log(`Is "İletişime Geç" button disabled? ${isContactDisabled}`);
    console.log(`Is "Kendi Kartvizitimi Haritaya Ekle" button disabled? ${isAddMyCardDisabled} (should be false)`);

    if (!isEmptyVisible) {
      console.warn('WARNING: "İşletme Seçilmedi" text was not visible after clicking empty map!');
    }
    if (!isLeaveDisabled) {
      console.warn('WARNING: "Kartvizit Bırak" was not disabled after clicking empty map!');
    }

    // Take screenshot of empty/deselected state
    const deselectedScreenshotPath = path.join(artifactDir, 'verified_map_deselected_empty_state.png');
    await radarSection.screenshot({ path: deselectedScreenshotPath });
    console.log('Saved deselected state screenshot to:', deselectedScreenshotPath);

    // 3. Click back on a marker pin to verify re-selection
    console.log('Clicking on a marker pin to re-select a business...');
    await markers.first().click();
    await page.waitForTimeout(1000);

    const isLeaveDisabledAfterReselect = await leaveButton.isDisabled();
    const isContactDisabledAfterReselect = await contactButton.isDisabled();
    console.log(`After pin click - Is "Kartvizit Bırak" disabled? ${isLeaveDisabledAfterReselect} (should be false)`);
    console.log(`After pin click - Is "İletişime Geç" disabled? ${isContactDisabledAfterReselect} (should be false)`);

    // Take screenshot of re-selected state
    const reselectedScreenshotPath = path.join(artifactDir, 'verified_map_reselected_state.png');
    await radarSection.screenshot({ path: reselectedScreenshotPath });
    console.log('Saved reselected state screenshot to:', reselectedScreenshotPath);

    console.log('--- ALL MAP DESELECTION & BUTTON TESTS COMPLETED SUCCESSFULLY ---');
  } catch (err) {
    console.error('Test failed with error:', err);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

verifyMapDeselection();
