const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1400 },
  });
  const page = await context.newPage();

  console.log('Navigating to http://localhost:3000 ...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });

  // Dismiss cookie banner
  try {
    const bannerBtn = page.locator('button:has-text("Kabul Et"), button:has-text("Anladım")').first();
    if (await bannerBtn.isVisible({ timeout: 2000 })) {
      await bannerBtn.click();
      console.log('Dismissed cookie banner');
    }
  } catch (e) {}

  await page.waitForTimeout(1500);

  // 1. Scroll so we see the bottom of Yeni İş Fikirleri and top of Girişimbee Referans
  console.log('Capturing transition screenshot...');
  const referansHeader = page.locator('h2:has-text("Referans")').first();
  await referansHeader.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -320));
  await page.waitForTimeout(600);

  const transitionPath = path.join(artifactDir, 'yeni_is_fikirleri_and_referans.png');
  await page.screenshot({ path: transitionPath });
  console.log('Saved transition screenshot:', transitionPath);

  // 2. Capture Girişimbee Referans Section cleanly
  console.log('Capturing Referans section screenshot...');
  await referansHeader.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -50));
  await page.waitForTimeout(600);

  const referansSection = page.locator('section:has(h2:has-text("Referans"))').first();
  const referansPath = path.join(artifactDir, 'referans_section_clean.png');
  await referansSection.screenshot({ path: referansPath });
  console.log('Saved Referans clean screenshot:', referansPath);

  // 3. Test opening "Kartvizitimi Bırak" modal
  console.log('Testing Kartvizitimi Bırak modal...');
  const leaveCardBtn = referansSection.locator('button:has-text("Kartvizitimi Bırak")').first();
  if (await leaveCardBtn.isVisible()) {
    await leaveCardBtn.click();
    await page.waitForTimeout(600);
    const leaveModalPath = path.join(artifactDir, 'referans_leave_card_modal.png');
    await page.screenshot({ path: leaveModalPath });
    console.log('Saved Leave Card Modal screenshot:', leaveModalPath);

    // Close with X
    const closeBtn = page.locator('button:has(svg.lucide-x)').first();
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
      await page.waitForTimeout(500);
    }
  }

  // 4. Test opening "İş Pasla" modal on first card
  console.log('Testing İş Pasla modal...');
  const isPaslaBtn = referansSection.locator('button:has-text("İş Pasla")').first();
  if (await isPaslaBtn.isVisible()) {
    await isPaslaBtn.click();
    await page.waitForTimeout(600);
    const referLeadPath = path.join(artifactDir, 'referans_refer_customer_modal.png');
    await page.screenshot({ path: referLeadPath });
    console.log('Saved Refer Lead Modal screenshot:', referLeadPath);

    // Close with Vazgeç
    const cancelBtn = page.locator('button:has-text("Vazgeç")').first();
    if (await cancelBtn.isVisible()) {
      await cancelBtn.click();
      await page.waitForTimeout(500);
    }
  }

  console.log('All screenshot captures completed!');
  await browser.close();
})();
