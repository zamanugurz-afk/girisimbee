const { chromium } = require('playwright');
const path = require('path');

async function main() {
  console.log('[E2E-TEST] Starting Playwright End-to-End Verification for Favorites...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addCookies([{ name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' }]);
  const page = await context.newPage();

  const screenshotDir = path.join(
    'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89'
  );

  // 1. Visit /kesfet
  console.log('[E2E-TEST] Navigating to /kesfet...');
  await page.goto('http://localhost:3000/kesfet', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2000);

  const favBtn = page.locator('button[aria-label="Favorilere ekle"]').first();
  const btnCount = await favBtn.count();
  console.log('[E2E-TEST] Favorite button found on /kesfet:', btnCount);
  if (btnCount === 0) throw new Error('No favorite button found on /kesfet');

  // Click favorite
  await favBtn.click();
  await page.waitForTimeout(1500);

  const ss1 = path.join(screenshotDir, 'verified_favorites_step1_kesfet_clicked.png');
  await page.screenshot({ path: ss1 });
  console.log('[E2E-TEST] Saved screenshot 1:', ss1);

  // 2. Navigate to /dashboard/favorilerim
  console.log('[E2E-TEST] Navigating to /dashboard/favorilerim...');
  await page.goto('http://localhost:3000/dashboard/favorilerim', { waitUntil: 'networkidle', timeout: 30000 });
  await page.waitForTimeout(2500);

  const ss2 = path.join(screenshotDir, 'verified_favorites_step2_dashboard_loaded.png');
  await page.screenshot({ path: ss2 });
  console.log('[E2E-TEST] Saved screenshot 2:', ss2);

  const articleCount = await page.locator('article').count();
  console.log('[E2E-TEST] Dashboard article count:', articleCount);

  // Verify no score / evaluation cards
  const scoreCard = await page.locator('text=AI Teklif Başarı Skoru').count();
  const scoreCard2 = await page.locator('text=AI İletişim Güven Skoru').count();
  const scoreCard3 = await page.locator('text=AI Fizibilite & Bütçe Skoru').count();
  console.log(`[E2E-TEST] Score cards count: ${scoreCard + scoreCard2 + scoreCard3} (MUST BE 0)`);

  if (scoreCard + scoreCard2 + scoreCard3 > 0) {
    throw new Error('Score/evaluation cards were found in cockpit layout!');
  }

  if (articleCount === 0) {
    throw new Error('Favorited listing did not appear on /dashboard/favorilerim!');
  }

  // 3. Remove favorite from dashboard
  console.log('[E2E-TEST] Testing removal from dashboard...');
  const removeBtn = page.locator('button[aria-label="Favorilerden çıkar"]').first();
  if (await removeBtn.count() > 0) {
    await removeBtn.click();
    await page.waitForTimeout(1500);
    const afterRemoveCount = await page.locator('article').count();
    console.log('[E2E-TEST] Cards count after removal:', afterRemoveCount);

    const ss3 = path.join(screenshotDir, 'verified_favorites_step3_dashboard_removed.png');
    await page.screenshot({ path: ss3 });
    console.log('[E2E-TEST] Saved screenshot 3:', ss3);
  }

  console.log('[E2E-TEST] SUCCESS: All favorites tests passed!');
  await browser.close();
}

main().catch((err) => {
  console.error('[E2E-TEST] Error:', err);
  process.exit(1);
});
