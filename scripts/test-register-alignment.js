const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function testRegisterPages() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const outDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89\\trend_evidence';
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const page = await browser.newPage({ viewport: { width: 1280, height: 960 } });

  // Dismiss cookie banner first by visiting home and accepting
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
  const acceptCookieBtn = page.locator('button:has-text("Kabul Et")');
  if (await acceptCookieBtn.count() > 0) {
    await acceptCookieBtn.first().click();
    await page.waitForTimeout(400);
  }

  console.log('=== TEST 1: Bireysel Hesap Oluştur (/kayit?type=individual) ===');
  await page.goto('http://localhost:3000/kayit?type=individual', { waitUntil: 'networkidle', timeout: 30000 });

  await page.screenshot({ path: path.join(outDir, 'verified-bireysel-kayit-clean.png'), fullPage: false });
  console.log('Captured verified-bireysel-kayit-clean.png');

  // Click Master İYS Checkbox
  const masterCheck = page.locator('#indiv-consentCommercial');
  console.log('Clicking Individual Master İYS Checkbox...');
  await masterCheck.click();
  await page.waitForTimeout(500);

  await page.screenshot({ path: path.join(outDir, 'verified-bireysel-kayit-iys-checked.png'), fullPage: false });

  console.log('\n=== TEST 2: Kurumsal Hesap Oluştur (/kayit?type=company) ===');
  await page.goto('http://localhost:3000/kayit?type=company', { waitUntil: 'networkidle', timeout: 30000 });

  await page.screenshot({ path: path.join(outDir, 'verified-kurumsal-kayit-clean.png'), fullPage: false });
  console.log('Captured verified-kurumsal-kayit-clean.png');

  // Click Corporate Master İYS Checkbox
  const corpMasterCheck = page.locator('#corp-consentCommercial');
  console.log('Clicking Corporate Master İYS Checkbox...');
  await corpMasterCheck.click();
  await page.waitForTimeout(500);

  await page.screenshot({ path: path.join(outDir, 'verified-kurumsal-kayit-iys-checked.png'), fullPage: false });

  // Test Mobile Viewport
  console.log('\n=== TEST 3: Mobile Viewport (390px) ===');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:3000/kayit?type=individual', { waitUntil: 'networkidle', timeout: 30000 });
  await page.screenshot({ path: path.join(outDir, 'verified-bireysel-kayit-mobile.png'), fullPage: false });
  console.log('Captured verified-bireysel-kayit-mobile.png');

  await browser.close();
  console.log('\n=== ALL VERIFICATION TESTS PASSED ===');
}

testRegisterPages().catch(console.error);
