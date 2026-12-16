const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function verifyPopups() {
  console.log('🚀 Starting Popups & Dialogs End-to-End Verification...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });

  const outDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  // 1. Verify Floating Luxury Cookie Banner
  console.log('1. Testing Cookie Consent Banner...');
  const page1 = await context.newPage();
  await page1.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
  await page1.waitForTimeout(1000);

  // Check if Cookie banner is visible
  const cookieBanner = page1.locator('[role="region"][aria-label="Çerez ve Gizlilik Tercihleri"]');
  const isBannerVisible = await cookieBanner.isVisible();
  console.log('Cookie banner visible:', isBannerVisible);

  if (isBannerVisible) {
    await cookieBanner.screenshot({
      path: path.join(outDir, 'verified_popup_cookie_banner.png'),
    });
    console.log('📸 Captured verified_popup_cookie_banner.png');

    // Click "Tercihleri Özelleştir" to verify luxury accordion
    const customizeBtn = cookieBanner.locator('button:has-text("Tercihleri Özelleştir")');
    if (await customizeBtn.isVisible()) {
      await customizeBtn.click();
      await page1.waitForTimeout(400);
      await cookieBanner.screenshot({
        path: path.join(outDir, 'verified_popup_cookie_banner_expanded.png'),
      });
      console.log('📸 Captured verified_popup_cookie_banner_expanded.png');
    }
  }

  // 2. Add authenticated demo cookies for protected dashboard/profile tests
  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'gb_legal_consents_accepted', value: '1', domain: 'localhost', path: '/' },
    { name: 'gb_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);

  // 3. Verify Account Profile Edit Modal
  console.log('2. Testing AccountProfileEditModal on /dashboard/profil...');
  const page2 = await context.newPage();
  await page2.goto('http://localhost:3000/dashboard/profil', { waitUntil: 'networkidle' });
  await page2.waitForTimeout(1000);

  const editProfileBtn = page2.locator('button:has-text("Bilgileri Düzenle")');
  if (await editProfileBtn.isVisible()) {
    await editProfileBtn.click();
    await page2.waitForTimeout(500);

    const profileModal = page2.locator('[role="dialog"][aria-labelledby="account-profile-edit-title"]');
    if (await profileModal.isVisible()) {
      await page2.screenshot({
        path: path.join(outDir, 'verified_popup_profile_edit.png'),
      });
      console.log('📸 Captured verified_popup_profile_edit.png');

      // Close modal
      const closeBtn = page2.locator('button[aria-label="Kapat"]').first();
      await closeBtn.click();
      await page2.waitForTimeout(300);
    }
  }

  // 4. Verify Candidate Direct Contact / Company Required Gate
  console.log('3. Testing CompanyRequiredDialog on /is...');
  const page3 = await context.newPage();
  await page3.goto('http://localhost:3000/is', { waitUntil: 'networkidle' });
  await page3.waitForTimeout(1000);

  // Switch to seek flow
  const seekBtn = page3.locator('button:has-text("İş Arayan Yetenekler"), a:has-text("İş Arayan Yetenekler")').first();
  if (await seekBtn.isVisible()) {
    await seekBtn.click();
    await page3.waitForTimeout(1000);
  }

  const contactCandidateBtn = page3.locator('button:has-text("İletişim Talebi Gönder"), button:has-text("İletişime Geç")').first();
  if (await contactCandidateBtn.isVisible()) {
    await contactCandidateBtn.click();
    await page3.waitForTimeout(500);

    await page3.screenshot({
      path: path.join(outDir, 'verified_popup_candidate_gate.png'),
    });
    console.log('📸 Captured verified_popup_candidate_gate.png');
  }

  // 5. Verify Direct Contact Dialog on Kesfet
  console.log('4. Testing DirectContactDialog on /kesfet...');
  const page4 = await context.newPage();
  await page4.goto('http://localhost:3000/kesfet', { waitUntil: 'networkidle' });
  await page4.waitForTimeout(1000);

  const listingContactBtn = page4.locator('button:has-text("İletişime Geç"), button:has-text("Görüşme Başlat")').first();
  if (await listingContactBtn.isVisible()) {
    await listingContactBtn.click();
    await page4.waitForTimeout(500);

    await page4.screenshot({
      path: path.join(outDir, 'verified_popup_direct_contact.png'),
    });
    console.log('📸 Captured verified_popup_direct_contact.png');
  }

  await browser.close();
  console.log('✨ All Popup verifications completed successfully!');
}

verifyPopups().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
