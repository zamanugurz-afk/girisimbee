const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ARTIFACT_DIR = 'C:/Users/ugurz/.gemini/antigravity/brain/5b7b8069-729e-408c-8c11-b14920753e89';

const ROUTES_TO_AUDIT = [
  { url: 'http://localhost:3000', name: 'Ana Sayfa (PlatformHome)', selector: '.group\\/hero-card' },
  { url: 'http://localhost:3000/is', name: 'Kariyer ve İş', selector: '[class*="gc-header-offset"], h1' },
  { url: 'http://localhost:3000/girisim-ortaklik', name: 'Ortaklık ve Devir', selector: 'main, h1' },
  { url: 'http://localhost:3000/franchise/buy', name: 'Franchise ve Bayilik', selector: 'main, h1' },
  { url: 'http://localhost:3000/kategori/hizmetler', name: 'Ustalar ve Hizmetler', selector: 'main, h1' },
  { url: 'http://localhost:3000/trend-fikirler', name: 'Trend İş Fikirleri', selector: 'main, h1' },
  { url: 'http://localhost:3000/mesleki-ucretler', name: 'Mesleki Ücretler & Referans', selector: '#referans-cockpit-container, main' },
  { url: 'http://localhost:3000/radar', name: 'Yatırım Radarı', selector: 'main, [class*="radar"]' },
  { url: 'http://localhost:3000/kesfet', name: 'Keşfet & İlanlar', selector: 'main, [class*="search"]' },
  { url: 'http://localhost:3000/ilan/olustur', name: 'İlan Oluşturma', selector: 'main, form, h1' },
];

async function runComprehensiveAudit() {
  console.log('🚀 Starting Comprehensive Platform Audit across all routes and components...');
  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e) {
    browser = await chromium.launch({ headless: true });
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await context.addCookies([
    { name: 'gb_preview', value: '1', domain: 'localhost', path: '/' },
    { name: 'girisimbee_demo_auth', value: '1', domain: 'localhost', path: '/' },
  ]);

  const auditReport = [];

  for (const item of ROUTES_TO_AUDIT) {
    console.log(`\n--- Auditing: ${item.name} (${item.url}) ---`);
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    try {
      const response = await page.goto(item.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
      const status = response ? response.status() : 0;
      await page.waitForTimeout(1000);

      const targetEl = page.locator(item.selector).first();
      const isTargetVisible = await targetEl.isVisible().catch(() => false);

      // Check for any unmasked & in headings (h1, h2, h3, h4)
      const headingsWithAmpersand = await page.evaluate(() => {
        const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, button, nav a'));
        return headings
          .map((h) => h.innerText || '')
          .filter((t) => /\s&\s/.test(t) || /&amp;/.test(t));
      });

      const reportEntry = {
        name: item.name,
        url: item.url,
        status,
        targetVisible: isTargetVisible,
        consoleErrorCount: consoleErrors.length,
        consoleErrors: consoleErrors.slice(0, 3),
        headingsWithAmpersand,
      };

      auditReport.push(reportEntry);

      console.log(`Status: ${status} | Target [${item.selector}]: ${isTargetVisible ? '✅ Visible' : '❌ Missing'}`);
      if (headingsWithAmpersand.length > 0) {
        console.log(`⚠️ Lingering & found in:`, headingsWithAmpersand.slice(0, 5));
      } else {
        console.log('✅ Clean typography (No raw & in headings/nav)');
      }
      if (consoleErrors.length > 0) {
        console.log(`⚠️ Console errors (${consoleErrors.length}):`, consoleErrors.slice(0, 2));
      }
    } catch (err) {
      console.error(`❌ Failed auditing ${item.name}:`, err.message);
      auditReport.push({
        name: item.name,
        url: item.url,
        status: 'FAILED',
        error: err.message,
      });
    } finally {
      await page.close();
    }
  }

  // Deep inspection on Homepage elements
  console.log('\n--- Deep Inspection on Homepage Components ---');
  const homePage = await context.newPage();
  await homePage.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 30000 });
  await homePage.waitForTimeout(1000);

  const homeChecks = await homePage.evaluate(() => {
    return {
      hasHeroCard: Boolean(document.querySelector('.group\\/hero-card')),
      hasNetworkVisual: Boolean(document.querySelector('[aria-label="Ekosistem Modülleri"]')),
      networkNodesCount: document.querySelectorAll('[aria-label="Ekosistem Modülleri"] a').length,
      sidebarModulesCount: document.querySelectorAll('aside a, ul[aria-label="Platform modülleri ve asistanlar"] a').length,
      hasBentoCards: document.querySelectorAll('.grid.grid-cols-1.sm\\:grid-cols-2.lg\\:grid-cols-4 > div').length === 4,
      hasMarketSection: Boolean(document.querySelector('#market-section')),
      hasCockpitSection: Boolean(document.querySelector('#cockpit-container')),
      cockpitTabsCount: document.querySelectorAll('#cockpit-container button[class*="rounded-xl"]').length,
      hasReferansSection: Boolean(document.querySelector('#referans-cockpit-container')),
      referansTabsCount: document.querySelectorAll('#referans-cockpit-container button').length,
      hasTrendIdeasSection: Boolean(document.querySelector('#trend-ideas-section')),
      hasFooter: Boolean(document.querySelector('footer')),
      hasHeader: Boolean(document.querySelector('header')),
    };
  });

  console.log('Homepage Detailed Architecture Checks:', homeChecks);

  await browser.close();

  // Save audit report
  fs.writeFileSync(
    path.join(ARTIFACT_DIR, 'comprehensive_audit_report.json'),
    JSON.stringify({ auditReport, homeChecks }, null, 2),
    'utf8'
  );
  console.log('\n🎉 Comprehensive Platform Audit Completed! Report saved to comprehensive_audit_report.json');
}

runComprehensiveAudit().catch((err) => {
  console.error('Audit run error:', err);
  process.exit(1);
});
