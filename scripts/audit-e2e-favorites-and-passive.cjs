const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function runFavoritesAudit() {
  console.log('🚀 Phase 5: Starting Favorites & Passive Listings Portfolio E2E Audit...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });

  await context.addCookies([
    { name: 'gb_preview', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' }
  ]);

  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem('girisimbee_demo_auth', '1');
  });

  // Navigate to /dashboard/favorilerim
  console.log('--- Test 5A: /dashboard/favorilerim portfolio structure ---');
  await page.goto('http://localhost:3000/dashboard/favorilerim', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  // Check header & cockpit shell
  const pageHeader = page.locator('h1, h2').filter({ hasText: /Favorilerim/i }).first();
  console.log('Header visible:', await pageHeader.isVisible().catch(() => false));

  // Check Left Sidebar Category Tabs: Tüm Favorilerim, Genel İlanlar, Girişim İlanları, İş / Franchise, Yatırımcı İlanları, Pasif İlanlar
  const tabAll = page.locator('text=Tüm Favorilerim').first();
  const tabIlanlar = page.locator('text=Genel İlanlar').first();
  const tabGirisimler = page.locator('text=Girişim İlanları').first();
  const tabFranchise = page.locator('text=İş / Franchise').first();
  const tabYatirimcilar = page.locator('text=Yatırımcı İlanları').first();
  const tabPasif = page.locator('text=Pasif İlanlar').first();

  console.log('Tab Tüm Favorilerim:', await tabAll.isVisible().catch(() => false));
  console.log('Tab Genel İlanlar:', await tabIlanlar.isVisible().catch(() => false));
  console.log('Tab Girişim İlanları:', await tabGirisimler.isVisible().catch(() => false));
  console.log('Tab İş / Franchise:', await tabFranchise.isVisible().catch(() => false));
  console.log('Tab Yatırımcı İlanları:', await tabYatirimcilar.isVisible().catch(() => false));
  console.log('Tab Pasif İlanlar (User requirement):', await tabPasif.isVisible().catch(() => false));

  const favoritesScreenshotAll = path.join(ARTIFACT_DIR, 'audit_fav_1_all_categories.png');
  await page.screenshot({ path: favoritesScreenshotAll, fullPage: false });
  console.log(`Saved screenshot: ${favoritesScreenshotAll}`);

  // Test 5B: Click Pasif İlanlar Tab
  console.log('--- Test 5B: Switching to Pasif İlanlar Tab ---');
  if (await tabPasif.isVisible()) {
    await tabPasif.click();
    await page.waitForTimeout(800);
    console.log('Clicked Pasif İlanlar tab');
  }

  const favoritesScreenshotPassive = path.join(ARTIFACT_DIR, 'audit_fav_2_passive_tab.png');
  await page.screenshot({ path: favoritesScreenshotPassive, fullPage: false });
  console.log(`Saved screenshot: ${favoritesScreenshotPassive}`);

  // Test 5C: Search & Sort in Favorites
  const searchInput = page.locator('input[placeholder*="ara" i]').first();
  if (await searchInput.isVisible()) {
    await searchInput.fill('Kafe');
    await page.waitForTimeout(500);
    console.log('Filtered favorites by "Kafe"');
  }

  await browser.close();
  console.log('✅ Phase 5 Completed Successfully!');
}

runFavoritesAudit().catch(err => {
  console.error('Phase 5 audit failed:', err);
  process.exit(1);
});
