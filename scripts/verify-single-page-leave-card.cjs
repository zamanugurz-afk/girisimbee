const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89';
  console.log('Verifying Multi-Select Combobox in LeaveCardModal...');

  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    extraHTTPHeaders: { 'x-test-session': '1' },
  });

  const page = await context.newPage();
  await page.goto('http://localhost:3000/referans', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(1000);

  // Remove cookie banner
  await page.evaluate(() => {
    document.querySelectorAll('[aria-label="Çerez tercihleri"]').forEach((b) => b.remove());
  });

  // Open LeaveCardModal
  console.log('Opening modal...');
  const openBtn = page.locator('button:has-text("Yeni Kartvizit Yayınla")').first();
  await openBtn.click({ force: true });
  await page.waitForTimeout(800);

  // Initial Shot
  const initialShot = path.join(artifactDir, 'leave_card_modal_multi_combobox_initial.png');
  await page.screenshot({ path: initialShot });
  console.log('Saved initial shot:', initialShot);

  // Fill in sample values
  await page.locator('input[placeholder*="Kadıköy Güven Sigorta"]').first().fill('Kadıköy Güven Sigorta');
  await page.locator('input[placeholder*="Ahmet Yılmaz"]').first().fill('Ahmet Yılmaz');
  await page.locator('input[placeholder*="Kasko ve Sigorta Poliçesi"]').first().fill('Kasko ve Sigorta Aracılığı');

  // Change City to Ankara / Çankaya
  const modalCitySelect = page.locator('form select').nth(1);
  await modalCitySelect.selectOption('Ankara');
  await page.waitForTimeout(200);

  const modalDistrictSelect = page.locator('form select').nth(2);
  await modalDistrictSelect.selectOption('Çankaya');

  // Fill phone
  await page.locator('input[placeholder*="0532 123 45 67"]').first().fill('05321234567');

  // Click Multi-Select Combobox
  console.log('Opening multi-select partner combobox...');
  const partnerCombobox = page.locator('div[role="combobox"]').first();
  await partnerCombobox.click({ force: true });
  await page.waitForTimeout(300);

  // Combobox Open Shot
  const comboboxOpenShot = path.join(artifactDir, 'leave_card_modal_multi_combobox_open.png');
  await page.screenshot({ path: comboboxOpenShot });
  console.log('Saved combobox open shot:', comboboxOpenShot);

  // Select 2 partners from list
  const partnerButtons = page.locator('div[role="combobox"] + div button');
  const count = await partnerButtons.count();
  console.log(`Found ${count} partner options in dropdown`);

  // Click first 2 options
  if (count > 0) {
    await partnerButtons.nth(0).click({ force: true });
    await page.waitForTimeout(150);
  }
  if (count > 1) {
    await partnerButtons.nth(1).click({ force: true });
    await page.waitForTimeout(150);
  }

  // Click "Tamam" button to close dropdown
  const doneBtn = page.locator('button:has-text("Tamam")').first();
  await doneBtn.click({ force: true });
  await page.waitForTimeout(200);

  // Select Indigo / Lacivert theme
  await page.locator('button[title*="Lacivert"]').click({ force: true });
  await page.waitForTimeout(200);

  // Check required consents under the card
  await page.locator('#consent-kvkk').click({ force: true });
  await page.locator('#consent-privacy').click({ force: true });
  await page.locator('#consent-truth').click({ force: true });
  await page.waitForTimeout(200);

  // Filled & Ready Shot
  const filledShot = path.join(artifactDir, 'leave_card_modal_multi_combobox_filled.png');
  await page.screenshot({ path: filledShot });
  console.log('Saved filled shot:', filledShot);

  // Toggle to unmasked preview
  await page.locator('button:has-text("Onay Sonrası")').first().click({ force: true });
  await page.waitForTimeout(200);

  const unmaskedShot = path.join(artifactDir, 'leave_card_modal_multi_combobox_unmasked.png');
  await page.screenshot({ path: unmaskedShot });
  console.log('Saved unmasked shot:', unmaskedShot);

  // Submit
  await page.locator('button[type="submit"]:has-text("Kartvizitimi Bölge Esnafına Bırak")').click({ force: true });
  await page.waitForTimeout(800);

  const successShot = path.join(artifactDir, 'leave_card_modal_multi_combobox_success.png');
  await page.screenshot({ path: successShot });
  console.log('Saved success shot:', successShot);

  await browser.close();
  console.log('Verification finished successfully!');
})();
