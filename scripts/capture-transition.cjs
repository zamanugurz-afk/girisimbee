const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1600 },
  });
  const page = await context.newPage();

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });

  // Dismiss cookie banner
  try {
    const bannerBtn = page.locator('button:has-text("Kabul Et"), button:has-text("Anladım")').first();
    if (await bannerBtn.isVisible({ timeout: 2000 })) {
      await bannerBtn.click();
    }
  } catch (e) {}

  await page.waitForTimeout(1500);

  // Scroll to Yeni İş Fikirleri
  const trendHeading = page.locator('h2:has-text("Yeni İş Fikirleri")').first();
  await trendHeading.scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);

  // Take screenshot showing Yeni İş Fikirleri and the beginning of Girişimbee Referans below it
  const screenshotPath = path.join(artifactDir, 'yeni_is_fikirleri_to_referans_transition.png');
  await page.screenshot({ path: screenshotPath });
  console.log('Saved transition screenshot:', screenshotPath);

  await browser.close();
})();
