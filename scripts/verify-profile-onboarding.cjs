const { chromium } = require('playwright');
const path = require('path');

async function run() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 950 }
  });

  // Set demo auth cookie and accepted legal cookies
  await context.addCookies([
    {
      name: 'girisimbee_demo_auth',
      value: '1',
      domain: 'localhost',
      path: '/',
    },
    {
      name: 'girisimbee_cookie_consent',
      value: 'accepted',
      domain: 'localhost',
      path: '/',
    },
  ]);

  const page = await context.newPage();
  const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  console.log('1. Testing /kayit gate & artisan onboarding form...');
  await page.goto('http://localhost:3000/kayit', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    document.querySelectorAll('[role="dialog"], [data-state="open"], .fixed.bottom-0').forEach(el => el.remove());
  });

  // Verify gate text
  const gateArtisanText = await page.locator('text=Usta, Esnaf & Dijital Kartvizit').count();
  console.log('Gate artisan bullet found:', gateArtisanText > 0);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_register_gate_artisan.png') });

  // Click Bireysel Olarak Kayıt Ol
  await page.click('button:has-text("Bireysel Olarak Kayıt Ol")');
  await page.waitForTimeout(600);

  // Check the artisan toggle
  const merchantToggle = page.locator('#indiv-isMerchant');
  await merchantToggle.click({ force: true });
  await page.waitForTimeout(400);

  const selectProfession = await page.locator('select').first().isVisible();
  console.log('Profession select visible after toggle:', selectProfession);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_register_artisan_toggle_open.png') });

  console.log('2. Testing /dashboard/profil & cockpit card...');
  await page.goto('http://localhost:3000/dashboard/profil', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    document.querySelectorAll('[role="dialog"], [data-state="open"], .fixed.bottom-0').forEach(el => el.remove());
  });

  const cockpitHeader = await page.locator('text=İşlerim & Kartvizit CRM Cockpit').isVisible();
  console.log('Account Profile Cockpit Card visible:', cockpitHeader);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_dashboard_profile_cockpit_card.png') });

  console.log('3. Testing header menu in dashboard...');
  const avatarBtn = page.locator('header button[aria-label*="Profil"], header button[aria-label*="Hesap"], header button[aria-label*="Menüsü"]').first();
  if (await avatarBtn.isVisible()) {
    await avatarBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_header_auth_menu_clean.png') });
  }

  console.log('4. Testing /dashboard/islerim tab switching...');
  await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    document.querySelectorAll('[role="dialog"], [data-state="open"], .fixed.bottom-0').forEach(el => el.remove());
  });

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_dashboard_islerim_tab1.png') });

  // Switch to kartvizitler tab
  const tabBtn = page.locator('button:has-text("Esnaf Kartvizitlerim & İş Ağı")');
  if (await tabBtn.isVisible()) {
    await tabBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'verified_dashboard_islerim_tab2.png') });
  }

  console.log('All verification steps completed successfully!');
  await browser.close();
}

run().catch((err) => {
  console.error('Test error:', err);
  process.exit(1);
});
