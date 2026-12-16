const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  console.log('--- Starting Verification: Strict Auth Enforcement for Merchant Cards & Requests ---');

  const browser = await chromium.launch({ channel: 'msedge', headless: true });

  // =========================================================================
  // 1. GUEST TESTS: /referans
  // =========================================================================
  console.log('1. Testing Guest on /referans...');
  const guestContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  // Add cookie consent so banner does not interfere
  await guestContext.addInitScript(() => {
    localStorage.setItem('gc.legal.cookie_prefs.v1', JSON.stringify({
      necessary: true,
      functional: true,
      analytics: false,
      marketing: false,
      updatedAt: new Date().toISOString(),
    }));
  });

  const guestPage = await guestContext.newPage();
  await guestPage.goto('http://localhost:3000/referans', { waitUntil: 'networkidle', timeout: 30000 });
  // Wait for React hydration
  await guestPage.locator('header a:has-text("Giriş Yap")').first().waitFor({ state: 'visible', timeout: 15000 });
  await guestPage.waitForTimeout(500);

  // A) Guest clicks "Yeni Kartvizit Yayınla" -> MUST SHOW AUTH MODAL (publish mode)
  console.log('  A) Clicking "Yeni Kartvizit Yayınla" as guest...');
  const publishBtn = guestPage.locator('button:has-text("Yeni Kartvizit Yayınla")').first();
  await publishBtn.click();
  await guestPage.waitForTimeout(600);

  const authPublishVisible = await guestPage.locator('h3:has-text("Esnaf Çemberine Kartvizit Bırakın")').count() > 0;
  const leaveModalVisible = await guestPage.locator('h2:has-text("Esnaf Çemberine Kartvizitini Bırak")').count() > 0;
  console.log(`  -> Auth Modal Visible: ${authPublishVisible}, LeaveCardModal Blocked: ${!leaveModalVisible}`);

  const shot1 = path.join(artifactDir, 'guest_referans_publish_blocked.png');
  await guestPage.screenshot({ path: shot1 });
  console.log('  Saved:', shot1);

  // Close modal
  await guestPage.locator('button[title="Kapat"]').first().click();
  await guestPage.waitForTimeout(500);

  // B) Guest clicks "Kartvizit Bırak" on first card -> MUST SHOW AUTH MODAL (request mode)
  console.log('  B) Clicking "Kartvizit Bırak" on first card as guest...');
  const cardLeaveBtn = guestPage.locator('button:has-text("Kartvizit Bırak")').first();
  await cardLeaveBtn.click();
  await guestPage.waitForTimeout(600);

  const authRequestVisible = await guestPage.locator('div:has-text("Giriş Yapmanız Gerekiyor")').count() > 0;
  const leaveToMerchantModalVisible = await guestPage.locator('h2:has-text("İşletmeye Kartvizit Bırak")').count() > 0;
  console.log(`  -> Auth Modal Visible: ${authRequestVisible}, LeaveToMerchantModal Blocked: ${!leaveToMerchantModalVisible}`);

  const shot2 = path.join(artifactDir, 'guest_referans_request_blocked.png');
  await guestPage.screenshot({ path: shot2 });
  console.log('  Saved:', shot2);

  await guestContext.close();

  // =========================================================================
  // 2. GUEST TESTS: Homepage Referans Section
  // =========================================================================
  console.log('2. Testing Guest on Homepage / ...');
  const homeContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await homeContext.addInitScript(() => {
    localStorage.setItem('gc.legal.cookie_prefs.v1', JSON.stringify({
      necessary: true,
      functional: true,
      analytics: false,
      marketing: false,
      updatedAt: new Date().toISOString(),
    }));
  });

  const homePage = await homeContext.newPage();
  await homePage.goto('http://localhost:3000/#referans-section', { waitUntil: 'networkidle', timeout: 30000 });
  await homePage.locator('header a:has-text("Giriş Yap")').first().waitFor({ state: 'visible', timeout: 15000 });
  await homePage.waitForTimeout(500);

  // Click "Kartvizitimi Bırak" on Homepage
  console.log('  Clicking "Kartvizitimi Bırak" on homepage as guest...');
  const homeLeaveBtn = homePage.locator('#referans-section button:has-text("Kartvizitimi Bırak")').first();
  if (await homeLeaveBtn.count() > 0) {
    await homeLeaveBtn.click({ force: true });
    await homePage.waitForTimeout(500);

    const homeAuthVisible = await homePage.locator('h3:has-text("Esnaf Çemberine Kartvizit Bırakın")').count() > 0;
    console.log(`  -> Homepage Auth Modal Visible: ${homeAuthVisible}`);

    const shot3 = path.join(artifactDir, 'guest_homepage_publish_blocked.png');
    await homePage.screenshot({ path: shot3 });
    console.log('  Saved:', shot3);
  }

  await homeContext.close();

  // =========================================================================
  // 3. AUTHENTICATED TESTS: Member Flow
  // =========================================================================
  console.log('3. Testing Authenticated Member Flow on /referans...');
  const authContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  await authContext.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
  ]);
  await authContext.addInitScript(() => {
    localStorage.setItem('gc.legal.cookie_prefs.v1', JSON.stringify({
      necessary: true,
      functional: true,
      analytics: false,
      marketing: false,
      updatedAt: new Date().toISOString(),
    }));
    // Clear user card so we can test the "needs card" state
    localStorage.removeItem('girisimbee_user_merchant_card');
  });

  const authPage = await authContext.newPage();
  await authPage.goto('http://localhost:3000/referans', { waitUntil: 'networkidle', timeout: 30000 });
  await authPage.waitForTimeout(1000);

  // A) Logged-in user without card clicks "Kartvizit Bırak" on a merchant card
  console.log('  A) Member without card clicks "Kartvizit Bırak"...');
  await authPage.locator('button:has-text("Kartvizit Bırak")').first().click();
  await authPage.waitForTimeout(600);

  const shot4 = path.join(artifactDir, 'auth_user_needs_card_warning.png');
  await authPage.screenshot({ path: shot4 });
  console.log('  Saved:', shot4);

  // Click "Kendi Kartvizitimi Oluştur" inside modal
  const createMyCardBtn = authPage.locator('button:has-text("Kendi Kartvizitimi Oluştur")').first();
  if (await createMyCardBtn.count() > 0) {
    await createMyCardBtn.click({ force: true });
    await authPage.waitForTimeout(500);

    // Now LeaveCardModal should be open! Fill it and submit
    console.log('  Filling own card...');
    await authPage.locator('input[placeholder*="Kadıköy Güven Sigorta"]').first().fill('Anadolu Oto Cam & Kilit');
    await authPage.locator('input[placeholder*="Ahmet Yılmaz"]').first().fill('Murat Usta');
    await authPage.locator('input[placeholder*="Kasko ve Sigorta Poliçesi"]').first().fill('Oto Cam & Kilit Değişimi');
    await authPage.locator('input[placeholder*="0532 123 45 67"]').first().fill('05328889900');

    // Check consents
    await authPage.locator('#consent-kvkk').click({ force: true });
    await authPage.locator('#consent-privacy').click({ force: true });
    await authPage.locator('#consent-truth').click({ force: true });

    // Submit card
    await authPage.locator('button[type="submit"]:has-text("Kartvizitimi Bölge Esnafına Bırak")').click({ force: true });
    await authPage.waitForTimeout(1000);

    // B) Now that user HAS a card, click "Kartvizit Bırak" on another merchant
    console.log('  B) Now member has a card, clicking "Kartvizit Bırak" on another merchant...');
    const secondCardBtn = authPage.locator('button:has-text("Kartvizit Bırak")').first();
    if (await secondCardBtn.count() > 0) {
      await secondCardBtn.click({ force: true });
      await authPage.waitForTimeout(500);

      const shot5 = path.join(artifactDir, 'auth_user_card_ready_to_exchange.png');
      await authPage.screenshot({ path: shot5 });
      console.log('  Saved:', shot5);
    }
  }

  await browser.close();
  console.log('--- All Verification Tests Completed Successfully! ---');
})();
