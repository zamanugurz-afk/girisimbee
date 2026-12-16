const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function runListingsAndAiAudit() {
  console.log('🚀 Phase 2: Starting Listing Creation & AI Assistant E2E Audit...');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });

  await context.addCookies([
    {
      name: 'gb_preview',
      value: '1',
      domain: 'localhost',
      path: '/',
    },
    {
      name: 'sb-access-token',
      value: 'mock-test-token',
      domain: 'localhost',
      path: '/',
    }
  ]);

  const page = await context.newPage();

  // Test 1: Category Picker on /ilan/olustur
  console.log('--- Test 1: /ilan/olustur category picker ---');
  await page.goto('http://localhost:3000/ilan/olustur?test_session=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const categoryCards = page.locator('button, div[role="button"]').filter({ hasText: /İşletme Devri|Ortaklık|Yatırım/i });
  const catCount = await categoryCards.count();
  console.log(`Found ${catCount} category cards on /ilan/olustur`);

  const pickerScreenshot = path.join(ARTIFACT_DIR, 'audit_listing_1_category_picker.png');
  await page.screenshot({ path: pickerScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${pickerScreenshot}`);

  // Test 2: Select a category (İşletme Devri - Satılık)
  console.log('--- Test 2: Navigate to listing form for isletme-devri ---');
  await page.goto('http://localhost:3000/ilan/olustur?category=isletme-devri&intent=sell&test_session=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  // Check that the form steps rendered
  const stepIndicator = page.locator('[data-testid="form-step-indicator"], div:has-text("Adım"), nav').first();
  console.log('Step indicator present:', await stepIndicator.isVisible().catch(() => false));

  // Fill in Step 1: Temel Bilgiler (Basics)
  console.log('Filling Core Fields...');
  const titleInput = page.locator('input[name="core.title"], input[id*="title"], input[placeholder*="başlık" i]').first();
  if (await titleInput.isVisible()) {
    await titleInput.fill('Kadıköy Moda Caddesi Hazır Müşterili Butik Kafe');
  }

  const shortDesc = page.locator('input[name="core.shortDescription"], textarea[name="core.shortDescription"]').first();
  if (await shortDesc.isVisible()) {
    await shortDesc.fill('Yüksek cirolu, hazır müşteri portföyü bulunan devren kafe.');
  }

  const longDesc = page.locator('textarea[name="core.longDescription"], textarea[id*="description"]').first();
  if (await longDesc.isVisible()) {
    await longDesc.fill('Moda caddesinde merkezi konumda, tüm mutfak ekipmanları ve ruhsatı eksiksiz, devredilmeye hazır 120 m² butik kafe.');
  }

  const formStep1Screenshot = path.join(ARTIFACT_DIR, 'audit_listing_2_form_step1.png');
  await page.screenshot({ path: formStep1Screenshot, fullPage: false });
  console.log(`Saved screenshot: ${formStep1Screenshot}`);

  // Look for AI Assistant / Smart Fill or Quality Checklist if present
  const qualityChecklist = page.locator('text=İlan Kalitesi, text=Kalite Skoru').first();
  console.log('Quality Checklist visible:', await qualityChecklist.isVisible().catch(() => false));

  // Test 3: Check /dashboard/ilanlarim
  console.log('--- Test 3: Checking /dashboard/ilanlarim ---');
  await page.goto('http://localhost:3000/dashboard/ilanlarim?test_session=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const myListingTitle = page.locator('h1, h2, h3').filter({ hasText: /İlanlarım/i }).first();
  console.log('Dashboard ilanlarim header:', await myListingTitle.innerText().catch(() => 'none'));

  const ilanlarimScreenshot = path.join(ARTIFACT_DIR, 'audit_listing_3_dashboard_ilanlarim.png');
  await page.screenshot({ path: ilanlarimScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${ilanlarimScreenshot}`);

  // Test 4: Check Career AI / CV extraction HUD
  console.log('--- Test 4: Checking CV Upload & Career AI HUD on /ilan/olustur?category=is-bul ---');
  await page.goto('http://localhost:3000/ilan/olustur?category=is-bul&test_session=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  const cvUploadArea = page.locator('text=CV, text=Özgeçmiş, input[type="file"]').first();
  console.log('CV Upload area visible:', await cvUploadArea.isVisible().catch(() => false));

  const careerFormScreenshot = path.join(ARTIFACT_DIR, 'audit_listing_4_career_ai_hud.png');
  await page.screenshot({ path: careerFormScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${careerFormScreenshot}`);

  await browser.close();
  console.log('✅ Phase 2 Completed Successfully!');
}

runListingsAndAiAudit().catch(err => {
  console.error('Phase 2 audit failed:', err);
  process.exit(1);
});
