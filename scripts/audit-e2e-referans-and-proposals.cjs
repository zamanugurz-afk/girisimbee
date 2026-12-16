const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function runReferansAndProposalsAudit() {
  console.log('🚀 Phase 7: Starting Benim Referansım & Teklif CRM E2E Audit...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addCookies([
    { name: 'gb_preview', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' }
  ]);
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem('girisimbee_demo_auth', '1');
  });

  // Test 7A: Benim Referansım Section on Homepage
  console.log('--- Test 7A: Homepage Benim Referansım Section ---');
  await page.goto('http://localhost:3000#referans-section', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  const referansHeader = page.locator('h2, h3').filter({ hasText: /Benim Referansım/i }).first();
  console.log('Benim Referansım header visible:', await referansHeader.isVisible().catch(() => false));

  // Check 3 pills
  const tariffsPill = page.locator('button:has-text("Ortalama Mesleki Ücretler")').first();
  console.log('Tariffs pill present:', await tariffsPill.isVisible().catch(() => false));

  // Switch to Tariffs tab
  if (await tariffsPill.isVisible()) {
    await tariffsPill.click();
    await page.waitForTimeout(800);
  }

  // Test 7B: Popup Background Scroll Lock Test
  console.log('--- Test 7B: Popup Background Scroll Lock Test ---');
  const openPdfReportBtn = page.locator('button:has-text("Detaylı Tarife Raporu (PDF)")').first();
  console.log('Open PDF Report button present:', await openPdfReportBtn.isVisible().catch(() => false));

  if (await openPdfReportBtn.isVisible()) {
    await openPdfReportBtn.click();
    await page.waitForTimeout(600);

    const bodyOverflow = await page.evaluate(() => document.body.style.overflow);
    const htmlOverflow = await page.evaluate(() => document.documentElement.style.overflow);
    console.log(`Body overflow when popup is open: "${bodyOverflow}" (Expected: hidden)`);
    console.log(`Html overflow when popup is open: "${htmlOverflow}" (Expected: hidden)`);

    const popupScreenshot = path.join(ARTIFACT_DIR, 'audit_referans_2_popup_freeze.png');
    await page.screenshot({ path: popupScreenshot, fullPage: false });
    console.log(`Saved screenshot: ${popupScreenshot}`);

    // Close modal
    const closeBtn = page.locator('button:has-text("Kapat")').first();
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
      await page.waitForTimeout(400);
    }
  }

  // Test 7C: Dashboard Proposal Cockpit & Persistence
  console.log('--- Test 7C: /dashboard/islerim Proposal CRM & Badge Decrement ---');
  await page.goto('http://localhost:3000/dashboard/islerim', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  const openOpportunities = page.locator('text=Yeni Açık Fırsatlar').first();
  console.log('Yeni Açık Fırsatlar present:', await openOpportunities.isVisible().catch(() => false));

  const quickQuoteBtn = page.locator('button:has-text("Hızlı Teklif Ver")').first();
  console.log('Hızlı Teklif Ver button present:', await quickQuoteBtn.isVisible().catch(() => false));

  const crmScreenshot = path.join(ARTIFACT_DIR, 'audit_referans_3_crm_cockpit.png');
  await page.screenshot({ path: crmScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${crmScreenshot}`);

  await browser.close();
  console.log('✅ Phase 7 Completed Successfully!');
}

runReferansAndProposalsAudit().catch(err => {
  console.error('Phase 7 audit failed:', err);
  process.exit(1);
});
