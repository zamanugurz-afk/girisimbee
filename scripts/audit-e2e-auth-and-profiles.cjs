const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function main() {
  console.log('🧪 [AUDIT Phase 1] Starting Auth & Profile User-Experience Audit...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();

  const auditLog = [];
  const logStep = (step, ok, details = '') => {
    console.log(`${ok ? '✅' : '❌'} [${step}] ${details}`);
    auditLog.push({ step, ok, details });
  };

  try {
    // 1. Guest protection on dashboard
    console.log('\n--- 1. Testing Guest Protection ---');
    await page.goto('http://localhost:3000/dashboard', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const currentUrl = page.url();
    const redirectedToLogin = currentUrl.includes('/giris');
    logStep('Guest Protection', redirectedToLogin, `Redirected to: ${currentUrl}`);

    // 2. Cookie Consent Banner
    console.log('\n--- 2. Testing Cookie Consent Banner ---');
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    const cookieBanner = page.locator('text=Çerez ve Gizlilik Bildirimi').first();
    const isBannerVisible = await cookieBanner.isVisible();
    logStep('Cookie Banner Visibility', isBannerVisible, 'Banner appeared on first visit');

    if (isBannerVisible) {
      const acceptBtn = page.locator('button:has-text("Tümünü Kabul Et")').first();
      await acceptBtn.click();
      await page.waitForTimeout(500);
      const isBannerGone = !(await cookieBanner.isVisible());
      logStep('Cookie Banner Dismissal', isBannerGone, 'Dismisses cleanly upon acceptance');
    }

    // 3. Authenticated Session Setup
    console.log('\n--- 3. Testing Authenticated User Dashboard ---');
    await context.addCookies([
      { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
      { name: 'girisimbee_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' }
    ]);

    await page.goto('http://localhost:3000/dashboard', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const dashboardTitle = page.locator('h1, h2').filter({ hasText: 'Kullanıcı Paneli' }).first();
    const isDashboardVisible = await dashboardTitle.isVisible();
    logStep('Dashboard Access with Auth', isDashboardVisible, 'Authorized access granted');

    // Screenshot dashboard
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_auth_1_dashboard.png') });

    // 4. User Profile View
    console.log('\n--- 4. Testing Profile Management ---');
    await page.goto('http://localhost:3000/dashboard/profil', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const profileHeading = page.locator('text=Profil Bilgileri').first();
    const isProfileLoaded = await profileHeading.isVisible();
    logStep('Profile Management Page', isProfileLoaded, 'User profile editor loaded');

    // 5. Merchant Cards Section
    console.log('\n--- 5. Testing Merchant Cards in Dashboard ---');
    await page.goto('http://localhost:3000/dashboard/islerim?tab=cards', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    const cardsView = page.locator('text=Profilde Sıralı Kartvizitler').first();
    const isCardsViewVisible = await cardsView.isVisible();
    logStep('Merchant Cards CRM View', isCardsViewVisible, 'Cards network tab rendered');

    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_auth_2_merchant_cards.png') });

    console.log('\n🎉 Phase 1 Auth & Profile Audit Completed Successfully!');
  } catch (err) {
    console.error('❌ Phase 1 Error:', err);
    throw err;
  } finally {
    await browser.close();
  }
}

main().catch(() => process.exit(1));
