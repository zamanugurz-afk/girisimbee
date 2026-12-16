const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addCookies([
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
    { name: 'gb_legal_consents_accepted', value: '1', domain: 'localhost', path: '/' },
    { name: 'gb_cookie_consent', value: 'accepted', domain: 'localhost', path: '/' },
  ]);
  const page = await context.newPage();
  await page.goto('http://localhost:3000/dashboard/profil', { waitUntil: 'networkidle' });
  const outDir = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

  // Click Düzenle
  const editBtn = page.locator('button:has-text("Düzenle")').first();
  await editBtn.click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(outDir, 'verified_popup_profile_edit.png') });
  console.log('📸 Profile edit captured!');

  // Close modal via close button
  await page.locator('button[aria-label="Kapat"]').nth(1).click();
  await page.waitForTimeout(400);

  // Click Telefon Ekle / Doğrula
  const phoneBtn = page.locator('button:has-text("Telefon Ekle / Doğrula")').first();
  if (await phoneBtn.isVisible()) {
    await phoneBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(outDir, 'verified_popup_phone_verify.png') });
    console.log('📸 Phone verify captured!');
  }

  await browser.close();
})();
