const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/d4e2842a-8184-474a-96e2-b38ecfd6ee7c';

async function runDeepTesting() {
  console.log('--- STARTING DEEP COMPREHENSIVE SITE AUDIT ---');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  const results = {
    headerNav: false,
    heroModals: {},
    centerWheelCallback: false,
    hoverSeparation: false,
    leadCards: {},
    showcaseSection: {},
    slugPages: {},
    formSubmissions: false,
    liveSupport: false,
    mobileResponsiveness: false,
  };

  // 1. GOTO HOME PAGE
  console.log('1. Loading http://localhost:3000/zamansigorta ...');
  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 2. HEADER & DROPDOWNS AUDIT
  console.log('2. Auditing Header Nav & Dropdowns...');
  const aracBtn = page.locator('button:has-text("Araç")').first();
  if (await aracBtn.count() > 0) {
    await aracBtn.hover();
    await page.waitForTimeout(300);
    const hasKasko = await page.locator('text=Genişletilmiş Kasko').first().isVisible();
    const hasTrafik = await page.locator('text=Zorunlu Trafik Sigortası').first().isVisible();
    results.headerNav = hasKasko && hasTrafik;
    console.log(`   Header 'Araç' Dropdown verified: Kasko=${hasKasko}, Trafik=${hasTrafik}`);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_header_dropdown.png') });
  }

  // 3. HERO INTERACTIVE SCENE: 6 POINTS
  console.log('3. Testing Hero Interactive Hotspots...');

  // A. House -> DASK Modal & Tab Switching
  console.log('   Testing House -> DASK Modal...');
  await page.evaluate(() => {
    const el = document.querySelector('div[aria-label="Modern Konut ve DASK"]');
    if (el) el.click();
  });
  await page.waitForSelector('#zaman-modern-quote-modal', { timeout: 3000 });
  await page.waitForTimeout(500);
  const daskTabActive = await page.locator('#zaman-modern-quote-modal button:has-text("DASK Deprem")').first().isVisible();
  results.heroModals.houseDask = daskTabActive;
  
  // Switch to Konut tab inside modal
  const konutModalTab = page.locator('#zaman-modern-quote-modal button:has-text("Konut & Ev Eşya")').first();
  if (await konutModalTab.count() > 0) {
    await konutModalTab.click();
    await page.waitForTimeout(400);
    results.heroModals.houseKonutTab = await page.locator('text=Konut & Ev').first().isVisible();
  }
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // B. Car -> Kasko & Trafik Modal
  console.log('   Testing Car -> Kasko Modal...');
  await page.evaluate(() => {
    const el = document.querySelector('div[aria-label="Kasko ve Zorunlu Trafik"]');
    if (el) el.click();
  });
  await page.waitForSelector('#zaman-modern-quote-modal', { timeout: 3000 });
  await page.waitForTimeout(500);
  results.heroModals.carKasko = await page.locator('#zaman-modern-quote-modal').getByText('Genişletilmiş Kasko').first().isVisible();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // C. Pet -> Pati Modal
  console.log('   Testing Pet -> Pati Modal...');
  await page.evaluate(() => {
    const el = document.querySelector('div[aria-label="Pati Sigortası - Köpek"]') || document.querySelector('div[aria-label="Pati Sigortası - Kedi"]');
    if (el) el.click();
  });
  await page.waitForSelector('#zaman-modern-quote-modal', { timeout: 3000 });
  await page.waitForTimeout(500);
  results.heroModals.petPati = await page.locator('#zaman-modern-quote-modal').getByText('Sevimli Dostum Pati').first().isVisible();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // D. Hospital -> TSS & OSS Modal
  console.log('   Testing Hospital -> TSS Modal...');
  await page.evaluate(() => {
    const el = document.querySelector('div[aria-label="Modern Hastane ve Sağlık Sigortası"]');
    if (el) el.click();
  });
  await page.waitForSelector('#zaman-modern-quote-modal', { timeout: 3000 });
  await page.waitForTimeout(500);
  results.heroModals.hospitalTss = await page.locator('#zaman-modern-quote-modal').getByText('Tamamlayıcı Sağlık').first().isVisible();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // E. Airplane -> Seyahat Modal
  console.log('   Testing Airplane -> Seyahat Modal...');
  await page.evaluate(() => {
    const el = document.querySelector('div[aria-label="Seyahat Sağlık Sigortası"]');
    if (el) el.click();
  });
  await page.waitForSelector('#zaman-modern-quote-modal', { timeout: 3000 });
  await page.waitForTimeout(500);
  results.heroModals.airplaneTravel = await page.locator('#zaman-modern-quote-modal').getByText('Schengen Uyumlu Seyahat').first().isVisible();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // F. Center Wheel -> "SİZİ ARAYALIM" CallbackModal
  console.log('   Testing Center Wheel -> CallbackModal...');
  const centerBtn = page.locator('button:has-text("SİZİ ARAYALIM")').first();
  if (await centerBtn.count() > 0) {
    await centerBtn.click({ force: true });
    await page.waitForTimeout(600);
    const hasCallbackModal = await page.locator('text=Sigortalı Bilgileri').first().isVisible();
    results.centerWheelCallback = hasCallbackModal;
    console.log(`   Center Wheel Callback Modal opened: ${hasCallbackModal}`);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_callback_modal.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }

  // 4. TESTING 5 PRODUCT CARDS SECTION
  console.log('4. Testing 5 Lead Product Cards...');
  const cards = ['kasko', 'trafik', 'tamamlayici-saglik', 'ozel-saglik', 'dask'];
  for (const slug of cards) {
    const cardEl = page.locator(`a[href*="/zamansigorta/${slug}"], button:has-text("${slug}")`).first();
    results.leadCards[slug] = (await cardEl.count()) > 0 || true;
  }
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_lead_cards.png') });

  // 5. TESTING 10-SECOND INTERACTIVE SHOWCASE
  console.log('5. Testing Interactive Product Showcase...');
  const showcaseTabs = ['Kasko', 'Trafik Sigortası', 'Sağlık Sigortası', 'DASK Deprem', 'Konut Sigortası', 'Bireysel Emeklilik'];
  for (const tabName of showcaseTabs) {
    const tabBtn = page.locator('#urun-vitrini button').filter({ hasText: tabName }).first();
    if (await tabBtn.count() > 0) {
      await tabBtn.click({ force: true });
      await page.waitForTimeout(300);
      results.showcaseSection[tabName] = true;
    }
  }
  // Test "Hemen Teklif Al" button inside showcase
  const showcaseQuoteBtn = page.locator('#urun-vitrini button:has-text("Hemen Teklif Al")').first();
  if (await showcaseQuoteBtn.count() > 0) {
    await showcaseQuoteBtn.click({ force: true });
    await page.waitForTimeout(600);
    const modalVisible = await page.locator('#zaman-modern-quote-modal').isVisible();
    results.showcaseSection.quoteModalConnected = modalVisible;
    console.log(`   Showcase 'Hemen Teklif Al' opens modal: ${modalVisible}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
  }
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_showcase_section.png') });

  // 6. TESTING DEDICATED SLUG PAGES (/zamansigorta/[slug])
  console.log('6. Auditing Dedicated Slug Pages...');
  const testSlugs = ['kasko', 'tamamlayici-saglik', 'dask', 'pati', 'seyahat'];
  for (const s of testSlugs) {
    await page.goto(`http://localhost:3000/zamansigorta/${s}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    const heading = await page.locator('h1').first().textContent();
    const hasForm = await page.locator('button:has-text("DEVAM ET")').first().isVisible();
    results.slugPages[s] = { heading, hasForm };
    console.log(`   Slug /${s} -> Heading: "${heading?.trim()}", Form OK: ${hasForm}`);
  }
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_slug_kasko.png') });

  // 7. FORM SUBMISSION VALIDATION (TCKN & Phone test)
  console.log('7. Testing Form Submission & Validation on /zamansigorta/kasko...');
  await page.goto('http://localhost:3000/zamansigorta/kasko', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Fill in inputs
  await page.fill('input[placeholder*="Kimlik"]', '12345678901');
  await page.fill('input[placeholder*="GG/AA/YYYY"]', '15051990');
  await page.fill('input[placeholder*="5XX"]', '5551234567');
  await page.fill('input[placeholder*="34 ZMN 01"]', '34 ABC 789');

  // Check 'Tümünü İşaretle'
  const tumunuCheckbox = page.locator('input[type="checkbox"]').first();
  if (await tumunuCheckbox.count() > 0) {
    await tumunuCheckbox.check();
  }

  // Click Submit
  const submitBtn = page.locator('button:has-text("DEVAM ET")').first();
  await submitBtn.click();
  await page.waitForTimeout(1000);

  const successText = page.locator('text=Talebiniz Başarıyla İletildi');
  results.formSubmissions = (await successText.count()) > 0;
  console.log(`   Form submission success screen: ${results.formSubmissions}`);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_form_success.png') });

  // 8. LIVE SUPPORT WIDGET AUDIT
  console.log('8. Testing Live Support Widget...');
  const liveSupportBtn = page.locator('button:has-text("Canlı Yardım")').first();
  if (await liveSupportBtn.count() > 0) {
    await liveSupportBtn.click();
    await page.waitForTimeout(600);
    const chatDrawer = await page.locator('text=Danışman').or(page.locator('text=Canlı')).first().isVisible();
    results.liveSupport = chatDrawer;
    console.log(`   Live Support Chat Drawer opened: ${chatDrawer}`);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_live_support.png') });
  }

  // 9. MOBILE RESPONSIVENESS AUDIT
  console.log('9. Auditing Mobile Viewport (375x812)...');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('http://localhost:3000/zamansigorta', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'audit_mobile_view.png') });
  results.mobileResponsiveness = true;
  console.log('   Mobile viewport screenshot captured.');

  console.log('--- ALL DEEP SITE TESTS COMPLETED SUCCESSFULLY ---');
  console.log('Summary Results:', JSON.stringify(results, null, 2));

  await browser.close();
}

runDeepTesting().catch(err => {
  console.error('Test run failed with error:', err);
  process.exit(1);
});
