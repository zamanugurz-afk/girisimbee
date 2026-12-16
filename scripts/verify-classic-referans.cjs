const { chromium } = require('playwright');
const path = require('path');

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

  // Dismiss cookie banner
  try {
    const bannerBtn = page.locator('button:has-text("Kabul Et"), button:has-text("Anladım")').first();
    if (await bannerBtn.isVisible({ timeout: 2000 })) {
      await bannerBtn.click();
      console.log('Dismissed cookie banner');
    }
  } catch (e) {}

  await page.waitForTimeout(1500);

  // Locate section#referans-section
  console.log('Locating #referans-section...');
  const referansSection = page.locator('section#referans-section').first();
  await referansSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);

  // Capture screenshot of the new classic referans section
  const screenshotPath1 = path.join(artifactDir, 'referans_classic_layout.png');
  await referansSection.screenshot({ path: screenshotPath1 });
  console.log('Saved classic layout screenshot:', screenshotPath1);

  // Test clicking "Kartviziti Kabul Et & Aç"
  const acceptBtn = referansSection.locator('button:has-text("Kartviziti Kabul Et & Aç")').first();
  if (await acceptBtn.isVisible()) {
    console.log('Clicking Kartviziti Kabul Et & Aç...');
    await acceptBtn.click();
    await page.waitForTimeout(800);

    const screenshotPathAccepted = path.join(artifactDir, 'referans_classic_accepted.png');
    await referansSection.screenshot({ path: screenshotPathAccepted });
    console.log('Saved accepted card screenshot:', screenshotPathAccepted);
  }

  // Test selecting slot #2 (Elit Motorlu Araçlar)
  const slot2 = referansSection.locator('button:has-text("#2")').first();
  if (await slot2.isVisible()) {
    console.log('Clicking slot #2...');
    await slot2.click();
    await page.waitForTimeout(800);

    const screenshotPathSlot2 = path.join(artifactDir, 'referans_classic_slot2.png');
    await referansSection.screenshot({ path: screenshotPathSlot2 });
    console.log('Saved slot #2 screenshot:', screenshotPathSlot2);
  }

  // Scroll to show both Yeni İş Fikirleri and Girişimbee Referans
  const trendSection = page.locator('section#trend-ideas-section').first();
  if (await trendSection.isVisible()) {
    await trendSection.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 300));
    await page.waitForTimeout(600);

    const transitionPath = path.join(artifactDir, 'yeni_is_fikirleri_and_referans_aligned.png');
    await page.screenshot({ path: transitionPath });
    console.log('Saved aligned transition screenshot:', transitionPath);
  }

  console.log('Verification completed successfully!');
  await browser.close();
})();
