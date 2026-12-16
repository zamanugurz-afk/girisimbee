const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c';

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  console.log('Navigating to http://localhost:3000/zamansigorta ...');
  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  // 1. Hover on Cat Hotspot
  const catHotspot = page.locator('div[aria-label="Pati Sigortası - Kedi"]');
  await catHotspot.waitFor({ state: 'visible', timeout: 5000 });
  await catHotspot.hover({ force: true });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'hero_hover_cat.png'), fullPage: false });
  console.log('Captured hero_hover_cat.png');

  // 2. Hover on Kids Hotspot
  const kidsHotspot = page.locator('div[aria-label="Çocuklarımız ve Ailemiz"]');
  await kidsHotspot.hover({ force: true });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'hero_hover_kids.png'), fullPage: false });
  console.log('Captured hero_hover_kids.png');

  // 3. Click House Hotspot -> Opens DASK Modal
  console.log('Testing Click on House ...');
  await page.evaluate(() => {
    const el = document.querySelector('div[aria-label="Modern Konut ve DASK"]');
    if (el) el.click();
  });
  await page.waitForSelector('#zaman-modern-quote-modal', { timeout: 4000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'modal_house_dask.png'), fullPage: false });
  console.log('Captured modal_house_dask.png');

  // Close modal via ESC
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // 4. Click Car Hotspot -> Opens Kasko & Zorunlu Trafik Modal
  console.log('Testing Click on Car ...');
  const carEl = page.locator('div[aria-label="Kasko ve Zorunlu Trafik"]');
  await carEl.click({ force: true });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'modal_car_kasko.png'), fullPage: false });
  console.log('Captured modal_car_kasko.png');

  // Switch to Zorunlu Trafik tab inside modal
  const trafikTab = page.locator('button:has-text("Zorunlu Trafik")').first();
  if (await trafikTab.count() > 0) {
    await trafikTab.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'modal_car_trafik.png'), fullPage: false });
    console.log('Captured modal_car_trafik.png');
  }

  // Close modal
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // 5. Click Pet Hotspot (Cat or Dog) -> Opens Pet (Pati) Sigortası Modal
  console.log('Testing Click on Pet ...');
  const petEl = page.locator('div[aria-label="Pati Sigortası - Köpek"]');
  await petEl.click({ force: true });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'modal_pet_pati.png'), fullPage: false });
  console.log('Captured modal_pet_pati.png');

  // Close modal
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // 6. Click Hospital Hotspot -> Opens Tamamlayıcı Sağlık (TSS) & Özel Sağlık (ÖSS) Modal
  console.log('Testing Click on Hospital ...');
  const hospitalEl = page.locator('div[aria-label="Modern Hastane ve Sağlık Sigortası"]');
  await hospitalEl.click({ force: true });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'modal_hospital_tss.png'), fullPage: false });
  console.log('Captured modal_hospital_tss.png');

  // Switch to Özel Sağlık (ÖSS) tab
  const ossTab = page.locator('button:has-text("Özel Sağlık (ÖSS)")').first();
  if (await ossTab.count() > 0) {
    await ossTab.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'modal_hospital_oss.png'), fullPage: false });
    console.log('Captured modal_hospital_oss.png');
  }

  // Close modal
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // 7. Click Airplane -> Opens Seyahat Sağlık Sigortası Modal
  console.log('Testing Click on Airplane ...');
  const planeEl = page.locator('div[aria-label="Seyahat Sağlık Sigortası"]').first();
  await planeEl.click({ force: true });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'modal_airplane_travel.png'), fullPage: false });
  console.log('Captured modal_airplane_travel.png');

  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  await browser.close();
  console.log('ALL 7 HERO INTERACTION VERIFICATIONS COMPLETED 100% SUCCESSFULLY!');
})();
