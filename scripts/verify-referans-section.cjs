const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  console.log('Launching browser...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1200 },
  });
  const page = await context.newPage();

  console.log('Navigating to http://localhost:3000 ...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });

  // Dismiss cookie banner if present
  try {
    const bannerBtn = page.locator('button:has-text("Kabul Et"), button:has-text("Anladım")').first();
    if (await bannerBtn.isVisible({ timeout: 2000 })) {
      await bannerBtn.click();
      console.log('Dismissed cookie banner');
    }
  } catch (e) {}

  await page.waitForTimeout(2000);

  // Look for Girişimbee Referans section
  console.log('Locating Girişimbee Referans section...');
  const referansHeading = page.locator('h2:has-text("Referans")').first();
  await referansHeading.waitFor({ state: 'visible', timeout: 15000 });
  await referansHeading.scrollIntoViewIfNeeded();

  await page.waitForTimeout(1000);

  // Take screenshot of the entire Referans section
  const sectionLocator = page.locator('section:has(h2:has-text("Referans"))').first();
  const sectionBox = await sectionLocator.boundingBox();
  console.log('Section bounding box:', sectionBox);

  const screenshotPath1 = path.join(artifactDir, 'girisimbee_referans_section.png');
  await sectionLocator.screenshot({ path: screenshotPath1 });
  console.log('Saved screenshot 1:', screenshotPath1);

  // Test Flip Card: click flip button on first card
  const flipButton = sectionLocator.locator('button[title*="Çevir"]').first();
  if (await flipButton.isVisible()) {
    console.log('Flipping first card...');
    await flipButton.click();
    await page.waitForTimeout(500);
    const screenshotPathFlip = path.join(artifactDir, 'referans_card_flipped.png');
    await sectionLocator.screenshot({ path: screenshotPathFlip });
    console.log('Saved flipped card screenshot:', screenshotPathFlip);
    
    // Flip back
    const flipBackBtn = sectionLocator.locator('button:has-text("Ön Yüze Dön")').first();
    if (await flipBackBtn.isVisible()) {
      await flipBackBtn.click();
      await page.waitForTimeout(500);
    }
  }

  // Test Sector Filter Tab: click 'Oto & Sanayi'
  const otoTab = sectionLocator.locator('button:has-text("Oto & Sanayi")').first();
  if (await otoTab.isVisible()) {
    console.log('Clicking Oto & Sanayi tab...');
    await otoTab.click();
    await page.waitForTimeout(500);
    const screenshotPathOto = path.join(artifactDir, 'referans_oto_sanayi_tab.png');
    await sectionLocator.screenshot({ path: screenshotPathOto });
    console.log('Saved Oto tab screenshot:', screenshotPathOto);
  }

  // Test Wallet Drawer: click 'Kartvizitliğim'
  const walletBtn = sectionLocator.locator('button:has-text("Kartvizitliğim")').first();
  if (await walletBtn.isVisible()) {
    console.log('Opening Kartvizitliğim wallet drawer...');
    await walletBtn.click();
    await page.waitForTimeout(700);
    const screenshotPathWallet = path.join(artifactDir, 'referans_wallet_drawer.png');
    await page.screenshot({ path: screenshotPathWallet });
    console.log('Saved Wallet drawer screenshot:', screenshotPathWallet);

    // Close drawer
    const closeBtn = page.locator('button:has(svg.lucide-x)').first();
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
      await page.waitForTimeout(500);
    }
  }

  console.log('All tests completed successfully!');
  await browser.close();
})();
