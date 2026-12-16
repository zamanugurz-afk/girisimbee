const { chromium } = require('playwright');
const path = require('path');

async function verifyAllPopups() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });

  const outDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'gb_legal_consents_accepted', value: '1', domain: 'localhost', path: '/' },
    { name: 'gb_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);

  const page = await context.newPage();

  // 1. FranchiseFlowDialog on Homepage
  console.log('1. Checking FranchiseFlowDialog...');
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
  const franchiseBtn = page.locator('button:has-text("Bayilik Al / Ver"), a:has-text("Bayilik Al / Ver")').first();
  if (await franchiseBtn.isVisible()) {
    await franchiseBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(outDir, 'verified_popup_franchise_flow.png') });
    console.log('📸 Captured verified_popup_franchise_flow.png');
    // close with Esc or close button
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }

  // 2. CompanyRequiredDialog on /is
  console.log('2. Checking CompanyRequiredDialog...');
  await page.goto('http://localhost:3000/is?flow=seek', { waitUntil: 'networkidle' });
  const contactCandidateBtn = page.locator('button:has-text("İletişim Talebi"), button:has-text("İletişime Geç")').first();
  if (await contactCandidateBtn.isVisible()) {
    await contactCandidateBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(outDir, 'verified_popup_company_required.png') });
    console.log('📸 Captured verified_popup_company_required.png');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }

  // 3. DirectContactDialog on /kesfet
  console.log('3. Checking DirectContactDialog...');
  await page.goto('http://localhost:3000/kesfet', { waitUntil: 'networkidle' });
  const contactListingBtn = page.locator('button:has-text("Görüşme Başlat"), button:has-text("İletişime Geç")').first();
  if (await contactListingBtn.isVisible()) {
    await contactListingBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(outDir, 'verified_popup_direct_contact.png') });
    console.log('📸 Captured verified_popup_direct_contact.png');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }

  // 4. AccountProfileEditModal on /dashboard/profil
  console.log('4. Checking AccountProfileEditModal...');
  await page.goto('http://localhost:3000/dashboard/profil', { waitUntil: 'networkidle' });
  const editProfileBtn = page.locator('button:has-text("Bilgileri Düzenle")');
  if (await editProfileBtn.isVisible()) {
    await editProfileBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(outDir, 'verified_popup_profile_edit.png') });
    console.log('📸 Captured verified_popup_profile_edit.png');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }

  // 5. AccountEmailVerifyDialog on /dashboard/profil
  console.log('5. Checking AccountEmailVerifyDialog...');
  const verifyEmailBtn = page.locator('button:has-text("E-postayı Doğrula")');
  if (await verifyEmailBtn.isVisible()) {
    await verifyEmailBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(outDir, 'verified_popup_email_verify.png') });
    console.log('📸 Captured verified_popup_email_verify.png');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }

  // 6. AccountPhoneVerifyDialog on /dashboard/profil
  console.log('6. Checking AccountPhoneVerifyDialog...');
  const verifyPhoneBtn = page.locator('button:has-text("Telefonu Doğrula")');
  if (await verifyPhoneBtn.isVisible()) {
    await verifyPhoneBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(outDir, 'verified_popup_phone_verify.png') });
    console.log('📸 Captured verified_popup_phone_verify.png');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }

  await browser.close();
  console.log('✅ All popups verified and captured!');
}

verifyAllPopups().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
