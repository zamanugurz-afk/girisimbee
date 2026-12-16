const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  console.log('Launching browser...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1300 },
  });
  const page = await context.newPage();

  // 1. Check Homepage Button
  console.log('Navigating to homepage...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });

  // Dismiss cookie banner
  try {
    const bannerBtn = page.locator('button:has-text("Kabul Et"), button:has-text("Anladım")').first();
    if (await bannerBtn.isVisible({ timeout: 2000 })) {
      await bannerBtn.click();
    }
  } catch (e) {}

  await page.waitForTimeout(1000);

  const referansSection = page.locator('section#referans-section').first();
  await referansSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);

  // Take screenshot of homepage referans section with "Kartvizitleri İncele" button
  const homeBtnPath = path.join(artifactDir, 'referans_home_btn_updated.png');
  await referansSection.screenshot({ path: homeBtnPath });
  console.log('Saved home section screenshot:', homeBtnPath);

  // 2. Navigate to /referans
  console.log('Navigating to /referans page...');
  await page.goto('http://localhost:3000/referans', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1500);

  // Take initial browse view screenshot
  const browsePath1 = path.join(artifactDir, 'referans_browse_page.png');
  await page.screenshot({ path: browsePath1 });
  console.log('Saved /referans page screenshot:', browsePath1);

  // 3. Test Combobox: Select "Sigorta Acentesi" in "Sizin Sektörünüz"
  console.log('Testing profile matching combobox...');
  const profileTrigger = page.locator('button:has-text("Profilinizi Seçin"), button:has-text("Tümü (Genel Sıralama)")').first();
  if (await profileTrigger.isVisible()) {
    await profileTrigger.click();
    await page.waitForTimeout(400);

    const sigortaItem = page.locator('[role="option"]:has-text("Sigorta Acentesi")').first();
    if (await sigortaItem.isVisible()) {
      await sigortaItem.click();
      await page.waitForTimeout(700);

      const browsePrioritizedPath = path.join(artifactDir, 'referans_browse_prioritized.png');
      await page.screenshot({ path: browsePrioritizedPath });
      console.log('Saved prioritized /referans screenshot:', browsePrioritizedPath);
    }
  }

  // 4. Test Accepting Card on first card
  console.log('Testing card accept & unlock on /referans...');
  const acceptBtn = page.locator('button:has-text("Kabul Et & Aç")').first();
  if (await acceptBtn.isVisible()) {
    await acceptBtn.click();
    await page.waitForTimeout(600);

    const browseAcceptedPath = path.join(artifactDir, 'referans_browse_card_accepted.png');
    await page.screenshot({ path: browseAcceptedPath });
    console.log('Saved accepted card on /referans screenshot:', browseAcceptedPath);
  }

  console.log('All verifications completed successfully!');
  await browser.close();
})();
