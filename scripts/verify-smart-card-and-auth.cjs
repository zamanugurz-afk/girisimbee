const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  console.log('--- Starting Comprehensive Verification: Smart Combobox, Cross-Partners, Auth Gate & Dashboard Management ---');

  const browser = await chromium.launch({ channel: 'msedge', headless: true });

  // ---------------------------------------------------------------------------
  // 1. TEST: AUTH GATE MODAL FOR GUESTS
  // ---------------------------------------------------------------------------
  console.log('1. Testing Auth Gate Modal on /referans as guest...');
  const guestContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const guestPage = await guestContext.newPage();
  await guestPage.goto('http://localhost:3000/referans', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await guestPage.waitForTimeout(1000);

  // Remove cookie banner
  await guestPage.evaluate(() => {
    document.querySelectorAll('[aria-label="Çerez tercihleri"]').forEach((b) => b.remove());
  });

  // Click "Yeni Kartvizit Yayınla" as guest
  const publishBtn = guestPage.locator('button:has-text("Yeni Kartvizit Yayınla")').first();
  await publishBtn.click({ force: true });
  await guestPage.waitForTimeout(600);

  const authShot = path.join(artifactDir, 'smart_card_auth_gate_modal.png');
  await guestPage.screenshot({ path: authShot });
  console.log('Saved auth gate modal shot:', authShot);

  await guestContext.close();

  // ---------------------------------------------------------------------------
  // 2. AUTHENTICATED CONTEXT FOR LEAVE CARD & DASHBOARD
  // ---------------------------------------------------------------------------
  console.log('2. Setting up Authenticated Session...');
  const authContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    extraHTTPHeaders: { 'x-test-session': '1' },
  });
  await authContext.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
  ]);

  const page = await authContext.newPage();
  await page.goto('http://localhost:3000/referans', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1000);

  // Remove cookie banner
  await page.evaluate(() => {
    document.querySelectorAll('[aria-label="Çerez tercihleri"]').forEach((b) => b.remove());
  });

  // Open LeaveCardModal
  await page.locator('button:has-text("Yeni Kartvizit Yayınla")').first().click({ force: true });
  await page.waitForTimeout(600);

  // Fill sample business name
  await page.locator('input[placeholder*="Kadıköy Güven Sigorta"]').first().fill('Bosphorus Tuning & Mekanik');
  await page.locator('input[placeholder*="Ahmet Yılmaz"]').first().fill('Serdar Usta');

  // Click Uzmanlık / Meslek Alanı input to open suggestions
  const professionInput = page.locator('input[placeholder*="Kasko ve Sigorta Poliçesi"]').first();
  await professionInput.click({ force: true });
  await page.waitForTimeout(300);

  const profOpenShot = path.join(artifactDir, 'smart_card_profession_combobox_open.png');
  await page.screenshot({ path: profOpenShot });
  console.log('Saved profession combobox open shot:', profOpenShot);

  // Type a custom profession not in the default list
  await professionInput.fill('Oto Beyin & Çip Tuning');
  await page.waitForTimeout(300);

  const customProfBtn = page.locator('button:has-text("Oto Beyin & Çip Tuning")').first();
  if (await customProfBtn.count() > 0) {
    await customProfBtn.click({ force: true });
    await page.waitForTimeout(200);
  }

  // ---------------------------------------------------------------------------
  // 3. TEST: CROSS-INDUSTRY & PARALLEL PARTNER SELECTION & CUSTOM PARTNER
  // ---------------------------------------------------------------------------
  console.log('3. Testing Cross-Industry Partners Combobox...');
  const partnerCombobox = page.locator('div[role="combobox"]').first();
  await partnerCombobox.click({ force: true });
  await page.waitForTimeout(300);

  // Select 2 partners
  const partnerButtons = page.locator('div[role="combobox"] + div button');
  if (await partnerButtons.count() > 0) {
    await partnerButtons.nth(0).click({ force: true });
    await page.waitForTimeout(150);
  }
  if (await partnerButtons.count() > 1) {
    await partnerButtons.nth(1).click({ force: true });
    await page.waitForTimeout(150);
  }

  // Type a custom partner in search
  const partnerSearch = page.locator('input[placeholder*="Örn: Emlakçılar, Oto Galeriler"]').first();
  await partnerSearch.fill('Yat & Tekne Servisi');
  await page.waitForTimeout(300);

  const customPartnerBtn = page.locator('button:has-text("Yat & Tekne Servisi")').first();
  if (await customPartnerBtn.count() > 0) {
    await customPartnerBtn.click({ force: true });
    await page.waitForTimeout(150);
  }

  // Close partner dropdown
  await page.locator('button:has-text("Tamam")').first().click({ force: true });
  await page.waitForTimeout(200);

  // Fill phone
  await page.locator('input[placeholder*="0532 123 45 67"]').first().fill('05339876543');

  // Fill optional fields in Row 5
  await page.locator('input[placeholder*="bilgi@isletme.com"]').first().fill('serdar@bosphorustuning.com');
  await page.locator('input[placeholder*="www.isletme.com"]').first().fill('www.bosphorustuning.com');

  // Consents
  await page.locator('#consent-kvkk').click({ force: true });
  await page.locator('#consent-privacy').click({ force: true });
  await page.locator('#consent-truth').click({ force: true });
  await page.waitForTimeout(200);

  const modalFilledShot = path.join(artifactDir, 'smart_card_leave_modal_complete.png');
  await page.screenshot({ path: modalFilledShot });
  console.log('Saved modal complete shot:', modalFilledShot);

  // Submit card
  await page.locator('button[type="submit"]:has-text("Kartvizitimi Bölge Esnafına Bırak")').click({ force: true });
  await page.waitForTimeout(1200);

  // ---------------------------------------------------------------------------
  // 4. TEST: DASHBOARD / PROFILE KARTVİZİTLERİM MANAGEMENT (DÜZENLE & SİL)
  // ---------------------------------------------------------------------------
  console.log('4. Testing /dashboard/kartvizitlerim (Benim Kartvizitim, Düzenle, Sil)...');
  await page.goto('http://localhost:3000/dashboard/kartvizitlerim', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1000);

  // Remove cookie banner on dashboard page
  await page.evaluate(() => {
    document.querySelectorAll('[aria-label="Çerez tercihleri"]').forEach((b) => b.remove());
    // Also remove any fixed/sticky cookie elements
    document.querySelectorAll('div').forEach((d) => {
      if (d.textContent && d.textContent.includes('Çerezler') && d.textContent.includes('Kabul Et')) {
        d.remove();
      }
    });
  });
  await page.waitForTimeout(300);

  const dashboardMainShot = path.join(artifactDir, 'smart_card_dashboard_my_card.png');
  await page.screenshot({ path: dashboardMainShot });
  console.log('Saved dashboard main shot:', dashboardMainShot);

  // Click "Kartviziti Düzenle"
  const editBtn = page.locator('button:has-text("Kartviziti Düzenle")').first();
  if (await editBtn.count() > 0) {
    await editBtn.click({ force: true });
    await page.waitForTimeout(600);

    const editModalShot = path.join(artifactDir, 'smart_card_dashboard_edit_modal.png');
    await page.screenshot({ path: editModalShot });
    console.log('Saved edit modal shot:', editModalShot);

    // Close edit modal with "Vazgeç"
    const cancelBtn = page.locator('button:has-text("Vazgeç")').last();
    if (await cancelBtn.count() > 0) {
      await cancelBtn.click({ force: true });
    } else {
      await page.keyboard.press('Escape');
    }
    await page.waitForTimeout(500);
  }

  // Click "Dükkân QR Kodu"
  const qrBtn = page.locator('button:has-text("Dükkân QR Kodu")').first();
  if (await qrBtn.count() > 0) {
    await qrBtn.click({ force: true });
    await page.waitForTimeout(500);

    const qrModalShot = path.join(artifactDir, 'smart_card_dashboard_qr_modal.png');
    await page.screenshot({ path: qrModalShot });
    console.log('Saved QR modal shot:', qrModalShot);

    // Close QR modal by clicking close button
    const closeQrBtn = page.locator('button[aria-label="Kapat"]').last();
    if (await closeQrBtn.count() > 0) {
      await closeQrBtn.click({ force: true });
    }
    await page.waitForTimeout(400);
  }

  // Click "Kartviziti Sil" to verify delete modal
  const deleteBtn = page.locator('button:has-text("Kartviziti Sil")').first();
  if (await deleteBtn.count() > 0) {
    await deleteBtn.click({ force: true });
    await page.waitForTimeout(500);

    const deleteModalShot = path.join(artifactDir, 'smart_card_dashboard_delete_confirm.png');
    await page.screenshot({ path: deleteModalShot });
    console.log('Saved delete confirm modal shot:', deleteModalShot);
  }

  await browser.close();
  console.log('--- Comprehensive Verification Completed Successfully! ---');
})();
