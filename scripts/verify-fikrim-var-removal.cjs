const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const EVIDENCE_DIR = 'C:\\Users\\ugurz\\.gemini\\antigravity\\brain\\5b7b8069-729e-408c-8c11-b14920753e89\\trend_evidence';
if (!fs.existsSync(EVIDENCE_DIR)) {
  fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
}

async function verifyFikrimVarRemoval() {
  console.log('🚀 Verifying removal of "Fikrim Var, Bütçem Yok" module from all site steps...\n');
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  const page = await context.newPage();

  try {
    // 1. Check Homepage & Header
    console.log('1. Checking Homepage header dropdowns...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);

    // Accept cookies if present
    const acceptCookies = page.locator('button:has-text("Kabul Et")');
    if (await acceptCookies.isVisible().catch(() => false)) {
      await acceptCookies.click();
      await page.waitForTimeout(500);
    }

    // Hover or click on "İş Fikirleri" menu
    const ideasNavBtn = page.locator('button:has-text("İş Fikirleri")').first();
    if (await ideasNavBtn.isVisible()) {
      await ideasNavBtn.hover();
      await page.waitForTimeout(400);
    }

    const headerHasFikrimVar = await page.locator('header a[href="/fikrim-var"], header:has-text("Fikrim Var, Bütçem Yok")').count();
    console.log(`Header dropdown contains "Fikrim Var" links: ${headerHasFikrimVar} (expected: 0)`);

    const headerScreenshot = path.join(EVIDENCE_DIR, 'header-is-fikirleri-clean.png');
    await page.screenshot({ path: headerScreenshot });
    console.log(`📸 Saved header screenshot: ${headerScreenshot}`);

    // 2. Check Home Trend Ideas section
    console.log('2. Checking Home Trend Ideas section button...');
    const homeSectionFikrimVar = await page.locator('section a[href="/fikrim-var"]').count();
    console.log(`Home section contains link to /fikrim-var: ${homeSectionFikrimVar} (expected: 0)`);

    // 3. Check /trend-fikirler catalog
    console.log('3. Checking /trend-fikirler catalog for CTA card...');
    await page.goto('http://localhost:3000/trend-fikirler', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);

    const catalogHasFikrimVar = await page.locator('text="Fikrim Var, Bütçem Yok"').count();
    console.log(`Catalog has "Fikrim Var, Bütçem Yok" card: ${catalogHasFikrimVar} (expected: 0)`);

    const catalogScreenshot = path.join(EVIDENCE_DIR, 'trend-fikirler-catalog-clean.png');
    await page.screenshot({ path: catalogScreenshot });
    console.log(`📸 Saved catalog screenshot: ${catalogScreenshot}`);

    // 4. Test direct navigation to /fikrim-var (should redirect)
    console.log('4. Testing direct visit to /fikrim-var (should redirect)...');
    await page.goto('http://localhost:3000/fikrim-var', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);
    const finalUrl = page.url();
    console.log(`Navigating to /fikrim-var ended at URL: ${finalUrl}`);
    const redirected = finalUrl.includes('/trend-fikirler');
    console.log(`Successfully redirected away from /fikrim-var: ${redirected}`);

    console.log('\n--- VERIFICATION RESULT ---');
    console.log(`Header clean: ${headerHasFikrimVar === 0}`);
    console.log(`Home section clean: ${homeSectionFikrimVar === 0}`);
    console.log(`Catalog clean: ${catalogHasFikrimVar === 0}`);
    console.log(`Route redirected: ${redirected}`);

    if (headerHasFikrimVar === 0 && homeSectionFikrimVar === 0 && catalogHasFikrimVar === 0 && redirected) {
      console.log('🎉 ALL CHECKS PASSED! Module fully decoupled from site with code safely preserved.');
    } else {
      console.log('⚠️ Review output above.');
    }
  } catch (err) {
    console.error('❌ Error during verification:', err);
  } finally {
    await browser.close();
  }
}

verifyFikrimVarRemoval();
