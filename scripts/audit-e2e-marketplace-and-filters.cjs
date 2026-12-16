const { chromium } = require('playwright');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

async function runMarketplaceAudit() {
  console.log('🚀 Phase 3: Starting Marketplace, Filters & Listing Detail E2E Audit...');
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
    }
  ]);

  const page = await context.newPage();

  // Test 1: Girişimbee Market (/market)
  console.log('--- Test 1: /market overview & cards ---');
  await page.goto('http://localhost:3000/market', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const marketCards = page.locator('article, div[data-testid*="listing-card"], a[href^="/ilan/"]');
  const marketCardsCount = await marketCards.count();
  console.log(`Found ${marketCardsCount} listings on /market`);

  const marketScreenshot = path.join(ARTIFACT_DIR, 'audit_market_1_overview.png');
  await page.screenshot({ path: marketScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${marketScreenshot}`);

  // Test 2: Category Isolation Check (e.g. /kategori/yatirim-ara)
  console.log('--- Test 2: Category Isolation on /kategori/yatirim-ara ---');
  await page.goto('http://localhost:3000/kategori/yatirim-ara', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const superVitrin = page.locator('text=Süper İlanlar, text=Vitrin').first();
  console.log('Super vitrin visible:', await superVitrin.isVisible().catch(() => false));

  // Verify non-venture listings do NOT bleed into /kategori/yatirim-ara
  const pageContent = await page.content();
  const hasBleeding = pageContent.includes('Devren Kafe') || pageContent.includes('Çocuk Atölyesi Bayilik');
  console.log(`Cross-category bleeding detected in /kategori/yatirim-ara: ${hasBleeding}`);

  const catYatirimScreenshot = path.join(ARTIFACT_DIR, 'audit_market_2_category_yatirim.png');
  await page.screenshot({ path: catYatirimScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${catYatirimScreenshot}`);

  // Test 3: Filters & Search on /kesfet
  console.log('--- Test 3: Search and Filters on /kesfet ---');
  await page.goto('http://localhost:3000/kesfet', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const searchInput = page.locator('input[placeholder*="ara" i], input[type="search"]').first();
  if (await searchInput.isVisible()) {
    await searchInput.fill('Kafe');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(800);
    console.log('Searched for "Kafe" on /kesfet');
  }

  const kesfetScreenshot = path.join(ARTIFACT_DIR, 'audit_market_3_kesfet_search.png');
  await page.screenshot({ path: kesfetScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${kesfetScreenshot}`);

  // Test 4: Listing Detail Page (/ilan/[id])
  console.log('--- Test 4: Listing Detail View ---');
  // Navigate to first listing card if available, or a known mock listing
  const firstCardLink = page.locator('a[href^="/ilan/"]').first();
  let detailUrl = 'http://localhost:3000/market';
  if (await firstCardLink.isVisible()) {
    const href = await firstCardLink.getAttribute('href');
    if (href) {
      detailUrl = href.startsWith('http') ? href : `http://localhost:3000${href}`;
    }
  }

  console.log(`Navigating to listing detail: ${detailUrl}`);
  await page.goto(detailUrl, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  const detailTitle = page.locator('h1').first();
  console.log('Detail page title:', await detailTitle.innerText().catch(() => 'not found'));

  // Check actions: "İletişime Geç", "Favori", "Paylaş"
  const contactBtn = page.locator('button:has-text("İletişim"), a:has-text("İletişim")').first();
  const favBtn = page.locator('button[aria-label*="favori" i], button:has-text("Favori")').first();
  console.log('Contact button visible:', await contactBtn.isVisible().catch(() => false));
  console.log('Favorite button visible:', await favBtn.isVisible().catch(() => false));

  const detailScreenshot = path.join(ARTIFACT_DIR, 'audit_market_4_detail_page.png');
  await page.screenshot({ path: detailScreenshot, fullPage: false });
  console.log(`Saved screenshot: ${detailScreenshot}`);

  await browser.close();
  console.log('✅ Phase 3 Completed Successfully!');
}

runMarketplaceAudit().catch(err => {
  console.error('Phase 3 audit failed:', err);
  process.exit(1);
});
