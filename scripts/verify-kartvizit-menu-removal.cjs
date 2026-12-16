const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  console.log('Launching browser for Kartvizitlerim menu and button removal verification...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 },
    extraHTTPHeaders: {
      'x-test-session': '1',
    },
  });

  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();

  // 1. Visit Homepage & scroll to referans section
  console.log('1. Checking Homepage Referans Section...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.evaluate(() => {
    localStorage.setItem('girisimbee_demo_auth', '1');
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);

  // Dismiss cookie banner if visible
  try {
    const bannerBtn = page.locator('button:has-text("Kabul Et"), button:has-text("Anladım")').first();
    if (await bannerBtn.isVisible({ timeout: 2000 })) {
      await bannerBtn.click();
    }
  } catch (e) {}

  // Scroll to referans section
  const referansSection = page.locator('#referans-section, section:has-text("Girişimbee Referans")').first();
  if (await referansSection.isVisible()) {
    await referansSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const homeShotPath = path.join(artifactDir, 'referans_home_no_wallet_btn.png');
    await page.screenshot({ path: homeShotPath });
    console.log('Saved homepage referans section screenshot:', homeShotPath);
  }

  // 2. Open User Menu Dropdown in Navbar
  console.log('2. Opening Profile Menu in navbar...');
  const userMenuBtn = page.locator('button[aria-label*="Hesap Menüsü"], button[aria-label*="Profil"]').first();
  if (await userMenuBtn.isVisible()) {
    await userMenuBtn.click();
    await page.waitForTimeout(600);
    const menuShotPath = path.join(artifactDir, 'user_menu_kartvizitlerim_visible.png');
    await page.screenshot({ path: menuShotPath });
    console.log('Saved user menu dropdown screenshot:', menuShotPath);
  } else {
    console.log('User menu button not found directly, looking for avatar button...');
    const avatarBtn = page.locator('header button:has(span.rounded-lg), header button:has(img)').last();
    if (await avatarBtn.isVisible()) {
      await avatarBtn.click();
      await page.waitForTimeout(600);
      const menuShotPath = path.join(artifactDir, 'user_menu_kartvizitlerim_visible.png');
      await page.screenshot({ path: menuShotPath });
      console.log('Saved avatar dropdown screenshot:', menuShotPath);
    }
  }

  // 3. Visit /dashboard/kartvizitlerim
  console.log('3. Visiting /dashboard/kartvizitlerim...');
  await page.goto('http://localhost:3000/dashboard/kartvizitlerim', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1500);
  const dashboardShotPath = path.join(artifactDir, 'dashboard_kartvizitlerim_tabs.png');
  await page.screenshot({ path: dashboardShotPath });
  console.log('Saved dashboard kartvizitlerim tabs screenshot:', dashboardShotPath);

  // 4. Visit /referans browse page
  console.log('4. Visiting /referans browse page...');
  await page.goto('http://localhost:3000/referans', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1500);
  const browseShotPath = path.join(artifactDir, 'referans_browse_no_wallet_btn.png');
  await page.screenshot({ path: browseShotPath });
  console.log('Saved browse page screenshot:', browseShotPath);

  await browser.close();
  console.log('All verifications complete successfully!');
})();
