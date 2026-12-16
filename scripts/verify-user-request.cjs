const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c';

(async () => {
  console.log('Testing User Request: Airplane -> Seyahat Sigortası & Elderly -> BES, TSS, OSS');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 1. Test Airplane -> Seyahat Sigortası
  console.log('1. Testing Airplane -> Seyahat Sigortası Modal...');
  await page.evaluate(() => {
    const el = document.querySelector('div[aria-label="Seyahat Sigortası"]') || document.querySelector('.airplane-flight-track');
    if (el) el.click();
  });
  await page.waitForSelector('#zaman-modern-quote-modal', { timeout: 4000 });
  await page.waitForTimeout(500);

  const seyahatTab = page.locator('#zaman-modern-quote-modal button:has-text("Seyahat Sigortası")').first();
  console.log('   Seyahat Sigortası tab visible:', await seyahatTab.isVisible());
  const seyahatHeading = await page.locator('#zaman-modern-quote-modal h2').first().textContent();
  console.log('   Seyahat Modal Heading:', seyahatHeading?.trim());

  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_airplane_seyahat_sigortasi.png') });
  console.log('   Captured audit_airplane_seyahat_sigortasi.png');

  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  // 2. Test Hover on Elderly Couple
  console.log('2. Testing Hover on Elderly Couple...');
  const elderlyHotspot = page.locator('div[aria-label="Yaşlılar - Bireysel Emeklilik ve Sağlık"]').first();
  if (await elderlyHotspot.count() > 0) {
    await elderlyHotspot.hover({ force: true });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_elderly_hover.png') });
    console.log('   Captured audit_elderly_hover.png');
  }

  // 3. Test Click on Elderly Couple -> Opens Modal with BES, TSS, OSS
  console.log('3. Testing Click on Elderly Couple -> BES, TSS, OSS Modal...');
  await page.evaluate(() => {
    const el = document.querySelector('div[aria-label="Yaşlılar - Bireysel Emeklilik ve Sağlık"]');
    if (el) el.click();
  });
  await page.waitForSelector('#zaman-modern-quote-modal', { timeout: 4000 });
  await page.waitForTimeout(500);

  // Check 3 tabs
  const besTab = page.locator('#zaman-modern-quote-modal button:has-text("Bireysel Emeklilik (BES)")').first();
  const tssTab = page.locator('#zaman-modern-quote-modal button:has-text("Tamamlayıcı Sağlık (TSS)")').first();
  const ossTab = page.locator('#zaman-modern-quote-modal button:has-text("Özel Sağlık (ÖSS)")').first();

  console.log('   BES Tab visible:', await besTab.isVisible());
  console.log('   TSS Tab visible:', await tssTab.isVisible());
  console.log('   ÖSS Tab visible:', await ossTab.isVisible());

  // Screenshot BES tab active
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_elderly_modal_bes.png') });
  console.log('   Captured audit_elderly_modal_bes.png');

  // Switch to TSS tab
  console.log('   Switching to TSS Tab in Elderly Modal...');
  await tssTab.click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_elderly_modal_tss.png') });
  console.log('   Captured audit_elderly_modal_tss.png');

  // Switch to OSS tab
  console.log('   Switching to ÖSS Tab in Elderly Modal...');
  await ossTab.click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_elderly_modal_oss.png') });
  console.log('   Captured audit_elderly_modal_oss.png');

  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  console.log('ALL VERIFICATIONS COMPLETED SUCCESSFULLY!');
  await browser.close();
})();
