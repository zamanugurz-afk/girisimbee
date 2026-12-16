const { chromium } = require('playwright');
const path = require('path');

async function finalAudit() {
  const artifactDir = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\d4e2842a-8184-474a-96e2-b38ecfd6ee7c';
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  // 1. Visit zamansigorta home
  console.log('1. Visiting /zamansigorta...');
  const resHome = await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });
  console.log(`   Status: ${resHome.status()}`);

  // 2. Check Navbar dropdown - ensure "Tüm Branşlar" is NOT present
  console.log('2. Verifying Navbar dropdowns...');
  const navItem = page.locator('nav button:has-text("Araç")').first();
  await navItem.hover();
  await page.waitForTimeout(400);
  const tumBranslarCount = await page.locator('text="Tüm Branşlar →"').count();
  console.log(`   "Tüm Branşlar →" count: ${tumBranslarCount} (Expected: 0)`);

  // 3. Check Showcase section - ensure "Hemen Teklif Al" is NOT present
  console.log('3. Verifying Showcase section...');
  const showcase = page.locator('#sigorta-urun-studyo');
  await showcase.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const hemenTeklifCount = await showcase.locator('button:has-text("Hemen Teklif Al")').count();
  const siziArayalimCount = await showcase.locator('button:has-text("Sizi Arayalım")').count();
  console.log(`   "Hemen Teklif Al" count in showcase: ${hemenTeklifCount} (Expected: 0)`);
  console.log(`   "Sizi Arayalım" count in showcase: ${siziArayalimCount} (Expected: 1)`);

  // 4. Open CallbackModal and check "DEVAM ET" button visibility
  console.log('4. Verifying CallbackModal...');
  const centerBtn = page.locator('button[title*="Arayalım"]').first();
  await centerBtn.scrollIntoViewIfNeeded();
  await centerBtn.click({ force: true });
  await page.waitForTimeout(600);
  const devamEtBtn = page.locator('button[type="submit"]:has-text("DEVAM ET")');
  const devamEtVisible = await devamEtBtn.isVisible();
  const box = await devamEtBtn.boundingBox();
  console.log(`   "DEVAM ET" button visible: ${devamEtVisible}, Box:`, box);

  // Close modal
  await page.locator('.fixed.z-\\[99999\\] button[aria-label="Kapat"]').click();
  await page.waitForTimeout(300);

  // 5. Visit /zamansigorta/kasko
  console.log('5. Visiting /zamansigorta/kasko...');
  const resKasko = await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle' });
  console.log(`   Status: ${resKasko.status()}`);

  console.log('\n--- AUDIT SUMMARY ---');
  console.log(`Page errors recorded: ${errors.length}`);
  const pass = resHome.status() === 200 &&
               tumBranslarCount === 0 &&
               hemenTeklifCount === 0 &&
               siziArayalimCount === 1 &&
               devamEtVisible === true &&
               resKasko.status() === 200;
  console.log(`OVERALL PASS: ${pass}`);

  await browser.close();
}

finalAudit().catch(console.error);
